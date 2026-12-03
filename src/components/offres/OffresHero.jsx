import { useEffect, useId, useState } from "react";
import { ArrowRight, Briefcase, Building2, MapPin, Search } from "lucide-react";

const pluralize = (count, singular, plural = `${singular}s`) => (count > 1 ? plural : singular);

/**
 * Section hero de la page des offres : titre, recherche rapide, domaines populaires
 * et chiffres clés (offres ouvertes, entreprises, villes).
 *
 * Props : query, onSearch(texte), stats { offres, entreprises, villes }, loading,
 * domaines [{ key, label }], activeDomaine, onPickDomaine(key).
 */
export default function OffresHero({
  query = "",
  onSearch,
  stats,
  loading = false,
  domaines = [],
  activeDomaine = "",
  onPickDomaine,
}) {
  const inputId = useId();
  const [value, setValue] = useState(query);

  useEffect(() => {
    setValue(query);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch?.(value.trim());
  };

  const chiffre = (n) => (loading ? "—" : n);

  return (
    <header className="offres-hero">
      <div className="ents-container offres-hero__inner">
        <p className="offres-hero__eyebrow">
          <Briefcase size={14} aria-hidden="true" />
          Offres de stage
        </p>

        <h1 className="offres-hero__title">
          Trouvez le stage qui lance <span>votre carrière</span>
        </h1>
        <p className="offres-hero__text">
          Toutes les offres ouvertes de nos entreprises partenaires, au même endroit. Filtrez par
          domaine, durée ou mode de travail, puis postulez en quelques clics.
        </p>

        <form className="offres-search" role="search" onSubmit={handleSubmit}>
          <label htmlFor={inputId} className="offres-search__label">
            Rechercher une offre
          </label>
          <Search size={20} aria-hidden="true" className="offres-search__icon" />
          <input
            id={inputId}
            type="search"
            className="offres-search__input"
            placeholder="Poste, entreprise, ville ou compétence"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="off"
          />
          <button type="submit" className="offres-search__btn">
            Rechercher
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>

        {domaines.length > 0 && (
          <div className="offres-hero__quick" aria-label="Domaines populaires">
            <span className="offres-hero__quick-label">Populaires :</span>
            {domaines.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`offres-chip-link ${activeDomaine === key ? "is-active" : ""}`}
                aria-pressed={activeDomaine === key}
                onClick={() => onPickDomaine?.(activeDomaine === key ? "" : key)}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <dl className="offres-hero__stats">
          <div className="offres-stat">
            <Briefcase size={20} aria-hidden="true" />
            <div>
              <dt>{pluralize(stats?.offres ?? 0, "offre ouverte", "offres ouvertes")}</dt>
              <dd>{chiffre(stats?.offres ?? 0)}</dd>
            </div>
          </div>
          <div className="offres-stat">
            <Building2 size={20} aria-hidden="true" />
            <div>
              <dt>{pluralize(stats?.entreprises ?? 0, "entreprise partenaire")}</dt>
              <dd>{chiffre(stats?.entreprises ?? 0)}</dd>
            </div>
          </div>
          <div className="offres-stat">
            <MapPin size={20} aria-hidden="true" />
            <div>
              <dt>{pluralize(stats?.villes ?? 0, "ville")}</dt>
              <dd>{chiffre(stats?.villes ?? 0)}</dd>
            </div>
          </div>
        </dl>
      </div>
    </header>
  );
}