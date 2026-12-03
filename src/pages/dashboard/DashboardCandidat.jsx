import { useCallback, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Award, CheckCircle2, Clock, FileText, Send, User } from "lucide-react";
import { apiFetch } from "../../services/api";
import { ENDPOINTS } from "../../services/endpoints";
import ProfilEtudiantForm from "./ProfilEtudiantForm";
import { EvaluationsCard } from "./EvaluationStage";
import {
  FILTRES_OFFRES_VIDES,
  OFFRES_PAGE,
  OffresFilterBar,
  filtrerOffresDashboard,
} from "./OffresFilterBar";
import {
  ActionAlert,
  ConventionsCard,
  DashboardError,
  DashboardHeader,
  DashboardLoading,
  DownloadButton,
  KpiCard,
  NotificationsCard,
  OpenPdfLink,
  StatusBadge,
  checkPdf,
  formatDate,
  fullName,
  normalizeList,
  toFormData,
  totalCount,
  useActionRunner,
  useDashboardLoader,
  useLogout,
  useNotifications,
} from "./dashboardShared";

const CHAMPS_PROFIL = ["telephone", "formation", "niveau_etudes", "competences", "cv"];

function tauxProfil(profil) {
  if (!profil) return 0;
  const remplis = CHAMPS_PROFIL.filter((champ) => Boolean(profil[champ])).length;
  return Math.round((remplis / CHAMPS_PROFIL.length) * 100);
}

const profilVide = (profil) => !profil?.formation && !profil?.competences && !profil?.cv;

/* ------------------------------------------------------------------ */
/* Formulaire de candidature : POST /candidatures/mes-candidatures/    */
/* Lettre de motivation obligatoire (PDF) ; CV facultatif : à défaut,  */
/* le CV du profil est utilisé (voir CandidatureCreateSerializer).     */
/* ------------------------------------------------------------------ */

function ApplyForm({ offre, profil, run, onDone, onCancel }) {
  const [lettre, setLettre] = useState(null);
  const [cv, setCv] = useState(null);
  const [message, setMessage] = useState("");
  const [localError, setLocalError] = useState("");
  const [sending, setSending] = useState(false);

  const pickFile = (setter) => (e) => {
    const file = e.target.files?.[0] || null;
    const error = checkPdf(file);
    setLocalError(error);
    setter(error ? null : file);
    if (error) e.target.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!lettre) return setLocalError("Joignez votre lettre de motivation (PDF).");
    if (!cv && !profil?.cv) {
      return setLocalError(
        "Joignez un CV (PDF) ou ajoutez-le d'abord à votre profil."
      );
    }
    setLocalError("");
    setSending(true);
    const { ok } = await run(
      () =>
        apiFetch(ENDPOINTS.candidatures.mesCandidatures, {
          method: "POST",
          body: toFormData({
            offre: offre.id,
            lettre_motivation: lettre,
            cv: cv || undefined,
            message,
          }),
        }),
      `Candidature envoyée à ${offre.entreprise_nom}.`
    );
    setSending(false);
    if (ok) onDone();
  };

  return (
    <form className="dash-card dash-form" onSubmit={handleSubmit}>
      <h2 className="dash-card__title">Postuler : {offre.titre}</h2>
      <p className="dash-muted">
        {offre.entreprise_nom} · {offre.ville} · {offre.duree_mois} mois · avant le{" "}
        {formatDate(offre.date_limite)}
      </p>

      {localError && (
        <div className="dash-alert dash-alert--error" role="alert">
          {localError}
        </div>
      )}

      <div className="dash-field">
        <span>Lettre de motivation (PDF) *</span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          required
          onChange={pickFile(setLettre)}
          className="dash-file"
        />
      </div>

      <div className="dash-field">
        <span>CV pour cette candidature (PDF, facultatif)</span>
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={pickFile(setCv)}
          className="dash-file"
        />
        <small className="dash-hint">
          {profil?.cv
            ? "Sans fichier, le CV de votre profil sera utilisé."
            : "Vous n'avez pas de CV dans votre profil : joignez-en un ici."}
        </small>
      </div>

      <label className="dash-field">
        <span>Message à l'entreprise (facultatif)</span>
        <textarea rows={3} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>

      <div className="dash-form-actions">
        <button type="submit" className="dash-btn dash-btn--primary" disabled={sending}>
          <Send size={16} aria-hidden="true" />
          {sending ? "Envoi..." : "Envoyer ma candidature"}
        </button>
        <button type="button" className="dash-btn dash-btn--ghost" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */

/** Colonne « Réponse de l'entreprise » : décision, date et message éventuel. */
function ReponseEntreprise({ cand }) {
  if (cand.statut === "EN_ATTENTE") {
    return <span className="dash-muted">En attente de la réponse de l'entreprise.</span>;
  }
  const acceptee = cand.statut === "ACCEPTEE";
  return (
    <div>
      <strong>{acceptee ? "Candidature acceptée" : "Candidature non retenue"}</strong>
      {cand.date_decision && <p className="dash-muted">le {formatDate(cand.date_decision)}</p>}
      {cand.commentaire_entreprise && (
        <p className="dash-muted">« {cand.commentaire_entreprise} »</p>
      )}
    </div>
  );
}

export default function DashboardCandidat() {
  const { user } = useOutletContext();
  const logout = useLogout();
  const { message, setMessage, run } = useActionRunner();

  const [profil, setProfil] = useState(null);
  const [candidatures, setCandidatures] = useState([]);
  const [offres, setOffres] = useState({ items: [], total: 0 });
  const [conventions, setConventions] = useState([]);
  const [editingProfil, setEditingProfil] = useState(false);
  const [applyTo, setApplyTo] = useState(null);
  const [filtreOffres, setFiltreOffres] = useState(FILTRES_OFFRES_VIDES);
  const [offresVisibles, setOffresVisibles] = useState(OFFRES_PAGE);
  const firstLoad = useRef(true);
  const notifs = useNotifications();
  const { unreadCount, reloadNotifications } = notifs;

  const loader = useCallback(async () => {
    const [profilRes, candRes, offresRes, convRes] = await Promise.allSettled([
      apiFetch(ENDPOINTS.utilisateurs.profilEtudiantMe),
      apiFetch(ENDPOINTS.candidatures.mesCandidatures),
      apiFetch(ENDPOINTS.offres.liste),
      apiFetch(ENDPOINTS.conventions.liste),
    ]);
    if (profilRes.status === "fulfilled") {
      setProfil(profilRes.value);
      // Première visite : on ouvre directement le formulaire pour créer son profil
      if (firstLoad.current && profilVide(profilRes.value)) setEditingProfil(true);
      firstLoad.current = false;
    }
    if (candRes.status === "fulfilled") setCandidatures(normalizeList(candRes.value));
    if (offresRes.status === "fulfilled") {
      setOffres({ items: normalizeList(offresRes.value), total: totalCount(offresRes.value) });
    }
    if (convRes.status === "fulfilled") setConventions(normalizeList(convRes.value));
  }, []);

  // Actualisation automatique toutes les 15 s : les réponses des entreprises apparaissent seules
  const { loading, refreshing, error, reload } = useDashboardLoader(loader, {
    paused: editingProfil || Boolean(applyTo),
  });

  const handleRefresh = () => {
    reload();
    reloadNotifications();
  };

  const handleProfilSaved = (saved) => {
    setProfil(saved);
    setEditingProfil(false);
  };

  const handleApplied = () => {
    setApplyTo(null);
    reload();
  };

  const handleWithdraw = async (cand) => {
    if (!window.confirm(`Retirer votre candidature à « ${cand.offre.titre} » ?`)) return;
    const { ok } = await run(
      () => apiFetch(ENDPOINTS.candidatures.retirer(cand.id), { method: "DELETE" }),
      "Candidature retirée."
    );
    if (ok) reload();
  };

  if (loading) return <DashboardLoading />;
  if (error) return <DashboardError message={error} onRetry={reload} onLogout={logout} />;

  const nom = fullName(profil) || fullName(user) || user.username;
  const enAttente = candidatures.filter((c) => c.statut === "EN_ATTENTE").length;
  const acceptees = candidatures.filter((c) => c.statut === "ACCEPTEE").length;
  const dejaPostule = new Set(candidatures.map((c) => c.offre?.id));
  const offresOuvertes = offres.items.filter((o) => !dejaPostule.has(o.id) && o.active);
  const categoriesOffres = [...new Set(offresOuvertes.map((o) => o.categorie_nom).filter(Boolean))].sort(
    (a, b) => a.localeCompare(b, "fr")
  );
  const offresFiltrees = filtrerOffresDashboard(offresOuvertes, filtreOffres);
  const offresAffichees = offresFiltrees.slice(0, offresVisibles);
  const changerFiltres = (partiel) => {
    setFiltreOffres((actuels) => ({ ...actuels, ...partiel }));
    setOffresVisibles(OFFRES_PAGE);
  };
  const reinitialiserFiltres = () => {
    setFiltreOffres(FILTRES_OFFRES_VIDES);
    setOffresVisibles(OFFRES_PAGE);
  };
  const taux = tauxProfil(profil);

  return (
    <section className="dash-page">
      <div className="dash-container">
        <DashboardHeader
          unreadCount={unreadCount}
          pill="Espace Candidat"
          title={`Bonjour, ${profil?.first_name || user.first_name || user.username}`}
          subtitle="Complétez votre profil, postulez aux offres de stage et suivez vos candidatures et conventions."
          onRefresh={handleRefresh}
          refreshing={refreshing}
          onLogout={logout}
        />

        <ActionAlert message={message} />

        <NotificationsCard {...notifs} />

        <div className="dash-kpis">
          <KpiCard icon={FileText} label="Candidatures envoyées" value={candidatures.length} />
          <KpiCard icon={Clock} label="En attente de réponse" value={enAttente} />
          <KpiCard icon={CheckCircle2} label="Acceptées" value={acceptees} />
          <KpiCard icon={Award} label="Conventions" value={conventions.length} />
        </div>

        <div className="dash-main-grid">
          <div className="dash-col-main">
            {editingProfil && (
              <ProfilEtudiantForm
                user={user}
                profil={profil}
                onSaved={handleProfilSaved}
                onCancel={profilVide(profil) ? undefined : () => setEditingProfil(false)}
              />
            )}

            {applyTo && (
              <ApplyForm
                offre={applyTo}
                profil={profil}
                run={run}
                onDone={handleApplied}
                onCancel={() => setApplyTo(null)}
              />
            )}

            <section className="dash-card">
              <div className="dash-card__top">
                <h2 className="dash-card__title">Offres de stage ouvertes</h2>
                <span className="dash-muted">
                  {offresFiltrees.length === offresOuvertes.length
                    ? `${offresOuvertes.length} disponible(s)`
                    : `${offresFiltrees.length} sur ${offresOuvertes.length}`}
                </span>
              </div>

              {offresOuvertes.length === 0 ? (
                <p className="dash-muted">
                  Aucune nouvelle offre pour le moment : vous avez déjà postulé aux offres
                  ouvertes.
                </p>
              ) : (
                <>
                  <OffresFilterBar
                    filtres={filtreOffres}
                    categories={categoriesOffres}
                    onChange={changerFiltres}
                    onReset={reinitialiserFiltres}
                  />

                  {offresFiltrees.length === 0 ? (
                    <div className="dash-empty">
                      <p>Aucune offre ne correspond à votre recherche.</p>
                      <button
                        type="button"
                        className="dash-btn dash-btn--sm dash-btn--outline"
                        onClick={reinitialiserFiltres}
                      >
                        Réinitialiser les filtres
                      </button>
                    </div>
                  ) : (
                    <div className="dash-table-wrap">
                      <table className="dash-table">
                        <thead>
                          <tr>
                            <th>Offre</th>
                            <th>Entreprise</th>
                            <th>Durée</th>
                            <th>Date limite</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {offresAffichees.map((offre) => (
                            <tr key={offre.id}>
                              <td>
                                <strong>{offre.titre}</strong>
                                <p className="dash-muted">
                                  {[offre.categorie_nom, offre.ville].filter(Boolean).join(" · ")}
                                </p>
                              </td>
                              <td>{offre.entreprise_nom}</td>
                              <td>{offre.duree_mois} mois</td>
                              <td>{formatDate(offre.date_limite)}</td>
                              <td>
                                <button
                                  type="button"
                                  className="dash-btn dash-btn--sm dash-btn--primary"
                                  onClick={() => {
                                    setMessage(null);
                                    setApplyTo(offre);
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                  }}
                                >
                                  Postuler
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {offresFiltrees.length > offresVisibles && (
                    <div className="dash-form-actions dash-center">
                      <button
                        type="button"
                        className="dash-btn dash-btn--outline"
                        onClick={() => setOffresVisibles((n) => n + OFFRES_PAGE)}
                      >
                        Voir plus ({offresFiltrees.length - offresVisibles})
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>

            <section className="dash-card">
              <div className="dash-card__top">
                <h2 className="dash-card__title">Mes candidatures</h2>
              </div>

              {candidatures.length === 0 ? (
                <p className="dash-muted">Vous n'avez pas encore postulé à une offre de stage.</p>
              ) : (
                <div className="dash-table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Offre</th>
                        <th>Entreprise</th>
                        <th>Statut</th>
                        <th>Réponse de l'entreprise</th>
                        <th>Documents</th>
                      </tr>
                    </thead>
                    <tbody>
                      {candidatures.map((cand) => (
                        <tr key={cand.id}>
                          <td>
                            <strong>{cand.offre?.titre || "Offre"}</strong>
                            <p className="dash-muted">
                              Envoyée le {formatDate(cand.date_candidature)}
                            </p>
                          </td>
                          <td>{cand.offre?.entreprise_nom || "—"}</td>
                          <td>
                            <StatusBadge status={cand.statut} label={cand.statut_libelle} />
                          </td>
                          <td>
                            <ReponseEntreprise cand={cand} />
                          </td>
                          <td>
                            <div className="dash-row-actions">
                              <DownloadButton
                                path={cand.cv_url}
                                filename={`cv-${cand.id}.pdf`}
                                onError={(text) => setMessage({ type: "error", text })}
                              >
                                CV
                              </DownloadButton>
                              <DownloadButton
                                path={cand.lettre_url}
                                filename={`lettre-${cand.id}.pdf`}
                                onError={(text) => setMessage({ type: "error", text })}
                              >
                                Lettre
                              </DownloadButton>
                              {cand.statut === "EN_ATTENTE" && (
                                <button
                                  type="button"
                                  className="dash-btn dash-btn--sm dash-btn--danger"
                                  onClick={() => handleWithdraw(cand)}
                                >
                                  Retirer
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <ConventionsCard
              conventions={conventions}
              onError={(text) => setMessage({ type: "error", text })}
            />

            <EvaluationsCard candidatures={candidatures} />
          </div>

          <aside className="dash-col-side">
            <section className="dash-card">
              <div className="dash-card__top">
                <h2 className="dash-card__title">
                  <User size={18} aria-hidden="true" /> Mon profil
                </h2>
              </div>
              <div className="dash-profile">
                <p>
                  <strong>Nom :</strong> {nom}
                </p>
                <p>
                  <strong>E-mail :</strong> {user.email || "—"}
                </p>
                <p>
                  <strong>Téléphone :</strong> {profil?.telephone || "—"}
                </p>
                <p>
                  <strong>Formation :</strong> {profil?.formation || "Non renseignée"}
                </p>
                <p>
                  <strong>Niveau :</strong> {profil?.niveau_etudes || "Non renseigné"}
                </p>
                <p>
                  <strong>Compétences :</strong> {profil?.competences || "Non renseignées"}
                </p>
                <p>
                  <strong>CV :</strong>{" "}
                  {profil?.cv ? (
                    <OpenPdfLink url={profil.cv}>Ouvrir mon CV</OpenPdfLink>
                  ) : (
                    "Aucun CV ajouté"
                  )}
                </p>
                <p className="dash-muted">Profil complété à {taux} %</p>
              </div>
              {!editingProfil && (
                <div className="dash-form-actions">
                  <button
                    type="button"
                    className="dash-btn dash-btn--outline"
                    onClick={() => setEditingProfil(true)}
                  >
                    {taux < 100 ? "Compléter mon profil" : "Modifier mon profil"}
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