import { useId } from "react";
import { Search, RotateCcw } from "lucide-react";

export default function ProfileFilters({
  query,
  field,
  level,
  fields,
  levels,
  onQueryChange,
  onFieldChange,
  onLevelChange,
  onReset,
}) {
  const searchId = useId();
  const fieldId = useId();
  const levelId = useId();
  const canReset = query !== "" || field !== "" || level !== "";

  return (
    <form
      className="pfilters"
      role="search"
      aria-label="Filtrer les profils"
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="pfilters__field pfilters__field--search">
        <label htmlFor={searchId} className="pfilters__label">
          Rechercher
        </label>
        <div className="pfilters__input-wrap">
          <Search size={18} aria-hidden="true" />
          <input
            id={searchId}
            type="search"
            className="pfilters__input"
            placeholder="Nom, compétence, école ou ville"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            autoComplete="off"
          />
        </div>
      </div>

      <div className="pfilters__field">
        <label htmlFor={fieldId} className="pfilters__label">
          Domaine
        </label>
        <select
          id={fieldId}
          className="pfilters__select"
          value={field}
          onChange={(e) => onFieldChange(e.target.value)}
        >
          <option value="">Tous les domaines</option>
          {fields.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <div className="pfilters__field">
        <label htmlFor={levelId} className="pfilters__label">
          Niveau
        </label>
        <select
          id={levelId}
          className="pfilters__select"
          value={level}
          onChange={(e) => onLevelChange(e.target.value)}
        >
          <option value="">Tous les niveaux</option>
          {levels.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="pfilters__reset"
        onClick={onReset}
        disabled={!canReset}
      >
        <RotateCcw size={16} aria-hidden="true" />
        Réinitialiser
      </button>
    </form>
  );
}