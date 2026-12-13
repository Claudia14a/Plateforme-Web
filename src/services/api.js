// Session d'authentification JWT : stockage des jetons, en-tête Authorization,
// renouvellement automatique (refresh) et déconnexion propre quand la session expire.

import { API_BASE_URL, ENDPOINTS } from "./endpoints";

const ACCESS_KEY = "access_token";
const REFRESH_KEY = "refresh_token";
const EXPIRY_MARGIN_MS = 30_000; // on renouvelle le jeton 30 s avant son expiration

/* ------------------------------------------------------------------ */
/* Stockage des jetons                                                 */
/* ------------------------------------------------------------------ */

const listeners = new Set();

function store() {
  try {
    return window.localStorage;
  } catch {
    return null; // navigation privée stricte, stockage bloqué...
  }
}

function notify() {
  listeners.forEach((listener) => {
    try {
      listener(getTokens());
    } catch {
      // un abonné défaillant ne doit pas bloquer les autres
    }
  });
}

export function getTokens() {
  const s = store();
  return {
    access: s?.getItem(ACCESS_KEY) || null,
    refresh: s?.getItem(REFRESH_KEY) || null,
  };
}

/** Enregistre les jetons (le refresh n'est remplacé que s'il est fourni : rotation). */
export function setTokens({ access, refresh }) {
  const s = store();
  if (!s) return;
  if (access) s.setItem(ACCESS_KEY, access);
  if (refresh) s.setItem(REFRESH_KEY, refresh);
  notify();
}

export function clearTokens() {
  const s = store();
  s?.removeItem(ACCESS_KEY);
  s?.removeItem(REFRESH_KEY);
  notify();
}

export function hasSession() {
  const { access, refresh } = getTokens();
  return Boolean(access || refresh);
}

/** S'abonne aux changements de session (connexion, déconnexion, autre onglet). */
export function subscribeSession(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

if (typeof window !== "undefined") {
  // Déconnexion / connexion dans un autre onglet
  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key === ACCESS_KEY || e.key === REFRESH_KEY) notify();
  });
}

/* ------------------------------------------------------------------ */
/* Utilitaires                                                         */
/* ------------------------------------------------------------------ */

export class ApiError extends Error {
  constructor(status, data) {
    super(
      (data && typeof data === "object" && typeof data.detail === "string" && data.detail) ||
        "Erreur de communication avec le serveur."
    );
    this.name = "ApiError";
    this.status = status; // 0 = serveur injoignable
    this.data = data;
  }
}

function tokenExpiresAt(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    return JSON.parse(atob(padded)).exp * 1000;
  } catch {
    return 0;
  }
}

const PUBLIC_ENDPOINTS = [
  ENDPOINTS.auth.login,
  ENDPOINTS.auth.verify2fa,
  ENDPOINTS.auth.resend2fa,
  ENDPOINTS.auth.refresh,
  ENDPOINTS.auth.verifyEmail,
  ENDPOINTS.auth.resendVerification,
  ENDPOINTS.auth.passwordReset,
  ENDPOINTS.auth.passwordResetConfirm,
  ENDPOINTS.utilisateurs.register,
];

function isPublicEndpoint(path) {
  const clean = String(path).split("?")[0];
  return PUBLIC_ENDPOINTS.some((p) => clean.endsWith(p));
}

function buildUrl(path) {
  return /^https?:\/\//i.test(path) ? path : `${API_BASE_URL}${path}`;
}

/** Le jeton n'est envoyé qu'à notre propre API, jamais à un autre domaine. */
function isApiUrl(url) {
  try {
    return new URL(url).origin === new URL(API_BASE_URL).origin;
  } catch {
    return false;
  }
}

async function parseBody(res) {
  if (res.status === 204) return null;
  const type = res.headers.get("content-type") || "";
  if (type.includes("application/json")) return res.json().catch(() => null);
  const text = await res.text().catch(() => "");
  return text ? { detail: text.slice(0, 300) } : null;
}

/* ------------------------------------------------------------------ */
/* Renouvellement du jeton d'accès                                     */
/* ------------------------------------------------------------------ */

let refreshPromise = null;

/** Un seul renouvellement à la fois, même si plusieurs requêtes échouent ensemble. */
function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;

  const { refresh } = getTokens();
  if (!refresh) return Promise.resolve(null);

  refreshPromise = (async () => {
    try {
      const res = await fetch(buildUrl(ENDPOINTS.auth.refresh), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ refresh }),
      });
      if (!res.ok) {
        // La session ne se termine que si le serveur rejette vraiment le jeton.
        // Une erreur 5xx (serveur Render en cours de réveil) ne doit pas déconnecter.
        if (res.status === 400 || res.status === 401 || res.status === 403) clearTokens();
        return null;
      }
      const data = await res.json();
      setTokens({ access: data.access, refresh: data.refresh });
      return data.access;
    } catch {
      return null; // réseau coupé : on garde la session, la requête échouera proprement
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

async function getValidAccessToken() {
  const { access, refresh } = getTokens();
  if (access && tokenExpiresAt(access) - Date.now() > EXPIRY_MARGIN_MS) return access;
  if (refresh) return (await refreshAccessToken()) || access;
  return access;
}

/* ------------------------------------------------------------------ */
/* Requêtes                                                            */
/* ------------------------------------------------------------------ */

async function rawRequest(path, options = {}, canRetry = true) {
  const { headers: extraHeaders, body, ...rest } = options;
  const url = buildUrl(path);
  const sendToken = !isPublicEndpoint(path) && isApiUrl(url);

  const headers = new Headers(extraHeaders);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  // FormData : le navigateur ajoute lui-même le Content-Type avec la bonne "boundary"
  if (body !== undefined && !(body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (sendToken) {
    const token = await getValidAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  let res;
  try {
    res = await fetch(url, { ...rest, headers, body });
  } catch {
    throw new ApiError(0, { detail: "Serveur injoignable. Vérifiez votre connexion." });
  }

  // Jeton refusé malgré tout (révoqué, horloge décalée...) : un seul nouvel essai
  if (res.status === 401 && sendToken && canRetry && getTokens().refresh) {
    const token = await refreshAccessToken();
    if (token) return rawRequest(path, options, false);
  }
  return res;
}

/** Appel JSON. `body` peut être une chaîne JSON ou un FormData (envoi de fichiers). */
export async function apiFetch(path, options = {}) {
  const res = await rawRequest(path, options);
  const data = await parseBody(res);
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

/** Télécharge un fichier protégé (PDF, CSV...) avec la session de l'utilisateur. */
export async function apiDownload(path, filename) {
  const res = await rawRequest(path, { headers: { Accept: "*/*" } });
  if (!res.ok) throw new ApiError(res.status, await parseBody(res));

  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

/**
 * Charge toutes les pages d'une liste paginée DRF (en suivant `next`), ou une liste simple.
 * `maxPages` évite une boucle sans fin si l'API renvoie beaucoup de données.
 */
export async function fetchAllPages(path, { maxPages = 10 } = {}) {
  const items = [];
  let url = path;
  for (let i = 0; i < maxPages && url; i += 1) {
    const data = await apiFetch(url);
    if (Array.isArray(data)) return data;
    items.push(...(data?.results || []));
    url = data?.next || null;
  }
  return items;
}