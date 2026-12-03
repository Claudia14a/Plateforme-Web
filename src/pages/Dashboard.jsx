import RequireRole from "../components/RequireRole";

/**
 * Point d'entrée /dashboard : envoie l'utilisateur vers son propre espace
 * (/dashboard/candidat, /dashboard/entreprise ou /dashboard/admin) selon son rôle.
 * Les trois espaces sont dans pages/dashboard/.
 */
export default function Dashboard() {
  return <RequireRole />;
}