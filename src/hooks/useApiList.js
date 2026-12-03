import { useEffect, useRef, useState } from "react";
import { fetchAllPages } from "../services/api";

/**
 * Charge une liste publique depuis l'API (toutes les pages) et la convertit avec `map`.
 * Retourne { items, loading, error, reload }.
 */
export function useApiList(path, { map = (item) => item, maxPages = 10 } = {}) {
  const [state, setState] = useState({ items: [], loading: true, error: "" });
  const [attempt, setAttempt] = useState(0);
  const mapRef = useRef(map);
  mapRef.current = map;

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: "" }));

    fetchAllPages(path, { maxPages })
      .then((raw) => {
        if (!cancelled) {
          setState({ items: raw.map((item) => mapRef.current(item)), loading: false, error: "" });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            items: [],
            loading: false,
            error:
              err?.status === 0
                ? "Serveur injoignable. Vérifiez votre connexion."
                : "Impossible de charger la liste pour le moment.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [path, maxPages, attempt]);

  return { ...state, reload: () => setAttempt((n) => n + 1) };
}