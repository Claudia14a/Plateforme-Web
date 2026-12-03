import { useId } from "react";
import { RotateCcw, Search } from "lucide-react";

/** Nombre d'offres affichées à la fois dans l'espace candidat (« Voir plus » ajoute la suite). */
export const OFFRES_PAGE = 8;

export const FILTRES_OFFRES_VIDES = { q: "", categorie: "", duree: "", tri: "recent" };

const DUREES = [
  { value: "", label: "Toutes les durées" },
  { value: "1-2", label: "1 à 2 mois", min: 1, max: 2 },
  { value: "3-4", label: "3 à 4 mois", min: 3, max: 4 },
  { value: "5-6", label: "5 à 6 mois", min: 5, max: 6 },
  { value: "7+", label: "Plus de 6 mois", min: 7, max: Infinity },
];

const TRIS = [
  { value: "recent", label: "Plus récentes" },
  { value: "limite", label: "Date limite proche" },
  { value: "duree-asc", label: "Durée croissante" },
  { value: "duree-desc", label: "Durée décroissante" },
];

// Recherche insensible à la casse et aux accents
const normalize = (text) =>
  String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const CHAMPS = ["titre", "entreprise_nom", "ville", "domaine", "categorie_nom", "competences_requises"];

export function filtresActifs(filtres) {
  return Boolean(filtres.q || filtres.categorie || filtres.duree || filtres.tri !== "recent");
}

/** Applique recherche, catégorie, durée et tri à la liste des offres ouvertes. */
export function filtrerOffresDashboard(offres, { q, categorie, duree, tri }) {
  const mots = normalize(q).split(/\s+/).filter(Boolean);
  const plage = DUREES.find((d) => d.value === duree && d.min !== undefined);

  const resultat = offres.filter((offre) => {
    if (categorie && offre.categorie_nom !== categorie) return false;
    if (plage) {
      const mois = Number(offre.duree_mois);
      if (!(mois >= plage.min && mois <= plage.max)) return false;
    }
    if (mots.length === 0) return true;
    const texte = normalize(CHAMPS.map((champ) => offre[champ] ?? "").join(" "));
    return mots.every((mot) => texte.includes(mot));
  });

  // « recent » : on garde l'ordre de l'API (plus récentes d'abord)
  if (tri === "limite") {
    resultat.sort((a, b) =>
      String(a.date_limite || "9999").localeCompare(String(b.date_limite || "9999"))
    );
  } else if (tri === "duree-asc") {
    resultat.sort((a, b) => a.duree_mois - b.duree_mois);
  } else if (tri === "duree-desc") {
    resultat.sort((a, b) => b.duree_mois - a.duree_mois);
  }
  return resultat;
}

/**
 * Barre de recherche et de filtres de la liste des offres.
 * `onChange(partiel)` reçoit les champs modifiés ; `onReset()` remet tout à zéro.
 */
export function OffresFilterBar({ filtres, categories, onChange, onReset }) {
  const searchId = useId();
  const catId = useId();
  const dureeId = useId();
  const triId = useId();

  return (
    <form
      className="dash-filterbar"
      role="search"
      aria-label="Filtrer les offres de stage"
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="dash-filterbar__search">
        <label htmlFor={searchId} className="dash-sr-only">
          Rechercher une offre
        </label>
        <Search size={18} aria-hidden="true" />
        <input
          id={searchId}
          type="search"
          value={filtres.q}
          onChange={(e) => onChange({ q: e.target.value })}
          placeholder="Poste, entreprise, ville ou compétence"
          autoComplete="off"
        />
      </div>

      <div className="dash-filterbar__field">
        <label htmlFor={catId}>Catégorie</label>
        <select id={catId} value={filtres.categorie} onChange={(e) => onChange({ categorie: e.target.value })}>
          <option value="">Toutes</option>
          {categories.map((categorie) => (
            <option key={categorie} value={categorie}>
              {categorie}
            </option>
          ))}
        </select>
      </div>

      <div className="dash-filterbar__field">
        <label htmlFor={dureeId}>Durée</label>
        <select id={dureeId} value={filtres.duree} onChange={(e) => onChange({ duree: e.target.value })}>
          {DUREES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="dash-filterbar__field">
        <label htmlFor={triId}>Trier par</label>
        <select id={triId} value={filtres.tri} onChange={(e) => onChange({ tri: e.target.value })}>
          {TRIS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="dash-btn dash-btn--sm dash-btn--ghost"
        onClick={onReset}
        disabled={!filtresActifs(filtres)}
      >
        <RotateCcw size={14} aria-hidden="true" />
        Réinitialiser
      </button>
    </form>
  );
}