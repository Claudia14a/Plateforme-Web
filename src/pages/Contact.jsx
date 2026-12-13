import { Check } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import MessageForm from "../components/MessageForm";
import { CONTACT_INFO } from "../data/Contact";
import "../styles/Contact.css";

const PROMISES = [
  "Une réponse personnalisée sous 24 heures ouvrées",
  "Une équipe à l'écoute des étudiants et des entreprises",
  "Vos données restent confidentielles",
];

export default function Contact() {
  return (
    <>
      <Navbar />

      <main className="ct">
        {/* En-tête */}
        <header className="ct-hero">
          <div className="ct-container">
            <p className="ct-hero__eyebrow">Contact</p>
            <h1 className="ct-hero__title">
              Une question ? <span>Écrivez-nous</span>
            </h1>
            <p className="ct-hero__text">
              Étudiant, entreprise ou partenaire : notre équipe vous répond
              avec plaisir et vous accompagne dans vos démarches.
            </p>
          </div>
        </header>

        {/* Coordonnées */}
        <section className="ct-info" aria-label="Nos coordonnées">
          <div className="ct-container">
            <ul className="ct-info__grid">
              {CONTACT_INFO.map(({ icon: Icon, title, value, href, hint }) => (
                <li key={title} className="ct-info__card">
                  <span className="ct-info__icon">
                    <Icon size={24} aria-hidden="true" />
                  </span>
                  <h2 className="ct-info__title">{title}</h2>
                  {href ? (
                    <a href={href} className="ct-info__value">
                      {value}
                    </a>
                  ) : (
                    <p className="ct-info__value">{value}</p>
                  )}
                  <p className="ct-info__hint">{hint}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Formulaire */}
        <section className="ct-body" aria-labelledby="ct-form-title">
          <div className="ct-container ct-body__grid">
            <div className="ct-body__intro">
              <h2 id="ct-form-title" className="ct-heading">
                Envoyez-nous un message
              </h2>
              <p className="ct-body__text">
                Remplissez le formulaire : nous reviendrons vers vous au plus
                vite avec une réponse adaptée à votre situation.
              </p>
              <ul className="ct-body__promises">
                {PROMISES.map((promise) => (
                  <li key={promise}>
                    <Check size={18} aria-hidden="true" />
                    <span>{promise}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Branchez votre API avec la prop onSubmit={(data) => ...} */}
            <MessageForm />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}