import {
  Megaphone,
  ArrowRight,
  MapPin,
  Clock,
  TrendingUp,
  Eye,
} from "lucide-react";
import "../../styles/publiciter/PubHero.css";

const DEFAULT_STATS = [
  { value: "50K+", label: "Visiteurs par mois" },
  { value: "10K+", label: "Étudiants inscrits" },
  { value: "85 %", label: "Public de 18 à 26 ans" },
];

/**
 * Hero publicitaire pour les offres de stage.
 * Tous les textes et liens se règlent par props ; aucune image requise.
 */
export default function PubHero({
  eyebrow = "Publicité · Offres de stage",
  title = "Boostez la visibilité de vos",
  highlight = "offres de stage",
  text = "Touchez des milliers d'étudiants et de jeunes diplômés au moment où ils cherchent leur stage : plusieurs formats, des résultats mesurables.",
  primaryCta = { label: "Annoncer mon offre", href: "#devis" },
  secondaryCta = { label: "Voir les formules", href: "#formules" },
  stats = DEFAULT_STATS,
}) {
  return (
    <header className="ph" aria-labelledby="ph-title">
      <div className="ph__container">
        <div className="ph__grid">
          {/* Colonne texte */}
          <div className="ph__content">
            <p className="ph__eyebrow">
              <Megaphone size={16} aria-hidden="true" />
              <span>{eyebrow}</span>
            </p>

            <h1 id="ph-title" className="ph__title">
              {title} <span>{highlight}</span>
            </h1>

            <p className="ph__text">{text}</p>

            <div className="ph__actions">
              <a href={primaryCta.href} className="ph__btn ph__btn--primary">
                {primaryCta.label}
                <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a href={secondaryCta.href} className="ph__btn ph__btn--outline">
                {secondaryCta.label}
              </a>
            </div>

            {stats.length > 0 && (
              <ul className="ph__stats" aria-label="Chiffres clés">
                {stats.map(({ value, label }) => (
                  <li key={label} className="ph__stat">
                    <span className="ph__stat-value">{value}</span>
                    <span className="ph__stat-label">{label}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Aperçu visuel d'une annonce (décoratif) */}
          <div className="ph__visual" aria-hidden="true">
            <div className="ph-ad">
              <div className="ph-ad__top">
                <span className="ph-ad__logo">TN</span>
                <div className="ph-ad__company">
                  <p className="ph-ad__name">TechNova</p>
                  <p className="ph-ad__sector">Technologie</p>
                </div>
                <span className="ph-ad__badge">Sponsorisé</span>
              </div>

              <p className="ph-ad__title">Stage – Développeur Web</p>

              <ul className="ph-ad__meta">
                <li>
                  <MapPin size={15} />
                  <span>Lyon</span>
                </li>
                <li>
                  <Clock size={15} />
                  <span>4 mois</span>
                </li>
              </ul>

              <ul className="ph-ad__tags">
                <li>React</li>
                <li>Node.js</li>
                <li>Git</li>
              </ul>

              <div className="ph-ad__cta">Postuler</div>
            </div>

            <div className="ph-float ph-float--top">
              <span className="ph-float__icon">
                <TrendingUp size={18} />
              </span>
              <div>
                <p className="ph-float__value">+248</p>
                <p className="ph-float__label">candidatures ce mois-ci</p>
              </div>
            </div>

            <div className="ph-float ph-float--bottom">
              <span className="ph-float__icon">
                <Eye size={18} />
              </span>
              <div>
                <p className="ph-float__value">12,4K</p>
                <p className="ph-float__label">vues de votre offre</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}