import { useState } from "react";
import {
  User,
  AtSign,
  Building2,
  Briefcase,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  KeyRound,
} from "lucide-react";
import { apiFetch, setTokens } from "../services/api";
import { ENDPOINTS } from "../services/endpoints";

export default function SignupForm({ onSwitchToLogin, onSubmitSuccess }) {
  const [role, setRole] = useState("ETUDIANT"); // "ETUDIANT" | "ENTREPRISE"
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [secteur, setSecteur] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Confirmation d'inscription par code 2FA
  const [pending2fa, setPending2fa] = useState(null); // { mfa_token, email, detail }
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);

    const nameParts = fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ");

    const payload =
      role === "ENTREPRISE"
        ? {
            username: username.trim(),
            email: email.trim(),
            password,
            role: "ENTREPRISE",
            nom_entreprise: fullName.trim(),
            secteur: secteur.trim(),
          }
        : {
            username: username.trim(),
            email: email.trim(),
            password,
            role: "ETUDIANT",
            first_name: firstName,
            last_name: lastName,
          };

    try {
      const data = await apiFetch(ENDPOINTS.utilisateurs.register, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (data.requires_2fa) {
        setPending2fa({
          mfa_token: data.mfa_token,
          email: data.email,
          detail: data.detail,
        });
      } else if (data.access) {
        setTokens({ access: data.access, refresh: data.refresh });
        onSubmitSuccess?.(data);
      } else {
        setInfoMsg(
          data.detail ||
            "Compte créé. Vérifiez votre boîte mail pour confirmer votre adresse."
        );
      }
    } catch (err) {
      const d = err.data || {};
      const firstFieldError = Object.values(d).flat().find(Boolean);
      setErrorMsg(
        d.detail || firstFieldError || "Erreur lors de l'inscription."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySignupCode = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);

    try {
      const data = await apiFetch(ENDPOINTS.auth.verify2fa, {
        method: "POST",
        body: JSON.stringify({
          mfa_token: pending2fa.mfa_token,
          code: code.trim(),
        }),
      });
      setTokens({ access: data.access, refresh: data.refresh });
      onSubmitSuccess?.(data);
    } catch (err) {
      const d = err.data || {};
      setErrorMsg(d.detail || d.code?.[0] || "Code invalide ou expiré.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!pending2fa?.mfa_token) return;
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);

    try {
      const data = await apiFetch(ENDPOINTS.auth.resend2fa, {
        method: "POST",
        body: JSON.stringify({ mfa_token: pending2fa.mfa_token }),
      });
      setInfoMsg(data.detail || "Un nouveau code a été envoyé.");
    } catch (err) {
      setErrorMsg(err.data?.detail || "Impossible de renvoyer le code.");
    } finally {
      setLoading(false);
    }
  };

  if (pending2fa) {
    return (
      <form className="auth-form" onSubmit={handleVerifySignupCode}>
        <div className="auth-form__header">
          <h2 className="auth-form__title">Confirmer votre e-mail</h2>
          <p className="auth-form__subtitle">
            {pending2fa.detail ||
              `Entrez le code à 6 chiffres envoyé à ${pending2fa.email}.`}
          </p>
        </div>

        {errorMsg && <p className="auth-form__error">{errorMsg}</p>}
        {infoMsg && <p className="auth-form__info">{infoMsg}</p>}

        <div className="auth-form__group">
          <label htmlFor="signup-2fa-code" className="auth-form__label">
            Code de confirmation
          </label>
          <div className="auth-form__input-wrapper">
            <KeyRound size={18} className="auth-form__icon" aria-hidden="true" />
            <input
              id="signup-2fa-code"
              type="text"
              inputMode="numeric"
              maxLength={6}
              minLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="auth-form__input"
            />
          </div>
        </div>

        <button type="submit" className="auth-form__submit" disabled={loading}>
          {loading ? "Activation..." : "Activer mon compte"}
          <ArrowRight size={18} aria-hidden="true" />
        </button>

        <div className="auth-form__footer">
          <button
            type="button"
            className="auth-form__switch-btn"
            onClick={handleResendCode}
            disabled={loading}
          >
            Renvoyer un code
          </button>
        </div>
      </form>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleRegisterSubmit}>
      <div className="auth-form__header">
        <h2 className="auth-form__title">Créer un compte</h2>
        <p className="auth-form__subtitle">
          Rejoignez la plateforme en quelques secondes.
        </p>
      </div>

      {errorMsg && <p className="auth-form__error">{errorMsg}</p>}
      {infoMsg && <p className="auth-form__info">{infoMsg}</p>}

      {/* Sélecteur de type de compte */}
      <div className="auth-form__roles" role="group" aria-label="Type de profil">
        <button
          type="button"
          className={`auth-form__role-btn ${
            role === "ETUDIANT" ? "is-active" : ""
          }`}
          onClick={() => setRole("ETUDIANT")}
        >
          <User size={16} aria-hidden="true" />
          Candidat
        </button>
        <button
          type="button"
          className={`auth-form__role-btn ${
            role === "ENTREPRISE" ? "is-active" : ""
          }`}
          onClick={() => setRole("ENTREPRISE")}
        >
          <Building2 size={16} aria-hidden="true" />
          Entreprise
        </button>
      </div>

      <div className="auth-form__group">
        <label htmlFor="signup-username" className="auth-form__label">
          Nom d'utilisateur
        </label>
        <div className="auth-form__input-wrapper">
          <AtSign size={18} className="auth-form__icon" aria-hidden="true" />
          <input
            id="signup-username"
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="ex: marie_claudia"
            className="auth-form__input"
          />
        </div>
      </div>

      <div className="auth-form__group">
        <label htmlFor="signup-name" className="auth-form__label">
          {role === "ENTREPRISE" ? "Nom de l'entreprise" : "Nom complet"}
        </label>
        <div className="auth-form__input-wrapper">
          {role === "ENTREPRISE" ? (
            <Building2
              size={18}
              className="auth-form__icon"
              aria-hidden="true"
            />
          ) : (
            <User size={18} className="auth-form__icon" aria-hidden="true" />
          )}
          <input
            id="signup-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={
              role === "ENTREPRISE"
                ? "Ex: Tech Solutions"
                : "Prénom et nom"
            }
            className="auth-form__input"
          />
        </div>
      </div>

      {role === "ENTREPRISE" && (
        <div className="auth-form__group">
          <label htmlFor="signup-secteur" className="auth-form__label">
            Secteur d'activité
          </label>
          <div className="auth-form__input-wrapper">
            <Briefcase
              size={18}
              className="auth-form__icon"
              aria-hidden="true"
            />
            <input
              id="signup-secteur"
              type="text"
              required
              value={secteur}
              onChange={(e) => setSecteur(e.target.value)}
              placeholder="Ex: Technologies de l'information"
              className="auth-form__input"
            />
          </div>
        </div>
      )}

      <div className="auth-form__group">
        <label htmlFor="signup-email" className="auth-form__label">
          Adresse e-mail
        </label>
        <div className="auth-form__input-wrapper">
          <Mail size={18} className="auth-form__icon" aria-hidden="true" />
          <input
            id="signup-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nom@exemple.com"
            className="auth-form__input"
          />
        </div>
      </div>

      <div className="auth-form__group">
        <label htmlFor="signup-password" className="auth-form__label">
          Mot de passe
        </label>
        <div className="auth-form__input-wrapper">
          <Lock size={18} className="auth-form__icon" aria-hidden="true" />
          <input
            id="signup-password"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="8 caractères minimum"
            className="auth-form__input auth-form__input--password"
          />
          <button
            type="button"
            className="auth-form__eye-btn"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={
              showPassword
                ? "Masquer le mot de passe"
                : "Afficher le mot de passe"
            }
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <button type="submit" className="auth-form__submit" disabled={loading}>
        {loading ? "Inscription..." : "S'inscrire"}
        <ArrowRight size={18} aria-hidden="true" />
      </button>

      <p className="auth-form__footer">
        Vous avez déjà un compte ?{" "}
        <button
          type="button"
          className="auth-form__switch-btn"
          onClick={onSwitchToLogin}
        >
          Se connecter
        </button>
      </p>
    </form>
  );
}