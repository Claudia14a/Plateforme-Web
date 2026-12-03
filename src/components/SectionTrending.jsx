import { ArrowRight } from "lucide-react";
import "../styles/SectionTrending.css";
import tredingimg1 from '../assets/trending-1.png'
import tredingimg2 from '../assets/trending-2.png'
import tredingimg3 from '../assets/trending-3.png'
import tredingimg4 from '../assets/trending-4.png'

const COURSES = [
  {
    id: 1,
    image: tredingimg1,
    colors: ["#222468", "#0f766e"],
    title: "Développement Web",
    text: "Créez des sites et applications modernes avec React.",
  },
  {
    id: 2,
    image: tredingimg2,
    colors: ["#12304a", "#6d28d9"],
    title: "Marketing digital",
    text: "Maîtrisez les réseaux sociaux, le SEO et la publicité en ligne.",
  },
  {
    id: 3,
    image: tredingimg3,
    colors: ["#7c2d12", "#222468"],
    title: "Design graphique",
    text: "Concevez des identités visuelles et des interfaces soignées.",
  },
  {
    id: 4,
    image: tredingimg4,
    colors: ["#0f766e", "#12304a"],
    title: "Data & Analyse",
    text: "Transformez les données en décisions grâce à l'analyse.",
  },
];

export default function SectionTrending({
  heading = "Trending Courses",
  viewAllLabel = "View all",
  onViewAll = () => {},
}) {
  return (
    <section className="trending" aria-labelledby="trending-title">
      <div className="trending__container">
        {/* En-tête : titre à gauche, "View all" à droite */}
        <div className="trending__header">
          <h2 id="trending-title" className="trending__heading">
            {heading}
          </h2>
          <button type="button" className="trending__viewall" onClick={onViewAll}>
            {viewAllLabel}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Row : 4 colonnes alignées horizontalement */}
        <ul className="trending__row">
          {COURSES.map(({ id, image, colors, title, text }) => (
            <li
              key={id}
              className="trending__card"
              style={{
                backgroundImage: `url(${image}), linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
              }}
            >
              <div className="trending__body">
                <h3 className="trending__title">{title}</h3>
                <p className="trending__text">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}