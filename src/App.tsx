import { useState } from 'react';
import { useAppConfig } from '@/config/AppConfigContext';
import { useAuth } from '@/context/AuthContext';
import DemoLoginScreen from '@/components/DemoLoginScreen';
import MarketSelectionScreen from '@/components/MarketSelectionScreen';
import AdminLoginScreen from '@/components/AdminLoginScreen';
import LoginScreen from '@/components/LoginScreen';
import LandingPage from '@/components/LandingPage';
import Sidebar from '@/components/Sidebar';
import Dashboard from '@/components/Dashboard';
import PatientSearch from '@/components/PatientSearch';
import PatientRecord from '@/components/PatientRecord';
import PatientSearchModal from '@/components/PatientSearchModal';
import AdminSettings from '@/components/AdminSettings';
import CareCoordinatorDashboard from '@/components/CareCoordinatorDashboard';
import CareManagementDashboard from '@/components/CareManagementDashboard';
import PatientCohorts from '@/components/PatientCohorts';
import ChronicDiseaseManagement from '@/components/ChronicDiseaseManagement';
import CCMFloatingTimer from '@/components/ccm/CCMFloatingTimer';
import CCMStopModal from '@/components/ccm/CCMStopModal';
import type { MarketId } from '@/types';
import type { Patient } from '@/config/patientData';

const CM_PAGES = new Set(['cm-work-queue', 'cm-team-queue', 'cm-care-plans', 'cm-assessments', 'cm-outreach', 'cm-referrals', 'cm-transitions', 'cm-documentation', 'cm-ccm-billing']);

export default function App() {
  const { personas, selectedMarket, setSelectedMarket } = useAppConfig();
  const auth = useAuth();

  /* ── Auth environment gate ── */
  const [isDemoAuthenticated, setIsDemoAuthenticated] = useState(false);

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
    // Don't set activePersonaId — user picks from LandingPage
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
      auth.logout();
      setLoggedInPersonaId(null);
      setActivePersonaId(null);
      setActivePage('overview');
      setShowPatientSearch(false);
      setSelectedPatient(null);
      setSelectedMarket(null);
      setIsDemoAuthenticated(false);
    } else if (page === '__patient_search__') {
      setShowSearchModal(true);
    } else {
      setActivePage(page);
      setShowPatientSearch(false);
      setSelectedPatient(null);
    }
  };

  /* ═══ DEMO ENVIRONMENT GATE ═══ */
  if (!isDemoAuthenticated) {
    return <DemoLoginScreen onAuthenticated={() => setIsDemoAuthenticated(true)} />;
  }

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

  /* ═══ MARKET SELECTION ═══ */
  if (!selectedMarket) {
    return (
      <MarketSelectionScreen
        onSelectMarket={(id: MarketId) => setSelectedMarket(id)}
        onAdminLogin={() => setShowAdminLogin(true)}
      />
    );
  }

  /* ═══ LOGIN (Email/Password) ═══ */
  if (!loggedInPersonaId) {
    return (
      <LoginScreen
        onLogin={handleLogin}
        onAdminLogin={() => setShowAdminLogin(true)}
      />
    );
  }

  /* ═══ PERSONA SELECTION ═══ */
  if (!activePersona) {
    return (
      <LandingPage
        onSelectPersona={handleSelectPersona}
        onBack={() => setSelectedMarket(null)}
        onSwitchMarket={(id) => setSelectedMarket(id)}
        onAdminLogin={() => setIsAdmin(true)}
      />
    );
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
        <CCMFloatingTimer />
        <CCMStopModal />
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
        <CCMFloatingTimer />
        <CCMStopModal />
      </div>
    );
  }

  /* ═══ DASHBOARD ═══ */
  const isCareCoordinator = activePersona.id === 'care-coordinator' && activePage === 'overview';
  const isCMPage = CM_PAGES.has(activePage);
  const isCohortsPage = activePage === 'cohorts';
  const isChronicDiseasePage = activePage === 'chronic-disease';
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
      ) : isCMPage ? (
        <CareManagementDashboard activePage={activePage} onSelectPatient={(p) => setSelectedPatient(p)} onNavigate={handleNavigate} />
      ) : isChronicDiseasePage ? (
        <ChronicDiseaseManagement onSelectPatient={(p) => setSelectedPatient(p)} />
      ) : isCohortsPage ? (
        <PatientCohorts onSelectPatient={(p) => setSelectedPatient(p)} />
      ) : (
        <Dashboard persona={activePersona} activePage={activePage} onNavigate={handleNavigate} onSelectPatient={(p) => setSelectedPatient(p)} />
      )}
      {searchModal}
      <CCMFloatingTimer />
      <CCMStopModal />
    </div>
  );
}
