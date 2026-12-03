import { Check } from "lucide-react";

export default function PackageCard({ pack, onSelect }) {
  const { id, name, price, period, description, features = [], popular } = pack;

  return (
    <article className={`package${popular ? " package--popular" : ""}`}>
      {popular && <p className="package__badge">Populaire</p>}

      <h3 className="package__name">{name}</h3>
      <p className="package__description">{description}</p>

      <p className="package__price">
        <span className="package__amount">{price}</span>
        {period && <span className="package__period">{period}</span>}
      </p>

      <ul className="package__features">
        {features.map((feature) => (
          <li key={feature}>
            <Check size={18} aria-hidden="true" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className={`pub-btn ${popular ? "pub-btn--primary" : "pub-btn--outline"}`}
        onClick={() => onSelect(id)}
        aria-label={`Choisir la formule ${name}`}
      >
        Choisir cette formule
      </button>
    </article>
  );
}