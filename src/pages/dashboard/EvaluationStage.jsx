import { useState } from "react";
import { ClipboardCheck } from "lucide-react";
import { apiFetch } from "../../services/api";
import { ENDPOINTS } from "../../services/endpoints";
import { StatusBadge, formatDate } from "./dashboardShared";

/**
 * Évaluation de stage
 * - Entreprise : EvaluationForm (création / modification) -> /candidatures/recues/<id>/evaluation/
 * - Candidat   : EvaluationsCard (lecture seule, données fournies par /candidatures/mes-candidatures/)
 */

const NOTES = [
  { name: "note_technique", label: "Compétences techniques" },
  { name: "note_autonomie", label: "Autonomie" },
  { name: "note_communication", label: "Communication" },
  { name: "note_assiduite", label: "Assiduité et ponctualité" },
];

/** URL de l'évaluation d'une candidature (ENDPOINTS.candidatures.evaluation si elle existe). */
export function evaluationEndpoint(candidatureId) {
  const direct = ENDPOINTS.candidatures?.evaluation;
  if (typeof direct === "function") return direct(candidatureId);
  // Sinon on déduit l'URL de celle de l'action « accepter » : .../recues/<id>/accepter/
  return ENDPOINTS.candidatures
    .accepter(candidatureId)
    .replace(/accepter\/?$/, "evaluation/");
}

const NOTE_MAX = 20;

/** Message d'erreur d'une note, ou "" si elle est valide (ou pas encore saisie). */
function erreurNote(valeur) {
  if (valeur === "") return "";
  if (!/^\d+$/.test(valeur)) return "Entrez un nombre entier (sans virgule ni signe).";
  if (Number(valeur) > NOTE_MAX) return `La note maximale est ${NOTE_MAX}.`;
  return "";
}

function moyenne(values) {
  const nombres = values.map(Number);
  if (nombres.some((n) => Number.isNaN(n))) return null;
  return Math.round((nombres.reduce((a, b) => a + b, 0) / nombres.length) * 100) / 100;
}

/* ------------------------------------------------------------------ */
/* Formulaire (espace entreprise)                                      */
/* ------------------------------------------------------------------ */

export function EvaluationForm({ candidature, run, onDone, onCancel }) {
  const existante = candidature.evaluation || null;

  const [notes, setNotes] = useState(() =>
    Object.fromEntries(NOTES.map(({ name }) => [name, existante ? String(existante[name]) : ""]))
  );
  const [appreciation, setAppreciation] = useState(existante?.appreciation || "");
  const [pointsForts, setPointsForts] = useState(existante?.points_forts || "");
  const [axes, setAxes] = useState(existante?.axes_amelioration || "");
  const [recommande, setRecommande] = useState(Boolean(existante?.recommande));
  const [localError, setLocalError] = useState("");
  const [sending, setSending] = useState(false);

  const setNote = (name) => (e) => setNotes({ ...notes, [name]: e.target.value.trim() });
  const erreurs = Object.fromEntries(NOTES.map(({ name }) => [name, erreurNote(notes[name])]));
  const notesInvalides = NOTES.some(({ name }) => erreurs[name] !== "");
  const toutesRemplies = NOTES.every(({ name }) => notes[name] !== "");
  const moyenneActuelle =
    toutesRemplies && !notesInvalides ? moyenne(NOTES.map(({ name }) => notes[name])) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    for (const { name, label } of NOTES) {
      const valeur = Number(notes[name]);
      if (notes[name] === "" || erreurNote(notes[name]) || !Number.isInteger(valeur) || valeur < 0 || valeur > NOTE_MAX) {
        return setLocalError(`${label} : indiquez une note entière entre 0 et 20.`);
      }
    }
    setLocalError("");
    setSending(true);
    const payload = {
      ...Object.fromEntries(NOTES.map(({ name }) => [name, Number(notes[name])])),
      appreciation,
      points_forts: pointsForts,
      axes_amelioration: axes,
      recommande,
    };
    const { ok } = await run(
      () =>
        apiFetch(evaluationEndpoint(candidature.id), {
          method: existante ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }),
      existante ? "Évaluation de stage mise à jour." : "Évaluation de stage enregistrée."
    );
    setSending(false);
    if (ok) onDone();
  };

  return (
    <form className="dash-card dash-form dash-stack" onSubmit={handleSubmit} noValidate>
      <h2 className="dash-card__title">
        <ClipboardCheck size={18} aria-hidden="true" />{" "}
        {existante ? "Modifier l'évaluation" : "Évaluer le stagiaire"} :{" "}
        {candidature.etudiant?.nom_complet || `Candidat #${candidature.id}`}
      </h2>
      <p className="dash-muted">
        Stage : {candidature.offre?.titre || "—"}. Notes sur 20, visibles par le stagiaire.
      </p>

      {localError && (
        <div className="dash-alert dash-alert--error" role="alert">
          {localError}
        </div>
      )}

      <div className="dash-grid-2">
        {NOTES.map(({ name, label }) => (
          <label key={name} className="dash-field">
            <span>{label} (/20) *</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              required
              value={notes[name]}
              onChange={setNote(name)}
              aria-invalid={erreurs[name] ? "true" : "false"}
            />
            {erreurs[name] && (
              <small className="dash-hint" role="alert" style={{ color: "#b91c1c" }}>
                {erreurs[name]}
              </small>
            )}
          </label>
        ))}
      </div>

      <p className="dash-muted">
        Moyenne :{" "}
        <strong>
          {moyenneActuelle !== null ? `${moyenneActuelle} / 20` : "—"}
        </strong>
      </p>

      <label className="dash-field">
        <span>Appréciation générale</span>
        <textarea rows={3} value={appreciation} onChange={(e) => setAppreciation(e.target.value)} />
      </label>

      <div className="dash-grid-2">
        <label className="dash-field">
          <span>Points forts</span>
          <textarea rows={3} value={pointsForts} onChange={(e) => setPointsForts(e.target.value)} />
        </label>
        <label className="dash-field">
          <span>Axes d'amélioration</span>
          <textarea rows={3} value={axes} onChange={(e) => setAxes(e.target.value)} />
        </label>
      </div>

      <label className="dash-field">
        <span>
          <input
            type="checkbox"
            checked={recommande}
            onChange={(e) => setRecommande(e.target.checked)}
          />{" "}
          Je recommande ce stagiaire
        </span>
      </label>

      <div className="dash-form-actions">
        <button
          type="submit"
          className="dash-btn dash-btn--primary"
          disabled={sending || notesInvalides}
        >
          {sending ? "Enregistrement..." : existante ? "Mettre à jour" : "Enregistrer l'évaluation"}
        </button>
        <button type="button" className="dash-btn dash-btn--ghost" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Lecture seule (espace candidat)                                     */
/* ------------------------------------------------------------------ */

function EvaluationView({ evaluation }) {
  return (
    <div className="dash-profile">
      <p>
        <strong>Moyenne :</strong> {evaluation.moyenne} / 20{" "}
        <StatusBadge
          status={evaluation.recommande ? "ACCEPTEE" : "EN_ATTENTE"}
          label={evaluation.recommande ? "Recommandé" : "Non recommandé"}
        />
      </p>
      {NOTES.map(({ name, label }) => (
        <p key={name}>
          <strong>{label} :</strong> {evaluation[name]} / 20
        </p>
      ))}
      {evaluation.appreciation && (
        <p>
          <strong>Appréciation :</strong> {evaluation.appreciation}
        </p>
      )}
      {evaluation.points_forts && (
        <p>
          <strong>Points forts :</strong> {evaluation.points_forts}
        </p>
      )}
      {evaluation.axes_amelioration && (
        <p>
          <strong>Axes d'amélioration :</strong> {evaluation.axes_amelioration}
        </p>
      )}
      <p className="dash-muted">Évaluée le {formatDate(evaluation.date_evaluation)}</p>
    </div>
  );
}

export function EvaluationsCard({ candidatures }) {
  const acceptees = candidatures.filter((c) => c.statut === "ACCEPTEE");
  if (acceptees.length === 0) return null;

  return (
    <section className="dash-card">
      <div className="dash-card__top">
        <h2 className="dash-card__title">
          <ClipboardCheck size={18} aria-hidden="true" /> Évaluation de mon stage
        </h2>
      </div>
      <ul className="dash-list">
        {acceptees.map((cand) => (
          <li key={cand.id} className="dash-list__item">
            <div>
              <strong>{cand.offre?.titre || "Stage"}</strong>
              <p className="dash-muted">{cand.offre?.entreprise_nom || ""}</p>
              {cand.evaluation ? (
                <EvaluationView evaluation={cand.evaluation} />
              ) : (
                <p className="dash-muted">
                  L'entreprise n'a pas encore renseigné l'évaluation de votre stage.
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}