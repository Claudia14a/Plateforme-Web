import {
  Clock,
  Percent,
  Unlock,
  FileText,
  Headphones,
} from "lucide-react";
import offerImage from "../assets/offer.jpg"; // remplacez par votre image
import "../styles/SectionOffer.css";

const PERKS = [
  {
    icon: Percent,
    title: "30 % ",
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
  label = "Offre à durée limitée",
  title = "Votre premier stage, avec 30 % de réduction",
  subtitle = "Profitez de l'offre de lancement et accédez à toutes les offres, aux profils et aux outils d'accompagnement.",
  badgeValue = "30 %",
  badgeLabel = "de réduction",
}) {
  return (
    <section className="offer" aria-labelledby="offer-title">
      <div className="offer__container">
        {/* Étiquette de la section */}
        <p className="offer__label">
          <Clock size={16} aria-hidden="true" />
          <span>{label}</span>
        </p>

        <div className="offer__row">
          {/* Colonne gauche : titre, sous-titre, cards */}
          <div className="offer__col offer__col--content">
            <div className="offer__header">
              <h2 id="offer-title" className="offer__title">
                {title}
              </h2>
              <p className="offer__subtitle">{subtitle}</p>
            </div>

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

          {/* Colonne droite : image + badge */}
          <div className="offer__col offer__col--image">
            <div className="offer__media">
              <img
                src={offerImage}
                alt="Offre de lancement pour les stagiaires"
                className="offer__img"
                loading="lazy"
                decoding="async"
              />
              <div className="offer__badge" aria-hidden="true">
                <span className="offer__badge-value">{badgeValue}</span>
                <span className="offer__badge-label">{badgeLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}