import { BadgeCheck, Users, Rocket } from "lucide-react";
import heroImage from "../assets/hero.png";
import "../styles/SectionHero.css";

const FEATURES = [
  {
    icon: BadgeCheck,
    title: "Offres vérifiées",
    text: "Des stages publiés par des entreprises contrôlées.",
  },
  {
    icon: Users,
    title: "Profils qualifiés",
    text: "Des candidats motivés, prêts à se former.",
  },
  {
    icon: Rocket,
    title: "Lancez votre carrière",
    text: "Un accompagnement du CV jusqu'à l'embauche.",
  },
];

export default function SectionHero({
  titleStart = "Trouvez le stage",
  titleHighlight = "qui lance votre carrière",
  subtitle = "Connectez-vous aux entreprises qui recrutent et passez de la formation à l'expérience professionnelle.",
  ctaLabel = "Explore Courses",
  onCtaClick = () => {},
}) {
  return (
    <section id="accueil" className="hero" aria-labelledby="hero-title">
      <div className="hero__container">
        <div className="hero__row">
          {/* Colonne gauche : titre, sous-titre, bouton */}
          <div className="hero__col hero__col--content">
            <h1 id="hero-title" className="hero__title">
              {titleStart}{" "}
              <span className="hero__title-accent">{titleHighlight}</span>
            </h1>
            <p className="hero__subtitle">{subtitle}</p>
            <button type="button" className="hero__btn" onClick={onCtaClick}>
              {ctaLabel}
            </button>
          </div>

          {/* Colonne centrale : image */}
          <div className="hero__col hero__col--image">
            <img
              src={heroImage}
              alt="Illustration de la plateforme de stages"
              className="hero__img"
            />
          </div>

          {/* Colonne droite : 3 cards verticales */}
          <div className="hero__col hero__col--cards">
            <ul className="hero__cards">
              {FEATURES.map(({ icon: Icon, title: cardTitle, text }) => (
                <li key={cardTitle} className="hero__card">
                  <span className="hero__card-icon">
                    <Icon size={24} aria-hidden="true" />
                  </span>
                  <div className="hero__card-body">
                    <h3 className="hero__card-title">{cardTitle}</h3>
                    <p className="hero__card-text">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}