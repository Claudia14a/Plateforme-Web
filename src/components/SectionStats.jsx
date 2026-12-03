import "../styles/SectionStats.css";

const STATS = [
  { value: "10K+", label: "Étudiants inscrits" },
  { value: "2M+", label: "Candidatures envoyées" },
  { value: "500+", label: "Entreprises partenaires" },
  { value: "98%", label: "Taux de satisfaction" },
];

export default function SectionStats() {
  return (
    <section className="stats" aria-label="Chiffres clés">
      <div className="stats__container">
        {/* Un seul row : 4 colonnes alignées horizontalement */}
        <ul className="stats__row">
          {STATS.map(({ value, label }) => (
            <li key={label} className="stats__col">
              <p className="stats__value">{value}</p>
              <p className="stats__label">{label}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}