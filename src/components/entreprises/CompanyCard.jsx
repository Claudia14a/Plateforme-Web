import { MapPin, Briefcase, ArrowRight } from "lucide-react";

const DEFAULT_COLORS = ["#222468", "#0f766e"];

const getInitials = (name = "") =>
  String(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "?";

/** `onMore(company)` : ouvre la fiche détaillée de l'entreprise. */
export default function CompanyCard({ company, onMore }) {
  // Valeurs par défaut : une donnée manquante ne fait plus planter la page
  const {
    name = "Entreprise",
    sector = "",
    city = "",
    offers = 0,
    description = "",
    logo = "",
    colors = DEFAULT_COLORS,
  } = company ?? {};

  const [from, to] = Array.isArray(colors) && colors.length >= 2 ? colors : DEFAULT_COLORS;

  return (
    <article className="company-card">
      <div className="company-card__top">
        <span
          className="company-card__logo"
          aria-hidden="true"
          style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
        >
          {logo ? (
            <img
              src={logo}
              alt=""
              style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }}
            />
          ) : (
            getInitials(name)
          )}
        </span>
        <div className="company-card__identity">
          <h3 className="company-card__name">{name}</h3>
          {sector && <span className="company-card__sector">{sector}</span>}
        </div>
      </div>

      <p className="company-card__description">{description}</p>

      <ul className="company-card__meta">
        {city && (
          <li>
            <MapPin size={16} aria-hidden="true" />
            <span>{city}</span>
          </li>
        )}
        <li>
          <Briefcase size={16} aria-hidden="true" />
          <span>{`${offers} offre${offers > 1 ? "s" : ""} de stage`}</span>
        </li>
      </ul>

      <button
        type="button"
        className="company-card__link company-card__link--button"
        onClick={() => onMore?.(company)}
        aria-label={`En savoir plus sur ${name}`}
      >
        En savoir plus
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </article>
  );
}