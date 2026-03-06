import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useAppConfig } from '@/config/AppConfigContext';
import { useAuth } from '@/context/AuthContext';
import { getAllowedPagesFromAccess, getFirstAllowedPage } from '@/lib/navigationAccess';
import DemoLoginScreen from '@/components/DemoLoginScreen';
import AdminPanel from '@/components/AdminPanel';
import MarketSelectionScreen from '@/components/MarketSelectionScreen';
import LandingPage from '@/components/LandingPage';
import Sidebar from '@/components/Sidebar';
import Dashboard from '@/components/Dashboard';
import PatientSearch from '@/components/PatientSearch';
import PatientRecord from '@/components/PatientRecord';
import PatientSearchModal from '@/components/PatientSearchModal';
import CareCoordinatorDashboard from '@/components/CareCoordinatorDashboard';
import CareManagementDashboard from '@/components/CareManagementDashboard';
import PatientCohorts from '@/components/PatientCohorts';
import ChronicDiseaseManagement from '@/components/ChronicDiseaseManagement';
import CCMFloatingTimer from '@/components/ccm/CCMFloatingTimer';
import CCMStopModal from '@/components/ccm/CCMStopModal';
import type { MarketId } from '@/types';
import type { Patient } from '@/config/patientData';
import type { Persona } from '@/types';

const CM_PAGES = new Set(['cm-work-queue', 'cm-team-queue', 'cm-care-plans', 'cm-assessments', 'cm-assessment-plans', 'cm-outreach', 'cm-referrals', 'cm-transitions', 'cm-documentation', 'cm-ccm-billing']);

export default function App() {
  const { personas, selectedMarket, setSelectedMarket, navSections, qualityGroups } = useAppConfig();
  const auth = useAuth();

  /* ── Auth state ── */
  const [isDemoAuthenticated, setIsDemoAuthenticated] = useState(false);
  const [activePersonaId, setActivePersonaId] = useState<string | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);

  /* ── App state ── */
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activePage, setActivePage] = useState('overview');
  const [showPatientSearch, setShowPatientSearch] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showSearchModal, setShowSearchModal] = useState(false);

  // Derive full persona object from context
  const activePersona = activePersonaId ? personas.find((p) => p.id === activePersonaId) ?? null : null;
  const allowedPages = useMemo(() => {
    if (!activePersona) return new Set<string>(['overview']);
    return new Set(getAllowedPagesFromAccess(navSections, qualityGroups, activePersona));
  }, [activePersona, navSections, qualityGroups]);

  /* ── Browser history — enables browser back/forward buttons ── */
  const skipNextPush = useRef(false);
  const initializedHistory = useRef(false);

  // Stable key that changes only on meaningful navigation transitions
  const navKey = `${isDemoAuthenticated}|${selectedMarket ?? ''}|${activePersonaId ?? ''}|${activePage}|${showPatientSearch}|${!!selectedPatient}`;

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

  // Guard selection/admin screens from stale local auth flags.
  useEffect(() => {
    if (!isDemoAuthenticated) return;
    if (auth.isLoading) return;
    if (auth.isAuthenticated) return;
    setIsDemoAuthenticated(false);
    setActivePersonaId(null);
    setActivePage('overview');
    setShowPatientSearch(false);
    setSelectedPatient(null);
    setSelectedMarket(null);
    setShowSearchModal(false);
    setShowAdmin(false);
  }, [isDemoAuthenticated, auth.isAuthenticated, auth.isLoading, setSelectedMarket]);

  const handleSignOut = useCallback(async () => {
    try {
      await auth.logout();
    } finally {
      setActivePersonaId(null);
      setActivePage('overview');
      setShowPatientSearch(false);
      setSelectedPatient(null);
      setSelectedMarket(null);
      setIsDemoAuthenticated(false);
      setShowAdmin(false);
      setShowSearchModal(false);
      skipNextPush.current = true;
      initializedHistory.current = false;
      window.history.replaceState({
        ci: true,
        isDemoAuthenticated: false,
        selectedMarket: null,
        activePersonaId: null,
        activePage: 'overview',
        showPatientSearch: false,
        hasPatient: false,
      }, '');
    }
  }, [auth, setSelectedMarket]);

  const handleSelectPersona = (personaId: string) => {
    const persona = personas.find((p) => p.id === personaId) ?? null;
    setActivePersonaId(personaId);
    if (!persona) {
      setActivePage('overview');
      return;
    }
    setActivePage(getFirstAllowedPage(navSections, qualityGroups, persona));
  };

  const handleNavigate = (page: string) => {
    if (page === '__back__') {
      setActivePersonaId(null);
    } else if (page === '__logout__') {
      void handleSignOut();
    } else if (page === '__patient_search__') {
      setShowSearchModal(true);
    } else {
      if (activePersona && !allowedPages.has(page)) {
        setActivePage(getFirstAllowedPage(navSections, qualityGroups, activePersona));
        setShowPatientSearch(false);
        setSelectedPatient(null);
        return;
      }
      setActivePage(page);
      setShowPatientSearch(false);
      setSelectedPatient(null);
    }
  };

  useEffect(() => {
    if (!activePersona) return;
    if (activePage === 'overview') return;
    if (!allowedPages.has(activePage)) {
      setActivePage(getFirstAllowedPage(navSections, qualityGroups, activePersona));
    }
  }, [activePersona, activePage, allowedPages, navSections, qualityGroups]);

  /* ═══ LOGIN GATE ═══ */
  if (!isDemoAuthenticated) {
    return <DemoLoginScreen onAuthenticated={() => setIsDemoAuthenticated(true)} />;
  }

  /* ═══ ADMIN PANEL ═══ */
  if (showAdmin) {
    return <AdminPanel onBack={() => setShowAdmin(false)} />;
  }

  /* ═══ MARKET SELECTION ═══ */
  if (!selectedMarket) {
    return (
      <MarketSelectionScreen
        onSelectMarket={(id: MarketId) => setSelectedMarket(id)}
        onAdminPanel={() => setShowAdmin(true)}
        onSignOut={() => { void handleSignOut(); }}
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
        onSignOut={() => { void handleSignOut(); }}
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
        <CareManagementDashboard
          activePage={activePage}
          activePersona={activePersona as Persona}
          onSelectPatient={(p) => setSelectedPatient(p)}
          onNavigate={handleNavigate}
        />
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
