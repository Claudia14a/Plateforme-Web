import { useCallback, useMemo, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Plus,
  XCircle,
} from "lucide-react";
import { apiFetch } from "../../services/api";
import { ENDPOINTS } from "../../services/endpoints";
import ProfilEntrepriseForm from "./ProfilEntrepriseForm";
import { DecisionForm } from "./DecisionForm";
import SuggestionsIA, { ScoreIaBadge } from "./SuggestionsIA";
import { EvaluationForm } from "./EvaluationStage";
import {
  ActionAlert,
  ConventionsCard,
  DashboardError,
  DashboardHeader,
  DashboardLoading,
  DownloadButton,
  KpiCard,
  NotificationsCard,
  StatusBadge,
  formatDate,
  getErrorMessage,
  normalizeList,
  useActionRunner,
  useDashboardLoader,
  useLogout,
  useNotifications,
} from "./dashboardShared";

const EMPTY_OFFER = {
  titre: "",
  categorie: "",
  domaine: "",
  ville: "",
  duree_mois: "",
  competences_requises: "",
  date_limite: "",
  description: "",
};

const SUGGESTIONS_LIMIT = 20; // profils renvoyés par offre dans le classement IA
const MAX_LOTS = 60; // garde-fou : 60 lots de 5 = 300 candidatures par lancement
const PAGE_SIZE = 15; // lignes affichées à la fois dans le tableau des candidatures

/** URL des suggestions IA (null si l'endpoint n'est pas défini dans endpoints.js). */
function suggestionsUrl() {
  const base = ENDPOINTS.candidatures.suggestionsIA;
  return base ? `${base}?limit=${SUGGESTIONS_LIMIT}` : null;
}

/** active = false -> clôturée ; active mais date limite passée -> expirée (voir OffreStage). */
function offerState(offre) {
  if (!offre.active) return { code: "CLOTUREE", label: "Clôturée" };
  if (offre.date_limite && new Date(offre.date_limite) < new Date(new Date().toDateString())) {
    return { code: "EXPIREE", label: "Expirée" };
  }
  return { code: "OUVERTE", label: "Ouverte" };
}

export default function DashboardEntreprise() {
  const { user } = useOutletContext();
  const logout = useLogout();
  const { message, setMessage, run } = useActionRunner();

  const [profil, setProfil] = useState(null); // null = pas encore de profil entreprise
  const [offres, setOffres] = useState([]);
  const [categories, setCategories] = useState([]);
  const [candidatures, setCandidatures] = useState([]);
  const [conventions, setConventions] = useState([]);
  const [suggestions, setSuggestions] = useState(null); // meilleurs profils suggérés par l'IA
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzingOffer, setAnalyzingOffer] = useState(null); // id de l'offre (null = toutes)
  const [progress, setProgress] = useState(null); // { done, total } pendant l'analyse
  const stopRef = useRef(false); // demande d'arrêt de l'analyse
  const [editingProfil, setEditingProfil] = useState(false);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [evalFor, setEvalFor] = useState(null); // candidature en cours d'évaluation
  const [decisionFor, setDecisionFor] = useState(null); // { cand, decision } en cours
  const [offerForm, setOfferForm] = useState(EMPTY_OFFER);
  const [submitting, setSubmitting] = useState(false);
  // Filtres du tableau « Candidatures reçues »
  const [tableOffer, setTableOffer] = useState("");
  const [tableStatus, setTableStatus] = useState("");
  const [tableSort, setTableSort] = useState("score"); // "score" | "date"
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const notifs = useNotifications();
  const { unreadCount, reloadNotifications } = notifs;

  const loader = useCallback(async () => {
    // Si l'endpoint IA n'est pas défini, on n'appelle pas le serveur avec "undefined"
    const url = suggestionsUrl();
    const suggestionsRequest = url ? apiFetch(url) : Promise.resolve(null);

    const [profilRes, offresRes, candRes, convRes, catRes, sugRes] = await Promise.allSettled([
      apiFetch(ENDPOINTS.utilisateurs.profilEntrepriseMe),
      apiFetch(ENDPOINTS.offres.mesOffres),
      apiFetch(ENDPOINTS.candidatures.recues),
      apiFetch(ENDPOINTS.conventions.liste),
      apiFetch(ENDPOINTS.offres.categories),
      // Lecture seule des analyses déjà enregistrées : aucun appel à Groq lors de l'actualisation
      suggestionsRequest,
    ]);
    // 404 = le compte n'a pas encore de profil entreprise : on propose de le créer
    setProfil(profilRes.status === "fulfilled" ? profilRes.value : null);
    if (profilRes.status === "rejected" && profilRes.reason?.status === 404) {
      setEditingProfil(true);
    }
    if (offresRes.status === "fulfilled") setOffres(normalizeList(offresRes.value));
    if (candRes.status === "fulfilled") {
      setCandidatures(normalizeList(candRes.value));
    } else {
      // Sans ce message, un échec de chargement ressemble à « 0 candidature à traiter »
      setMessage({
        type: "error",
        text: getErrorMessage(candRes.reason, "Impossible de charger les candidatures reçues."),
      });
    }
    if (convRes.status === "fulfilled") setConventions(normalizeList(convRes.value));
    if (catRes.status === "fulfilled") setCategories(normalizeList(catRes.value));
    if (sugRes.status === "fulfilled" && sugRes.value) setSuggestions(sugRes.value);
  }, [setMessage]);

  // Actualisation automatique toutes les 15 s, suspendue pendant la saisie d'un formulaire
  const { loading, refreshing, error, reload } = useDashboardLoader(loader, {
    paused:
      editingProfil || showOfferForm || Boolean(evalFor) || Boolean(decisionFor) || analyzing,
  });

  // Recharge uniquement le classement IA (utilisé après chaque lot analysé)
  const refreshSuggestions = useCallback(async () => {
    const url = suggestionsUrl();
    if (!url) return;
    try {
      setSuggestions(await apiFetch(url));
    } catch {
      /* le prochain rechargement complet réessaiera */
    }
  }, []);

  // Tableau des candidatures : filtres + tri (meilleur score IA d'abord par défaut)
  const candidaturesFiltrees = useMemo(() => {
    let liste = candidatures;
    if (tableOffer) liste = liste.filter((c) => String(c.offre?.id) === tableOffer);
    if (tableStatus) liste = liste.filter((c) => c.statut === tableStatus);
    if (tableSort === "score") {
      liste = [...liste].sort(
        (a, b) => (b.analyse_ia?.score ?? -1) - (a.analyse_ia?.score ?? -1)
      );
    }
    return liste;
  }, [candidatures, tableOffer, tableStatus, tableSort]);
  const candidaturesVisibles = candidaturesFiltrees.slice(0, visibleCount);

  const changeFilter = (setter) => (e) => {
    setter(e.target.value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleRefresh = () => {
    reload();
    reloadNotifications();
  };

  const handleProfilSaved = (saved) => {
    setProfil(saved);
    setEditingProfil(false);
  };

  const setOfferField = (name) => (e) => setOfferForm({ ...offerForm, [name]: e.target.value });

  const handleCreateOffer = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      ...offerForm,
      categorie: Number(offerForm.categorie),
      duree_mois: Number(offerForm.duree_mois),
    };
    const { ok } = await run(
      () =>
        apiFetch(ENDPOINTS.offres.liste, { method: "POST", body: JSON.stringify(payload) }),
      "Offre de stage publiée."
    );
    setSubmitting(false);
    if (ok) {
      setOfferForm(EMPTY_OFFER);
      setShowOfferForm(false);
      reload();
    }
  };

  const openDecision = (cand, decision) => {
    setMessage(null);
    setEvalFor(null);
    setDecisionFor({ cand, decision });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDecisionDone = (data, decision) => {
    setDecisionFor(null);
    if (decision === "refuser") {
      setMessage({ type: "success", text: "Candidature refusée : le candidat est informé." });
    } else if (data?.convention) {
      setMessage({
        type: "success",
        text: "Candidature acceptée : la convention de stage a été créée et le candidat est informé.",
      });
    } else {
      setMessage({
        type: "error",
        text: "Candidature acceptée, mais la convention n'a pas pu être générée. Contactez l'administrateur.",
      });
    }
    reload();
  };

  const openEvaluation = (cand) => {
    setMessage(null);
    setDecisionFor(null);
    setEvalFor(cand);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleEvaluationDone = () => {
    setEvalFor(null);
    reload();
  };

  const handleStopAnalyze = () => {
    stopRef.current = true;
  };

  // Lance l'analyse IA par lots (le serveur en traite quelques-unes par appel).
  // Le classement est rafraîchi après chaque lot ; les analyses déjà faites sont conservées.
  const handleAnalyze = async (offreId) => {
    stopRef.current = false;
    setAnalyzing(true);
    setAnalyzingOffer(offreId);
    setProgress(null);
    setMessage(null);
    let total = 0;
    let detail = "";
    let stopped = false;
    try {
      for (let i = 0; i < MAX_LOTS; i += 1) {
        if (stopRef.current) {
          stopped = true;
          break;
        }
        const body = offreId ? { offre: offreId } : {};
        const res = await apiFetch(ENDPOINTS.candidatures.analyserIA, {
          method: "POST",
          body: JSON.stringify(body),
        });
        const faites = res.analysees || 0;
        const restantes = res.restantes || 0;
        total += faites;
        detail = res.detail || "";
        setProgress({ done: total, total: total + restantes });
        await refreshSuggestions();
        if (!restantes || !faites) break;
      }
      if (detail) {
        setMessage({
          type: "error",
          text: `${total} candidature(s) analysée(s). ${detail} Les analyses déjà faites sont conservées : relancez pour continuer.`,
        });
      } else if (stopped) {
        setMessage({
          type: "success",
          text: `Analyse interrompue : ${total} candidature(s) analysée(s). Relancez pour continuer.`,
        });
      } else {
        setMessage({ type: "success", text: `${total} candidature(s) analysée(s) par l'IA.` });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: getErrorMessage(err, "L'analyse IA a échoué. Réessayez dans un instant."),
      });
    } finally {
      setAnalyzing(false);
      setProgress(null);
      reload();
    }
  };

  const handleToggleOffer = async (offre) => {
    const closed = !offre.active;
    const endpoint = closed
      ? ENDPOINTS.offres.reouvrir(offre.id)
      : ENDPOINTS.offres.cloturer(offre.id);
    const { ok } = await run(
      () => apiFetch(endpoint, { method: "POST" }),
      closed ? "Offre réouverte." : "Offre clôturée."
    );
    if (ok) reload();
  };

  const handleAttestation = async (conv) => {
    const { ok } = await run(
      () => apiFetch(ENDPOINTS.conventions.emettreAttestation(conv.id), { method: "POST" }),
      "Attestation de stage délivrée."
    );
    if (ok) reload();
  };

  if (loading) return <DashboardLoading />;
  if (error) return <DashboardError message={error} onRetry={reload} onLogout={logout} />;

  const today = new Date().toISOString().slice(0, 10);
  const onError = (text) => setMessage({ type: "error", text });

  // Sans profil entreprise, seule la création du profil est proposée
  if (!profil) {
    return (
      <section className="dash-page">
        <div className="dash-container">
          <DashboardHeader
            unreadCount={unreadCount}
            pill="Espace Entreprise"
            title={`Bienvenue, ${user.username}`}
            subtitle="Créez le profil de votre entreprise pour publier des offres de stage."
            onRefresh={handleRefresh}
            refreshing={refreshing}
            onLogout={logout}
          />
          <ProfilEntrepriseForm
            onSaved={(saved) => {
              setProfil(saved);
              setEditingProfil(false);
              reload();
            }}
          />
        </div>
      </section>
    );
  }

  return (
    <section className="dash-page">
      <div className="dash-container">
        <DashboardHeader
          unreadCount={unreadCount}
          pill="Espace Entreprise"
          title={`Bonjour, ${profil.nom_entreprise}`}
          subtitle="Publiez vos offres de stage, examinez les candidatures reçues et suivez les conventions."
          onRefresh={handleRefresh}
          refreshing={refreshing}
          onLogout={logout}
        >
          <button
            type="button"
            className="dash-btn dash-btn--primary"
            onClick={() => setShowOfferForm((v) => !v)}
          >
            <Plus size={16} aria-hidden="true" />
            Publier une offre
          </button>
        </DashboardHeader>

        <ActionAlert message={message} />

        <NotificationsCard {...notifs} />

        <div className="dash-kpis">
          <KpiCard
            icon={Briefcase}
            label="Offres ouvertes"
            value={offres.filter((o) => offerState(o).code === "OUVERTE").length}
          />
          <KpiCard icon={FileText} label="Candidatures reçues" value={candidatures.length} />
          <KpiCard
            icon={CheckCircle2}
            label="À traiter"
            value={candidatures.filter((c) => c.statut === "EN_ATTENTE").length}
          />
          <KpiCard icon={Award} label="Conventions" value={conventions.length} />
        </div>

        {editingProfil && (
          <div className="dash-stack">
            <ProfilEntrepriseForm
              profil={profil}
              onSaved={handleProfilSaved}
              onCancel={() => setEditingProfil(false)}
            />
          </div>
        )}

        {showOfferForm && (
          <form className="dash-card dash-form dash-stack" onSubmit={handleCreateOffer}>
            <h2 className="dash-card__title">Nouvelle offre de stage</h2>

            <div className="dash-grid-2">
              <label className="dash-field">
                <span>Titre du poste *</span>
                <input
                  type="text"
                  required
                  maxLength={255}
                  value={offerForm.titre}
                  onChange={setOfferField("titre")}
                  placeholder="Ex: Développeur Fullstack React / Django"
                />
              </label>

              <label className="dash-field">
                <span>Catégorie *</span>
                <select required value={offerForm.categorie} onChange={setOfferField("categorie")}>
                  <option value="">Choisir une catégorie</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nom}
                    </option>
                  ))}
                </select>
              </label>

              <label className="dash-field">
                <span>Domaine *</span>
                <input
                  type="text"
                  required
                  maxLength={150}
                  value={offerForm.domaine}
                  onChange={setOfferField("domaine")}
                  placeholder="Ex: Développement web"
                />
              </label>

              <label className="dash-field">
                <span>Ville *</span>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={offerForm.ville}
                  onChange={setOfferField("ville")}
                  placeholder="Ex: Antananarivo"
                />
              </label>

              <label className="dash-field">
                <span>Durée (en mois) *</span>
                <input
                  type="number"
                  required
                  min={1}
                  max={24}
                  value={offerForm.duree_mois}
                  onChange={setOfferField("duree_mois")}
                />
              </label>

              <label className="dash-field">
                <span>Date limite de candidature *</span>
                <input
                  type="date"
                  required
                  min={today}
                  value={offerForm.date_limite}
                  onChange={setOfferField("date_limite")}
                />
              </label>
            </div>

            <label className="dash-field">
              <span>Compétences requises *</span>
              <input
                type="text"
                required
                value={offerForm.competences_requises}
                onChange={setOfferField("competences_requises")}
                placeholder="Python, React, Django"
              />
              <small className="dash-hint">Séparez les compétences par des virgules.</small>
            </label>

            <label className="dash-field">
              <span>Description et missions *</span>
              <textarea
                rows={4}
                required
                value={offerForm.description}
                onChange={setOfferField("description")}
                placeholder="Décrivez les missions du stagiaire..."
              />
            </label>

            <div className="dash-form-actions">
              <button type="submit" className="dash-btn dash-btn--primary" disabled={submitting}>
                {submitting ? "Publication..." : "Publier l'offre"}
              </button>
              <button
                type="button"
                className="dash-btn dash-btn--ghost"
                onClick={() => setShowOfferForm(false)}
              >
                Annuler
              </button>
            </div>
          </form>
        )}

        {decisionFor && (
          <DecisionForm
            key={`${decisionFor.cand.id}-${decisionFor.decision}`}
            candidature={decisionFor.cand}
            decision={decisionFor.decision}
            run={run}
            onDone={handleDecisionDone}
            onCancel={() => setDecisionFor(null)}
          />
        )}

        {evalFor && (
          <EvaluationForm
            key={evalFor.id}
            candidature={evalFor}
            run={run}
            onDone={handleEvaluationDone}
            onCancel={() => setEvalFor(null)}
          />
        )}

        <SuggestionsIA
          suggestions={suggestions}
          analyzing={analyzing}
          analyzingOffer={analyzingOffer}
          progress={progress}
          onAnalyze={handleAnalyze}
          onStop={handleStopAnalyze}
          onAccept={(cand) => openDecision(cand, "accepter")}
          onError={onError}
        />

        <div className="dash-main-grid">
          <div className="dash-col-main">
            <section className="dash-card">
              <div className="dash-card__top">
                <h2 className="dash-card__title">
                  Candidatures reçues ({candidaturesFiltrees.length})
                </h2>
              </div>

              {candidatures.length === 0 ? (
                <p className="dash-muted">Aucune candidature reçue pour le moment.</p>
              ) : (
                <>
                  <div className="dash-toolbar">
                    <label>
                      <span>Offre</span>
                      <select value={tableOffer} onChange={changeFilter(setTableOffer)}>
                        <option value="">Toutes les offres</option>
                        {offres.map((o) => (
                          <option key={o.id} value={String(o.id)}>
                            {o.titre}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <span>Statut</span>
                      <select value={tableStatus} onChange={changeFilter(setTableStatus)}>
                        <option value="">Tous</option>
                        <option value="EN_ATTENTE">En attente</option>
                        <option value="ACCEPTEE">Acceptées</option>
                        <option value="REFUSEE">Refusées</option>
                      </select>
                    </label>
                    <label>
                      <span>Trier par</span>
                      <select value={tableSort} onChange={changeFilter(setTableSort)}>
                        <option value="score">Meilleur score IA</option>
                        <option value="date">Plus récentes</option>
                      </select>
                    </label>
                  </div>

                  {candidaturesFiltrees.length === 0 ? (
                    <p className="dash-muted">Aucune candidature ne correspond à ces filtres.</p>
                  ) : (
                    <div className="dash-table-wrap">
                      <table className="dash-table">
                        <thead>
                          <tr>
                            <th>Candidat</th>
                            <th>Offre</th>
                            <th>Statut</th>
                            <th>Score IA</th>
                            <th>Documents</th>
                            <th>Décision</th>
                          </tr>
                        </thead>
                        <tbody>
                          {candidaturesVisibles.map((cand) => (
                            <tr key={cand.id}>
                              <td>
                                <strong>
                                  {cand.etudiant?.nom_complet || `Candidat #${cand.id}`}
                                </strong>
                                <p className="dash-muted">
                                  {[cand.etudiant?.formation, cand.etudiant?.niveau_etudes]
                                    .filter(Boolean)
                                    .join(" · ") || cand.etudiant?.email}
                                </p>
                                {cand.message && <p className="dash-muted">« {cand.message} »</p>}
                              </td>
                              <td>{cand.offre?.titre || "—"}</td>
                              <td>
                                <StatusBadge status={cand.statut} label={cand.statut_libelle} />
                              </td>
                              <td>
                                <ScoreIaBadge analyse={cand.analyse_ia} />
                              </td>
                              <td>
                                <div className="dash-row-actions">
                                  <DownloadButton
                                    path={cand.cv_url}
                                    filename={`cv-${cand.etudiant?.nom_complet || cand.id}.pdf`}
                                    onError={onError}
                                  >
                                    CV
                                  </DownloadButton>
                                  <DownloadButton
                                    path={cand.lettre_url}
                                    filename={`lettre-${cand.etudiant?.nom_complet || cand.id}.pdf`}
                                    onError={onError}
                                  >
                                    Lettre
                                  </DownloadButton>
                                </div>
                              </td>
                              <td>
                                {cand.statut === "EN_ATTENTE" ? (
                                  <div className="dash-row-actions">
                                    <button
                                      type="button"
                                      className="dash-btn dash-btn--sm dash-btn--success"
                                      onClick={() => openDecision(cand, "accepter")}
                                    >
                                      <CheckCircle2 size={14} aria-hidden="true" />
                                      Accepter
                                    </button>
                                    <button
                                      type="button"
                                      className="dash-btn dash-btn--sm dash-btn--danger"
                                      onClick={() => openDecision(cand, "refuser")}
                                    >
                                      <XCircle size={14} aria-hidden="true" />
                                      Refuser
                                    </button>
                                  </div>
                                ) : (
                                  <div className="dash-row-actions">
                                    <span className="dash-muted">
                                      Traitée le {formatDate(cand.date_decision)}
                                    </span>
                                    {cand.statut === "ACCEPTEE" && (
                                      <button
                                        type="button"
                                        className="dash-btn dash-btn--sm dash-btn--outline"
                                        onClick={() => openEvaluation(cand)}
                                      >
                                        <ClipboardCheck size={14} aria-hidden="true" />
                                        {cand.evaluation
                                          ? `Évaluation (${cand.evaluation.moyenne}/20)`
                                          : "Évaluer le stagiaire"}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {candidaturesFiltrees.length > visibleCount && (
                    <div className="dash-more">
                      <button
                        type="button"
                        className="dash-btn dash-btn--outline"
                        onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                      >
                        Afficher plus ({candidaturesFiltrees.length - visibleCount} restantes)
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>

            <section className="dash-card">
              <div className="dash-card__top">
                <h2 className="dash-card__title">Mes offres de stage</h2>
              </div>

              {offres.length === 0 ? (
                <p className="dash-muted">Vous n'avez pas encore publié d'offre.</p>
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Titre</th>
                        <th>Ville</th>
                        <th>Date limite</th>
                        <th>Candidatures</th>
                        <th>État</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {offres.map((offre) => {
                        const state = offerState(offre);
                        return (
                          <tr key={offre.id}>
                            <td>
                              <strong>{offre.titre}</strong>
                              <p className="dash-muted">{offre.categorie_nom || offre.domaine}</p>
                            </td>
                            <td>{offre.ville || "—"}</td>
                            <td>{formatDate(offre.date_limite)}</td>
                            <td>{offre.nb_candidatures ?? 0}</td>
                            <td>
                              <StatusBadge status={state.code} label={state.label} />
                            </td>
                            <td>
                              <button
                                type="button"
                                className="dash-btn dash-btn--sm dash-btn--outline"
                                onClick={() => handleToggleOffer(offre)}
                              >
                                {offre.active ? "Clôturer" : "Rouvrir"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <ConventionsCard
              conventions={conventions}
              onError={onError}
              renderActions={(conv) =>
                conv.statut === "SIGNEE" && !conv.attestation_disponible ? (
                  <button
                    type="button"
                    className="dash-btn dash-btn--sm dash-btn--primary"
                    onClick={() => handleAttestation(conv)}
                  >
                    Délivrer l'attestation
                  </button>
                ) : null
              }
            />
          </div>

          <aside className="dash-col-side">
            <section className="dash-card">
              <div className="dash-card__top">
                <h2 className="dash-card__title">
                  <Building2 size={18} aria-hidden="true" /> Mon entreprise
                </h2>
              </div>
              {profil.logo && (
                <img className="dash-logo-preview" src={profil.logo} alt={`Logo ${profil.nom_entreprise}`} />
              )}
              <div className="dash-profile">
                <p>
                  <strong>Entreprise :</strong> {profil.nom_entreprise}
                </p>
                <p>
                  <strong>Secteur :</strong> {profil.secteur || "Non renseigné"}
                </p>
                <p>
                  <strong>Site web :</strong> {profil.site_web || "—"}
                </p>
                <p>
                  <strong>Téléphone :</strong> {profil.telephone || "—"}
                </p>
                <p>
                  <strong>Adresse :</strong> {profil.adresse || "—"}
                </p>
              </div>
              {!editingProfil && (
                <div className="dash-form-actions">
                  <button
                    type="button"
                    className="dash-btn dash-btn--outline"
                    onClick={() => setEditingProfil(true)}
                  >
                    Modifier le profil
                  </button>
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </section>
  );
}