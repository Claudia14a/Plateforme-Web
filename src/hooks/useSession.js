import { useSyncExternalStore } from "react";
import { getTokens, subscribeSession } from "../services/api";

function getSnapshot() {
  const { access, refresh } = getTokens();
  return access || refresh || "";
}

/** Indique si l'utilisateur a une session ouverte (se met à jour à la connexion / déconnexion). */
export function useSession() {
  const token = useSyncExternalStore(subscribeSession, getSnapshot, () => "");
  return { isAuthenticated: Boolean(token) };
}