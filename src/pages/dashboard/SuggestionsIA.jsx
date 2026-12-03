import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Sparkles,
  Square,
  Trophy,
} from "lucide-react";
import { DownloadButton } from "./dashboardShared";

/**
 * Suggestions de l'IA (Groq) : pour chaque offre, les meilleurs profils parmi les candidatures
 * en attente, classés par score d'adéquation (0-100).
 * Les données viennent de GET /candidatures/recues/suggestions/ (aucun appel à Groq à l'affichage :
 * les analyses sont enregistrées). Le bouton « Analyser » lance POST /candidatures/recues/analyser/.
 */

const TOP_CHOICES = [
  { value: 3, label: "Top 3" },
  { value: 5, label: "Top 5" },
  { value: 10, label: "Top 10" },
  { value: 20, label: "Top 20" },
];
const MIN_SCORE_CHOICES = [
  { value: 0, label: "Tous" },
  { value: 60, label: "≥ 60" },
  { value: 80, label: "≥ 80" },
];

function scoreClass(score) {
  if (score >= 80) return "is-high";
  if (score >= 60) return "is-good";
  if (score >= 40) return "is-mid";
  return "is-low";
}

export function ScoreIaBadge({ analyse }) {
  if (!analyse) return <span className="dash-muted">—</span>;
  return (
    <span className={`ia-chip ${scoreClass(analyse.score)}`} title={analyse.resume}>
      <Sparkles size={12} aria-hidden="true" /> {analyse.score}/100
    </span>
  );
}

function ScoreBar({ score }) {
  const width = Math.max(3, Math.min(100, score));
  return (
    <span className="ia-bar" aria-hidden="true">
      <span className={`ia-bar__fill ${scoreClass(score)}`} style={{ width: `${width}%` }} />
    </span>
  );
}

/** Choix rapide sous forme de boutons segmentés (remplace une liste déroulante). */
function Segmented({ label, options, value, onChange }) {
  return (
    <div className="ia-seg">
      <span className="ia-seg__label">{label}</span>
      <div className="ia-seg__group" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`ia-seg__btn ${option.value === value ? "is-active" : ""}`}
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function CandidatRow({ cand, open, onToggle, onAccept, onError }) {
  const ia = cand.analyse_ia;
  const nom = cand.etudiant?.nom_complet || `Candidat #${cand.id}`;
  const formation =
    [cand.etudiant?.formation, cand.etudiant?.niveau_etudes].filter(Boolean).join(" · ") ||
    "Formation non renseignée";
  const aPointsForts = ia.points_forts?.length > 0;
  const aPointsManquants = ia.points_manquants?.length > 0;

  return (
    <li className={`ia-row ${open ? "is-open" : ""}`}>
      <button type="button" className="ia-row__head" onClick={onToggle} aria-expanded={open}>
        <span
          className={`ia-rank ${cand.rang === 1 ? "is-first" : ""}`}
          aria-label={`Rang ${cand.rang}`}
        >
          {cand.rang === 1 ? <Trophy size={16} aria-hidden="true" /> : `#${cand.rang}`}
        </span>

        <span className="ia-row__who">
          <span className="ia-row__name">{nom}</span>
          <span className="ia-row__meta">{formation}</span>
          {!open && ia.resume && <span className="ia-row__resume">{ia.resume}</span>}
        </span>

        <span className="ia-row__score">
          <span className={`ia-score-num ${scoreClass(ia.score)}`}>
            <strong>{ia.score}</strong>
            <small>/100</small>
          </span>
          <ScoreBar score={ia.score} />
        </span>

        <span className="ia-row__chevron" aria-hidden="true">
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </span>
      </button>

      {open && (
        <div className="ia-row__body">
          <div className="ia-lead">
            <span className={`ia-chip ${scoreClass(ia.score)}`}>{ia.niveau}</span>
            {ia.resume && <p className="ia-summary">{ia.resume}</p>}
          </div>

          {(aPointsForts || aPointsManquants) && (
            <div className="ia-lists">
              {aPointsForts && (
                <div className="ia-box ia-box--ok">
                  <h4>
                    <CheckCircle2 size={14} aria-hidden="true" /> Points forts
                  </h4>
                  <ul>
                    {ia.points_forts.map((p, i) => (
                      <li key={`${p}-${i}`}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
              {aPointsManquants && (
                <div className="ia-box ia-box--warn">
                  <h4>
                    <AlertTriangle size={14} aria-hidden="true" /> À vérifier
                  </h4>
                  <ul>
                    {ia.points_manquants.map((p, i) => (
                      <li key={`${p}-${i}`}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {ia.competences_correspondantes?.length > 0 && (
            <div>
              <h4 className="ia-subtitle">Compétences en commun avec l'offre</h4>
              <div className="ia-tags">
                {ia.competences_correspondantes.map((c, i) => (
                  <span key={`${c}-${i}`} className="ia-tag">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="dash-row-actions ia-actions">
            <DownloadButton path={cand.cv_url} filename={`cv-${nom}.pdf`} onError={onError}>
              CV
            </DownloadButton>
            <DownloadButton path={cand.lettre_url} filename={`lettre-${nom}.pdf`} onError={onError}>
              Lettre
            </DownloadButton>
            <button
              type="button"
              className="dash-btn dash-btn--sm dash-btn--success"
              onClick={() => onAccept(cand)}
            >
              <CheckCircle2 size={14} aria-hidden="true" />
              Accepter
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function OffreSuggestions({
  offre,
  iaDisponible,
  analyzing,
  analyzingOffer,
  onAnalyze,
  onAccept,
  onError,
}) {
  const [expanded, setExpanded] = useState(true);
  const [top, setTop] = useState(5);
  const [minScore, setMinScore] = useState(0);
  const [openId, setOpenId] = useState(undefined); // undefined = le n°1 est déplié par défaut

  const enCours = analyzing && (analyzingOffer === null || analyzingOffer === offre.offre_id);
  const restantes = offre.total - offre.analysees;
  const couverture = offre.total ? Math.round((offre.analysees / offre.total) * 100) : 0;

  const filtres = offre.candidats.filter((c) => c.analyse_ia.score >= minScore);
  const visibles = filtres.slice(0, top);
  const idOuvert = openId === undefined ? offre.candidats[0]?.id ?? null : openId;

  return (
    <div className="ia-offer">
      <div className="ia-offer__head">
        <div className="ia-offer__title">
          <h3>{offre.offre_titre}</h3>

          <div className="ia-stats">
            <span className="ia-stat">
              <strong>{offre.analysees}</strong> / {offre.total} analysée
              {offre.analysees > 1 ? "s" : ""}
            </span>
            {offre.meilleur_score != null && (
              <span className="ia-stat">
                Meilleur score <strong>{offre.meilleur_score}</strong>
              </span>
            )}
            {offre.score_moyen != null && (
              <span className="ia-stat">
                Moyenne <strong>{offre.score_moyen}</strong>
              </span>
            )}
          </div>

          {offre.total > 0 && (
            <div className="ia-coverage">
              <span className="ia-bar ia-bar--thin" aria-hidden="true">
                <span className="ia-bar__fill" style={{ width: `${couverture}%` }} />
              </span>
              <span>{couverture} % analysé</span>
            </div>
          )}
        </div>

        <div className="ia-offer__actions">
          {iaDisponible && restantes > 0 && (
            <button
              type="button"
              className="dash-btn dash-btn--sm dash-btn--primary"
              onClick={() => onAnalyze(offre.offre_id)}
              disabled={analyzing}
            >
              {enCours ? (
                <>
                  <Loader2 size={14} className="ia-spin" aria-hidden="true" /> Analyse…
                </>
              ) : (
                <>
                  <Sparkles size={14} aria-hidden="true" /> Analyser ({restantes})
                </>
              )}
            </button>
          )}
          <button
            type="button"
            className="dash-btn dash-btn--sm dash-btn--ghost"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
          >
            {expanded ? (
              <>
                <ChevronUp size={14} aria-hidden="true" /> Réduire
              </>
            ) : (
              <>
                <ChevronDown size={14} aria-hidden="true" /> Afficher
              </>
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <>
          {offre.candidats.length === 0 ? (
            <p className="dash-muted ia-note">
              {iaDisponible
                ? "Pas encore d'analyse pour cette offre : cliquez sur « Analyser »."
                : "Aucune analyse disponible."}
            </p>
          ) : (
            <>
              {offre.candidats.length > 3 && (
                <div className="ia-controls">
                  <Segmented label="Afficher" options={TOP_CHOICES} value={top} onChange={setTop} />
                  <Segmented
                    label="Score minimum"
                    options={MIN_SCORE_CHOICES}
                    value={minScore}
                    onChange={setMinScore}
                  />
                </div>
              )}

              {visibles.length === 0 ? (
                <p className="dash-muted ia-note">Aucun candidat avec ce score minimum.</p>
              ) : (
                <ol className="ia-list">
                  {visibles.map((cand) => (
                    <CandidatRow
                      key={cand.id}
                      cand={cand}
                      open={idOuvert === cand.id}
                      onToggle={() => setOpenId(idOuvert === cand.id ? null : cand.id)}
                      onAccept={onAccept}
                      onError={onError}
                    />
                  ))}
                </ol>
              )}

              <p className="dash-hint ia-count">
                {visibles.length} profil{visibles.length > 1 ? "s" : ""} affiché
                {visibles.length > 1 ? "s" : ""} sur {offre.analysees} analysé
                {offre.analysees > 1 ? "s" : ""}.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default function SuggestionsIA({
  suggestions,
  analyzing,
  analyzingOffer,
  progress,
  onAnalyze,
  onStop,
  onAccept,
  onError,
}) {
  const offres = suggestions?.offres ?? [];
  const iaDisponible = suggestions?.ia_disponible !== false;
  const pct =
    progress && progress.total
      ? Math.min(100, Math.round((progress.done / progress.total) * 100))
      : 0;

  return (
    <section className="dash-card ia-card">
      <div className="dash-card__top">
        <h2 className="dash-card__title">
          <Sparkles size={18} aria-hidden="true" /> Meilleurs profils suggérés par l'IA
        </h2>
        {iaDisponible && offres.length > 1 && (
          <button
            type="button"
            className="dash-btn dash-btn--sm dash-btn--outline"
            onClick={() => onAnalyze(null)}
            disabled={analyzing}
          >
            Tout analyser
          </button>
        )}
      </div>

      {analyzing && (
        <div className="ia-progress" role="status" aria-live="polite">
          <Loader2 size={20} className="ia-spin" aria-hidden="true" />
          <div className="ia-progress__text">
            <strong>Analyse en cours…</strong>
            <span>
              {progress
                ? `${progress.done} / ${progress.total} candidatures analysées`
                : "Démarrage de l'analyse"}
            </span>
            <span className="ia-bar" aria-hidden="true">
              <span className="ia-bar__fill" style={{ width: `${pct}%` }} />
            </span>
          </div>
          <button
            type="button"
            className="dash-btn dash-btn--sm dash-btn--outline"
            onClick={onStop}
          >
            <Square size={12} aria-hidden="true" /> Arrêter
          </button>
        </div>
      )}

      {!iaDisponible && (
        <p className="dash-muted ia-note">
          L'analyse IA n'est pas activée sur ce serveur. Contactez l'administrateur.
        </p>
      )}

      {offres.length === 0 ? (
        <p className="dash-muted ia-note">
          Aucune candidature en attente : les suggestions apparaîtront dès qu'un candidat postulera.
        </p>
      ) : (
        <div className="ia-offers">
          {offres.map((offre) => (
            <OffreSuggestions
              key={offre.offre_id}
              offre={offre}
              iaDisponible={iaDisponible}
              analyzing={analyzing}
              analyzingOffer={analyzingOffer}
              onAnalyze={onAnalyze}
              onAccept={onAccept}
              onError={onError}
            />
          ))}
        </div>
      )}

      <p className="dash-hint ia-disclaimer">
        Suggestions indicatives générées par IA à partir du profil et du CV (sans nom ni coordonnées).
        La décision finale vous appartient.
      </p>
    </section>
  );
}