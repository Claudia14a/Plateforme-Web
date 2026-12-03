import "../styles/SectionShowcase.css";

// La capture d'écran se place dans public/images/laptop.jpg (aucun import :
// pas d'erreur Vite si le fichier est absent, un dégradé s'affiche à la place).
const screenshot = `${import.meta.env.BASE_URL}images/laptop.jpg`;

export default function SectionShowcase({
  title = "Suivez toutes vos candidatures en un seul endroit",
  subtitle = "Gérez vos offres, vos messages et vos entretiens depuis un tableau de bord simple, accessible sur ordinateur comme sur mobile.",
  ctaLabel = "Get Started",
  onCtaClick = () => {},
}) {
  return (
    <section className="showcase" aria-labelledby="showcase-title">
      <div className="showcase__container">
        {/* Row : 2 colonnes alignées horizontalement */}
        <div className="showcase__row">
          {/* Colonne gauche : titre, sous-titre, bouton */}
          <div className="showcase__col showcase__col--content">
            <h2 id="showcase-title" className="showcase__title">
              {title}
            </h2>
            <p className="showcase__subtitle">{subtitle}</p>
            <button type="button" className="showcase__btn" onClick={onCtaClick}>
              {ctaLabel}
            </button>
          </div>

          {/* Colonne droite : image dans un écran d'ordinateur portable */}
          <div className="showcase__col showcase__col--device">
            <div className="showcase__laptop">
              <div className="showcase__screen">
                <div
                  className="showcase__display"
                  role="img"
                  aria-label="Aperçu du tableau de bord sur ordinateur portable"
                  style={{
                    backgroundImage: `url(${screenshot}), linear-gradient(135deg, #222468, #0f766e)`,
                  }}
                />
              </div>
              <div className="showcase__base" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}