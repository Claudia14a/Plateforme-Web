import { useId } from "react";
import { Search, RotateCcw } from "lucide-react";

export default function OfferFilters({
  query,
  category,
  categories,
  onQueryChange,
  onCategoryChange,
  onReset,
}) {
  const searchId = useId();
  const categoryId = useId();
  const canReset = query !== "" || category !== "";

  return (
    <form
      className="filters"
      role="search"
      aria-label="Filtrer les offres de stage"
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
            placeholder="Poste, entreprise, ville ou compétence"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            autoComplete="off"
          />
        </div>
      </div>

      <div className="filters__field">
        <label htmlFor={categoryId} className="filters__label">
          Catégorie
        </label>
        <select
          id={categoryId}
          className="filters__select"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <button type="button" className="filters__reset" onClick={onReset} disabled={!canReset}>
        <RotateCcw size={16} aria-hidden="true" />
        Réinitialiser
      </button>
    </form>
  );
}