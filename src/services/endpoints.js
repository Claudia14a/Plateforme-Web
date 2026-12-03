// Adresses de l'API Django. Un seul endroit à modifier si un préfixe change.
// Les préfixes (/auth, /utilisateurs, /offres, /candidatures, /conventions, /admin,
// /notifications) doivent correspondre aux include() du urls.py principal du projet.

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

export const ENDPOINTS = {
  auth: {
    login: "/auth/login/",
    verify2fa: "/auth/verify-2fa/",
    resend2fa: "/auth/resend-2fa/",
    refresh: "/auth/refresh/",
    me: "/auth/me/",
    verifyEmail: "/auth/verify-email/",
    resendVerification: "/auth/resend-verification/",
    passwordReset: "/auth/password-reset/",
    passwordResetConfirm: "/auth/password-reset-confirm/",
  },

  utilisateurs: {
    register: "/utilisateurs/register/",
    profilEtudiantMe: "/utilisateurs/profils-etudiants/me/",
    profilEntrepriseMe: "/utilisateurs/profils-entreprises/me/",
    profilsEntreprises: "/utilisateurs/profils-entreprises/", // POST : créer le profil
    etudiantsPublic: "/utilisateurs/etudiants/",
  },

  offres: {
    liste: "/offres/offres/",
    mesOffres: "/offres/offres/mes-offres/",
    categories: "/offres/categories/",
    cloturer: (id) => `/offres/offres/${id}/cloturer/`,
    reouvrir: (id) => `/offres/offres/${id}/reouvrir/`,
  },

  candidatures: {
    mesCandidatures: "/candidatures/mes-candidatures/",
    retirer: (id) => `/candidatures/mes-candidatures/${id}/`,
    recues: "/candidatures/recues/",
    accepter: (id) => `/candidatures/recues/${id}/accepter/`,
    refuser: (id) => `/candidatures/recues/${id}/refuser/`,
    evaluation: (id) => `/candidatures/recues/${id}/evaluation/`,
    suggestionsIA: "/candidatures/recues/suggestions/",
    analyserIA: "/candidatures/recues/analyser/",
  },

  conventions: {
    liste: "/conventions/",
    telecharger: (id) => `/conventions/${id}/telecharger/`,
    attestation: (id) => `/conventions/${id}/attestation/`,
    emettreAttestation: (id) => `/conventions/${id}/emettre-attestation/`,
    soumettre: (id) => `/conventions/${id}/soumettre/`,
    valider: (id) => `/conventions/${id}/valider/`,
    rejeter: (id) => `/conventions/${id}/rejeter/`,
    signer: (id) => `/conventions/${id}/signer/`,
  },

  notifications: {
    liste: "/notifications/",
  },

  admin: {
    tableauDeBord: "/admin/tableau-de-bord/",
    statistiques: "/admin/statistiques/",
    utilisateurs: "/admin/utilisateurs/",
    activer: (id) => `/admin/utilisateurs/${id}/activer/`,
    desactiver: (id) => `/admin/utilisateurs/${id}/desactiver/`,
    journal: "/admin/journal/",
    rapportCandidatures: "/admin/rapports/candidatures.csv",
  },
};
