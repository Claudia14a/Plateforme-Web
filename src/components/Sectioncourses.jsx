import { ArrowRight, ArrowUpRight } from "lucide-react";
import imgCourse1 from '../assets/courses-1.jpg'
import imgCourse2 from '../assets/courses-2.jpg'
import imgCourse3 from '../assets/courses-3.jpg'
import imgCourse4 from '../assets/courses-4.jpg'
import "../styles/SectionCourses.css";

const COURSES = [
  {
    id: 1,
    title: "Développement Web",
    text: "24 offres de stage",
    image: imgCourse1,
    fallback: "#4f46e5",
  },
  {
    id: 2,
    title: "Marketing digital",
    text: "18 offres de stage",
    image: imgCourse2,
    fallback: "#db2777",
  },
  {
    id: 3,
    title: "Design graphique",
    text: "12 offres de stage",
    image: imgCourse3,
    fallback: "#ea580c",
  },
  {
    id: 4,
    title: "Gestion de projet",
    text: "15 offres de stage",
    image: imgCourse4,
    fallback: "#0d9488",
  },
];

export default function SectionCourses({
  heading = "Offres de stage populaires",
  viewAllLabel = "Voir tout",
  onViewAll = () => {},
  onCourseClick = () => {},
}) {
  return (
    <section
      id="offre-de-stage"
      className="courses"
      aria-labelledby="courses-title"
    >
      <div className="courses__container">
        {/* En-tête : titre à gauche, "Voir tout" à droite */}
        <div className="courses__header">
          <h2 id="courses-title" className="courses__heading">
            {heading}
          </h2>
          <button type="button" className="courses__viewall" onClick={onViewAll}>
            {viewAllLabel}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Row : 4 colonnes alignées horizontalement */}
        <ul className="courses__row">
          {COURSES.map((course) => (
            <li
              key={course.id}
              className="courses__card"
              style={{
                backgroundColor: course.fallback,
                backgroundImage: `url(${course.image})`,
              }}
            >
              <div className="courses__body">
                <h3 className="courses__title">{course.title}</h3>
                <p className="courses__text">{course.text}</p>
              </div>
              <button
                type="button"
                className="courses__icon-btn"
                onClick={() => onCourseClick(course)}
                aria-label={`Voir ${course.title}`}
              >
                <ArrowUpRight size={20} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}