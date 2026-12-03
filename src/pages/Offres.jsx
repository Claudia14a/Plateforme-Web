import { useCallback, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ErrorBoundary from "../components/entreprises/Errorboundary";
import OfferFilters from "../components/entreprises/OfferFilters";
import OfferCard from "../components/entreprises/OfferCard";
import Pagination from "../components/entreprises/Pagination";
import OffresHero from "../components/offres/OffresHero";
import { useApiList } from "../hooks/useApiList";
import { useSession } from "../hooks/useSession";
import { ENDPOINTS } from "../services/endpoints";
import { mapOffer, uniqueSorted } from "../utils/publicMappers";
import {
  DOMAINES,
  DUREES,
  MODES,
  TRIS,
  filtrerOffres,
  findOption,
  trierOffres,
} from "../config/offresFilters";
import "../styles/entreprises/Entreprises.css";
import "../styles/entreprises/Offers.css";
import "../styles/offres/Offres.css";

const PAGE_SIZE = 9; // offres par page

const pluralize = (count, singular, plural = `${singular}s`) =>
  count > 1 ? plural : singular;

function scrollToRef(ref) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ref.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

function EmptyState({ title, text, onReset }) {
  return (
    <div className="ents-empty">
      <p className="ents-empty__title">{title}</p>
      <p className="ents-empty__text">{text}</p>
      <button type="button" className="ents-more__btn" onClick={onReset}>
        Réinitialiser les filtres
      </button>
    </div>
  );
}

/**
 * Page « Offres de stage » (/offres).
 * Les filtres sont dans l'adresse (?domaine=&duree=&mode=&q=&categorie=&tri=&page=) :
 * le méga menu de la Navbar les renseigne, et un lien filtré peut être partagé.
 */
export default function Offres() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useSession();
  const [params, setParams] = useSearchParams();
  const resultsRef = useRef(null);

  const offersData = useApiList(ENDPOINTS.offres.liste, { map: mapOffer, maxPages: 20 });

  const filtres = {
    q: params.get("q") ?? "",
    categorie: params.get("categorie") ?? "",
    domaine: params.get("domaine") ?? "",
    duree: params.get("duree") ?? "",
    mode: params.get("mode") ?? "",
  };
  const tri = TRIS.some((t) => t.key === params.get("tri")) ? params.get("tri") : "recent";
  const pageDemandee = Number(params.get("page")) || 1;

  useEffect(() => {
    document.title = "Offres de stage | NavikX";
  }, []);

  // Modifie un ou plusieurs filtres dans l'adresse (valeur vide = filtre retiré)
  const updateParams = useCallback(
    (changes, { keepPage = false } = {}) => {
      const next = new URLSearchParams(params);
      Object.entries(changes).forEach(([key, value]) => {
        if (value) next.set(key, value);
        else next.delete(key);
      });
      if (!keepPage) next.delete("page");
      setParams(next, { replace: true });
    },
    [params, setParams]
  );

  const resetAll = () => setParams({}, { replace: true });

  /* ----------------------------- Données ----------------------------- */
  const categories = useMemo(
    () => uniqueSorted(offersData.items.map((o) => o.categorie_nom)),
    [offersData.items]
  );

  const stats = useMemo(
    () => ({
      offres: offersData.items.length,
      entreprises: new Set(offersData.items.map((o) => o.entreprise)).size,
      villes: uniqueSorted(offersData.items.map((o) => o.ville)).length,
    }),
    [offersData.items]
  );

  const { q, categorie, domaine, duree, mode } = filtres;
  const resultats = useMemo(
    () => trierOffres(filtrerOffres(offersData.items, { q, categorie, domaine, duree, mode }), tri),
    [offersData.items, q, categorie, domaine, duree, mode, tri]
  );

  const total = resultats.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(pageDemandee, totalPages);
  const affichees = resultats.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const label = `${total} ${pluralize(total, "offre")} de stage ${pluralize(total, "disponible")}`;

  /* --------------------- Filtres actifs (pastilles) --------------------- */
  const actifs = [
    q && { group: "q", label: `« ${q} »` },
    categorie && { group: "categorie", label: categorie },
    findOption(DOMAINES, domaine) && { group: "domaine", label: findOption(DOMAINES, domaine).label },
    findOption(DUREES, duree) && { group: "duree", label: findOption(DUREES, duree).label },
    findOption(MODES, mode) && { group: "mode", label: findOption(MODES, mode).label },
  ].filter(Boolean);

  /* ------------------------------ Actions ------------------------------ */
  const handleSearch = (texte) => {
    updateParams({ q: texte });
    scrollToRef(resultsRef);
  };

  const handlePickDomaine = (key) => {
    updateParams({ domaine: key });
    scrollToRef(resultsRef);
  };

  const goToPage = (next) => {
    updateParams({ page: next > 1 ? String(next) : "" }, { keepPage: true });
    scrollToRef(resultsRef);
  };

  // Postuler : connecté -> son espace ; sinon -> panneau de connexion (géré par la Navbar)
  const handleApply = () => {
    if (isAuthenticated) navigate("/dashboard");
    else navigate(`${location.pathname}${location.search}`, { state: { authRequired: true } });
  };

  return (
    <>
      <Navbar />

      <main className="ents offres">
        <OffresHero
          query={q}
          onSearch={handleSearch}
          stats={stats}
          loading={offersData.loading}
          domaines={DOMAINES.slice(0, 4)}
          activeDomaine={domaine}
          onPickDomaine={handlePickDomaine}
        />

        <section className="ents-body" aria-labelledby="offres-results-title">
          <div className="ents-container">
            <OfferFilters
              query={q}
              category={categorie}
              categories={categories}
              onQueryChange={(value) => updateParams({ q: value })}
              onCategoryChange={(value) => updateParams({ categorie: value })}
              onReset={resetAll}
            />

            {actifs.length > 0 && (
              <ul className="offres-active" aria-label="Filtres actifs">
                {actifs.map(({ group, label: texte }) => (
                  <li key={group}>
                    <span className="offres-pill">
                      {texte}
                      <button
                        type="button"
                        className="offres-pill__remove"
                        aria-label={`Retirer le filtre ${texte}`}
                        onClick={() => updateParams({ [group]: "" })}
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    </span>
                  </li>
                ))}
                <li>
                  <button type="button" className="offres-clear" onClick={resetAll}>
                    Tout effacer
                  </button>
                </li>
              </ul>
            )}

            <div className="offres-toolbar">
              <h2 id="offres-results-title" className="ents-count" ref={resultsRef}>
                {/* Un seul nœud texte dans un <span> : évite l'erreur removeChild
                    quand le navigateur traduit la page */}
                <span role="status">{offersData.loading ? "Chargement..." : label}</span>
              </h2>

              <label className="offres-sort">
                <span>Trier par</span>
                <select
                  value={tri}
                  onChange={(e) => updateParams({ tri: e.target.value === "recent" ? "" : e.target.value })}
                >
                  {TRIS.map(({ key, label: texte }) => (
                    <option key={key} value={key}>
                      {texte}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {offersData.loading ? (
              <p className="ents-status" role="status">
                Chargement...
              </p>
            ) : offersData.error ? (
              <div className="ents-empty" role="alert">
                <p className="ents-empty__title">{offersData.error}</p>
                <button type="button" className="ents-more__btn" onClick={offersData.reload}>
                  Réessayer
                </button>
              </div>
            ) : (
              <ErrorBoundary
                resetKey={`${q}|${categorie}|${domaine}|${duree}|${mode}|${tri}|${page}`}
                fallback={(retry) => (
                  <div className="ents-empty" role="alert">
                    <p className="ents-empty__title">Impossible d'afficher les offres</p>
                    <button
                      type="button"
                      className="ents-more__btn"
                      onClick={() => {
                        resetAll();
                        retry();
                      }}
                    >
                      Réinitialiser les filtres
                    </button>
                  </div>
                )}
              >
                {total > 0 ? (
                  <>
                    <ul className="ents-grid">
                      {affichees.map((offre) => (
                        <li key={offre.id}>
                          <OfferCard offre={offre} onApply={handleApply} />
                        </li>
                      ))}
                    </ul>

                    <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
                  </>
                ) : (
                  <EmptyState
                    title="Aucune offre trouvée"
                    text={
                      offersData.items.length === 0
                        ? "Aucune offre de stage n'est ouverte pour le moment."
                        : "Essayez d'autres mots-clés ou retirez un filtre."
                    }
                    onReset={resetAll}
                  />
                )}
              </ErrorBoundary>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}