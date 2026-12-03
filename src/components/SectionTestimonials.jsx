import { ArrowRight, Quote } from "lucide-react";
import "../styles/SectionTestimonials.css";

// Charge automatiquement les photos présentes dans src/assets/ :
// testimonial-1.png, testimonial-2.jpg, etc. (png, jpg, jpeg, webp ou svg).
// Si un fichier est absent, il n'y a AUCUNE erreur : un dégradé s'affiche.
const photoFiles = import.meta.glob(
  "../assets/testimonial-*.{png,jpg,jpeg,webp,svg}",
  { eager: true, import: "default" }
);

const photoFor = (n) => {
  const key = Object.keys(photoFiles).find((k) => k.includes(`testimonial-${n}.`));
  return key ? photoFiles[key] : null;
};

const background = (photo, colors) => {
  const gradient = `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`;
  return photo ? `url(${photo}), ${gradient}` : gradient;
};

const TESTIMONIALS = [
  {
    id: 1,
    text: "Grâce à la plateforme, j'ai trouvé mon stage en moins de deux semaines. Les offres sont claires et les candidatures très simples à envoyer.",
    name: "Léa Dubois",
    school: "Université de Lyon",
    colors: ["#222468", "#0f766e"],
  },
  {
    id: 2,
    text: "Nous avons recruté plusieurs stagiaires motivés et bien orientés. La qualité des profils et la rapidité du processus nous ont convaincus.",
    name: "Marc Lefèvre",
    school: "Directeur RH, TechNova",
    colors: ["#12304a", "#6d28d9"],
  },
  {
    id: 3,
    text: "L'accompagnement m'a aidé à améliorer mon CV et à préparer mes entretiens. Je recommande cette plateforme à tous les étudiants.",
    name: "Sofia Alami",
    school: "Université Cadi Ayyad",
    colors: ["#7c2d12", "#222468"],
  },
];

export default function SectionTestimonials({
  heading = "Témoignages de nos étudiants",
  viewAllLabel = "View all",
  onViewAll = () => {},
}) {
  return (
    <section className="testimonials" aria-labelledby="testimonials-title">
      <div className="testimonials__container">
        {/* En-tête : titre à gauche, "View all" à droite */}
        <div className="testimonials__header">
          <h2 id="testimonials-title" className="testimonials__heading">
            {heading}
          </h2>
          <button
            type="button"
            className="testimonials__viewall"
            onClick={onViewAll}
          >
            {viewAllLabel}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Row : 3 colonnes alignées horizontalement */}
        <ul className="testimonials__row">
          {TESTIMONIALS.map(({ id, text, name, school, colors }) => (
            <li key={id} className="testimonials__card">
              <Quote
                className="testimonials__quote-icon"
                size={28}
                aria-hidden="true"
              />

              {/* Sous-titre : l'avis */}
              <p className="testimonials__text">{text}</p>

              {/* Photo ronde + nom, prénom et établissement à droite */}
              <div className="testimonials__author">
                <span
                  className="testimonials__avatar"
                  aria-hidden="true"
                  style={{ backgroundImage: background(photoFor(id), colors) }}
                />
                <div className="testimonials__identity">
                  <p className="testimonials__name">{name}</p>
                  <p className="testimonials__school">{school}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}