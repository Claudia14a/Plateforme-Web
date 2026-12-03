import { UserPlus, Search, Send, Trophy } from "lucide-react";
import "../styles/SectionSteps.css";

const STEPS = [
  {
    icon: UserPlus,
    title: "Cours en diret",
    text: "Participez à des cours en direct.",
  },
  {
    icon: Search,
    title: "Travaux pratique.",
    text: "Entraînez-vous et améliorez-vous.",
  },
  {
    icon: Send,
    title: "Certificats",
    text: "Obtenez et valorisez.",
  },
  {
    icon: Trophy,
    title: "Communauté",
    text: "Connectez-vous et apprenez ensemble.",
  },
];

export default function SectionSteps() {
  return (
    <section className="steps" aria-label="Comment ça marche">
      <div className="steps__container">
        {/* Un seul row : 4 colonnes alignées horizontalement, sans espace entre elles */}
        <ul className="steps__row">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="steps__col">
              {/* Icône en haut */}
              <span className="steps__icon">
                <Icon size={28} aria-hidden="true" />
              </span>

              {/* Titre + sous-titre en dessous */}
              <h3 className="steps__title">{title}</h3>
              <p className="steps__text">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}