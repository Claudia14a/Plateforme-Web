import { Code, Megaphone, Palette, Database, Landmark, ArrowRight } from "lucide-react";
import "../styles/SectionDomains.css";


const DOMAINS = [
  { icon: Code, label: "Développement" },
  { icon: Megaphone, label: "Marketing" },
  { icon: Palette, label: "Design" },
  { icon: Database, label: "Data & Analyse" },
  { icon: Landmark, label: "Finance" },
];

export default function SectionDomains({
  heading = "Explore Domains",
  viewAllLabel = "View all",
  onViewAll = () => {},
  onDomainClick = () => {},
}) {
  return (
    <section className="domains" aria-labelledby="domains-title">
      <div className="domains__container">
        {/* En-tête : titre à gauche, "View all" à droite */}
        <div className="domains__header">
          <h2 id="domains-title" className="domains__heading">
            {heading}
          </h2>
          <button type="button" className="domains__viewall" onClick={onViewAll}>
            {viewAllLabel}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Un seul row : 5 colonnes alignées horizontalement */}
        <ul className="domains__row">
          {DOMAINS.map(({ icon: Icon, label }) => (
            <li key={label} className="domains__col">
              <button
                type="button"
                className="domains__card"
                onClick={() => onDomainClick(label)}
              >
                {/* Icône en haut */}
                <span className="domains__icon">
                  <Icon size={28} aria-hidden="true" />
                </span>
                {/* Sous-titre en dessous */}
                <span className="domains__label">{label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}