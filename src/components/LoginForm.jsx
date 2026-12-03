import { useState } from "react";
import { User, Lock, Eye, EyeOff, ArrowRight, KeyRound } from "lucide-react";
import { apiFetch, setTokens } from "../services/api";
import { ENDPOINTS } from "../services/endpoints";

export default function LoginForm({
  espace, // Optionnel : "ETUDIANT" | "ENTREPRISE" | "ADMIN"
  onSwitchToSignup,
  onSubmitSuccess,
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Étape 2FA (code à 6 chiffres)
  const [twoFactor, setTwoFactor] = useState(null); // { mfa_token, email, detail }
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);

    try {
      const payload = {
        username: username.trim(),
        password,
        ...(espace ? { espace } : {}),
      };

      const data = await apiFetch(ENDPOINTS.auth.login, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      if (data.requires_2fa) {
        setTwoFactor({
          mfa_token: data.mfa_token,
          email: data.email,
          detail: data.detail,
        });
      } else {
        setTokens({ access: data.access, refresh: data.refresh });
        onSubmitSuccess?.(data);
      }
    } catch (err) {
      const d = err.data || {};
      setErrorMsg(
        d.detail ||
          d.non_field_errors?.[0] ||
          "Identifiants invalides ou connexion refusée."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);

    try {
      const data = await apiFetch(ENDPOINTS.auth.verify2fa, {
        method: "POST",
        body: JSON.stringify({
          mfa_token: twoFactor.mfa_token,
          code: code.trim(),
        }),
      });

      setTokens({ access: data.access, refresh: data.refresh });
      onSubmitSuccess?.(data);
    } catch (err) {
      const d = err.data || {};
      setErrorMsg(
        d.detail || d.code?.[0] || d.mfa_token?.[0] || "Code invalide ou expiré."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend2FA = async () => {
    if (!twoFactor?.mfa_token) return;
    setErrorMsg("");
    setInfoMsg("");
    setLoading(true);

    try {
      const data = await apiFetch(ENDPOINTS.auth.resend2fa, {
        method: "POST",
        body: JSON.stringify({ mfa_token: twoFactor.mfa_token }),
      });
      setInfoMsg(data.detail || "Un nouveau code a été envoyé.");
    } catch (err) {
      setErrorMsg(err.data?.detail || "Impossible de renvoyer le code.");
    } finally {
      setLoading(false);
    }
  };

  if (twoFactor) {
    return (
      <form className="auth-form" onSubmit={handleVerify2FA}>
        <div className="auth-form__header">
          <h2 className="auth-form__title">Vérification à deux facteurs</h2>
          <p className="auth-form__subtitle">
            {twoFactor.detail ||
              `Saisissez le code à 6 chiffres envoyé à ${twoFactor.email}.`}
          </p>
        </div>

        {errorMsg && <p className="auth-form__error">{errorMsg}</p>}
        {infoMsg && <p className="auth-form__info">{infoMsg}</p>}

        <div className="auth-form__group">
          <label htmlFor="login-2fa-code" className="auth-form__label">
            Code de vérification (6 chiffres)
          </label>
          <div className="auth-form__input-wrapper">
            <KeyRound size={18} className="auth-form__icon" aria-hidden="true" />
            <input
              id="login-2fa-code"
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
          {loading ? "Vérification..." : "Valider le code"}
          <ArrowRight size={18} aria-hidden="true" />
        </button>

        <div className="auth-form__footer">
          <button
            type="button"
            className="auth-form__switch-btn"
            onClick={handleResend2FA}
            disabled={loading}
          >
            Renvoyer un code
          </button>
          {" · "}
          <button
            type="button"
            className="auth-form__switch-btn"
            onClick={() => {
              setTwoFactor(null);
              setCode("");
              setErrorMsg("");
              setInfoMsg("");
            }}
          >
            Retour
          </button>
        </div>
      </form>
    );
  }

  return (
    <form className="auth-form" onSubmit={handleLoginSubmit}>
      <div className="auth-form__header">
        <h2 className="auth-form__title">Bon retour parmi nous</h2>
        <p className="auth-form__subtitle">
          Connectez-vous pour gérer vos candidatures et offres de stage.
        </p>
      </div>

      {errorMsg && <p className="auth-form__error">{errorMsg}</p>}

      <div className="auth-form__group">
        <label htmlFor="login-username" className="auth-form__label">
          Nom d'utilisateur
        </label>
        <div className="auth-form__input-wrapper">
          <User size={18} className="auth-form__icon" aria-hidden="true" />
          <input
            id="login-username"
            type="text"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Votre nom d'utilisateur"
            className="auth-form__input"
          />
        </div>
      </div>

      <div className="auth-form__group">
        <div className="auth-form__label-row">
          <label htmlFor="login-password" className="auth-form__label">
            Mot de passe
          </label>
          <a href="/reinitialiser-mot-de-passe" className="auth-form__forgot">
            Oublié ?
          </a>
        </div>
        <div className="auth-form__input-wrapper">
          <Lock size={18} className="auth-form__icon" aria-hidden="true" />
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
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
        {loading ? "Connexion..." : "Se connecter"}
        <ArrowRight size={18} aria-hidden="true" />
      </button>

      <p className="auth-form__footer">
        Pas encore de compte ?{" "}
        <button
          type="button"
          className="auth-form__switch-btn"
          onClick={onSwitchToSignup}
        >
          Créer un compte
        </button>
      </p>
    </form>
  );
}