import {
  ShieldCheck,
  Zap,
  GraduationCap,
  MessageCircle,
  Award,
} from "lucide-react";
import imageLarge from "../assets/why-1.jpg"; // remplacez par vos images
import imageSmall1 from "../assets/why-2.jpg";
import imageSmall2 from "../assets/why-3.jpg";
import "../styles/SectionWhyChoose.css";

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Entreprises vérifiées",
    text: "Chaque partenaire est contrôlé avant publication.",
  },
  {
    icon: Zap,
    title: "Candidature rapide",
    text: "Postulez en quelques clics avec votre profil.",
  },
  {
    icon: GraduationCap,
    title: "Offres adaptées",
    text: "Des stages alignés avec votre filière et votre niveau.",
  },
  {
    icon: MessageCircle,
    title: "Accompagnement",
    text: "Des conseils personnalisés, du CV à l'entretien.",
  },
  {
    icon: Award,
    title: "Réseau reconnu",
    text: "Une communauté d'étudiants et d'entreprises actives.",
  },
];

export default function SectionWhyChoose({
  title = "Pourquoi choisir NavikX ?",
  subtitle = "Une plateforme pensée pour connecter étudiants et entreprises, simplement et en toute confiance.",
  badgeLabel = "Entreprises vérifiées",
}) {
  return (
    <section className="why" aria-labelledby="why-title">
      <div className="why__container">
        <div className="why__row">
          {/* Colonne 1 : titre, sous-titre, puis les 5 cards */}
          <div className="why__col why__col--content">
            <h2 id="why-title" className="why__title">
              {title}
            </h2>
            <p className="why__subtitle">{subtitle}</p>

            <ul className="why__cards">
              {FEATURES.map(({ icon: Icon, title: cardTitle, text }) => (
                <li key={cardTitle} className="why__card">
                  <span className="why__card-icon">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <div className="why__card-body">
                    <h3 className="why__card-title">{cardTitle}</h3>
                    <p className="why__card-text">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Colonne 2 : vide */}
          <div className="why__col why__col--spacer" aria-hidden="true" />

          {/* Colonne 3 : mosaïque d'images */}
          <div className="why__col why__col--images">
            <div className="why__images">
              <img
                src={imageLarge}
                alt="Étudiants en stage"
                className="why__img why__img--lg"
                loading="lazy"
                decoding="async"
              />
              <img
                src={imageSmall1}
                alt="Entretien avec une entreprise"
                className="why__img why__img--sm1"
                loading="lazy"
                decoding="async"
              />
              <img
                src={imageSmall2}
                alt="Travail en équipe"
                className="why__img why__img--sm2"
                loading="lazy"
                decoding="async"
              />

              <div className="why__badge">
                <span className="why__badge-icon">
                  <ShieldCheck size={20} aria-hidden="true" />
                </span>
                <span className="why__badge-text">{badgeLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}