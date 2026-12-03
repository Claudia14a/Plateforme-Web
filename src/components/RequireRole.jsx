import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { apiFetch, clearTokens, getTokens, hasSession, subscribeSession } from "../services/api";
import { ENDPOINTS } from "../services/endpoints";
import { getDashboardPath, resolveRole } from "../utils/roles";

function isAuthError(err) {
  return err?.status === 401 || err?.data?.code === "token_not_valid";
}

/**
 * Route protégée.
 *  - pas de session valide  -> retour à l'accueil
 *  - <RequireRole />        -> redirige vers le tableau de bord du rôle de l'utilisateur
 *  - <RequireRole role="X"> -> affiche la page si le rôle correspond, sinon redirige
 *                              vers le tableau de bord auquel l'utilisateur a droit
 * L'utilisateur est transmis aux pages enfants via useOutletContext().
 */
export default function RequireRole({ role }) {
  const location = useLocation();
  const [state, setState] = useState({ status: "loading", user: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      if (!getTokens().access) {
        setState({ status: "anonymous", user: null });
        return;
      }
      setState({ status: "loading", user: null });
      try {
        const user = await apiFetch(ENDPOINTS.auth.me);
        if (!cancelled) setState({ status: "ready", user });
      } catch (err) {
        if (cancelled) return;
        if (isAuthError(err)) {
          clearTokens();
          setState({ status: "anonymous", user: null });
        } else {
          setState({ status: "error", user: null });
        }
      }
    }

    checkSession();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  // Déconnexion depuis un autre onglet, ou session expirée pendant l'utilisation
  useEffect(
    () =>
      subscribeSession(() => {
        if (!hasSession()) setState({ status: "anonymous", user: null });
      }),
    []
  );

  if (state.status === "loading") {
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

  if (state.status === "error") {
    return (
      <section className="dash-page">
        <div className="dash-container">
          <div className="dash-card dash-card--center">
            <h2>Connexion au serveur impossible</h2>
            <p className="dash-muted">
              Vérifiez votre connexion puis réessayez.
            </p>
            <button
              type="button"
              className="dash-btn dash-btn--primary"
              onClick={() => setAttempt((n) => n + 1)}
            >
              Réessayer
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (state.status === "anonymous") {
    return (
      <Navigate
        to="/"
        replace
        state={{ authRequired: true, from: location.pathname }}
      />
    );
  }

  const userRole = resolveRole(state.user);
  if (!role || role !== userRole) {
    return <Navigate to={getDashboardPath(state.user)} replace />;
  }

  return <Outlet context={{ user: state.user }} />;
}