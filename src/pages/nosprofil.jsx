import { useCallback, useMemo, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ErrorBoundary from "../components/entreprises/Errorboundary";
import ProfileFilters from "../components/nosprofil/profilefilters";
import ProfileCard from "../components/nosprofil/profilecard";
import StudentDetails from "../components/nosprofil/StudentDetails";
import Modal from "../components/Modal";
import Pagination from "../components/entreprises/Pagination"; // pagination partagée
import { useApiList } from "../hooks/useApiList";
import { ENDPOINTS } from "../services/endpoints";
import { mapProfile, uniqueSorted } from "../utils/publicMappers";
import "../styles/nosprofil/profils.css";

const PAGE_SIZE = 12; // profils par page

// Étudiants inscrits dont le profil est public (jamais d'e-mail, téléphone ni CV)
const PROFILES_PATH = `${ENDPOINTS.utilisateurs.etudiantsPublic}?page_size=100`;

// Recherche insensible à la casse et aux accents
const normalize = (text) =>
  String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

export default function Profils() {
  const { items: profiles, loading, error, reload } = useApiList(PROFILES_PATH, {
    map: mapProfile,
  });

  const [query, setQuery] = useState("");
  const [field, setField] = useState("");
  const [level, setLevel] = useState("");
  const [page, setPage] = useState(1);
  const resultsRef = useRef(null);

  // Fiche détaillée de l'étudiant sélectionné
  const [selectedProfile, setSelectedProfile] = useState(null);
  const closeProfile = useCallback(() => setSelectedProfile(null), []);

  // Les listes de filtres viennent des profils réellement inscrits
  const fields = useMemo(() => uniqueSorted(profiles.map((p) => p.field)), [profiles]);
  const levels = useMemo(() => uniqueSorted(profiles.map((p) => p.level)), [profiles]);

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return profiles.filter((p) => {
      const matchField = !field || p.field === field;
      const matchLevel = !level || p.level === level;
      const haystack = [p.firstName, p.lastName, p.field, p.level, p.school, p.city, ...p.skills]
        .map(normalize)
        .join(" ");
      return matchField && matchLevel && (!q || haystack.includes(q));
    });
  }, [profiles, query, field, level]);

  const count = filtered.length;
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const shown = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const plural = count > 1 ? "s" : "";
  const resultsLabel = `${count} profil${plural} trouvé${plural}`;

  // Tout changement de filtre ramène à la page 1
  const handleQuery = (value) => {
    setQuery(value);
    setPage(1);
  };
  const handleField = (value) => {
    setField(value);
    setPage(1);
  };
  const handleLevel = (value) => {
    setLevel(value);
    setPage(1);
  };
  const reset = () => {
    setQuery("");
    setField("");
    setLevel("");
    setPage(1);
  };

  // Changement de page : on remonte au début des résultats
  const goToPage = (nextPage) => {
    setPage(nextPage);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultsRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <>
      <Navbar />

      <main className="profs">
        {/* En-tête de la page */}
        <header className="profs-hero">
          <div className="profs-container">
            <p className="profs-hero__eyebrow">Nos talents</p>
            <h1 className="profs-hero__title">
              Découvrez nos <span>profils</span>
            </h1>
            <p className="profs-hero__text">
              Des étudiants motivés et qualifiés, prêts à rejoindre votre équipe le temps d'un
              stage.
            </p>
          </div>
        </header>

        <section className="profs-body" aria-labelledby="profs-results-title">
          <div className="profs-container">
            <ProfileFilters
              query={query}
              field={field}
              level={level}
              fields={fields}
              levels={levels}
              onQueryChange={handleQuery}
              onFieldChange={handleField}
              onLevelChange={handleLevel}
              onReset={reset}
            />

            <h2 id="profs-results-title" className="profs-count" ref={resultsRef}>
              {/* Un seul nœud texte dans un <span> : évite l'erreur removeChild
                  quand le navigateur traduit ou modifie le texte de la page */}
              <span role="status">{loading ? "Chargement..." : resultsLabel}</span>
            </h2>

            {error ? (
              <div className="profs-empty" role="alert">
                <p className="profs-empty__title">{error}</p>
                <button type="button" className="profs-btn" onClick={reload}>
                  Réessayer
                </button>
              </div>
            ) : (
              !loading && (
                /* Si l'affichage des résultats échoue, seule cette zone est remplacée */
                <ErrorBoundary
                  resetKey={`${query}|${field}|${level}|${currentPage}`}
                  fallback={(retry) => (
                    <div className="profs-empty" role="alert">
                      <p className="profs-empty__title">Impossible d'afficher les résultats</p>
                      <p className="profs-empty__text">
                        Un problème est survenu. Réessayez ou réinitialisez les filtres.
                      </p>
                      <button
                        type="button"
                        className="profs-btn"
                        onClick={() => {
                          reset();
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
                      <ul className="profs-grid">
                        {shown.map((profile) => (
                          <li key={profile.id}>
                            <ProfileCard profile={profile} onView={setSelectedProfile} />
                          </li>
                        ))}
                      </ul>

                      <Pagination
                        page={currentPage}
                        totalPages={totalPages}
                        onPageChange={goToPage}
                      />
                    </>
                  ) : (
                    <div className="profs-empty">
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
                      <p className="profs-empty__title">Aucun profil trouvé</p>
                      <p className="profs-empty__text">
                        {profiles.length === 0
                          ? "Aucun étudiant n'a encore rendu son profil public."
                          : "Essayez un autre mot-clé, un autre domaine ou un autre niveau."}
                      </p>
                      {profiles.length > 0 && (
                        <button type="button" className="profs-btn" onClick={reset}>
                          Réinitialiser les filtres
                        </button>
                      )}
                    </div>
                  )}
                </ErrorBoundary>
              )
            )}
          </div>
        </section>
      </main>

      {selectedProfile && (
        <Modal
          title={`${selectedProfile.firstName} ${selectedProfile.lastName}`.trim() || "Profil"}
          onClose={closeProfile}
        >
          <StudentDetails profile={selectedProfile} onClose={closeProfile} />
        </Modal>
      )}

      <Footer />
    </>
  );
}