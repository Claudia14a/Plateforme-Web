import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  User,
  UserPlus,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  ArrowRight,
} from "lucide-react";
import AuthSidebar from "./AuthSidebar";
import { useSession } from "../hooks/useSession";
import { clearTokens } from "../services/api";
import { getDashboardPath } from "../utils/roles";
import logo from "../assets/logo.svg";
import { DOMAINES, DUREES, MODES, OFFRES_PATH } from "../config/offresFilters";
import "../styles/Navbar.css";
import "../styles/NavbarFilters.css";

const NAV_LINKS = [
  { label: "Accueil", href: "/", home: true },
  { label: "Offre de stage", href: "/#offre-de-stage", mega: true },
  { label: "Entreprise", href: "/entreprises" },
  { label: "Nos profil", href: "/profils" },
  { label: "Publiciter", href: "/publiciter" },
  { label: "Contact", href: "/contact" },
];

/* Contenu du méga menu : voir config/offresFilters.js (DOMAINES, DUREES, MODES) */

// Point de rupture : <= 1024px = menu mobile / tablette (iPad portrait et paysage inclus)
const MOBILE_QUERY = "(max-width: 1024px)";
// Appareil avec vrai survol (souris / trackpad). Faux sur téléphone, tablette tactile, iPad.
const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

/* Hook : suit une media query et se met à jour (rotation, redimensionnement, iPad split view…) */
function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false,
  );

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    if (mq.addEventListener) {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    // Anciens Safari (iOS < 14)
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, [query]);

  return matches;
}

export default function Navbar({
  onSignup = () => {},
  onUser = () => {},
  onAuthSuccess,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useSession();
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const canHover = useMediaQuery(HOVER_QUERY);
  // Le méga menu s'ouvre au survol uniquement sur ordinateur avec souris
  const hoverMenu = !isMobile && canHover;

  const [open, setOpen] = useState(false); // menu mobile
  const [megaOpen, setMegaOpen] = useState(false); // méga menu
  const [scrolled, setScrolled] = useState(false);
  const [authSidebar, setAuthSidebar] = useState({
    isOpen: false,
    mode: "login", // "login" | "signup"
  });

  const megaRef = useRef(null);
  const toggleRef = useRef(null);
  const closeTimer = useRef(null);

  const openMega = () => {
    clearTimeout(closeTimer.current);
    setMegaOpen(true);
  };

  // Petit délai pour laisser la souris traverser l'espace entre le lien et le panneau
  const scheduleClose = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMegaOpen(false), 160);
  };

  const closeAll = useCallback(() => {
    setOpen(false);
    setMegaOpen(false);
  }, []);

  // Le méga menu filtre la page /offres : chaque entrée ajoute son filtre à l'adresse
  // (en conservant les autres filtres si on est déjà sur /offres).
  const offresParams = new URLSearchParams(
    location.pathname === OFFRES_PATH ? location.search : "",
  );
  const filterHref = (group, key) => {
    const next = new URLSearchParams(offresParams);
    next.set(group, key);
    next.delete("page");
    return `${OFFRES_PATH}?${next.toString()}`;
  };
  const isFilterActive = (group, key) => offresParams.get(group) === key;
  const goFilter = (e, group, key) => {
    e.preventDefault();
    closeAll();
    navigate(filterHref(group, key));
    window.scrollTo({ top: 0 });
  };

  const toggleMenu = () => {
    if (open) setMegaOpen(false);
    setOpen(!open);
  };

  const openAuth = (mode) => {
    closeAll();
    setAuthSidebar({ isOpen: true, mode });
    if (mode === "signup") onSignup();
    if (mode === "login") onUser();
  };

  const closeAuth = () => {
    setAuthSidebar((prev) => ({ ...prev, isOpen: false }));
  };

  const handleAuthSuccess = (data) => {
    if (onAuthSuccess) {
      onAuthSuccess(data);
      return;
    }
    const targetPath = getDashboardPath(data?.user);
    navigate(targetPath, { replace: true, state: { user: data?.user } });
  };

  // Une route protégée a renvoyé ici un visiteur sans session : on ouvre la connexion
  useEffect(() => {
    if (location.state?.authRequired && !isAuthenticated) {
      setAuthSidebar({ isOpen: true, mode: "login" });
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    }
  }, [location, isAuthenticated, navigate]);

  const handleLogout = () => {
    clearTokens();
    closeAll();
    navigate("/", { replace: true });
  };

  const goDashboard = () => {
    closeAll();
    navigate("/dashboard");
  };

  // Fond plein dès que la page défile
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Changement de page ou d'ancre : on referme tout
  useEffect(() => {
    closeAll();
  }, [location.pathname, location.search, location.hash, closeAll]);

  // Rotation / redimensionnement : on repart d'un état propre quand le mode change
  useEffect(() => {
    closeAll();
  }, [isMobile, closeAll]);

  // Verrouille le défilement de la page derrière le menu mobile
  useEffect(() => {
    if (!open || !isMobile) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open, isMobile]);

  // Échap ferme le menu mobile et le méga menu, et rend le focus au bouton burger
  useEffect(() => {
    if (!open && !megaOpen) return;
    const onKeyDown = (e) => {
      if (e.key !== "Escape") return;
      const wasMobileOpen = open;
      closeAll();
      if (wasMobileOpen) toggleRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, megaOpen, closeAll]);

  // Un appui en dehors ferme le méga menu (souris, doigt, stylet)
  useEffect(() => {
    if (!megaOpen) return;
    const onPointerDown = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [megaOpen]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  return (
    <>
      {/* Voile derrière le menu mobile (hors du header : le backdrop-filter casserait position: fixed) */}
      {open && isMobile && (
        <div className="navbar-backdrop" onClick={closeAll} aria-hidden="true" />
      )}

      <header
        className={`navbar ${scrolled || open || megaOpen ? "is-solid" : ""}`}
      >
        <div className="navbar__inner">
          {/* Logo (gauche) */}
          <a
            href="/"
            className="navbar__logo"
            aria-label="Accueil"
            onClick={closeAll}
          >
            <img
              src={logo}
              alt="Nom de votre marque"
              className="navbar__logo-img"
            />
          </a>

          {/* Menu : 6 liens (droite) */}
          <nav
            id="main-nav"
            className={`navbar__nav ${open ? "is-open" : ""}`}
            aria-label="Navigation principale"
          >
            <ul className="navbar__list">
              {NAV_LINKS.map(({ label, href, home, mega }) =>
                mega ? (
                  /* Lien avec méga menu */
                  <li
                    key={href}
                    ref={megaRef}
                    className="navbar__item"
                    onMouseEnter={() => hoverMenu && openMega()}
                    onMouseLeave={() => hoverMenu && scheduleClose()}
                    onBlur={(e) => {
                      // Navigation clavier sur ordinateur uniquement
                      // (sur tactile, Safari ne donne pas le focus aux boutons)
                      if (hoverMenu && !e.currentTarget.contains(e.relatedTarget)) {
                        setMegaOpen(false);
                      }
                    }}
                  >
                    <button
                      type="button"
                      className={`navbar__link navbar__link--trigger ${
                        megaOpen ? "is-open" : ""
                      }`}
                      aria-expanded={megaOpen}
                      aria-controls="mega-menu"
                      aria-haspopup="true"
                      onClick={() =>
                        // Souris : le survol ouvre déjà, le clic garde ouvert.
                        // Tactile (téléphone, iPad) : le toucher ouvre / ferme.
                        hoverMenu ? openMega() : setMegaOpen((v) => !v)
                      }
                    >
                      {label}
                      <ChevronDown
                        size={16}
                        className="navbar__chevron"
                        aria-hidden="true"
                      />
                    </button>

                    {/* Panneau du méga menu */}
                    <div
                      id="mega-menu"
                      className={`mega ${megaOpen ? "is-open" : ""}`}
                    >
                      <div className="mega__inner">
                        <div className="mega__col">
                          <h3 className="mega__heading">Par domaine</h3>
                          <ul className="mega__list">
                            {DOMAINES.map(({ key, icon: Icon, label: l }) => (
                              <li key={key}>
                                <a
                                  href={filterHref("domaine", key)}
                                  className={`mega__link ${isFilterActive("domaine", key) ? "is-active" : ""}`}
                                  aria-current={isFilterActive("domaine", key) ? "true" : undefined}
                                  onClick={(e) => goFilter(e, "domaine", key)}
                                >
                                  <span className="mega__icon">
                                    <Icon size={18} aria-hidden="true" />
                                  </span>
                                  {l}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mega__col">
                          <h3 className="mega__heading">Par durée</h3>
                          <ul className="mega__list mega__list--chips">
                            {DUREES.map(({ key, label: l }) => (
                              <li key={key}>
                                <a
                                  href={filterHref("duree", key)}
                                  className={`mega__link mega__link--plain ${isFilterActive("duree", key) ? "is-active" : ""}`}
                                  aria-current={isFilterActive("duree", key) ? "true" : undefined}
                                  onClick={(e) => goFilter(e, "duree", key)}
                                >
                                  {l}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mega__col">
                          <h3 className="mega__heading">Mode de travail</h3>
                          <ul className="mega__list mega__list--chips">
                            {MODES.map(({ key, label: l }) => (
                              <li key={key}>
                                <a
                                  href={filterHref("mode", key)}
                                  className={`mega__link mega__link--plain ${isFilterActive("mode", key) ? "is-active" : ""}`}
                                  aria-current={isFilterActive("mode", key) ? "true" : undefined}
                                  onClick={(e) => goFilter(e, "mode", key)}
                                >
                                  {l}
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Carte mise en avant */}
                        <aside className="mega__feature">
                          <p className="mega__badge">Offres à la une</p>
                          <h3 className="mega__feature-title">
                            Plus de 500 stages à découvrir
                          </h3>
                          <p className="mega__feature-text">
                            Trouvez l'offre qui correspond à votre filière et à
                            votre niveau.
                          </p>
                          <a
                            href={OFFRES_PATH}
                            className="mega__cta"
                            onClick={(e) => {
                              e.preventDefault();
                              closeAll();
                              navigate(OFFRES_PATH);
                              window.scrollTo({ top: 0 });
                            }}
                          >
                            Voir toutes les offres
                            <ArrowRight size={18} aria-hidden="true" />
                          </a>
                        </aside>
                      </div>
                    </div>
                  </li>
                ) : (
                  /* Lien simple */
                  <li key={href} className="navbar__item">
                    <a
                      href={href}
                      className={`navbar__link ${home ? "navbar__link--home" : ""}`}
                      onClick={closeAll}
                    >
                      {label}
                    </a>
                  </li>
                ),
              )}
            </ul>

            {/* Actions dans le panneau mobile : boutons larges avec texte (zone tactile confortable) */}
            <div className="navbar__mobile-auth">
              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    className="navbar__mobile-btn navbar__mobile-btn--primary"
                    onClick={goDashboard}
                  >
                    <LayoutDashboard size={18} aria-hidden="true" />
                    Mon espace
                  </button>
                  <button
                    type="button"
                    className="navbar__mobile-btn"
                    onClick={handleLogout}
                  >
                    <LogOut size={18} aria-hidden="true" />
                    Se déconnecter
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="navbar__mobile-btn navbar__mobile-btn--primary"
                    onClick={() => openAuth("signup")}
                  >
                    <UserPlus size={18} aria-hidden="true" />
                    S'inscrire
                  </button>
                  <button
                    type="button"
                    className="navbar__mobile-btn"
                    onClick={() => openAuth("login")}
                  >
                    <User size={18} aria-hidden="true" />
                    Se connecter
                  </button>
                </>
              )}
            </div>
          </nav>

          {/* Actions : inscription + utilisateur (icônes) */}
          <div className="navbar__actions">
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  className="navbar__icon-btn"
                  onClick={goDashboard}
                  aria-label="Mon espace"
                  title="Mon espace"
                >
                  <LayoutDashboard size={20} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="navbar__icon-btn"
                  onClick={handleLogout}
                  aria-label="Se déconnecter"
                  title="Se déconnecter"
                >
                  <LogOut size={20} aria-hidden="true" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="navbar__icon-btn"
                  onClick={() => openAuth("signup")}
                  aria-label="S'inscrire"
                  title="S'inscrire"
                >
                  <UserPlus size={20} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="navbar__icon-btn"
                  onClick={() => openAuth("login")}
                  aria-label="Se connecter"
                  title="Se connecter"
                >
                  <User size={20} aria-hidden="true" />
                </button>
              </>
            )}

            <button
              ref={toggleRef}
              type="button"
              className="navbar__toggle"
              onClick={toggleMenu}
              aria-expanded={open}
              aria-controls="main-nav"
              aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            >
              {open ? (
                <X size={22} aria-hidden="true" />
              ) : (
                <Menu size={22} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <AuthSidebar
        isOpen={authSidebar.isOpen}
        mode={authSidebar.mode}
        onClose={closeAuth}
        onChangeMode={(newMode) =>
          setAuthSidebar((prev) => ({ ...prev, mode: newMode }))
        }
        onAuthSuccess={handleAuthSuccess}
      />
    </>
  );
}