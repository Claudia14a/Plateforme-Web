import { MapPin, Phone, Globe, Briefcase } from "lucide-react";
import { colorsFor } from "../../utils/publicMappers";

const getInitials = (name = "") =>
  String(name)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase() || "?";

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
};

// Seuls http(s) sont acceptés pour un lien venant des données saisies par l'entreprise
const safeWebsite = (url) => (/^https?:\/\//i.test(url || "") ? url : "");

/**
 * Fiche détaillée d'une entreprise (contenu de la fenêtre « En savoir plus »).
 * `offers` : offres ouvertes de cette entreprise ; `onApply(offre)` : clic sur « Postuler ».
 */
export default function CompanyDetails({ company, offers, offersLoading, onApply, onClose }) {
  const { name, sector, description, logo, address, phone, website } = company;
  const [from, to] = company.colors || colorsFor(company.id);
  const url = safeWebsite(website);

  return (
    <>
      <div className="detail-head">
        <span
          className="detail-avatar"
          aria-hidden="true"
          style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
        >
          {logo ? <img src={logo} alt="" /> : getInitials(name)}
        </span>
        <div>
          <p className="detail-name">{name}</p>
          {sector && <p className="detail-sub">{sector}</p>}
        </div>
      </div>

      <section className="detail-section">
        <h3 className="detail-label">À propos</h3>
        {description ? (
          <p className="detail-text">{description}</p>
        ) : (
          <p className="detail-muted">Cette entreprise n'a pas encore ajouté de description.</p>
        )}
      </section>

      <section className="detail-section">
        <h3 className="detail-label">Informations</h3>
        <dl className="detail-list">
          <div>
            <dt>
              <MapPin size={14} aria-hidden="true" /> Adresse
            </dt>
            <dd>{address || "Non renseignée"}</dd>
          </div>
          <div>
            <dt>
              <Phone size={14} aria-hidden="true" /> Téléphone
            </dt>
            <dd>
              {phone ? (
                <a className="detail-link" href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
                  {phone}
                </a>
              ) : (
                "Non renseigné"
              )}
            </dd>
          </div>
          <div>
            <dt>
              <Globe size={14} aria-hidden="true" /> Site web
            </dt>
            <dd>
              {url ? (
                <a className="detail-link" href={url} target="_blank" rel="noopener noreferrer">
                  {url.replace(/^https?:\/\//i, "").replace(/\/$/, "")}
                </a>
              ) : (
                "Non renseigné"
              )}
            </dd>
          </div>
          <div>
            <dt>
              <Briefcase size={14} aria-hidden="true" /> Offres ouvertes
            </dt>
            <dd>{company.offers}</dd>
          </div>
        </dl>
      </section>

      <section className="detail-section">
        <h3 className="detail-label">Offres de stage</h3>
        {offersLoading ? (
          <p className="detail-muted" role="status">
            Chargement des offres...
          </p>
        ) : offers.length === 0 ? (
          <p className="detail-muted">Aucune offre ouverte pour le moment.</p>
        ) : (
          <ul className="detail-offers">
            {offers.map((offre) => (
              <li key={offre.id}>
                <div>
                  <strong>{offre.titre}</strong>
                  <span>
                    {[offre.ville, `${offre.duree_mois} mois`, `avant le ${formatDate(offre.date_limite)}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
                <button type="button" className="modal-btn" onClick={() => onApply(offre)}>
                  Postuler
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div>
        <button type="button" className="modal-btn modal-btn--ghost" onClick={onClose}>
          Fermer
        </button>
      </div>
    </>
  );
}