import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Home from "./pages/Home";
import Entreprises from "./pages/entreprises";
import Profils from "./pages/nosprofil";
import Publiciter from "./pages/Publiciter";
import Contact from "./pages/Contact";
import Dashboard from "./pages/Dashboard";
import DashboardCandidat from "./pages/dashboard/DashboardCandidat";
import DashboardEntreprise from "./pages/dashboard/DashboardEntreprise";
import DashboardAdmin from "./pages/dashboard/DashboardAdmin";
import RequireRole from "./components/RequireRole";
import Offres from "./pages/Offres";
import { ROLES, getDashboardPath } from "./utils/roles";


function AppContent() {
  const navigate = useNavigate();

  // Appelé après un login / une inscription réussie (2FA comprise) :
  // redirection automatique vers le tableau de bord correspondant au rôle.
  const handleAuthSuccess = (data) => {
    navigate(getDashboardPath(data?.user), { replace: true });
  };

  return (
    <Routes>
      <Route path="/" element={<Home onAuthSuccess={handleAuthSuccess} />} />
      <Route path="/entreprises" element={<Entreprises onAuthSuccess={handleAuthSuccess} />} />
      <Route path="/profils" element={<Profils onAuthSuccess={handleAuthSuccess} />} />
      <Route path="/publiciter" element={<Publiciter onAuthSuccess={handleAuthSuccess} />} />
      <Route path="/contact" element={<Contact onAuthSuccess={handleAuthSuccess} />} />
      <Route path="/offres" element={<Offres />} />
      

      {/* /dashboard -> redirige vers l'espace du rôle de l'utilisateur */}
      <Route path="/dashboard" element={<Dashboard />} />

      {/* Espaces protégés : un utilisateur ne peut ouvrir que le dashboard de son rôle */}
      <Route element={<RequireRole role={ROLES.ETUDIANT} />}>
        <Route path="/dashboard/candidat" element={<DashboardCandidat />} />
      </Route>
      <Route element={<RequireRole role={ROLES.ENTREPRISE} />}>
        <Route path="/dashboard/entreprise" element={<DashboardEntreprise />} />
      </Route>
      <Route element={<RequireRole role={ROLES.ADMIN} />}>
        <Route path="/dashboard/admin" element={<DashboardAdmin />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}