import './App.css';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from 'sonner';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Developer from './pages/Developer';
import DeveloperChat from './pages/DeveloperChat';
import DeveloperGithub from './pages/DeveloperGithub';
import ProjectData from './pages/ProjectData';
import TechnicalData from './pages/TechnicalData';
import SmartCalc from './pages/SmartCalc';
import Verification from './pages/Verification';
import AIAssistantPage from './pages/AIAssistantPage';
import AuditPage from './pages/AuditPage';
import InternalCertifications from './pages/InternalCertifications';
import EmailComposer from './pages/EmailComposer';
import Templates from './pages/Templates';
import TemplateEditor from './pages/TemplateEditor';
import Stamps from './pages/Stamps';
import Certificates from './pages/Certificates';
import Documents from './pages/Documents';
import Pricing from './pages/Pricing';
import Settings from './pages/Settings';
import AuthCallback from './pages/AuthCallback';
import Termeni from './pages/Termeni';
import Confidentialitate from './pages/Confidentialitate';
import Gdpr from './pages/Gdpr';
import PublicVerify from './pages/PublicVerify';
import GasConnection from './pages/GasConnection';
import GasSubdomain from './pages/GasSubdomain';
import GasFluxComplet from './pages/GasFluxComplet';
import IndustriiGaze from './pages/IndustriiGaze';
import Produse from './pages/Produse';
import SettingsDefaults from './pages/SettingsDefaults';
// V5.3 — Marketplace + Inbox + Charity + Projects DB
import ProjectsDatabase from './pages/ProjectsDatabase';
import Marketplace from './pages/Marketplace';
import MarketplaceJobDetail from './pages/MarketplaceJobDetail';
import InboxPage from './pages/InboxPage';
import Charity from './pages/Charity';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center text-sm text-gray-500">Se încarcă…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function AppRouter() {
  const location = useLocation();
  if (location.hash?.includes('session_id=')) return <AuthCallback />;

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/termeni" element={<Termeni />} />
      <Route path="/confidentialitate" element={<Confidentialitate />} />
      <Route path="/gdpr" element={<Gdpr />} />
      <Route path="/verify/:hash" element={<PublicVerify />} />

      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/proiecte" element={<ProtectedRoute><Projects /></ProtectedRoute>} />
      <Route path="/developer" element={<ProtectedRoute><Developer /></ProtectedRoute>} />
      <Route path="/developer/chat" element={<ProtectedRoute><DeveloperChat /></ProtectedRoute>} />
      <Route path="/developer/github" element={<ProtectedRoute><DeveloperGithub /></ProtectedRoute>} />
      <Route path="/proiect" element={<ProtectedRoute><ProjectData /></ProtectedRoute>} />
      <Route path="/tehnice" element={<ProtectedRoute><TechnicalData /></ProtectedRoute>} />
      <Route path="/calcul" element={<ProtectedRoute><SmartCalc /></ProtectedRoute>} />
      {/* Industrii — Gaze naturale (V4.11) */}
      <Route path="/industrii/gaze" element={<ProtectedRoute><IndustriiGaze /></ProtectedRoute>} />
      <Route path="/industrii/gaze/flux-complet" element={<ProtectedRoute><GasFluxComplet /></ProtectedRoute>} />
      <Route path="/industrii/gaze/:subdomain" element={<ProtectedRoute><GasSubdomain /></ProtectedRoute>} />
      <Route path="/produse" element={<ProtectedRoute><Produse /></ProtectedRoute>} />
      <Route path="/settings/defaults" element={<ProtectedRoute><SettingsDefaults /></ProtectedRoute>} />
      {/* V5.3 — Marketplace + Inbox + Charity + Projects DB */}
      <Route path="/projects-database" element={<ProtectedRoute><ProjectsDatabase /></ProtectedRoute>} />
      <Route path="/marketplace" element={<ProtectedRoute><Marketplace /></ProtectedRoute>} />
      <Route path="/marketplace/jobs/:job_id" element={<ProtectedRoute><MarketplaceJobDetail /></ProtectedRoute>} />
      <Route path="/inbox" element={<ProtectedRoute><InboxPage /></ProtectedRoute>} />
      <Route path="/charity" element={<ProtectedRoute><Charity /></ProtectedRoute>} />
      {/* Backward-compat: vechea rută /gaze/bransamente redirectează la noua structură */}
      <Route path="/gaze/bransamente" element={<Navigate to="/industrii/gaze/bransamente" replace />} />
      <Route path="/verifica" element={<ProtectedRoute><Verification /></ProtectedRoute>} />
      <Route path="/ai" element={<ProtectedRoute><AIAssistantPage /></ProtectedRoute>} />
      <Route path="/audit" element={<ProtectedRoute><AuditPage /></ProtectedRoute>} />
      <Route path="/certificari" element={<ProtectedRoute><InternalCertifications /></ProtectedRoute>} />
      <Route path="/email" element={<ProtectedRoute><EmailComposer /></ProtectedRoute>} />
      <Route path="/templates" element={<ProtectedRoute><Templates /></ProtectedRoute>} />
      <Route path="/templates/:id" element={<ProtectedRoute><TemplateEditor /></ProtectedRoute>} />
      <Route path="/stamps" element={<ProtectedRoute><Stamps /></ProtectedRoute>} />
      <Route path="/certificate" element={<ProtectedRoute><Certificates /></ProtectedRoute>} />
      <Route path="/documents" element={<ProtectedRoute><Documents /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRouter />
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </AuthProvider>
  );
}
