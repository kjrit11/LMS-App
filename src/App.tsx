import { useState, useEffect, useRef, useCallback } from 'react';
import { Settings, Users, ArrowRight } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useAppConfig } from '@/config/AppConfigContext';
import { useAuth } from '@/context/AuthContext';
import DemoLoginScreen from '@/components/DemoLoginScreen';
import MarketSelectionScreen from '@/components/MarketSelectionScreen';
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
import PatientCohorts from '@/components/PatientCohorts';
import ChronicDiseaseManagement from '@/components/ChronicDiseaseManagement';
import CCMFloatingTimer from '@/components/ccm/CCMFloatingTimer';
import CCMStopModal from '@/components/ccm/CCMStopModal';
import type { MarketId } from '@/types';
import type { Patient } from '@/config/patientData';

const CM_PAGES = new Set(['cm-work-queue', 'cm-team-queue', 'cm-care-plans', 'cm-assessments', 'cm-outreach', 'cm-referrals', 'cm-transitions', 'cm-documentation', 'cm-ccm-billing']);

export default function App() {
  const { personas, selectedMarket, setSelectedMarket, saveAll } = useAppConfig();
  const auth = useAuth();

  /* ── Auth state ── */
  const [isDemoAuthenticated, setIsDemoAuthenticated] = useState(false);
  const [activePersonaId, setActivePersonaId] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminChosePersonas, setAdminChosePersonas] = useState(false);

  /* ── App state ── */
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activePage, setActivePage] = useState('overview');
  const [showPatientSearch, setShowPatientSearch] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showSearchModal, setShowSearchModal] = useState(false);

  // Derive full persona object from context
  const activePersona = activePersonaId ? personas.find((p) => p.id === activePersonaId) ?? null : null;

  /* ── Browser history — enables browser back/forward buttons ── */
  const skipNextPush = useRef(false);
  const initializedHistory = useRef(false);

  // Stable key that changes only on meaningful navigation transitions
  const navKey = `${isDemoAuthenticated}|${isAdmin}|${showAdminLogin}|${adminChosePersonas}|${selectedMarket ?? ''}|${activePersonaId ?? ''}|${activePage}|${showPatientSearch}|${!!selectedPatient}`;

  // Push/replace history on each meaningful navigation
  useEffect(() => {
    if (skipNextPush.current) {
      skipNextPush.current = false;
      return;
    }
    const entry = {
      ci: true as const,
      isDemoAuthenticated,
      selectedMarket,
      activePersonaId,
      activePage,
      isAdmin,
      adminChosePersonas,
      showAdminLogin,
      showPatientSearch,
      hasPatient: !!selectedPatient,
    };
    if (!initializedHistory.current) {
      initializedHistory.current = true;
      window.history.replaceState(entry, '');
    } else {
      window.history.pushState(entry, '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navKey]);

  // Restore state when user presses browser back/forward
  const handlePopState = useCallback(
    (e: PopStateEvent) => {
      const s = e.state;
      if (!s || !s.ci) return; // not our state entry

      skipNextPush.current = true;

      // If state claims authenticated but auth session is gone, force login
      if (s.isDemoAuthenticated && !auth.isAuthenticated && !auth.isLoading) {
        setIsDemoAuthenticated(false);
        setActivePersonaId(null);
        setActivePage('overview');
        setIsAdmin(false);
        setAdminChosePersonas(false);
        setShowAdminLogin(false);
        setShowPatientSearch(false);
        setSelectedPatient(null);
        setSelectedMarket(null);
        setShowSearchModal(false);
        return;
      }

      setIsDemoAuthenticated(s.isDemoAuthenticated ?? false);
      setSelectedMarket(s.selectedMarket ?? null);
      setActivePersonaId(s.activePersonaId ?? null);
      setActivePage(s.activePage ?? 'overview');
      setIsAdmin(s.isAdmin ?? false);
      setAdminChosePersonas(s.adminChosePersonas ?? false);
      setShowAdminLogin(s.showAdminLogin ?? false);
      setShowPatientSearch(s.showPatientSearch ?? false);
      if (!s.hasPatient) setSelectedPatient(null);
      setShowSearchModal(false);
    },
    [auth.isAuthenticated, auth.isLoading, setSelectedMarket]
  );

  useEffect(() => {
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [handlePopState]);

  /* ── Scroll main content to top when activePage changes ── */
  useEffect(() => {
    // Find the scrollable <main> element inside the dashboard layout
    const main = document.querySelector('main');
    if (main) main.scrollTop = 0;
  }, [activePage]);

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
      // Flush all config to localStorage before clearing session
      saveAll();
      auth.saveAllUsers();
      auth.logout();
      setActivePersonaId(null);
      setActivePage('overview');
      setShowPatientSearch(false);
      setSelectedPatient(null);
      setSelectedMarket(null);
      setIsDemoAuthenticated(false);
      setIsAdmin(false);
      setAdminChosePersonas(false);
    } else if (page === '__patient_search__') {
      setShowSearchModal(true);
    } else {
      setActivePage(page);
      setShowPatientSearch(false);
      setSelectedPatient(null);
    }
  };

  /* ═══ LOGIN GATE ═══ */
  if (!isDemoAuthenticated) {
    return <DemoLoginScreen onAuthenticated={() => setIsDemoAuthenticated(true)} />;
  }

  /* ═══ ADMIN LOGIN SCREEN (separate admin auth flow from non-admin users) ═══ */
  if (showAdminLogin) {
    return (
      <AdminLoginScreen
        onAdminLogin={handleAdminLogin}
        onBack={() => setShowAdminLogin(false)}
      />
    );
  }

  /* ═══ ADMIN SETTINGS ═══ */
  if (isAdmin) {
    return (
      <AdminSettings onLogout={() => handleNavigate('__logout__')} />
    );
  }

  /* ═══ ADMIN ROLE CHOICE ═══
     If user logged in with admin credentials, show choice: Admin Panel vs Persona Dashboards
  */
  if (auth.user?.role === 'admin' && !adminChosePersonas && !selectedMarket && !activePersonaId) {
    return (
      <AdminOrPersonaChoice
        onAdmin={() => setIsAdmin(true)}
        onPersonas={() => setAdminChosePersonas(true)}
      />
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

/* ═══════════════════════════════════════════════════════════════
   ADMIN OR PERSONA CHOICE
   Shown to admin users after login — choose admin panel or persona flow.
   ═══════════════════════════════════════════════════════════════ */
function AdminOrPersonaChoice({
  onAdmin,
  onPersonas,
}: {
  onAdmin: () => void;
  onPersonas: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(160deg, #151744 0%, #1E293B 35%, #1E293B 65%, #1E293B 100%)',
        fontFamily: FONTS.body,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative grid dots */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(4,92,140,0.06) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: 560,
          margin: '0 24px',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <img
              src="/careinmotion-logo.svg"
              alt="CareInMotion"
              style={{ width: 48, height: 48, borderRadius: 14 }}
            />
            <span style={{ fontSize: 24, fontWeight: 800, color: '#fff', fontFamily: FONTS.head }}>
              CareIntelligence
            </span>
          </div>
          <h2
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: '#fff',
              fontFamily: FONTS.head,
              marginBottom: 8,
            }}
          >
            Welcome, Admin
          </h2>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', lineHeight: 1.5 }}>
            Choose how you'd like to proceed
          </p>
        </div>

        {/* Choice Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {/* Admin Panel */}
          <button
            onClick={onAdmin}
            style={{
              background: '#fff',
              borderRadius: 16,
              padding: '28px 24px',
              border: '1px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              transition: 'all 0.25s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15)';
              e.currentTarget.style.borderColor = '#2563EB';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.borderColor = 'transparent';
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Settings style={{ width: 26, height: 26, color: '#fff' }} />
            </div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                marginBottom: 6,
              }}
            >
              Admin Panel
            </h3>
            <p
              style={{
                fontSize: 12,
                color: COLORS.slateLight,
                lineHeight: 1.5,
                marginBottom: 16,
              }}
            >
              Configure navigation, quality programs, personas, and platform settings
            </p>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                color: '#2563EB',
                fontSize: 12,
                fontWeight: 600,
                marginTop: 'auto',
              }}
            >
              Open Admin <ArrowRight style={{ width: 14, height: 14 }} />
            </div>
          </button>

          {/* Persona Dashboards */}
          <button
            onClick={onPersonas}
            style={{
              background: '#fff',
              borderRadius: 16,
              padding: '28px 24px',
              border: '1px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              transition: 'all 0.25s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.15)';
              e.currentTarget.style.borderColor = '#2563EB';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.borderColor = 'transparent';
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: 'linear-gradient(135deg, #151744 0%, #1E293B 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Users style={{ width: 26, height: 26, color: '#fff' }} />
            </div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                marginBottom: 6,
              }}
            >
              Persona Dashboards
            </h3>
            <p
              style={{
                fontSize: 12,
                color: COLORS.slateLight,
                lineHeight: 1.5,
                marginBottom: 16,
              }}
            >
              Explore market-specific dashboards, analytics, and care management views
            </p>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                color: '#2563EB',
                fontSize: 12,
                fontWeight: 600,
                marginTop: 'auto',
              }}
            >
              Select Market <ArrowRight style={{ width: 14, height: 14 }} />
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
