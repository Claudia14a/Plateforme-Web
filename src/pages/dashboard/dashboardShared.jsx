import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Check, CheckCheck, Download, LogOut, Moon, RefreshCw, Sun } from "lucide-react";
import { apiDownload, apiFetch, clearTokens } from "../../services/api";
import { API_BASE_URL, ENDPOINTS } from "../../services/endpoints";
import "../../styles/Dashboard.css";

export { API_BASE_URL };

/* ------------------------------------------------------------------ */
/* Utilitaires                                                         */
/* ------------------------------------------------------------------ */

/** Accepte une liste simple ou une réponse paginée DRF ({ results: [...] }). */
export function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

export function totalCount(data) {
  return typeof data?.count === "number" ? data.count : normalizeList(data).length;
}

/** Extrait un message lisible d'une erreur renvoyée par apiFetch / DRF. */
export function getErrorMessage(err, fallback) {
  const data = err?.data;
  if (!data) return err?.message || fallback;
  if (typeof data === "string") return data;
  if (typeof data.detail === "string") return data.detail;
  const first = Object.values(data)
    .flat()
    .find((value) => typeof value === "string");
  return first || fallback;
}

/** Le champ de l'API est `lue` (anciennement testé sous `lu`, ce qui comptait tout comme non lu). */
export function isUnread(notification) {
  return !(notification.lue ?? notification.lu ?? notification.is_read);
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}

export function fullName(person) {
  return [person?.first_name, person?.last_name].filter(Boolean).join(" ");
}

/** Construit un FormData (envoi de fichiers) en ignorant les valeurs vides non fournies. */
export function toFormData(values) {
  const formData = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    formData.append(key, typeof value === "boolean" ? String(value) : value);
  });
  return formData;
}

/** Contrôles côté navigateur, identiques à utilisateurs/validators.py (le serveur revérifie). */
export function checkPdf(file, maxMb = 5) {
  if (!file) return "";
  if (!file.name.toLowerCase().endsWith(".pdf")) return "Le fichier doit être au format PDF.";
  if (file.size > maxMb * 1024 * 1024) return `Le fichier ne doit pas dépasser ${maxMb} Mo.`;
  return "";
}

export function checkImage(file, maxMb = 2) {
  if (!file) return "";
  if (!file.type.startsWith("image/")) return "Le logo doit être une image (PNG, JPG, WebP).";
  if (file.size > maxMb * 1024 * 1024) return `Le logo ne doit pas dépasser ${maxMb} Mo.`;
  return "";
}

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

/** Déconnexion : supprime les jetons puis retourne à l'accueil. */
export function useLogout() {
  const navigate = useNavigate();
  return useCallback(() => {
    clearTokens();
    navigate("/", { replace: true });
  }, [navigate]);
}

/* ------------------------------------------------------------------ */
/* Temps réel : toutes les cartes se mettent à jour toutes seules      */
/* ------------------------------------------------------------------ */

/** Délais d'actualisation (ms) : cartes du tableau de bord et notifications. Réglables ici. */
export const LIVE_INTERVAL_MS = 15000;
export const NOTIF_INTERVAL_MS = 10000;
const REFRESH_EVENT = "dash:refresh"; // émis quand une nouvelle notification arrive

// État « en direct » partagé (dernière mise à jour) : un seul tableau de bord est affiché à la fois
const live = { lastUpdated: null, refreshing: false, listeners: new Set() };

function setLive(patch) {
  Object.assign(live, patch);
  live.listeners.forEach((listener) => listener());
}

function useLiveState() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const listener = () => setTick((n) => n + 1);
    live.listeners.add(listener);
    return () => live.listeners.delete(listener);
  }, []);
  return live;
}

function useNow(intervalMs) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

/** « à l'instant », « il y a 5 min »... (date complète au-delà d'une semaine). */
export function timeAgo(value, now = Date.now()) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const seconds = Math.max(0, Math.round((now - date.getTime()) / 1000));
  if (seconds < 10) return "à l'instant";
  if (seconds < 60) return `il y a ${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `il y a ${days} j`;
  return formatDate(value);
}

/* ------------------------------ Thème ------------------------------ */

const THEME_KEY = "dash-theme";
const themeStore = { value: null, listeners: new Set() };

function readTheme() {
  if (themeStore.value) return themeStore.value;
  let saved = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {
    // stockage indisponible : on garde le thème par défaut
  }
  themeStore.value = saved === "light" || saved === "dark" ? saved : "dark";
  return themeStore.value;
}

/** Thème du tableau de bord (« dark » par défaut), mémorisé dans le navigateur. */
export function useDashTheme() {
  const [theme, setThemeState] = useState(readTheme);

  useEffect(() => {
    const listener = () => setThemeState(themeStore.value);
    themeStore.listeners.add(listener);
    return () => themeStore.listeners.delete(listener);
  }, []);

  const setTheme = useCallback((next) => {
    themeStore.value = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // stockage indisponible : le thème reste valable pour la session
    }
    themeStore.listeners.forEach((listener) => listener());
  }, []);

  return [theme, setTheme];
}

/**
 * Chargement des données d'un tableau de bord.
 * `loader` doit être mémorisé (useCallback). Le chargement initial affiche l'écran de
 * chargement ; les actualisations suivantes gardent la page affichée (`refreshing`).
 *
 * Temps réel : toutes les `intervalMs` (15 s par défaut), mais aussi au retour sur l'onglet,
 * au focus de la fenêtre, au retour de la connexion et dès qu'une nouvelle notification arrive.
 * - `intervalMs` : 0 désactive l'actualisation automatique.
 * - `paused` : suspend l'actualisation (formulaire en cours de saisie).
 */
export function useDashboardLoader(
  loader,
  { intervalMs = LIVE_INTERVAL_MS, paused = false } = {}
) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [theme] = useDashTheme();
  const inFlight = useRef(false);

  // Le thème s'applique à la page via un attribut sur <html> (retiré en quittant le tableau de bord)
  useEffect(() => {
    document.documentElement.dataset.dashTheme = theme;
    return () => {
      delete document.documentElement.dataset.dashTheme;
    };
  }, [theme]);

  const load = useCallback(async () => {
    setRefreshing(true);
    setLive({ refreshing: true });
    setError("");
    try {
      await loader();
      setLive({ lastUpdated: new Date() });
    } catch (err) {
      setError(getErrorMessage(err, "Impossible de charger les données du tableau de bord."));
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLive({ refreshing: false });
    }
  }, [loader]);

  useEffect(() => {
    load();
  }, [load]);

  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  // Actualisation silencieuse : pas d'écran de chargement, pas de requêtes en double
  const silentRefresh = useCallback(async () => {
    if (document.hidden || pausedRef.current || inFlight.current) return;
    inFlight.current = true;
    setLive({ refreshing: true });
    try {
      await loader();
      setLive({ lastUpdated: new Date() });
    } catch {
      // une erreur passagère n'interrompt pas l'affichage
    } finally {
      inFlight.current = false;
      setLive({ refreshing: false });
    }
  }, [loader]);

  useEffect(() => {
    if (!intervalMs) return undefined;
    const timer = setInterval(silentRefresh, intervalMs);
    const onVisible = () => {
      if (!document.hidden) silentRefresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", silentRefresh);
    window.addEventListener("online", silentRefresh);
    window.addEventListener(REFRESH_EVENT, silentRefresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", silentRefresh);
      window.removeEventListener("online", silentRefresh);
      window.removeEventListener(REFRESH_EVENT, silentRefresh);
    };
  }, [intervalMs, silentRefresh]);

  return { loading, refreshing, error, reload: load };
}

/** Exécute une action (appel API) et mémorise le message de succès ou d'erreur à afficher. */
export function useActionRunner() {
  const [message, setMessage] = useState(null); // { type: "success" | "error", text }

  const run = useCallback(async (action, successText) => {
    setMessage(null);
    try {
      const data = await action();
      if (successText) setMessage({ type: "success", text: successText });
      return { ok: true, data };
    } catch (err) {
      setMessage({ type: "error", text: getErrorMessage(err, "Action impossible.") });
      return { ok: false, data: null };
    }
  }, []);

  return { message, setMessage, run };
}

/**
 * Notifications de l'utilisateur, actualisées toutes les 10 s (et au retour sur l'onglet).
 * Une notification qui apparaît déclenche aussi l'actualisation de toutes les cartes.
 * `markRead(id)` et `markAllRead()` les marquent comme lues (mise à jour immédiate à l'écran).
 */
export function useNotifications(intervalMs = NOTIF_INTERVAL_MS) {
  const [notifications, setNotifications] = useState([]);
  const [freshIds, setFreshIds] = useState([]);
  const knownIds = useRef(null); // null tant que le premier chargement n'est pas fait

  const reload = useCallback(async () => {
    try {
      const res = await apiFetch(ENDPOINTS.notifications.liste);
      const list = normalizeList(res);
      setNotifications(list);

      if (knownIds.current === null) {
        knownIds.current = new Set(list.map((n) => n.id));
        return;
      }
      const nouvelles = list.filter((n) => !knownIds.current.has(n.id));
      if (nouvelles.length > 0) {
        nouvelles.forEach((n) => knownIds.current.add(n.id));
        setFreshIds((prev) => [...prev, ...nouvelles.map((n) => n.id)]);
        window.dispatchEvent(new Event(REFRESH_EVENT)); // les cartes se mettent à jour aussitôt
      }
    } catch {
      // Les notifications sont secondaires : on ignore les erreurs.
    }
  }, []);

  useEffect(() => {
    reload();
    const timer = setInterval(() => {
      if (!document.hidden) reload();
    }, intervalMs);
    const onVisible = () => {
      if (!document.hidden) reload();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", reload);
    window.addEventListener("online", reload);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", reload);
      window.removeEventListener("online", reload);
    };
  }, [reload, intervalMs]);

  // Adresse de base (ex. /notifications/) déduite de celle de la liste
  const base = () => `${String(ENDPOINTS.notifications.liste).split("?")[0].replace(/\/?$/, "/")}`;

  const markRead = useCallback(
    async (id) => {
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, lue: true } : n)));
      try {
        await apiFetch(`${base()}${id}/lire/`, { method: "POST", body: JSON.stringify({}) });
      } catch {
        reload(); // l'écran revient à l'état réel du serveur
      }
    },
    [reload]
  );

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, lue: true })));
    try {
      await apiFetch(`${base()}tout-lire/`, { method: "POST", body: JSON.stringify({}) });
    } catch {
      reload();
    }
  }, [reload]);

  return {
    notifications,
    freshIds,
    unreadCount: notifications.filter(isUnread).length,
    reloadNotifications: reload,
    markRead,
    markAllRead,
  };
}

/* ------------------------------------------------------------------ */
/* Composants communs                                                  */
/* ------------------------------------------------------------------ */

const SUCCESS_STATUSES = ["ACCEPTEE", "VALIDEE", "SIGNEE", "OUVERTE", "ACTIVE", "ACTIF", "PUBLIC"];
const DANGER_STATUSES = ["REFUSEE", "REJETEE", "CLOTUREE", "EXPIREE", "FERMEE", "INACTIF", "PRIVE"];

function formatStatus(status) {
  const text = String(status || "En attente").replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** `label` : libellé fourni par l'API (statut_libelle) ; sinon dérivé du code. */
export function StatusBadge({ status, label }) {
  const normalized = String(status || "").toUpperCase();
  let variant = "pending";
  if (SUCCESS_STATUSES.includes(normalized)) variant = "success";
  else if (DANGER_STATUSES.includes(normalized)) variant = "danger";

  return <span className={`dash-badge dash-badge--${variant}`}>{label || formatStatus(status)}</span>;
}

export function KpiCard({ icon: Icon, label, value }) {
  // Petit éclair lumineux quand la valeur change (mise à jour en direct)
  const previous = useRef(value);
  const [updated, setUpdated] = useState(false);

  useEffect(() => {
    if (previous.current === value) return undefined;
    previous.current = value;
    setUpdated(true);
    const timer = setTimeout(() => setUpdated(false), 1600);
    return () => clearTimeout(timer);
  }, [value]);

  return (
    <article className={`dash-kpi ${updated ? "is-updated" : ""}`}>
      <div className="dash-kpi__icon">
        <Icon size={20} aria-hidden="true" />
      </div>
      <div>
        <p className="dash-kpi__label">{label}</p>
        <p className="dash-kpi__value">{value}</p>
      </div>
    </article>
  );
}

export function ActionAlert({ message }) {
  if (!message) return null;
  return (
    <div
      className={`dash-alert ${message.type === "error" ? "dash-alert--error" : ""}`}
      role={message.type === "error" ? "alert" : "status"}
    >
      {message.text}
    </div>
  );
}

export function DashboardLoading() {
  return (
    <section className="dash-page">
      <div className="dash-container">
        <p className="dash-state" role="status">
          Chargement de votre espace...
        </p>
      </div>
    </section>
  );
}

export function DashboardError({ message, onRetry, onLogout }) {
  return (
    <section className="dash-page">
      <div className="dash-container">
        <div className="dash-card dash-card--center">
          <h2>Chargement impossible</h2>
          <p className="dash-muted">{message}</p>
          <div className="dash-form-actions">
            <button type="button" className="dash-btn dash-btn--primary" onClick={onRetry}>
              Réessayer
            </button>
            <button type="button" className="dash-btn dash-btn--outline" onClick={onLogout}>
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Indicateur « en direct » : dernière mise à jour des données de la page. */
export function LiveIndicator() {
  const { lastUpdated, refreshing } = useLiveState();
  const now = useNow(1000);
  let label = "En direct";
  if (refreshing) label = "Actualisation...";
  else if (lastUpdated) label = `En direct · ${timeAgo(lastUpdated, now)}`;

  return (
    <span
      className={`dash-live ${refreshing ? "is-refreshing" : ""}`}
      title="Les données de cette page se mettent à jour automatiquement"
    >
      <span className="dash-live__dot" aria-hidden="true" />
      {label}
    </span>
  );
}

export function ThemeToggle() {
  const [theme, setTheme] = useDashTheme();
  const dark = theme === "dark";
  const label = dark ? "Passer en mode clair" : "Passer en mode sombre";
  return (
    <button
      type="button"
      className="dash-icon-btn"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={label}
      title={label}
    >
      {dark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );
}

/** Cloche rouge de l'en-tête : le badge indique les notifications non lues. */
export function NotificationBell({ count = 0 }) {
  const goToNotifications = () => {
    const card = document.getElementById("dash-notifications");
    if (!card) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    card.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      className={`dash-icon-btn dash-bell ${count > 0 ? "has-unread" : ""}`}
      onClick={goToNotifications}
      aria-label={count > 0 ? `Notifications : ${count} non lue(s)` : "Notifications"}
      title="Notifications"
    >
      <Bell size={18} aria-hidden="true" />
      {count > 0 && (
        <span className="dash-bell__badge" aria-hidden="true">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}

export function DashboardHeader({
  pill,
  title,
  subtitle,
  onRefresh,
  refreshing,
  onLogout,
  unreadCount = 0,
  children,
}) {
  return (
    <header className="dash-header">
      <div>
        <span className="dash-role-pill">{pill}</span>
        <h1 className="dash-title">{title}</h1>
        <p className="dash-subtitle">{subtitle}</p>
      </div>

      <div className="dash-header__actions">
        <LiveIndicator />
        <ThemeToggle />
        <NotificationBell count={unreadCount} />
        <button
          type="button"
          className="dash-btn dash-btn--ghost"
          onClick={onRefresh}
          disabled={refreshing}
        >
          <RefreshCw size={16} aria-hidden="true" />
          {refreshing ? "Actualisation..." : "Actualiser"}
        </button>
        {children}
        <button type="button" className="dash-btn dash-btn--outline" onClick={onLogout}>
          <LogOut size={16} aria-hidden="true" />
          Déconnexion
        </button>
      </div>
    </header>
  );
}

/**
 * Notifications, placées en haut de la page : icône rouge, compteur de non lues,
 * nouvelles notifications mises en évidence, lecture d'un clic.
 */
export function NotificationsCard({
  notifications = [],
  unreadCount = 0,
  freshIds = [],
  markRead,
  markAllRead,
}) {
  const [expanded, setExpanded] = useState(false);
  const now = useNow(30000);
  const total = Math.min(notifications.length, 20);
  const visible = notifications.slice(0, expanded ? 20 : 4);

  return (
    <section
      id="dash-notifications"
      tabIndex={-1}
      className={`dash-card dash-notif-card ${unreadCount > 0 ? "has-unread" : ""}`}
      aria-label="Notifications"
    >
      <div className="dash-card__top">
        <h2 className="dash-card__title">
          <span className={`dash-notif-icon ${unreadCount > 0 ? "is-ringing" : ""}`}>
            <Bell size={18} aria-hidden="true" />
          </span>
          Notifications
          {unreadCount > 0 && (
            <span className="dash-count-badge" aria-label={`${unreadCount} non lue(s)`}>
              {unreadCount}
            </span>
          )}
        </h2>
        {unreadCount > 0 && markAllRead && (
          <button type="button" className="dash-btn dash-btn--sm dash-btn--ghost" onClick={markAllRead}>
            <CheckCheck size={14} aria-hidden="true" />
            Tout marquer comme lu
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="dash-muted">Aucune notification récente.</p>
      ) : (
        <ul className="dash-notif-list" aria-live="polite">
          {visible.map((notif) => {
            const unread = isUnread(notif);
            return (
              <li
                key={notif.id}
                className={`dash-notif ${unread ? "is-unread" : ""} ${
                  freshIds.includes(notif.id) ? "is-new" : ""
                }`}
              >
                <span className="dash-notif__dot" aria-hidden="true" />
                <div className="dash-notif__body">
                  <p className="dash-notif__title">{notif.titre || "Notification"}</p>
                  {notif.message && <p className="dash-notif__text">{notif.message}</p>}
                  <span className="dash-notif__time">{timeAgo(notif.date_creation, now)}</span>
                </div>
                {unread && markRead && (
                  <button
                    type="button"
                    className="dash-notif__read"
                    onClick={() => markRead(notif.id)}
                    aria-label="Marquer comme lue"
                    title="Marquer comme lue"
                  >
                    <Check size={14} aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {total > 4 && (
        <button
          type="button"
          className="dash-btn dash-btn--sm dash-btn--ghost dash-notif__more"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
        >
          {expanded ? "Réduire" : `Voir tout (${total})`}
        </button>
      )}
    </section>
  );
}

/** Bouton de téléchargement d'un fichier protégé ; `onError(message)` reçoit l'échec éventuel. */
export function DownloadButton({ path, filename, children, onError }) {
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    setBusy(true);
    try {
      await apiDownload(path, filename);
    } catch (err) {
      onError?.(getErrorMessage(err, "Téléchargement non disponible."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      className="dash-btn dash-btn--sm dash-btn--outline"
      onClick={handleClick}
      disabled={busy}
    >
      <Download size={14} aria-hidden="true" />
      {busy ? "..." : children}
    </button>
  );
}

/**
 * Ouvre un PDF dans un nouvel onglet du navigateur (lecteur PDF intégré) au lieu de le
 * télécharger directement : le téléchargement se fait ensuite depuis le lecteur.
 * Le fichier est récupéré puis ouvert avec le type « application/pdf », ce qui fonctionne
 * même si le serveur l'envoie en pièce jointe (Content-Disposition: attachment).
 * Si la récupération échoue, le lien classique est utilisé en secours.
 */
export function OpenPdfLink({ url, children, className }) {
  const [busy, setBusy] = useState(false);

  const handleClick = async (e) => {
    e.preventDefault();
    // L'onglet est ouvert tout de suite (clic de l'utilisateur) pour ne pas être bloqué
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    setBusy(true);
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
      if (tab) tab.location.href = blobUrl;
      else window.open(blobUrl, "_blank");
      setTimeout(() => URL.revokeObjectURL(blobUrl), 5 * 60 * 1000);
    } catch {
      if (tab) tab.location.href = url;
      else window.open(url, "_blank");
    } finally {
      setBusy(false);
    }
  };

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={handleClick}
      aria-busy={busy}
    >
      {busy ? "Ouverture..." : children}
    </a>
  );
}

/**
 * Conventions de stage (GET /conventions/).
 * - PDF proposé quand l'API indique `telechargeable` (l'admin peut aussi télécharger un brouillon)
 * - attestation proposée quand `attestation_disponible`
 * - `renderActions(convention)` ajoute des boutons propres au rôle (valider, attestation...)
 */
export function ConventionsCard({ conventions, onError, forceDownload = false, renderActions }) {
  return (
    <section className="dash-card">
      <div className="dash-card__top">
        <h2 className="dash-card__title">Conventions de stage ({conventions.length})</h2>
      </div>

      {conventions.length === 0 ? (
        <p className="dash-muted">
          Aucune convention pour le moment. Elle est créée automatiquement dès qu'une
          candidature est acceptée.
        </p>
      ) : (
        <ul className="dash-list">
          {conventions.map((conv) => (
            <li key={conv.id} className="dash-list__item">
              <div>
                <strong>{conv.numero || `Convention #${conv.id}`}</strong>
                <p className="dash-muted">
                  {conv.offre_titre || conv.sujet || "Stage"} · {conv.etudiant_nom} ·{" "}
                  {conv.entreprise_nom}
                </p>
                <p className="dash-muted">
                  {conv.date_debut
                    ? `Du ${formatDate(conv.date_debut)} au ${formatDate(conv.date_fin)}`
                    : "Dates à confirmer"}
                </p>
                {conv.motif_rejet && conv.statut === "BROUILLON" && (
                  <p className="dash-muted">Motif du dernier rejet : {conv.motif_rejet}</p>
                )}
              </div>

              <div className="dash-row-actions">
                <StatusBadge status={conv.statut} label={conv.statut_libelle} />
                {(conv.telechargeable || forceDownload) && (
                  <DownloadButton
                    path={ENDPOINTS.conventions.telecharger(conv.id)}
                    filename={`convention-${conv.numero || conv.id}.pdf`}
                    onError={onError}
                  >
                    PDF
                  </DownloadButton>
                )}
                {conv.attestation_disponible && (
                  <DownloadButton
                    path={ENDPOINTS.conventions.attestation(conv.id)}
                    filename={`attestation-${conv.numero || conv.id}.pdf`}
                    onError={onError}
                  >
                    Attestation
                  </DownloadButton>
                )}
                {renderActions?.(conv)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}