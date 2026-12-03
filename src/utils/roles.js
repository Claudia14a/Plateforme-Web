// Gestion centralisée des rôles et des redirections vers les tableaux de bord.
// Les valeurs correspondent à User.role côté Django (utilisateurs/models.py).

export const ROLES = Object.freeze({
  ETUDIANT: "ETUDIANT",
  ENTREPRISE: "ENTREPRISE",
  ADMIN: "ADMIN",
});

export const DASHBOARD_PATHS = Object.freeze({
  [ROLES.ETUDIANT]: "/dashboard/candidat",
  [ROLES.ENTREPRISE]: "/dashboard/entreprise",
  [ROLES.ADMIN]: "/dashboard/admin",
});

export const ROLE_LABELS = Object.freeze({
  [ROLES.ETUDIANT]: "Espace Candidat",
  [ROLES.ENTREPRISE]: "Espace Entreprise",
  [ROLES.ADMIN]: "Espace Administrateur",
});

/**
 * Rôle effectif d'un utilisateur renvoyé par l'API (/auth/login, /auth/verify-2fa, /auth/me).
 * Le backend considère comme admin tout compte `is_staff` ou de rôle ADMIN
 * (voir LoginSerializer et IsAdminRole).
 */
export function resolveRole(user) {
  if (!user) return null;
  if (user.is_staff || user.is_superuser) return ROLES.ADMIN;
  const role = String(user.role || "").toUpperCase();
  return ROLES[role] || ROLES.ETUDIANT;
}

export function getDashboardPath(user) {
  return DASHBOARD_PATHS[resolveRole(user)] || "/";
}
