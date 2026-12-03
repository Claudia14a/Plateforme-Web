import { ShieldCheck, Zap, Award, Headphones } from "lucide-react";
import "../styles/SectionHighlights.css";

const HIGHLIGHTS = [
  { icon: ShieldCheck, text: "Entreprises vérifiées et de confiance" },
  { icon: Zap, text: "Candidature envoyée en quelques clics" },
  { icon: Award, text: "Attestations reconnues par les employeurs" },
  { icon: Headphones, text: "Une équipe à votre écoute 7j/7" },
];

export default function SectionHighlights() {
  return (
    <section className="highlights" aria-label="Nos points forts">
      <div className="highlights__container">
        {/* Un seul row : 4 colonnes alignées horizontalement */}
        <ul className="highlights__row">
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <li key={text} className="highlights__col">
              {/* Card à gauche */}
              <span className="highlights__card">
                <Icon size={28} aria-hidden="true" />
              </span>

              {/* Sous-titre à droite de la card */}
              <p className="highlights__text">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}