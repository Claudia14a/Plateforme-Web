import {
  Laptop,
  Megaphone,
  Landmark,
  HeartPulse,
  Palette,
  ChevronRight,
} from "lucide-react";
import "../styles/SectionCategories.css";

const CATEGORIES = [
  { icon: Laptop, title: "Informatique", text: "120 offres" },
  { icon: Megaphone, title: "Marketing", text: "85 offres" },
  { icon: Landmark, title: "Finance", text: "64 offres" },
  { icon: HeartPulse, title: "Santé", text: "47 offres" },
  { icon: Palette, title: "Design", text: "58 offres" },
];

export default function SectionCategories({
  heading = "Top categories",
  viewAllLabel = "View all",
  onViewAll = () => {},
  onSelect = () => {},
}) {
  return (
    <section className="categories" aria-labelledby="categories-title">
      <div className="categories__container">
        {/* En-tête : titre à gauche, "View all" tout à droite */}
        <div className="categories__header">
          <h2 id="categories-title" className="categories__heading">
            {heading}
          </h2>
          <button
            type="button"
            className="categories__viewall"
            onClick={onViewAll}
          >
            {viewAllLabel}
          </button>
        </div>

        {/* Row : 5 colonnes alignées horizontalement */}
        <ul className="categories__row">
          {CATEGORIES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="categories__col categories__card">
              <span className="categories__icon">
                <Icon size={22} aria-hidden="true" />
              </span>

              <div className="categories__body">
                <h3 className="categories__title">{title}</h3>
                <p className="categories__text">{text}</p>
              </div>

              <button
                type="button"
                className="categories__btn"
                onClick={() => onSelect(title)}
                aria-label={`Voir la catégorie ${title}`}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}