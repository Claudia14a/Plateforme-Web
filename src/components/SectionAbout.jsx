import "../styles/SectionAbout.css";
import aboutimg1 from '../assets/about-1.png'

export default function SectionAbout({
  title = "Une plateforme pensée pour votre avenir",
  subtitle = "NavikX rapproche les étudiants et les entreprises : trouvez le stage qui vous correspond, développez vos compétences et lancez votre carrière en toute confiance.",
  ctaLabel = "Learn More",
  onCtaClick = () => {},
}) {
  return (
    <section className="about" aria-labelledby="about-title">
      <div className="about__container">
        {/* Row : 2 colonnes alignées horizontalement */}
        <div className="about__row">
          {/* Colonne gauche : titre, sous-titre, bouton en bas du texte */}
          <div className="about__col about__col--content">
            <h2 id="about-title" className="about__title">
              {title}
            </h2>
            <p className="about__subtitle">{subtitle}</p>
            <button type="button" className="about__btn" onClick={onCtaClick}>
              {ctaLabel}
            </button>
          </div>

          {/* Colonne droite : une seule image */}
          <div className="about__col about__col--image">
            <div
              className="about__img"
              role="img"
              aria-label="Illustration de la plateforme"
              style={{
                backgroundImage: `url(${aboutimg1}), linear-gradient(135deg, #222468, #0f766e)`,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}