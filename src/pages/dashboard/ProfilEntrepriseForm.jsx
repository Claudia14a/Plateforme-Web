import { useState } from "react";
import { apiFetch } from "../../services/api";
import { ENDPOINTS } from "../../services/endpoints";
import { ActionAlert, checkImage, toFormData, useActionRunner } from "./dashboardShared";

/**
 * Profil de l'entreprise.
 *  - `profil` absent  -> création : POST /utilisateurs/profils-entreprises/
 *  - `profil` présent -> modification : PATCH /utilisateurs/profils-entreprises/me/
 * Envoi en multipart à cause du logo (image, 2 Mo max).
 */
export default function ProfilEntrepriseForm({ profil, onSaved, onCancel }) {
  const isCreation = !profil;
  const { message, setMessage, run } = useActionRunner();
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [form, setForm] = useState({
    nom_entreprise: profil?.nom_entreprise ?? "",
    secteur: profil?.secteur ?? "",
    site_web: profil?.site_web ?? "",
    telephone: profil?.telephone ?? "",
    adresse: profil?.adresse ?? "",
    description: profil?.description ?? "",
  });

  const setField = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  const handleLogo = (e) => {
    const file = e.target.files?.[0] || null;
    const error = checkImage(file);
    if (error) {
      setMessage({ type: "error", text: error });
      setLogoFile(null);
      setFileKey((k) => k + 1);
      return;
    }
    setMessage(null);
    setLogoFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const body = toFormData({ ...form, logo: logoFile || undefined });
    const request = isCreation
      ? () => apiFetch(ENDPOINTS.utilisateurs.profilsEntreprises, { method: "POST", body })
      : () => apiFetch(ENDPOINTS.utilisateurs.profilEntrepriseMe, { method: "PATCH", body });
    const { ok, data } = await run(
      request,
      isCreation ? "Profil entreprise créé." : "Profil enregistré."
    );
    setSaving(false);
    if (ok) {
      setLogoFile(null);
      setFileKey((k) => k + 1);
      onSaved(data);
    }
  };

  return (
    <form className="dash-card dash-form" onSubmit={handleSubmit}>
      <h2 className="dash-card__title">
        {isCreation ? "Créer le profil de mon entreprise" : "Profil de mon entreprise"}
      </h2>
      <p className="dash-muted">
        {isCreation
          ? "Renseignez votre entreprise pour pouvoir publier des offres de stage."
          : "Ces informations sont visibles publiquement dans l'annuaire des entreprises (sans votre e-mail)."}
      </p>

      <ActionAlert message={message} />

      <div className="dash-grid-2">
        <label className="dash-field">
          <span>Nom de l'entreprise *</span>
          <input
            type="text"
            required
            maxLength={255}
            value={form.nom_entreprise}
            onChange={setField("nom_entreprise")}
          />
        </label>
        <label className="dash-field">
          <span>Secteur d'activité *</span>
          <input
            type="text"
            required
            maxLength={150}
            value={form.secteur}
            onChange={setField("secteur")}
            placeholder="Ex: Technologies de l'information"
          />
        </label>
        <label className="dash-field">
          <span>Site web</span>
          <input
            type="url"
            value={form.site_web}
            onChange={setField("site_web")}
            placeholder="https://www.exemple.mg"
          />
        </label>
        <label className="dash-field">
          <span>Téléphone</span>
          <input
            type="tel"
            maxLength={20}
            value={form.telephone}
            onChange={setField("telephone")}
          />
        </label>
      </div>

      <label className="dash-field">
        <span>Adresse</span>
        <input
          type="text"
          maxLength={255}
          value={form.adresse}
          onChange={setField("adresse")}
        />
      </label>

      <label className="dash-field">
        <span>Description</span>
        <textarea
          rows={4}
          value={form.description}
          onChange={setField("description")}
          placeholder="Présentez votre activité, votre équipe et ce que vous proposez aux stagiaires."
        />
      </label>

      <div className="dash-field">
        <span>Logo (image, 2 Mo maximum)</span>
        <input
          key={fileKey}
          type="file"
          accept="image/*"
          onChange={handleLogo}
          className="dash-file"
        />
        {profil?.logo && !logoFile && (
          <img className="dash-logo-preview" src={profil.logo} alt="Logo actuel" />
        )}
      </div>

      <div className="dash-form-actions">
        <button type="submit" className="dash-btn dash-btn--primary" disabled={saving}>
          {saving ? "Enregistrement..." : isCreation ? "Créer mon profil" : "Enregistrer le profil"}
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