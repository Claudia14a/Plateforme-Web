import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { apiFetch } from "../../services/api";
import { ENDPOINTS } from "../../services/endpoints";

/**
 * Décision de l'entreprise sur une candidature (accepter / refuser) avec un message
 * pour le candidat : il apparaît dans sa colonne « Réponse de l'entreprise » et dans l'e-mail.
 * À l'acceptation, la date de début du stage est facultative : sans elle, la convention
 * prend automatiquement le premier lundi situé au moins 14 jours plus tard.
 */
export function DecisionForm({ candidature, decision, run, onDone, onCancel }) {
  const accepter = decision === "accepter";
  const [commentaire, setCommentaire] = useState("");
  const [dateDebut, setDateDebut] = useState("");
  const [sending, setSending] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    const payload = { commentaire: commentaire.trim() };
    if (accepter && dateDebut) payload.date_debut = dateDebut;
    const endpoint = accepter
      ? ENDPOINTS.candidatures.accepter(candidature.id)
      : ENDPOINTS.candidatures.refuser(candidature.id);
    const { ok, data } = await run(() =>
      apiFetch(endpoint, { method: "POST", body: JSON.stringify(payload) })
    );
    setSending(false);
    if (ok) onDone(data, decision);
  };

  return (
    <form className="dash-card dash-form dash-stack" onSubmit={handleSubmit}>
      <h2 className="dash-card__title">
        {accepter ? "Accepter" : "Refuser"} la candidature de{" "}
        {candidature.etudiant?.nom_complet || `candidat #${candidature.id}`}
      </h2>
      <p className="dash-muted">Offre : {candidature.offre?.titre || "—"}</p>

      <label className="dash-field">
        <span>Message pour le candidat (facultatif)</span>
        <textarea
          rows={3}
          maxLength={2000}
          value={commentaire}
          onChange={(e) => setCommentaire(e.target.value)}
          placeholder={
            accepter
              ? "Ex : Bienvenue dans l'équipe, nous vous contacterons pour la suite."
              : "Ex : Votre profil ne correspond pas aux compétences recherchées."
          }
        />
      </label>

      {accepter && (
        <label className="dash-field">
          <span>Date de début du stage (facultatif)</span>
          <input
            type="date"
            min={today}
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
          />
          <small className="dash-hint">
            Sans date, la convention prend le premier lundi situé au moins 14 jours plus tard.
          </small>
        </label>
      )}

      <div className="dash-form-actions">
        <button
          type="submit"
          className={`dash-btn ${accepter ? "dash-btn--success" : "dash-btn--danger"}`}
          disabled={sending}
        >
          {accepter ? (
            <CheckCircle2 size={16} aria-hidden="true" />
          ) : (
            <XCircle size={16} aria-hidden="true" />
          )}
          {sending ? "Envoi..." : accepter ? "Confirmer l'acceptation" : "Confirmer le refus"}
        </button>
        <button type="button" className="dash-btn dash-btn--ghost" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  );
}