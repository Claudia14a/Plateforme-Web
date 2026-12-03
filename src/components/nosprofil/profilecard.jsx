import { GraduationCap, MapPin, Calendar, ArrowRight } from "lucide-react";

const DEFAULT_COLORS = ["#222468", "#0f766e"];
const MAX_SKILLS = 3;

/** `onView(profile)` : ouvre la fiche détaillée de l'étudiant. */
export default function ProfileCard({ profile, onView }) {
  // Valeurs par défaut : une donnée manquante ne fait plus planter la page
  const {
    firstName = "",
    lastName = "",
    field = "",
    level = "",
    school = "",
    city = "",
    skills = [],
    availability = "",
    colors = DEFAULT_COLORS,
  } = profile ?? {};

  const fullName = `${firstName} ${lastName}`.trim() || "Profil";
  const initials =
    `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "?";
  const [from, to] =
    Array.isArray(colors) && colors.length >= 2 ? colors : DEFAULT_COLORS;
  const visibleSkills = skills.slice(0, MAX_SKILLS);
  const hiddenCount = skills.length - visibleSkills.length;

  return (
    <article className="profile-card">
      <div className="profile-card__top">
        <span
          className="profile-card__avatar"
          aria-hidden="true"
          style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
        >
          {initials}
        </span>
        <div className="profile-card__identity">
          <h3 className="profile-card__name">{fullName}</h3>
          <p className="profile-card__field">{field}</p>
        </div>
      </div>

      <ul className="profile-card__meta">
        {school && (
          <li>
            <GraduationCap size={16} aria-hidden="true" />
            <span>{level ? `${school} · ${level}` : school}</span>
          </li>
        )}
        {!school && level && (
          <li>
            <GraduationCap size={16} aria-hidden="true" />
            <span>{level}</span>
          </li>
        )}
        {city && (
          <li>
            <MapPin size={16} aria-hidden="true" />
            <span>{city}</span>
          </li>
        )}
        {availability && (
          <li>
            <Calendar size={16} aria-hidden="true" />
            <span>{`Disponibilité : ${availability}`}</span>
          </li>
        )}
      </ul>

      {visibleSkills.length > 0 && (
        <ul className="profile-card__skills" aria-label="Compétences">
          {visibleSkills.map((skill) => (
            <li key={skill} className="profile-card__skill">
              {skill}
            </li>
          ))}
          {hiddenCount > 0 && (
            <li className="profile-card__skill profile-card__skill--more">
              {`+${hiddenCount}`}
            </li>
          )}
        </ul>
      )}

      <button
        type="button"
        className="profile-card__link"
        onClick={() => onView?.(profile)}
        aria-label={`Voir le profil de ${fullName}`}
      >
        Voir le profil
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </article>
  );
}