import { MapPin, Clock, CalendarDays, Tag, ArrowRight } from "lucide-react";

const DEFAULT_COLORS = ["#222468", "#0f766e"];

const getInitials = (name = "") =>
  String(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "?";

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
};

/** Carte d'une offre de stage (GET /offres/offres/). `onApply(offre)` : clic sur « Postuler ». */
export default function OfferCard({ offre, onApply }) {
  const {
    titre = "Offre de stage",
    entreprise_nom: entreprise = "",
    categorie_nom: categorie = "",
    description = "",
    ville = "",
    duree_mois: duree,
    date_limite: dateLimite,
    colors = DEFAULT_COLORS,
  } = offre ?? {};

  const [from, to] = Array.isArray(colors) && colors.length >= 2 ? colors : DEFAULT_COLORS;
  const limite = formatDate(dateLimite);

  return (
    <article className="company-card">
      <div className="company-card__top">
        <span
          className="company-card__logo"
          aria-hidden="true"
          style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
        >
          {getInitials(entreprise)}
        </span>
        <div className="company-card__identity">
          <h3 className="company-card__name">{titre}</h3>
          {entreprise && <span className="company-card__sector">{entreprise}</span>}
        </div>
      </div>

      <p className="company-card__description">{description}</p>

      <ul className="company-card__meta">
        {ville && (
          <li>
            <MapPin size={16} aria-hidden="true" />
            <span>{ville}</span>
          </li>
        )}
        {duree && (
          <li>
            <Clock size={16} aria-hidden="true" />
            <span>{`${duree} mois`}</span>
          </li>
        )}
        {categorie && (
          <li>
            <Tag size={16} aria-hidden="true" />
            <span>{categorie}</span>
          </li>
        )}
        {limite && (
          <li>
            <CalendarDays size={16} aria-hidden="true" />
            <span>{`Avant le ${limite}`}</span>
          </li>
        )}
      </ul>

      <button
        type="button"
        className="company-card__link company-card__link--button"
        onClick={() => onApply?.(offre)}
        aria-label={`Postuler à l'offre ${titre}`}
      >
        Postuler
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </article>
  );
}