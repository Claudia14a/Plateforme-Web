import { Code, Megaphone, Palette, Database, Landmark } from "lucide-react";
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
}) {
  return (
    <section className="domains" aria-labelledby="domains-title">
      <div className="domains__container">
        {/* En-tête : titre */}
        <div className="domains__header">
          <h2 id="domains-title" className="domains__heading">
            {heading}
          </h2>
        </div>

        {/* Un seul row : 5 colonnes alignées horizontalement */}
        <ul className="domains__row">
          {DOMAINS.map(({ icon: Icon, label }) => (
            <li key={label} className="domains__col">
              <div className="domains__card">
                {/* Icône en haut */}
                <span className="domains__icon">
                  <Icon size={28} aria-hidden="true" />
                </span>
                {/* Sous-titre en dessous */}
                <span className="domains__label">{label}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}