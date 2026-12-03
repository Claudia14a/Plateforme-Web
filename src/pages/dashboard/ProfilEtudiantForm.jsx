import { useState } from "react";
import { FileText } from "lucide-react";
import { apiFetch } from "../../services/api";
import { ENDPOINTS } from "../../services/endpoints";
import {
  ActionAlert,
  OpenPdfLink,
  checkPdf,
  toFormData,
  useActionRunner,
} from "./dashboardShared";

const NIVEAUX = ["Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2", "Doctorat"];

/**
 * Création / modification du profil étudiant : PATCH /utilisateurs/profils-etudiants/me/
 * (le profil est créé automatiquement s'il n'existe pas). Envoi en multipart à cause du CV (PDF, 5 Mo max).
 */
export default function ProfilEtudiantForm({ user, profil, onSaved, onCancel }) {
  const { message, setMessage, run } = useActionRunner();
  const [saving, setSaving] = useState(false);
  const [cvFile, setCvFile] = useState(null);
  const [fileKey, setFileKey] = useState(0); // remet le champ fichier à zéro après l'envoi
  const [form, setForm] = useState({
    first_name: profil?.first_name ?? user.first_name ?? "",
    last_name: profil?.last_name ?? user.last_name ?? "",
    telephone: profil?.telephone ?? "",
    formation: profil?.formation ?? "",
    niveau_etudes: profil?.niveau_etudes ?? "",
    competences: profil?.competences ?? "",
    profil_public: profil?.profil_public ?? true,
  });

  const setField = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const handleFile = (e) => {
    const file = e.target.files?.[0] || null;
    const error = checkPdf(file);
    if (error) {
      setMessage({ type: "error", text: error });
      setCvFile(null);
      setFileKey((k) => k + 1);
      return;
    }
    setMessage(null);
    setCvFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const body = toFormData({ ...form, cv: cvFile || undefined });
    const { ok, data } = await run(
      () => apiFetch(ENDPOINTS.utilisateurs.profilEtudiantMe, { method: "PATCH", body }),
      "Profil enregistré."
    );
    setSaving(false);
    if (ok) {
      setCvFile(null);
      setFileKey((k) => k + 1);
      onSaved(data);
    }
  };

  return (
    <form className="dash-card dash-form" onSubmit={handleSubmit}>
      <h2 className="dash-card__title">Mon profil candidat</h2>
      <p className="dash-muted">
        Ces informations sont transmises aux entreprises auxquelles vous postulez. Votre CV
        sert de CV par défaut pour vos candidatures.
      </p>

      <ActionAlert message={message} />

      <div className="dash-grid-2">
        <label className="dash-field">
          <span>Prénom</span>
          <input type="text" value={form.first_name} onChange={setField("first_name")} />
        </label>
        <label className="dash-field">
          <span>Nom</span>
          <input type="text" value={form.last_name} onChange={setField("last_name")} />
        </label>
        <label className="dash-field">
          <span>Téléphone</span>
          <input
            type="tel"
            maxLength={20}
            value={form.telephone}
            onChange={setField("telephone")}
            placeholder="+261 34 00 000 00"
          />
        </label>
        <label className="dash-field">
          <span>Niveau d'études</span>
          <input
            type="text"
            list="niveaux-etudes"
            maxLength={50}
            value={form.niveau_etudes}
            onChange={setField("niveau_etudes")}
            placeholder="Ex: Master 2"
          />
          <datalist id="niveaux-etudes">
            {NIVEAUX.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </label>
      </div>

      <label className="dash-field">
        <span>Formation</span>
        <input
          type="text"
          maxLength={255}
          value={form.formation}
          onChange={setField("formation")}
          placeholder="Ex: Master Télécommunications et Réseaux"
        />
      </label>

      <label className="dash-field">
        <span>Compétences</span>
        <textarea
          rows={3}
          value={form.competences}
          onChange={setField("competences")}
          placeholder="Python, Django, React, Réseaux"
        />
        <small className="dash-hint">Séparez les compétences par des virgules.</small>
      </label>

      <div className="dash-field">
        <span>Curriculum vitae (PDF, 5 Mo maximum)</span>
        <input
          key={fileKey}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFile}
          className="dash-file"
        />
        {profil?.cv ? (
          <small className="dash-hint">
            <FileText size={13} aria-hidden="true" /> CV actuel :{" "}
            <OpenPdfLink url={profil.cv}>ouvrir</OpenPdfLink>
            . Choisir un nouveau fichier le remplace.
          </small>
        ) : (
          <small className="dash-hint">Aucun CV enregistré pour le moment.</small>
        )}
      </div>

      <label className="dash-check">
        <input
          type="checkbox"
          checked={form.profil_public}
          onChange={(e) => setForm({ ...form, profil_public: e.target.checked })}
        />
        <span>
          Apparaître dans l'annuaire public des étudiants (prénom, initiale, formation,
          niveau et compétences uniquement : jamais votre e-mail, téléphone ni CV).
        </span>
      </label>

      <div className="dash-form-actions">
        <button type="submit" className="dash-btn dash-btn--primary" disabled={saving}>
          {saving ? "Enregistrement..." : "Enregistrer le profil"}
        </button>
        {onCancel && (
          <button type="button" className="dash-btn dash-btn--ghost" onClick={onCancel}>
            Fermer
          </button>
        )}
      </div>
    </form>
  );
}