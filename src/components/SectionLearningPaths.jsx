import { Code, Megaphone, Palette, Database } from "lucide-react";
import "../styles/SectionLearningPaths.css";
import pathimg1 from '../assets/paths-1.jpg'
import pathimg2 from '../assets/paths-2.jpg'
import pathimg3 from '../assets/paths-3.jpg'
import pathimg4 from '../assets/paths-4.jpg'


const PATHS = [
  {
    id: 1,
    image: pathimg1,
    colors: ["#222468", "#0f766e"], // dégradé affiché si l'image est absente
    icon: Code,
    title: "Développement Web",
    text: "12 modules • 3 mois",
  },
  {
    id: 2,
    image: pathimg2,
    colors: ["#12304a", "#6d28d9"],
    icon: Megaphone,
    title: "Marketing digital",
    text: "10 modules • 2 mois",
  },
  {
    id: 3,
    image: pathimg3,
    colors: ["#7c2d12", "#222468"],
    icon: Palette,
    title: "Design graphique",
    text: "8 modules • 2 mois",
  },
  {
    id: 4,
    image: pathimg4,
    colors: ["#0f766e", "#12304a"],
    icon: Database,
    title: "Data & Analyse",
    text: "14 modules • 4 mois",
  },
];

export default function SectionLearningPaths({
  heading = "POPULAR LEARNING PATHS",
}) {
  return (
    <section className="paths" aria-labelledby="paths-title">
      <div className="paths__container">
        <h2 id="paths-title" className="paths__heading">
          {heading}
        </h2>

        {/* Un seul row : 4 colonnes alignées horizontalement, avec un espace entre elles */}
        <ul className="paths__row">
          {PATHS.map(({ id, image, colors, icon: Icon, title, text }) => (
            <li key={id} className="paths__card">
              {/* Image (avec dégradé de secours) */}
              <div
                className="paths__media"
                aria-hidden="true"
                style={{
                  backgroundImage: `url(${image}), linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
                }}
              />

              {/* Icône au milieu, avant le titre */}
              <span className="paths__icon">
                <Icon size={26} aria-hidden="true" />
              </span>

              {/* Titre + sous-titre en dessous */}
              <div className="paths__body">
                <h3 className="paths__title">{title}</h3>
                <p className="paths__text">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}