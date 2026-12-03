import { Briefcase, Building2, ClipboardCheck } from "lucide-react";
import "../styles/SectionFeatures.css";

const ITEMS = [
  {
    icon: Briefcase,
    title: "Offres de stage",
    text: "De nouvelles offres publiées chaque semaine.",
  },
  {
    icon: Building2,
    title: "Entreprises partenaires",
    text: "Des recruteurs de confiance dans tous les secteurs.",
  },
  {
    icon: ClipboardCheck,
    title: "Candidature rapide",
    text: "Postulez en quelques clics, suivez vos réponses.",
  },
];

export default function SectionFeatures({
  ctaLabel = "Search Courses",
  onCtaClick = () => {},
}) {
  return (
    <section className="features" aria-label="Nos points forts">
      <div className="features__container">
        <div className="features__row">
          {/* 3 colonnes : icône à gauche, titre + sous-titre à côté */}
          {ITEMS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="features__col features__card">
              <span className="features__icon">
                <Icon size={24} aria-hidden="true" />
              </span>
              <div className="features__body">
                <h3 className="features__title">{title}</h3>
                <p className="features__text">{text}</p>
              </div>
            </div>
          ))}

          {/* Bouton à droite */}
          <div className="features__action">
            <button type="button" className="features__btn" onClick={onCtaClick}>
              {ctaLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}