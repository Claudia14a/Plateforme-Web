// Convertit les réponses publiques de l'API vers le format attendu par les cartes
// (CompanyCard, ProfileCard, OfferCard).

const PALETTE = [
  ["#222468", "#0f766e"],
  ["#0f766e", "#0369a1"],
  ["#222468", "#6d28d9"],
  ["#9d174d", "#222468"],
  ["#b45309", "#0f766e"],
  ["#1d4ed8", "#0f766e"],
];

/** Couleurs stables pour une même entreprise / un même profil. */
export const colorsFor = (seed) => PALETTE[Math.abs(Number(seed) || 0) % PALETTE.length];

// GET /utilisateurs/profils-entreprises/ (ProfilEntreprisePublicSerializer)
export function mapCompany(p) {
  return {
    id: p.id,
    userId: p.user?.id,
    name: p.nom_entreprise,
    sector: p.secteur || "",
    city: p.adresse || "",
    address: p.adresse || "",
    phone: p.telephone || "",
    website: p.site_web || "",
    offers: p.nb_offres_ouvertes ?? 0,
    description: p.description || "",
    logo: p.logo || "",
    colors: colorsFor(p.user?.id ?? p.id),
  };
}

// L'API renvoie « Prénom N. » : le nom de famille complet n'est jamais public.
function splitDisplayName(display = "") {
  const match = String(display).match(/^(.+)\s(\p{Lu})\.$/u);
  return match
    ? { firstName: match[1], lastName: `${match[2]}.` }
    : { firstName: String(display), lastName: "" };
}

// GET /utilisateurs/etudiants/ (ProfilEtudiantPublicSerializer)
export function mapProfile(p) {
  const { firstName, lastName } = splitDisplayName(p.nom_affiche);
  return {
    id: p.id,
    firstName,
    lastName,
    field: p.formation || "",
    level: p.niveau_etudes || "",
    school: "",
    city: "",
    skills: Array.isArray(p.competences_liste) ? p.competences_liste : [],
    availability: "",
    updatedAt: p.date_Mise_a_jour || "",
    colors: colorsFor(p.id),
  };
}

// GET /offres/offres/ (OffreStageSerializer) : on garde les champs de l'API
export function mapOffer(o) {
  return { ...o, colors: colorsFor(o.entreprise) };
}

export const uniqueSorted = (values) =>
  [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));