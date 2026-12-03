import { useId, useRef, useState } from "react";
import { SUBJECTS } from "../data/Contact";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+()\d][\d\s().-]{5,19}$/;
const MESSAGE_MAX = 1000;
const FIELD_ORDER = ["name", "email", "phone", "subject", "message", "consent"];

const INITIAL_VALUES = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
  consent: false,
  website: "", // champ piège anti-spam : doit rester vide
};

const validate = (v) => {
  const errors = {};
  if (v.name.trim().length < 2) errors.name = "Indiquez votre nom complet.";
  if (!v.email.trim()) errors.email = "Indiquez votre adresse e-mail.";
  else if (!EMAIL_PATTERN.test(v.email.trim()))
    errors.email = "Cette adresse e-mail n'est pas valide.";
  if (v.phone.trim() && !PHONE_PATTERN.test(v.phone.trim()))
    errors.phone = "Ce numéro de téléphone n'est pas valide.";
  if (!v.subject) errors.subject = "Choisissez un sujet.";
  if (v.message.trim().length < 10)
    errors.message = "Votre message doit contenir au moins 10 caractères.";
  if (!v.consent)
    errors.consent = "Vous devez accepter le traitement de vos données.";
  return errors;
};

export default function MessageForm({ onSubmit = () => Promise.resolve() }) {
  const uid = useId();
  const id = (name) => `${uid}-${name}`;

  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const fieldRefs = useRef({});

  const handleChange = (field) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((err) => ({ ...err, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Un robot a rempli le champ caché : on fait semblant de réussir
    if (values.website) {
      setStatus("success");
      return;
    }

    const found = validate(values);
    setErrors(found);

    const firstInvalid = FIELD_ORDER.find((f) => found[f]);
    if (firstInvalid) {
      fieldRefs.current[firstInvalid]?.focus(); // le clavier arrive sur le 1er champ en erreur
      return;
    }

    setStatus("sending");
    try {
      const { website, ...data } = values;
      await onSubmit(data);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  const restart = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setStatus("idle");
  };

  if (status === "success") {
    return (
      <div className="ct-form ct-form--success" role="status">
        <p className="ct-form__success-title">Message envoyé, merci !</p>
        <p className="ct-form__success-text">
          Nous avons bien reçu votre demande et vous répondrons dans les
          meilleurs délais.
        </p>
        <button type="button" className="ct-btn ct-btn--outline" onClick={restart}>
          Envoyer un autre message
        </button>
      </div>
    );
  }

  // Attributs d'accessibilité communs à chaque champ
  const a11y = (field) => ({
    "aria-invalid": errors[field] ? "true" : undefined,
    "aria-describedby": errors[field] ? `${id(field)}-error` : undefined,
  });

  const error = (field) =>
    errors[field] && (
      <p id={`${id(field)}-error`} className="ct-form__error">
        {errors[field]}
      </p>
    );

  return (
    <form className="ct-form" onSubmit={handleSubmit} noValidate>
      <div className="ct-form__row">
        <div className="ct-form__field">
          <label htmlFor={id("name")}>Nom complet</label>
          <input
            id={id("name")}
            ref={(el) => (fieldRefs.current.name = el)}
            type="text"
            value={values.name}
            onChange={handleChange("name")}
            autoComplete="name"
            {...a11y("name")}
          />
          {error("name")}
        </div>

        <div className="ct-form__field">
          <label htmlFor={id("email")}>Adresse e-mail</label>
          <input
            id={id("email")}
            ref={(el) => (fieldRefs.current.email = el)}
            type="email"
            value={values.email}
            onChange={handleChange("email")}
            autoComplete="email"
            {...a11y("email")}
          />
          {error("email")}
        </div>
      </div>

      <div className="ct-form__row">
        <div className="ct-form__field">
          <label htmlFor={id("phone")}>Téléphone (facultatif)</label>
          <input
            id={id("phone")}
            ref={(el) => (fieldRefs.current.phone = el)}
            type="tel"
            value={values.phone}
            onChange={handleChange("phone")}
            autoComplete="tel"
            {...a11y("phone")}
          />
          {error("phone")}
        </div>

        <div className="ct-form__field">
          <label htmlFor={id("subject")}>Sujet</label>
          <select
            id={id("subject")}
            ref={(el) => (fieldRefs.current.subject = el)}
            value={values.subject}
            onChange={handleChange("subject")}
            {...a11y("subject")}
          >
            <option value="">Choisissez un sujet</option>
            {SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
          {error("subject")}
        </div>
      </div>

      <div className="ct-form__field">
        <label htmlFor={id("message")}>Message</label>
        <textarea
          id={id("message")}
          ref={(el) => (fieldRefs.current.message = el)}
          rows={6}
          maxLength={MESSAGE_MAX}
          value={values.message}
          onChange={handleChange("message")}
          {...a11y("message")}
        />
        <div className="ct-form__meta">
          {error("message") || <span />}
          <span className="ct-form__counter" aria-hidden="true">
            {`${values.message.length} / ${MESSAGE_MAX}`}
          </span>
        </div>
      </div>

      {/* Champ piège anti-spam : invisible pour les humains */}
      <div className="ct-hp" aria-hidden="true">
        <label htmlFor={id("website")}>Ne pas remplir ce champ</label>
        <input
          id={id("website")}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={handleChange("website")}
        />
      </div>

      <div className="ct-form__field">
        <label className="ct-form__check" htmlFor={id("consent")}>
          <input
            id={id("consent")}
            ref={(el) => (fieldRefs.current.consent = el)}
            type="checkbox"
            checked={values.consent}
            onChange={handleChange("consent")}
            {...a11y("consent")}
          />
          <span>
            J'accepte que mes données soient utilisées pour répondre à ma
            demande.
          </span>
        </label>
        {error("consent")}
      </div>

      {status === "error" && (
        <p className="ct-form__error ct-form__error--global" role="alert">
          Une erreur est survenue. Veuillez réessayer dans un instant.
        </p>
      )}

      <button
        type="submit"
        className="ct-btn ct-btn--primary ct-btn--full"
        disabled={status === "sending"}
      >
        {status === "sending" ? "Envoi en cours…" : "Envoyer le message"}
      </button>
    </form>
  );
}