import { useId } from "react";
import { Search, RotateCcw } from "lucide-react";

export default function CompanyFilters({
  query,
  sector,
  sectors,
  onQueryChange,
  onSectorChange,
  onReset,
}) {
  const searchId = useId();
  const sectorId = useId();
  const canReset = query !== "" || sector !== "";

  return (
    <form
      className="filters"
      role="search"
      aria-label="Filtrer les entreprises"
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="filters__field filters__field--search">
        <label htmlFor={searchId} className="filters__label">
          Rechercher
        </label>
        <div className="filters__input-wrap">
          <Search size={18} aria-hidden="true" />
          <input
            id={searchId}
            type="search"
            className="filters__input"
            placeholder="Nom, ville ou secteur"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            autoComplete="off"
          />
        </div>
      </div>

      <div className="filters__field">
        <label htmlFor={sectorId} className="filters__label">
          Secteur
        </label>
        <select
          id={sectorId}
          className="filters__select"
          value={sector}
          onChange={(e) => onSectorChange(e.target.value)}
        >
          <option value="">Tous les secteurs</option>
          {sectors.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="filters__reset"
        onClick={onReset}
        disabled={!canReset}
      >
        <RotateCcw size={16} aria-hidden="true" />
        Réinitialiser
      </button>
    </form>
  );
}