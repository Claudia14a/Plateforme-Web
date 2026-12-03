import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Award,
  Briefcase,
  Download,
  ExternalLink,
  FileText,
  Users,
} from "lucide-react";
import { apiDownload, apiFetch } from "../../services/api";
import { API_BASE_URL, ENDPOINTS } from "../../services/endpoints";
import {
  ActionAlert,
  ConventionsCard,
  DashboardError,
  DashboardHeader,
  DashboardLoading,
  KpiCard,
  NotificationsCard,
  StatusBadge,
  formatDate,
  fullName,
  getErrorMessage,
  normalizeList,
  totalCount,
  useActionRunner,
  useDashboardLoader,
  useLogout,
  useNotifications,
} from "./dashboardShared";

const ADMIN_SITE_URL = `${API_BASE_URL.replace(/\/api\/?$/, "")}/admin/`;

const ROLE_LABELS = { ETUDIANT: "Étudiant", ENTREPRISE: "Entreprise", ADMIN: "Administrateur" };
const CAND_LABELS = { EN_ATTENTE: "En attente", ACCEPTEE: "Acceptées", REFUSEE: "Refusées" };
const CONV_LABELS = {
  BROUILLON: "Brouillons",
  EN_ATTENTE: "En attente de validation",
  VALIDEE: "Validées",
  SIGNEE: "Signées",
};

function StatList({ title, rows }) {
  return (
    <section className="dash-card">
      <h2 className="dash-card__title">{title}</h2>
      <ul className="dash-list">
        {rows.map(([label, value]) => (
          <li key={label} className="dash-list__item">
            <span>{label}</span>
            <strong>{value ?? 0}</strong>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function DashboardAdmin() {
  const { user } = useOutletContext();
  const logout = useLogout();
  const { message, setMessage, run } = useActionRunner();

  const [stats, setStats] = useState(null);
  const [conventions, setConventions] = useState([]);
  const [journal, setJournal] = useState([]);
  const notifs = useNotifications();
  const { unreadCount, reloadNotifications } = notifs;

  // Utilisateurs : recherche, filtre par rôle et pagination côté serveur
  const [users, setUsers] = useState({ items: [], total: 0, next: null, previous: null, error: "" });
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);

  // Rejet d'une convention : le motif est obligatoire (RejetSerializer)
  const [rejet, setRejet] = useState(null); // { id, numero, motif }

  const loader = useCallback(async () => {
    const [statsRes, convRes, journalRes] = await Promise.allSettled([
      apiFetch(ENDPOINTS.admin.tableauDeBord),
      apiFetch(ENDPOINTS.conventions.liste),
      apiFetch(`${ENDPOINTS.admin.journal}?page_size=8`),
    ]);
    if (statsRes.status === "fulfilled") setStats(statsRes.value);
    if (convRes.status === "fulfilled") setConventions(normalizeList(convRes.value));
    if (journalRes.status === "fulfilled") setJournal(normalizeList(journalRes.value));
  }, []);

  const { loading, refreshing, error, reload } = useDashboardLoader(loader);

  const loadUsers = useCallback(async () => {
    const params = new URLSearchParams({ page: String(page) });
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (roleFilter) params.set("role", roleFilter);
    try {
      const data = await apiFetch(`${ENDPOINTS.admin.utilisateurs}?${params}`);
      setUsers({
        items: normalizeList(data),
        total: totalCount(data),
        next: data?.next || null,
        previous: data?.previous || null,
        error: "",
      });
    } catch (err) {
      setUsers((u) => ({ ...u, items: [], error: getErrorMessage(err, "Liste indisponible.") }));
    }
  }, [page, debouncedSearch, roleFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRefresh = () => {
    reload();
    loadUsers();
    reloadNotifications();
  };

  const onError = (text) => setMessage({ type: "error", text });

  const toggleUser = async (account) => {
    const endpoint = account.is_active
      ? ENDPOINTS.admin.desactiver(account.id)
      : ENDPOINTS.admin.activer(account.id);
    const { ok } = await run(
      () => apiFetch(endpoint, { method: "POST" }),
      account.is_active ? "Compte désactivé." : "Compte réactivé."
    );
    if (ok) {
      loadUsers();
      reload();
    }
  };

  const conventionAction = async (conv, action, successText) => {
    const { ok } = await run(
      () => apiFetch(ENDPOINTS.conventions[action](conv.id), { method: "POST" }),
      successText
    );
    if (ok) reload();
  };

  const submitRejet = async (e) => {
    e.preventDefault();
    const { ok } = await run(
      () =>
        apiFetch(ENDPOINTS.conventions.rejeter(rejet.id), {
          method: "POST",
          body: JSON.stringify({ motif: rejet.motif }),
        }),
      "Convention renvoyée en brouillon."
    );
    if (ok) {
      setRejet(null);
      reload();
    }
  };

  const exportCsv = async () => {
    try {
      await apiDownload(ENDPOINTS.admin.rapportCandidatures, "candidatures.csv");
    } catch (err) {
      onError(getErrorMessage(err, "Export impossible."));
    }
  };

  if (loading) return <DashboardLoading />;
  if (error) return <DashboardError message={error} onRetry={reload} onLogout={logout} />;

  const kpi = (value) => (stats ? value ?? 0 : "—");

  return (
    <section className="dash-page">
      <div className="dash-container">
        <DashboardHeader
          unreadCount={unreadCount}
          pill="Espace Administrateur"
          title={`Bonjour, ${user.first_name || user.username}`}
          subtitle="Supervisez les comptes, validez les conventions de stage et suivez l'activité de la plateforme."
          onRefresh={handleRefresh}
          refreshing={refreshing}
          onLogout={logout}
        >
          <button type="button" className="dash-btn dash-btn--outline" onClick={exportCsv}>
            <Download size={16} aria-hidden="true" />
            Export candidatures (CSV)
          </button>
          <a
            className="dash-btn dash-btn--primary"
            href={ADMIN_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink size={16} aria-hidden="true" />
            Administration Django
          </a>
        </DashboardHeader>

        <ActionAlert message={message} />

        <NotificationsCard {...notifs} />

        <div className="dash-kpis">
          <KpiCard icon={Users} label="Utilisateurs" value={kpi(stats?.utilisateurs?.total)} />
          <KpiCard icon={Briefcase} label="Offres ouvertes" value={kpi(stats?.offres?.ouvertes)} />
          <KpiCard icon={FileText} label="Candidatures" value={kpi(stats?.candidatures?.total)} />
          <KpiCard
            icon={Award}
            label="Conventions à traiter"
            value={kpi(stats?.conventions?.a_traiter)}
          />
        </div>

        <div className="dash-main-grid">
          <div className="dash-col-main">
            <ConventionsCard
              conventions={conventions}
              onError={onError}
              forceDownload
              renderActions={(conv) => (
                <>
                  {conv.statut === "BROUILLON" && (
                    <button
                      type="button"
                      className="dash-btn dash-btn--sm dash-btn--primary"
                      onClick={() =>
                        conventionAction(conv, "soumettre", "Convention soumise à validation.")
                      }
                    >
                      Soumettre
                    </button>
                  )}
                  {conv.statut === "EN_ATTENTE" && (
                    <>
                      <button
                        type="button"
                        className="dash-btn dash-btn--sm dash-btn--success"
                        onClick={() =>
                          conventionAction(
                            conv,
                            "valider",
                            "Convention validée : l'étudiant et l'entreprise sont notifiés."
                          )
                        }
                      >
                        Valider
                      </button>
                      <button
                        type="button"
                        className="dash-btn dash-btn--sm dash-btn--danger"
                        onClick={() =>
                          setRejet({ id: conv.id, numero: conv.numero || `#${conv.id}`, motif: "" })
                        }
                      >
                        Rejeter
                      </button>
                    </>
                  )}
                  {conv.statut === "VALIDEE" && (
                    <button
                      type="button"
                      className="dash-btn dash-btn--sm dash-btn--primary"
                      onClick={() => conventionAction(conv, "signer", "Convention marquée signée.")}
                    >
                      Marquer signée
                    </button>
                  )}
                </>
              )}
            />

            {rejet && (
              <form className="dash-card dash-form" onSubmit={submitRejet}>
                <h2 className="dash-card__title">Rejeter la convention {rejet.numero}</h2>
                <label className="dash-field">
                  <span>Motif du rejet *</span>
                  <textarea
                    rows={3}
                    required
                    maxLength={2000}
                    value={rejet.motif}
                    onChange={(e) => setRejet({ ...rejet, motif: e.target.value })}
                    placeholder="Indiquez ce qui doit être corrigé avant une nouvelle validation."
                  />
                </label>
                <div className="dash-form-actions">
                  <button type="submit" className="dash-btn dash-btn--danger">
                    Confirmer le rejet
                  </button>
                  <button
                    type="button"
                    className="dash-btn dash-btn--ghost"
                    onClick={() => setRejet(null)}
                  >
                    Annuler
                  </button>
                </div>
              </form>
            )}

            <section className="dash-card">
              <div className="dash-card__top">
                <h2 className="dash-card__title">Comptes utilisateurs ({users.total})</h2>
              </div>

              <div className="dash-toolbar">
                <label className="dash-field">
                  <span>Rechercher</span>
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Nom, identifiant ou e-mail"
                  />
                </label>
                <label className="dash-field">
                  <span>Rôle</span>
                  <select
                    value={roleFilter}
                    onChange={(e) => {
                      setRoleFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">Tous</option>
                    <option value="ETUDIANT">Étudiants</option>
                    <option value="ENTREPRISE">Entreprises</option>
                    <option value="ADMIN">Administrateurs</option>
                  </select>
                </label>
              </div>

              {users.error ? (
                <p className="dash-muted">{users.error}</p>
              ) : users.items.length === 0 ? (
                <p className="dash-muted">Aucun compte trouvé.</p>
              ) : (
                <>
                  <div className="dash-table-wrap">
                    <table className="dash-table">
                      <thead>
                        <tr>
                          <th>Utilisateur</th>
                          <th>Rôle</th>
                          <th>E-mail vérifié</th>
                          <th>Dernière connexion</th>
                          <th>Compte</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.items.map((account) => (
                          <tr key={account.id}>
                            <td>
                              <strong>{fullName(account) || account.username}</strong>
                              <p className="dash-muted">{account.email || account.username}</p>
                            </td>
                            <td>{ROLE_LABELS[account.role] || account.role}</td>
                            <td>
                              <StatusBadge
                                status={account.email_verifie ? "ACTIF" : "EN_ATTENTE"}
                                label={account.email_verifie ? "Oui" : "Non"}
                              />
                            </td>
                            <td className="dash-muted">{formatDate(account.last_login)}</td>
                            <td>
                              <div className="dash-row-actions">
                                <StatusBadge
                                  status={account.is_active ? "ACTIF" : "INACTIF"}
                                  label={account.is_active ? "Actif" : "Désactivé"}
                                />
                                <button
                                  type="button"
                                  className="dash-btn dash-btn--sm dash-btn--outline"
                                  disabled={account.id === user.id}
                                  title={
                                    account.id === user.id
                                      ? "Vous ne pouvez pas désactiver votre propre compte"
                                      : undefined
                                  }
                                  onClick={() => toggleUser(account)}
                                >
                                  {account.is_active ? "Désactiver" : "Activer"}
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {(users.previous || users.next) && (
                    <div className="dash-pager">
                      <button
                        type="button"
                        className="dash-btn dash-btn--sm dash-btn--outline"
                        disabled={!users.previous}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        Précédent
                      </button>
                      <span className="dash-muted">Page {page}</span>
                      <button
                        type="button"
                        className="dash-btn dash-btn--sm dash-btn--outline"
                        disabled={!users.next}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        Suivant
                      </button>
                    </div>
                  )}
                </>
              )}
            </section>

            <section className="dash-card">
              <div className="dash-card__top">
                <h2 className="dash-card__title">Journal d'audit (dernières actions)</h2>
              </div>
              {journal.length === 0 ? (
                <p className="dash-muted">Aucune action enregistrée.</p>
              ) : (
                <ul className="dash-list">
                  {journal.map((entry) => (
                    <li key={entry.id} className="dash-list__item">
                      <div>
                        <strong>{entry.action.replace(/_/g, " ").toLowerCase()}</strong>
                        <p className="dash-muted">
                          {entry.cible_libelle || entry.cible_type || "—"} · par{" "}
                          {entry.acteur_nom || "système"}
                        </p>
                      </div>
                      <span className="dash-muted">{formatDate(entry.date)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="dash-col-side">
            {stats && (
              <>
                <StatList
                  title="Stages"
                  rows={[
                    ["En cours", stats.stages?.en_cours],
                    ["À venir", stats.stages?.a_venir],
                    ["Terminés", stats.stages?.termines],
                  ]}
                />
                <StatList
                  title="Candidatures"
                  rows={Object.entries(CAND_LABELS).map(([k, label]) => [
                    label,
                    stats.candidatures?.par_statut?.[k],
                  ])}
                />
                <StatList
                  title="Conventions"
                  rows={Object.entries(CONV_LABELS).map(([k, label]) => [
                    label,
                    stats.conventions?.par_statut?.[k],
                  ])}
                />
                <StatList
                  title="Comptes"
                  rows={[
                    ...Object.entries(ROLE_LABELS).map(([k, label]) => [
                      label,
                      stats.utilisateurs?.par_role?.[k],
                    ]),
                    ["Désactivés", stats.utilisateurs?.comptes_desactives],
                    ["E-mails non vérifiés", stats.utilisateurs?.emails_non_verifies],
                  ]}
                />
              </>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}