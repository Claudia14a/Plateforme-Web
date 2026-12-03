import { useEffect } from "react";
import { X } from "lucide-react";
import LoginForm from "./LoginForm";
import SignupForm from "./SignupForm";
import "../styles/AuthSidebar.css";

export default function AuthSidebar({
  isOpen,
  mode,
  onClose,
  onChangeMode,
  onAuthSuccess,
}) {
  // Fermeture avec la touche Échap + blocage du scroll arrière-plan
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSuccess = (data) => {
    onClose?.();
    onAuthSuccess?.(data);
  };

  return (
    <div
      className={`auth-sidebar ${isOpen ? "is-open" : ""}`}
      aria-hidden={!isOpen}
    >
      {/* Arrière-plan assombri */}
      <div className="auth-sidebar__backdrop" onClick={onClose} />

      {/* Panneau latéral */}
      <aside
        className="auth-sidebar__panel"
        role="dialog"
        aria-modal="true"
        aria-label={mode === "login" ? "Connexion" : "Inscription"}
      >
        <div className="auth-sidebar__top">
          {/* Onglets de bascule rapide */}
          <div className="auth-sidebar__tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`auth-sidebar__tab ${
                mode === "login" ? "is-active" : ""
              }`}
              onClick={() => onChangeMode("login")}
            >
              Connexion
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={`auth-sidebar__tab ${
                mode === "signup" ? "is-active" : ""
              }`}
              onClick={() => onChangeMode("signup")}
            >
              Inscription
            </button>
          </div>

          <button
            type="button"
            className="auth-sidebar__close"
            onClick={onClose}
            aria-label="Fermer le panneau"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="auth-sidebar__body">
          {mode === "login" ? (
            <LoginForm
              onSwitchToSignup={() => onChangeMode("signup")}
              onSubmitSuccess={handleSuccess}
            />
          ) : (
            <SignupForm
              onSwitchToLogin={() => onChangeMode("login")}
              onSubmitSuccess={handleSuccess}
            />
          )}
        </div>
      </aside>
    </div>
  );
}