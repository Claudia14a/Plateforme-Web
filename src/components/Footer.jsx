import { Mail, Phone, MapPin } from "lucide-react";
import logo from "../assets/logo.svg"; // le même logo que la Navbar
import "../styles/Footer.css";

const NAVIGATION = [
  { label: "Accueil", href: "#accueil" },
  { label: "Offre de stage", href: "#offre-de-stage" },
  { label: "Entreprise", href: "#entreprise" },
  { label: "Nos profils", href: "#nos-profil" },
  { label: "Publicité", href: "#publiciter" },
  { label: "Contact", href: "#contact" },
];

const SERVICES = [
  { label: "Recherche de stage", href: "#" },
  { label: "Publication d'offres", href: "#" },
  { label: "Accompagnement CV", href: "#" },
  { label: "Formations", href: "#" },
  { label: "Espace entreprise", href: "#" },
];

const HELP = [
  { label: "Centre d'aide", href: "#" },
  { label: "Questions fréquentes", href: "#" },
  { label: "Conditions d'utilisation", href: "#" },
  { label: "Politique de confidentialité", href: "#" },
  { label: "Signaler un problème", href: "#" },
];

export default function Footer({
  description = "NavikX rapproche les étudiants et les entreprises : trouvez le stage qui vous correspond et lancez votre carrière en toute confiance.",
  email = "marieclaudiarabaosoa@gmail.com",
  phone = "*261349876711",
  address = "Lot 0204BH0021 Cité Amborovy, Mahajanga I, MADAGASCAR",
}) {
  return (
    <footer id="contact" className="footer">
      <div className="footer__container">
        {/* Un seul row : 5 colonnes alignées horizontalement */}
        <div className="footer__row">
          {/* Colonne 1 : description de la plateforme */}
          <div className="footer__col footer__col--about">
            <a href="/" className="footer__logo" aria-label="Accueil">
              <img src={logo} alt="NavikX" className="footer__logo-img" />
            </a>
            <p className="footer__description">{description}</p>
          </div>

          {/* Colonne 2 : navigation */}
          <nav className="footer__col" aria-label="Navigation">
            <h3 className="footer__heading">Navigation</h3>
            <ul className="footer__list">
              {NAVIGATION.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} className="footer__link">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Colonne 3 : services */}
          <nav className="footer__col" aria-label="Services">
            <h3 className="footer__heading">Services</h3>
            <ul className="footer__list">
              {SERVICES.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} className="footer__link">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Colonne 4 : aide */}
          <nav className="footer__col" aria-label="Aide">
            <h3 className="footer__heading">Aide</h3>
            <ul className="footer__list">
              {HELP.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} className="footer__link">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Colonne 5 : contact */}
          <div className="footer__col">
            <h3 className="footer__heading">Contact</h3>
            <ul className="footer__list footer__list--contact">
              <li>
                <Mail size={18} aria-hidden="true" />
                <a href={`mailto:${email}`} className="footer__link">
                  {email}
                </a>
              </li>
              <li>
                <Phone size={18} aria-hidden="true" />
                <a href={`tel:${phone.replace(/\s/g, "")}`} className="footer__link">
                  {phone}
                </a>
              </li>
              <li>
                <MapPin size={18} aria-hidden="true" />
                <span>{address}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Barre du bas */}
        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} NavikX. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}