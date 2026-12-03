import { colorsFor } from "../../utils/publicMappers";

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
};

/**
 * Fiche détaillée d'un étudiant (contenu de la fenêtre « Voir le profil »).
 * Uniquement les informations publiques fournies par l'API : jamais l'e-mail, le téléphone ni le CV.
 */
export default function StudentDetails({ profile, onClose }) {
  const { firstName, lastName, field, level, skills, updatedAt } = profile;
  const fullName = `${firstName} ${lastName}`.trim() || "Étudiant";
  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "?";
  const [from, to] = profile.colors || colorsFor(profile.id);
  const updated = formatDate(updatedAt);

  return (
    <>
      <div className="detail-head">
        <span
          className="detail-avatar"
          aria-hidden="true"
          style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
        >
          {initials}
        </span>
        <div>
          <p className="detail-name">{fullName}</p>
          <p className="detail-sub">{field || "Formation non renseignée"}</p>
        </div>
      </div>

      <section className="detail-section">
        <h3 className="detail-label">Parcours</h3>
        <dl className="detail-list">
          <div>
            <dt>Formation</dt>
            <dd>{field || "Non renseignée"}</dd>
          </div>
          <div>
            <dt>Niveau d'études</dt>
            <dd>{level || "Non renseigné"}</dd>
          </div>
          {updated && (
            <div>
              <dt>Profil mis à jour</dt>
              <dd>{updated}</dd>
            </div>
          )}
        </dl>
      </section>

      <section className="detail-section">
        <h3 className="detail-label">Compétences ({skills.length})</h3>
        {skills.length > 0 ? (
          <ul className="detail-chips">
            {skills.map((skill) => (
              <li key={skill}>{skill}</li>
            ))}
          </ul>
        ) : (
          <p className="detail-muted">Aucune compétence renseignée.</p>
        )}
      </section>

      <p className="detail-note">
        Pour protéger la vie privée des étudiants, leurs coordonnées et leur CV ne sont pas
        publics. Ils sont transmis uniquement lorsqu'un étudiant postule à une offre.
      </p>

      <div>
        <button type="button" className="modal-btn modal-btn--ghost" onClick={onClose}>
          Fermer
        </button>
      </div>
    </>
  );
}