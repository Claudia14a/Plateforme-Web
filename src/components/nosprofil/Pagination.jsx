import { ArrowLeft, ArrowRight } from "lucide-react";
import "../../styles/nosprofil/Pagination.css";

// Pages à afficher : première, dernière, page courante et ses voisines,
// avec des points de suspension entre les groupes.
const getItems = (page, total) => {
  const pages = [...new Set([1, total, page - 1, page, page + 1])]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const items = [];
  pages.forEach((p, index) => {
    if (index > 0 && p - pages[index - 1] > 1) items.push(`gap-${p}`);
    items.push(p);
  });
  return items;
};

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      {/* Bouton Previous : à gauche */}
      <button
        type="button"
        className="pagination__nav"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
      >
        <ArrowLeft size={18} aria-hidden="true" />
        <span>Previous</span>
      </button>

      {/* Numérotation : au centre (ordinateur et tablette) */}
      <ul className="pagination__pages">
        {getItems(page, totalPages).map((item) =>
          typeof item === "number" ? (
            <li key={item}>
              <button
                type="button"
                className="pagination__page"
                onClick={() => onPageChange(item)}
                aria-label={`Page ${item}`}
                aria-current={item === page ? "page" : undefined}
              >
                {item}
              </button>
            </li>
          ) : (
            <li key={item} className="pagination__ellipsis" aria-hidden="true">
              …
            </li>
          )
        )}
      </ul>

      {/* Indicateur compact : à la place de la numérotation sur mobile */}
      <p className="pagination__compact" aria-hidden="true">
        {`${page} / ${totalPages}`}
      </p>

      {/* Bouton Next : à droite */}
      <button
        type="button"
        className="pagination__nav"
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
      >
        <span>Next</span>
        <ArrowRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}