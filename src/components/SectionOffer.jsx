import {
  Clock,
  Percent,
  Unlock,
  FileText,
  Headphones,
  ArrowRight,
} from "lucide-react";
import offerImage from "../assets/offer.jpg"; // remplacez par votre image
import "../styles/SectionOffer.css";

const PERKS = [
  {
    icon: Percent,
    title: "30 % de réduction",
    text: "Sur votre première inscription",
  },
  {
    icon: Unlock,
    title: "Accès illimité",
    text: "À toutes les offres de stage",
  },
  {
    icon: FileText,
    title: "CV optimisé",
    text: "Modèles et conseils inclus",
  },
  {
    icon: Headphones,
    title: "Coaching dédié",
    text: "Un conseiller à votre écoute",
  },
];

export default function SectionOffer({
  label = "LIMITED TIME OFFER",
  title = "Votre premier stage, avec 30 % de réduction",
  subtitle = "Profitez de l'offre de lancement et accédez à toutes les offres, aux profils et aux outils d'accompagnement.",
  ctaLabel = "Claim Offer",
  onCtaClick = () => {},
}) {
  return (
    <section className="offer" aria-labelledby="offer-title">
      <div className="offer__container">
        {/* Étiquette de la section */}
        <p className="offer__label">
          <Clock size={16} aria-hidden="true" />
          <span>{label}</span>
        </p>

        {/* Un seul row : 3 colonnes alignées horizontalement */}
        <div className="offer__row">
          {/* Colonne 1 : titre, sous-titre, 4 cards */}
          <div className="offer__col offer__col--content">
            <h2 id="offer-title" className="offer__title">
              {title}
            </h2>
            <p className="offer__subtitle">{subtitle}</p>

            <ul className="offer__cards">
              {PERKS.map(({ icon: Icon, title: cardTitle, text }) => (
                <li key={cardTitle} className="offer__card">
                  <span className="offer__card-icon">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <div className="offer__card-body">
                    <h3 className="offer__card-title">{cardTitle}</h3>
                    <p className="offer__card-text">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Colonne 2 : bouton */}
          <div className="offer__col offer__col--action">
            <button type="button" className="offer__btn" onClick={onCtaClick}>
              {ctaLabel}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>

          {/* Colonne 3 : image */}
          <div className="offer__col offer__col--image">
            <img
              src={offerImage}
              alt="Offre de lancement pour les stagiaires"
              className="offer__img"
            />
          </div>
        </div>
      </div>
    </section>
  );
}