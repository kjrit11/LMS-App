import { useState } from 'react';
import { useAppConfig } from '@/config/AppConfigContext';
import LoginScreen from '@/components/LoginScreen';
import AdminLoginScreen from '@/components/AdminLoginScreen';
import LandingPage from '@/components/LandingPage';
import Sidebar from '@/components/Sidebar';
import Dashboard from '@/components/Dashboard';
import PatientSearch from '@/components/PatientSearch';
import PatientRecord from '@/components/PatientRecord';
import PatientSearchModal from '@/components/PatientSearchModal';
import AdminSettings from '@/components/AdminSettings';
import CareCoordinatorDashboard from '@/components/CareCoordinatorDashboard';
import CareManagementDashboard from '@/components/CareManagementDashboard';
import type { Patient } from '@/config/patientData';

const CM_PAGES = new Set(['cm-timeline', 'cm-care-plans', 'cm-assessments', 'cm-tasks', 'cm-outreaches', 'cm-goals']);

export default function App() {
  const { personas } = useAppConfig();

  /* ── Auth state ── */
  const [loggedInPersonaId, setLoggedInPersonaId] = useState<string | null>(null);
  const [activePersonaId, setActivePersonaId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  /* ── App state ── */
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activePage, setActivePage] = useState('overview');
  const [showPatientSearch, setShowPatientSearch] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showSearchModal, setShowSearchModal] = useState(false);

  // Derive full persona objects from context
  const loggedInPersona = loggedInPersonaId ? personas.find((p) => p.id === loggedInPersonaId) ?? null : null;
  const activePersona = activePersonaId ? personas.find((p) => p.id === activePersonaId) ?? null : null;

  const handleLogin = (personaId: string) => {
    setLoggedInPersonaId(personaId);
    setActivePersonaId(personaId);
    setActivePage('overview');
  };

  const handleAdminLogin = () => {
    setIsAdmin(true);
    setShowAdminLogin(false);
  };

  const handleSelectPersona = (personaId: string) => {
    setActivePersonaId(personaId);
    setActivePage('overview');
  };

  const handleNavigate = (page: string) => {
    if (page === '__back__') {
      setActivePersonaId(null);
    } else if (page === '__logout__') {
      setLoggedInPersonaId(null);
      setActivePersonaId(null);
      setActivePage('overview');
      setShowPatientSearch(false);
      setSelectedPatient(null);
    } else if (page === '__patient_search__') {
      setShowSearchModal(true);
    } else {
      setActivePage(page);
      setShowPatientSearch(false);
      setSelectedPatient(null);
    }
  };

  /* ═══ ADMIN LOGIN SCREEN ═══ */
  if (showAdminLogin) {
    return (
      <AdminLoginScreen
        onAdminLogin={handleAdminLogin}
        onBack={() => setShowAdminLogin(false)}
      />
    );
  }

  /* ═══ ADMIN SETTINGS (logged in as admin) ═══ */
  if (isAdmin) {
    return (
      <AdminSettings onLogout={() => setIsAdmin(false)} />
    );
  }

  /* ═══ USER LOGIN SCREEN ═══ */
  if (!loggedInPersona) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        onAdminLogin={() => setShowAdminLogin(true)}
      />
    );
  }

  /* ═══ LANDING PAGE ═══ */
  if (!activePersona) {
    return <LandingPage onSelectPersona={handleSelectPersona} />;
  }

  const handleModalSelect = (p: Patient) => {
    setSelectedPatient(p);
    setShowSearchModal(false);
  };

  const searchModal = showSearchModal ? (
    <PatientSearchModal
      onClose={() => setShowSearchModal(false)}
      onSelectPatient={handleModalSelect}
    />
  ) : null;

  /* ═══ PATIENT RECORD ═══ */
  if (selectedPatient) {
    return (
      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
        <Sidebar
          persona={activePersona}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(c => !c)}
          activePage={activePage}
          onNavigate={handleNavigate}
        />
        <PatientRecord
          patient={selectedPatient}
          onBack={() => setSelectedPatient(null)}
        />
        {searchModal}
      </div>
    );
  }

  /* ═══ PATIENT SEARCH ═══ */
  if (showPatientSearch) {
    return (
      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
        <Sidebar
          persona={activePersona}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(c => !c)}
          activePage={activePage}
          onNavigate={handleNavigate}
        />
        <PatientSearch
          onBack={() => setShowPatientSearch(false)}
          onSelectPatient={(p) => setSelectedPatient(p)}
        />
        {searchModal}
      </div>
    );
  }

  /* ═══ DASHBOARD ═══ */
  const isCareCoordinator = activePersona.id === 'care-coordinator' && activePage === 'overview';
  const isCareCoordinatorCM = activePersona.id === 'care-coordinator' && CM_PAGES.has(activePage);

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar
        persona={activePersona}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(c => !c)}
        activePage={activePage}
        onNavigate={handleNavigate}
      />
      {isCareCoordinator ? (
        <CareCoordinatorDashboard onSelectPatient={(p) => setSelectedPatient(p)} />
      ) : isCareCoordinatorCM ? (
        <CareManagementDashboard activePage={activePage} onSelectPatient={(p) => setSelectedPatient(p)} onNavigate={handleNavigate} />
      ) : (
        <Dashboard persona={activePersona} activePage={activePage} onNavigate={handleNavigate} onSelectPatient={(p) => setSelectedPatient(p)} />
      )}
      {searchModal}
    </div>
  );
}
