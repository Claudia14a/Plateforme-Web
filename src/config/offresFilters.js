import { Code, Megaphone, Palette, Database, Landmark, Users } from "lucide-react";

/**
 * Filtres des offres de stage : source unique partagée par le méga menu de la Navbar
 * et par la page /offres (le méga menu envoie vers /offres?domaine=...&duree=...&mode=...).
 *
 * - Durée « 1 à 2 mois »... : filtre exact sur `duree_mois` (min / max inclus).
 * - Domaine, « Stage de fin d'études », « Alternance » et mode de travail : recherche par mots
 *   dans le titre, la description, le domaine, la catégorie et les compétences, car l'API n'a pas
 *   (encore) de champ dédié. Adaptez les listes `terms` à vos offres.
 */
export const OFFRES_PATH = "/offres";

export const DOMAINES = [
  {
    key: "developpement-web",
    label: "Développement web",
    icon: Code,
    terms: ["développement web", "développeur", "web", "front", "back", "react", "django", "javascript", "php", "informatique"],
  },
  {
    key: "marketing-digital",
    label: "Marketing digital",
    icon: Megaphone,
    terms: ["marketing", "digital", "seo", "réseaux sociaux", "communication"],
  },
  {
    key: "design-graphique",
    label: "Design graphique",
    icon: Palette,
    terms: ["design", "graphique", "graphiste", "ux", "ui", "figma", "photoshop", "illustrator"],
  },
  {
    key: "data-analyse",
    label: "Data & Analyse",
    icon: Database,
    terms: ["data", "donnée", "analyse", "analyste", "sql", "statistique", "machine learning"],
  },
  {
    key: "finance-comptabilite",
    label: "Finance & Comptabilité",
    icon: Landmark,
    terms: ["finance", "comptab", "audit", "contrôle de gestion", "banque"],
  },
  {
    key: "ressources-humaines",
    label: "Ressources humaines",
    icon: Users,
    terms: ["ressources humaines", "rh", "recrutement", "paie", "talent"],
  },
];

export const DUREES = [
  { key: "1-2", label: "1 à 2 mois", min: 1, max: 2 },
  { key: "3-4", label: "3 à 4 mois", min: 3, max: 4 },
  { key: "5-6", label: "5 à 6 mois", min: 5, max: 6 },
  {
    key: "fin-etudes",
    label: "Stage de fin d'études",
    terms: ["fin d'études", "pfe", "projet de fin"],
  },
  { key: "alternance", label: "Alternance", terms: ["alternance", "apprentissage"] },
];

export const MODES = [
  { key: "sur-site", label: "Sur site", terms: ["sur site", "présentiel", "sur place", "en entreprise"] },
  { key: "teletravail", label: "Télétravail", terms: ["télétravail", "remote", "à distance"] },
  { key: "hybride", label: "Hybride", terms: ["hybride"] },
];

export const TRIS = [
  { key: "recent", label: "Plus récentes" },
  { key: "limite", label: "Date limite proche" },
  { key: "duree-asc", label: "Durée croissante" },
  { key: "duree-desc", label: "Durée décroissante" },
];

export const findOption = (options, key) => options.find((o) => o.key === key) || null;

/* ------------------------- Filtrage (côté navigateur) ------------------------- */

// Insensible à la casse et aux accents
export const normalize = (text) =>
  String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Un mot-clé correspond s'il commence un mot du texte : « web » trouve « webmaster »
// mais « ui » ne trouve pas « suivi ».
const contientUn = (texteNormalise, termes) =>
  termes.some((terme) =>
    new RegExp(`(^|[^a-z0-9])${escapeRegExp(normalize(terme))}`).test(texteNormalise)
  );

const CHAMPS = [
  "titre",
  "entreprise_nom",
  "ville",
  "domaine",
  "categorie_nom",
  "competences_requises",
  "description",
];

export function filtrerOffres(offres, { q = "", categorie = "", domaine = "", duree = "", mode = "" }) {
  const mots = normalize(q).split(/\s+/).filter(Boolean);
  const optDomaine = findOption(DOMAINES, domaine);
  const optDuree = findOption(DUREES, duree);
  const optMode = findOption(MODES, mode);

  return offres.filter((offre) => {
    if (categorie && offre.categorie_nom !== categorie) return false;

    const texte = normalize(CHAMPS.map((champ) => offre[champ] ?? "").join(" "));
    if (mots.some((mot) => !texte.includes(mot))) return false;
    if (optDomaine && !contientUn(texte, optDomaine.terms)) return false;
    if (optMode && !contientUn(texte, optMode.terms)) return false;

    if (optDuree) {
      if (optDuree.min !== undefined) {
        const mois = Number(offre.duree_mois);
        if (!(mois >= optDuree.min && mois <= optDuree.max)) return false;
      } else if (!contientUn(texte, optDuree.terms)) {
        return false;
      }
    }
    return true;
  });
}

export function trierOffres(offres, tri) {
  const copie = [...offres]; // « recent » : ordre de l'API (plus récentes d'abord)
  if (tri === "duree-asc") copie.sort((a, b) => a.duree_mois - b.duree_mois);
  else if (tri === "duree-desc") copie.sort((a, b) => b.duree_mois - a.duree_mois);
  else if (tri === "limite") {
    copie.sort((a, b) =>
      String(a.date_limite || "9999").localeCompare(String(b.date_limite || "9999"))
    );
  }
  return copie;
}