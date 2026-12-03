import { useCallback, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ErrorBoundary from "../components/entreprises/Errorboundary";
import CompanyFilters from "../components/entreprises/CompanyFilters";
import OfferFilters from "../components/entreprises/OfferFilters";
import Pagination from "../components/entreprises/Pagination";
import CompanyCard from "../components/entreprises/CompanyCard";
import CompanyDetails from "../components/entreprises/CompanyDetails";
import Modal from "../components/Modal";
import OfferCard from "../components/entreprises/OfferCard";
import { useApiList } from "../hooks/useApiList";
import { useSession } from "../hooks/useSession";
import { ENDPOINTS } from "../services/endpoints";
import { mapCompany, mapOffer, uniqueSorted } from "../utils/publicMappers";
import "../styles/entreprises/Entreprises.css";
import "../styles/entreprises/Offers.css";

const COMPANY_PAGE_SIZE = 12; // entreprises par page
const OFFER_PAGE_SIZE = 9; // offres par page

// Sources de données : entreprises inscrites et offres de stage ouvertes (API publique)
const COMPANIES_PATH = `${ENDPOINTS.utilisateurs.profilsEntreprises}?page_size=100`;
const OFFERS_PATH = ENDPOINTS.offres.liste;

// Recherche insensible à la casse et aux accents
const normalize = (text) =>
  String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const pluralize = (count, singular, plural = `${singular}s`) =>
  count > 1 ? plural : singular;

function scrollToRef(ref) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  ref.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

function ListStatus({ loading, error, onRetry, children }) {
  if (loading) {
    return (
      <p className="ents-status" role="status">
        Chargement...
      </p>
    );
  }
  if (error) {
    return (
      <div className="ents-empty" role="alert">
        <p className="ents-empty__title">{error}</p>
        <button type="button" className="ents-more__btn" onClick={onRetry}>
          Réessayer
        </button>
      </div>
    );
  }
  return children;
}

function EmptyState({ title, text, onReset }) {
  return (
    <div className="ents-empty">
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <p className="ents-empty__title">{title}</p>
      <p className="ents-empty__text">{text}</p>
      <button type="button" className="ents-more__btn" onClick={onReset}>
        Réinitialiser les filtres
      </button>
    </div>
  );
}

export default function Entreprises() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useSession();

  /* ------------------------- Entreprises ------------------------- */
  const companiesData = useApiList(COMPANIES_PATH, { map: mapCompany });
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const [page, setPage] = useState(1);
  const resultsRef = useRef(null);

  const sectors = useMemo(
    () => uniqueSorted(companiesData.items.map((c) => c.sector)),
    [companiesData.items]
  );

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return companiesData.items.filter((c) => {
      const matchSector = !sector || c.sector === sector;
      const matchQuery = !q || [c.name, c.city, c.sector].map(normalize).join(" ").includes(q);
      return matchSector && matchQuery;
    });
  }, [companiesData.items, query, sector]);

  const count = filtered.length;
  const totalPages = Math.max(1, Math.ceil(count / COMPANY_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const shown = filtered.slice((currentPage - 1) * COMPANY_PAGE_SIZE, currentPage * COMPANY_PAGE_SIZE);
  const resultsLabel = `${count} ${pluralize(count, "entreprise")} ${pluralize(count, "trouvée")}`;

  const resetCompanies = () => {
    setQuery("");
    setSector("");
    setPage(1);
  };

  const goToCompanyPage = (next) => {
    setPage(next);
    scrollToRef(resultsRef);
  };

  /* ------------------------- Offres de stage ------------------------- */
  const offersData = useApiList(OFFERS_PATH, { map: mapOffer, maxPages: 20 });
  const [offerQuery, setOfferQuery] = useState("");
  const [category, setCategory] = useState("");
  const [offerPage, setOfferPage] = useState(1);
  const offersRef = useRef(null);

  const categories = useMemo(
    () => uniqueSorted(offersData.items.map((o) => o.categorie_nom)),
    [offersData.items]
  );

  const filteredOffers = useMemo(() => {
    const q = normalize(offerQuery.trim());
    return offersData.items.filter((o) => {
      const matchCategory = !category || o.categorie_nom === category;
      const haystack = [o.titre, o.entreprise_nom, o.ville, o.domaine, o.categorie_nom, o.competences_requises]
        .map(normalize)
        .join(" ");
      return matchCategory && (!q || haystack.includes(q));
    });
  }, [offersData.items, offerQuery, category]);

  const offerCount = filteredOffers.length;
  const offerTotalPages = Math.max(1, Math.ceil(offerCount / OFFER_PAGE_SIZE));
  const currentOfferPage = Math.min(offerPage, offerTotalPages);
  const shownOffers = filteredOffers.slice(
    (currentOfferPage - 1) * OFFER_PAGE_SIZE,
    currentOfferPage * OFFER_PAGE_SIZE
  );
  const offersLabel = `${offerCount} ${pluralize(offerCount, "offre")} de stage ${pluralize(offerCount, "disponible")}`;

  const resetOffers = () => {
    setOfferQuery("");
    setCategory("");
    setOfferPage(1);
  };

  const goToOfferPage = (next) => {
    setOfferPage(next);
    scrollToRef(offersRef);
  };

  /* ------------------------- Fiche entreprise ------------------------- */
  const [selectedCompany, setSelectedCompany] = useState(null);
  const closeCompany = useCallback(() => setSelectedCompany(null), []);

  // Offres ouvertes de l'entreprise affichée (offre.entreprise = identifiant du compte)
  const selectedOffers = useMemo(
    () =>
      selectedCompany
        ? offersData.items.filter((o) => o.entreprise === selectedCompany.userId)
        : [],
    [offersData.items, selectedCompany]
  );

  // Postuler : connecté -> son espace ; sinon -> panneau de connexion (géré par la Navbar)
  const handleApply = () => {
    setSelectedCompany(null);
    if (isAuthenticated) navigate("/dashboard");
    else navigate(location.pathname, { state: { authRequired: true } });
  };

  return (
    <>
      <Navbar />

      <main className="ents">
        {/* En-tête de la page */}
        <header className="ents-hero">
          <div className="ents-container">
            <p className="ents-hero__eyebrow">Entreprises partenaires</p>
            <h1 className="ents-hero__title">
              Les entreprises qui <span>recrutent</span>
            </h1>
            <p className="ents-hero__text">
              Découvrez les entreprises partenaires de NavikX, consultez leurs offres de stage
              et postulez en quelques clics.
            </p>
          </div>
        </header>

        {/* ---------------------- Liste des entreprises ---------------------- */}
        <section className="ents-body" aria-labelledby="ents-results-title">
          <div className="ents-container">
            <CompanyFilters
              query={query}
              sector={sector}
              sectors={sectors}
              onQueryChange={(value) => {
                setQuery(value);
                setPage(1);
              }}
              onSectorChange={(value) => {
                setSector(value);
                setPage(1);
              }}
              onReset={resetCompanies}
            />

            <h2 id="ents-results-title" className="ents-count" ref={resultsRef}>
              {/* Un seul nœud texte dans un <span> : évite l'erreur removeChild
                  quand le navigateur traduit ou modifie le texte de la page */}
              <span role="status">{companiesData.loading ? "Chargement..." : resultsLabel}</span>
            </h2>

            <ListStatus
              loading={companiesData.loading}
              error={companiesData.error}
              onRetry={companiesData.reload}
            >
              <ErrorBoundary
                resetKey={`${query}|${sector}|${currentPage}`}
                fallback={(retry) => (
                  <div className="ents-empty" role="alert">
                    <p className="ents-empty__title">Impossible d'afficher les résultats</p>
                    <p className="ents-empty__text">
                      Un problème est survenu. Réessayez ou réinitialisez les filtres.
                    </p>
                    <button
                      type="button"
                      className="ents-more__btn"
                      onClick={() => {
                        resetCompanies();
                        retry();
                      }}
                    >
                      Réinitialiser les filtres
                    </button>
                  </div>
                )}
              >
                {count > 0 ? (
                  <>
                    <ul className="ents-grid">
                      {shown.map((company) => (
                        <li key={company.id}>
                          <CompanyCard company={company} onMore={setSelectedCompany} />
                        </li>
                      ))}
                    </ul>

                    <Pagination
                      page={currentPage}
                      totalPages={totalPages}
                      onPageChange={goToCompanyPage}
                    />
                  </>
                ) : (
                  <EmptyState
                    title="Aucune entreprise trouvée"
                    text={
                      companiesData.items.length === 0
                        ? "Aucune entreprise n'est inscrite pour le moment."
                        : "Essayez un autre mot-clé ou un autre secteur."
                    }
                    onReset={resetCompanies}
                  />
                )}
              </ErrorBoundary>
            </ListStatus>
          </div>
        </section>

        {/* ---------------------- Liste des offres de stage ---------------------- */}
        <section
          id="offre-de-stage"
          className="ents-body ents-offers"
          aria-labelledby="ents-offers-title"
        >
          <div className="ents-container">
            <h2 id="ents-offers-title" className="ents-section-title" ref={offersRef}>
              Offres de stage
            </h2>
            <p className="ents-section-text">
              Toutes les offres ouvertes publiées par nos entreprises partenaires.
            </p>

            <OfferFilters
              query={offerQuery}
              category={category}
              categories={categories}
              onQueryChange={(value) => {
                setOfferQuery(value);
                setOfferPage(1);
              }}
              onCategoryChange={(value) => {
                setCategory(value);
                setOfferPage(1);
              }}
              onReset={resetOffers}
            />

            <p className="ents-count">
              <span role="status">{offersData.loading ? "Chargement..." : offersLabel}</span>
            </p>

            <ListStatus
              loading={offersData.loading}
              error={offersData.error}
              onRetry={offersData.reload}
            >
              <ErrorBoundary
                resetKey={`${offerQuery}|${category}|${currentOfferPage}`}
                fallback={(retry) => (
                  <div className="ents-empty" role="alert">
                    <p className="ents-empty__title">Impossible d'afficher les offres</p>
                    <button
                      type="button"
                      className="ents-more__btn"
                      onClick={() => {
                        resetOffers();
                        retry();
                      }}
                    >
                      Réinitialiser les filtres
                    </button>
                  </div>
                )}
              >
                {offerCount > 0 ? (
                  <>
                    <ul className="ents-grid">
                      {shownOffers.map((offre) => (
                        <li key={offre.id}>
                          <OfferCard offre={offre} onApply={handleApply} />
                        </li>
                      ))}
                    </ul>

                    <Pagination
                      page={currentOfferPage}
                      totalPages={offerTotalPages}
                      onPageChange={goToOfferPage}
                    />
                  </>
                ) : (
                  <EmptyState
                    title="Aucune offre trouvée"
                    text={
                      offersData.items.length === 0
                        ? "Aucune offre de stage n'est ouverte pour le moment."
                        : "Essayez un autre mot-clé ou une autre catégorie."
                    }
                    onReset={resetOffers}
                  />
                )}
              </ErrorBoundary>
            </ListStatus>
          </div>
        </section>
      </main>

      {selectedCompany && (
        <Modal title={selectedCompany.name} onClose={closeCompany}>
          <CompanyDetails
            company={selectedCompany}
            offers={selectedOffers}
            offersLoading={offersData.loading}
            onApply={handleApply}
            onClose={closeCompany}
          />
        </Modal>
      )}

      <Footer />
    </>
  );
}