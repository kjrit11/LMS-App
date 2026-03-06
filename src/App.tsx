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
import TopWorkspaceNav, { type WorkspaceTab } from '@/components/TopWorkspaceNav';
import PatientCommandDrawer from '@/components/PatientCommandDrawer';
import CCMFloatingTimer from '@/components/ccm/CCMFloatingTimer';
import CCMStopModal from '@/components/ccm/CCMStopModal';
import type { MarketId } from '@/types';
import type { Patient } from '@/config/patientData';
import type { Persona } from '@/types';

const CM_PAGES = new Set([
  'cm-work-queue',
  'cm-team-queue',
  'cm-care-plans',
  'cm-assessments',
  'cm-assessment-plans',
  'cm-outreach',
  'cm-referrals',
  'cm-transitions',
  'cm-documentation',
  'cm-ccm-billing',
]);

type WorkspaceDomain = 'care-management' | 'population-health' | 'risk' | 'quality' | null;

interface WorkspaceConfigTab {
  id: string;
  label: string;
  candidates: string[];
}

const CARE_MANAGEMENT_WORKSPACE_TABS: WorkspaceConfigTab[] = [
  { id: 'overview', label: 'Overview', candidates: ['cm-work-queue'] },
  { id: 'care-plans', label: 'Care Plans', candidates: ['cm-care-plans'] },
  { id: 'assessments', label: 'Assessments', candidates: ['cm-assessments'] },
  { id: 'assessment-plans', label: 'Assessment Plans', candidates: ['cm-assessment-plans'] },
  { id: 'outreach', label: 'Outreach & Engagement', candidates: ['cm-outreach'] },
  { id: 'referrals', label: 'Referrals', candidates: ['cm-referrals'] },
  { id: 'transitions', label: 'Transitions of Care', candidates: ['cm-transitions'] },
  { id: 'documentation', label: 'Documentation', candidates: ['cm-documentation'] },
  { id: 'ccm-billing', label: 'CCM Billing', candidates: ['cm-ccm-billing'] },
];

const POPULATION_WORKSPACE_TABS: WorkspaceConfigTab[] = [
  { id: 'overview', label: 'Overview', candidates: ['overview'] },
  { id: 'patient-cohorts', label: 'Patient Cohorts', candidates: ['cohorts'] },
  { id: 'chronic-disease', label: 'Chronic Disease Management', candidates: ['chronic-disease'] },
  { id: 'high-risk', label: 'High-Risk Patients', candidates: ['stratification'] },
  { id: 'preventive', label: 'Preventive Care', candidates: ['care-gaps-measures', 'care-gaps'] },
  { id: 'sdoh', label: 'SDOH Insights', candidates: ['hotspots', 'coverage'] },
];

const RISK_WORKSPACE_TABS: WorkspaceConfigTab[] = [
  { id: 'overview', label: 'Overview', candidates: ['adjustment'] },
  { id: 'suspected', label: 'Suspected Conditions', candidates: ['ma-suspected-hcc', 'adjustment'] },
  { id: 'recapture', label: 'Recapture Opportunities', candidates: ['ma-hcc-capture', 'adjustment'] },
  { id: 'coding', label: 'Coding Performance', candidates: ['ma-coding-accuracy', 'adjustment'] },
  { id: 'raf', label: 'RAF Trends', candidates: ['ma-raf-scores', 'adjustment'] },
  { id: 'audit', label: 'Audit Readiness', candidates: ['ma-radv-readiness', 'audit'] },
];

function firstAllowed(candidates: string[], allowedPages: Set<string>, preferredActivePage?: string): string | null {
  if (preferredActivePage && candidates.includes(preferredActivePage) && allowedPages.has(preferredActivePage)) {
    return preferredActivePage;
  }
  for (const candidate of candidates) {
    if (allowedPages.has(candidate)) return candidate;
  }
  return null;
}

function detectWorkspaceDomain(activePage: string, qualityProgramIds: Set<string>): WorkspaceDomain {
  if (activePage.startsWith('cm-')) return 'care-management';
  if (activePage === 'cohorts' || activePage === 'chronic-disease' || activePage === 'stratification') return 'population-health';
  if (activePage === 'adjustment' || activePage === 'care-gaps' || activePage === 'care-gaps-measures' || activePage === 'care-gaps-outreach') return 'risk';
  if (activePage.startsWith('lob-') || activePage === 'all-programs' || qualityProgramIds.has(activePage)) return 'quality';
  return null;
}

function findQualityProgramByPattern(qualityProgramIds: string[], allowedPages: Set<string>, regex: RegExp): string | null {
  const match = qualityProgramIds.find((id) => regex.test(id) && allowedPages.has(id));
  return match || null;
}

function buildWorkspaceNav(
  domain: WorkspaceDomain,
  activePage: string,
  allowedPages: Set<string>,
  qualityProgramIds: string[],
): { domainLabel: string; tabs: WorkspaceTab[] } | null {
  const dedupeByPage = (tabs: WorkspaceTab[]) =>
    tabs.filter((tab, idx) => tabs.findIndex((other) => other.page === tab.page) === idx);

  if (!domain) return null;

  if (domain === 'care-management') {
    const tabs = dedupeByPage(CARE_MANAGEMENT_WORKSPACE_TABS
      .map((tab) => {
        const page = firstAllowed(tab.candidates, allowedPages, activePage);
        return page ? { id: tab.id, label: tab.label, page } : null;
      })
      .filter((tab): tab is WorkspaceTab => tab !== null));

    return tabs.length > 1 ? { domainLabel: 'Care Management Workspace', tabs } : null;
  }

  if (domain === 'population-health') {
    const tabs = dedupeByPage(POPULATION_WORKSPACE_TABS
      .map((tab) => {
        const page = firstAllowed(tab.candidates, allowedPages, activePage);
        return page ? { id: tab.id, label: tab.label, page } : null;
      })
      .filter((tab): tab is WorkspaceTab => tab !== null));

    return tabs.length > 1 ? { domainLabel: 'Population Health Workspace', tabs } : null;
  }

  if (domain === 'risk') {
    const tabs = dedupeByPage(RISK_WORKSPACE_TABS
      .map((tab) => {
        const page = firstAllowed(tab.candidates, allowedPages, activePage);
        return page ? { id: tab.id, label: tab.label, page } : null;
      })
      .filter((tab): tab is WorkspaceTab => tab !== null));

    return tabs.length > 1 ? { domainLabel: 'Risk Workspace', tabs } : null;
  }

  const qualityOverviewPage = firstAllowed(
    ['all-programs', 'lob-medicare', 'lob-medicaid', 'lob-ca-medical', 'lob-commercial'],
    allowedPages,
    activePage,
  );

  const tabs: WorkspaceTab[] = [];
  if (qualityOverviewPage) tabs.push({ id: 'overview', label: 'Overview', page: qualityOverviewPage });

  const measurePage =
    findQualityProgramByPattern(qualityProgramIds, allowedPages, /(measure|hedis|quality|performance)/i) ||
    firstAllowed(['care-gaps-measures'], allowedPages);
  if (measurePage) tabs.push({ id: 'measure-performance', label: 'Measure Performance', page: measurePage });

  const gapPage =
    findQualityProgramByPattern(qualityProgramIds, allowedPages, /(gap|gaps)/i) ||
    firstAllowed(['care-gaps', 'care-gaps-outreach'], allowedPages);
  if (gapPage) tabs.push({ id: 'gap-closure', label: 'Gap Closure', page: gapPage });

  const providerPage =
    findQualityProgramByPattern(qualityProgramIds, allowedPages, /(provider|network|practice)/i) ||
    firstAllowed(['physician-performance', 'practice-scorecard'], allowedPages);
  if (providerPage) tabs.push({ id: 'provider-performance', label: 'Provider Performance', page: providerPage });

  const benchmarkPage =
    findQualityProgramByPattern(qualityProgramIds, allowedPages, /(benchmark|star|trending|cut-point|comparison)/i) ||
    firstAllowed(['ma-overall-star', 'ma-hedis-trending'], allowedPages);
  if (benchmarkPage) tabs.push({ id: 'benchmarks', label: 'Benchmarks', page: benchmarkPage });

  const deduped = tabs.filter((tab, idx) => tabs.findIndex((other) => other.page === tab.page) === idx);
  return deduped.length > 1 ? { domainLabel: 'Quality Programs Workspace', tabs: deduped } : null;
}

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
  const [drawerPatient, setDrawerPatient] = useState<Patient | null>(null);
  const [showSearchModal, setShowSearchModal] = useState(false);

  // Derive full persona object from context
  const activePersona = activePersonaId ? personas.find((p) => p.id === activePersonaId) ?? null : null;
  const allowedPages = useMemo(() => {
    if (!activePersona) return new Set<string>(['overview']);
    return new Set(getAllowedPagesFromAccess(navSections, qualityGroups, activePersona, selectedMarket));
  }, [activePersona, navSections, qualityGroups, selectedMarket]);

  const qualityProgramIds = useMemo(() => activePersona?.qualityPrograms || [], [activePersona?.qualityPrograms]);
  const qualityProgramSet = useMemo(() => new Set(qualityProgramIds), [qualityProgramIds]);

  const workspaceNav = useMemo(() => {
    return buildWorkspaceNav(
      detectWorkspaceDomain(activePage, qualityProgramSet),
      activePage,
      allowedPages,
      qualityProgramIds,
    );
  }, [activePage, allowedPages, qualityProgramIds, qualityProgramSet]);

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
        setDrawerPatient(null);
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
      setDrawerPatient(null);
    },
    [auth.isAuthenticated, auth.isLoading, setSelectedMarket]
  );

  useEffect(() => {
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [handlePopState]);

  /* ── Scroll main content to top when activePage changes ── */
  useEffect(() => {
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
    setDrawerPatient(null);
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
      setDrawerPatient(null);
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

  const openPatientDrawer = useCallback((patient: Patient) => {
    setDrawerPatient(patient);
  }, []);

  const handleSelectPersona = (personaId: string) => {
    const persona = personas.find((p) => p.id === personaId) ?? null;
    setActivePersonaId(personaId);
    if (!persona) {
      setActivePage('overview');
      return;
    }
    setActivePage(getFirstAllowedPage(navSections, qualityGroups, persona, selectedMarket));
    setDrawerPatient(null);
  };

  const handleNavigate = (page: string) => {
    if (page === '__back__') {
      setActivePersonaId(null);
      setDrawerPatient(null);
    } else if (page === '__logout__') {
      void handleSignOut();
    } else if (page === '__patient_search__') {
      setShowSearchModal(true);
    } else {
      if (activePersona && !allowedPages.has(page)) {
        setActivePage(getFirstAllowedPage(navSections, qualityGroups, activePersona, selectedMarket));
        setShowPatientSearch(false);
        setSelectedPatient(null);
        return;
      }
      setActivePage(page);
      setShowPatientSearch(false);
      setSelectedPatient(null);
      setDrawerPatient(null);
    }
  };

  useEffect(() => {
    if (!activePersona) return;
    if (activePage === 'overview') return;
    if (!allowedPages.has(activePage)) {
      setActivePage(getFirstAllowedPage(navSections, qualityGroups, activePersona, selectedMarket));
    }
  }, [activePersona, activePage, allowedPages, navSections, qualityGroups, selectedMarket]);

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
    openPatientDrawer(p);
    setShowSearchModal(false);
  };

  const searchModal = showSearchModal ? (
    <PatientSearchModal
      onClose={() => setShowSearchModal(false)}
      onSelectPatient={handleModalSelect}
    />
  ) : null;

  const patientDrawer = (
    <PatientCommandDrawer
      open={!!drawerPatient}
      patient={drawerPatient}
      canOpenCarePlans={allowedPages.has('cm-care-plans')}
      canOpenOutreach={allowedPages.has('cm-outreach')}
      canOpenWorkQueue={allowedPages.has('cm-work-queue')}
      onClose={() => setDrawerPatient(null)}
      onStartOutreach={() => {
        setDrawerPatient(null);
        if (allowedPages.has('cm-outreach')) handleNavigate('cm-outreach');
      }}
      onCreateCarePlan={() => {
        setDrawerPatient(null);
        if (allowedPages.has('cm-care-plans')) handleNavigate('cm-care-plans');
      }}
      onAssignTask={() => {
        setDrawerPatient(null);
        if (allowedPages.has('cm-work-queue')) handleNavigate('cm-work-queue');
      }}
      onViewFullProfile={() => {
        if (!drawerPatient) return;
        setSelectedPatient(drawerPatient);
        setDrawerPatient(null);
      }}
    />
  );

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
        {patientDrawer}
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
          onSelectPatient={openPatientDrawer}
        />
        {searchModal}
        {patientDrawer}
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

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {workspaceNav && (
          <TopWorkspaceNav
            domainLabel={workspaceNav.domainLabel}
            tabs={workspaceNav.tabs}
            activePage={activePage}
            onNavigate={handleNavigate}
          />
        )}

        <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
          {isCareCoordinator ? (
            <CareCoordinatorDashboard onSelectPatient={openPatientDrawer} />
          ) : isCMPage ? (
            <CareManagementDashboard
              activePage={activePage}
              activePersona={activePersona as Persona}
              onSelectPatient={openPatientDrawer}
              onNavigate={handleNavigate}
            />
          ) : isChronicDiseasePage ? (
            <ChronicDiseaseManagement onSelectPatient={openPatientDrawer} />
          ) : isCohortsPage ? (
            <PatientCohorts onSelectPatient={openPatientDrawer} />
          ) : (
            <Dashboard persona={activePersona} activePage={activePage} onNavigate={handleNavigate} onSelectPatient={openPatientDrawer} />
          )}
        </div>
      </div>

      {searchModal}
      {patientDrawer}
      <CCMFloatingTimer />
      <CCMStopModal />
    </div>
  );
}
