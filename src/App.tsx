import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Menu } from 'lucide-react';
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
import UtilityHeader from '@/components/UtilityHeader';
import CCMFloatingTimer from '@/components/ccm/CCMFloatingTimer';
import CCMStopModal from '@/components/ccm/CCMStopModal';
import GlobalFilterBar, { type GlobalFilterState } from '@/design-system/components/GlobalFilterBar';
import AppSelect from '@/components/shared/AppSelect';
import type { MarketId } from '@/types';
import type { Patient } from '@/config/patientData';
import type { Persona } from '@/types';
import { MARKET_LABELS } from '@/config/markets';
import { LOB_CONFIG, type LobId } from '@/config/navigation';
import { QUALITY_MODULE_HEADER } from '@/config/qualityModuleConfig';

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
const FILTER_STORAGE_KEY = 'ci.globalFilters.v1';
const SIDEBAR_COLLAPSE_STORAGE_KEY = 'ci.sidebar.collapsed.v1';
const MOBILE_NAV_BREAKPOINT = 1100;

type WorkspaceDomain = 'care-management' | 'population-health' | 'risk' | 'quality' | null;

const QUALITY_LOB_PREFIX: Record<LobId, string> = {
  medicare: 'ma-',
  medicaid: 'mcaid-',
  'ca-medical': 'ca-',
  commercial: 'comm-',
};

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
  if (activePage === 'quality-programs' || qualityProgramIds.has(activePage)) return 'quality';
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
  selectedLob: LobId,
  selectedMarket: MarketId | null,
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

    return tabs.length > 1 ? { domainLabel: 'Care Management', tabs } : null;
  }

  if (domain === 'population-health') {
    const tabs = dedupeByPage(POPULATION_WORKSPACE_TABS
      .map((tab) => {
        const page = firstAllowed(tab.candidates, allowedPages, activePage);
        return page ? { id: tab.id, label: tab.label, page } : null;
      })
      .filter((tab): tab is WorkspaceTab => tab !== null));

    return tabs.length > 1 ? { domainLabel: 'Population Health', tabs } : null;
  }

  if (domain === 'risk') {
    const tabs = dedupeByPage(RISK_WORKSPACE_TABS
      .map((tab) => {
        const page = firstAllowed(tab.candidates, allowedPages, activePage);
        return page ? { id: tab.id, label: tab.label, page } : null;
      })
      .filter((tab): tab is WorkspaceTab => tab !== null));

    return tabs.length > 1 ? { domainLabel: 'Risk Adjustment', tabs } : null;
  }

  const lobPrefix = QUALITY_LOB_PREFIX[selectedLob];
  const lobProgramPages = qualityProgramIds.filter((id) => id.startsWith(lobPrefix) && allowedPages.has(id));
  const qualityOverviewPage = allowedPages.has('quality-programs') ? 'quality-programs' : null;

  const tabs: WorkspaceTab[] = [];
  if (qualityOverviewPage) tabs.push({ id: 'overview', label: 'Overview', page: qualityOverviewPage });

  if (selectedMarket === 'acos') {
    const acoPrograms = [
      { id: 'app_plus', label: 'APP Plus' },
      { id: 'ecqm', label: 'eCQM' },
      { id: 'mips', label: 'MIPS' },
      { id: 'mssp', label: 'MSSP' },
    ].filter((program) => allowedPages.has(program.id));

    return acoPrograms.length > 0
      ? { domainLabel: 'Quality Programs', tabs: [...tabs, ...acoPrograms.map((program) => ({ id: program.id, label: program.label, page: program.id }))] }
      : (tabs.length > 1 ? { domainLabel: 'Quality Programs', tabs } : null);
  }

  if (selectedMarket === 'health-system' || selectedMarket === 'vancouver-health-authority') {
    const hsPrograms = qualityProgramIds
      .filter((id) => id.startsWith('hs-') && allowedPages.has(id))
      .slice(0, 5)
      .map((id) => ({ id, label: titleCase(id.replace(/^hs-/, '')) }));

    return hsPrograms.length > 0
      ? { domainLabel: 'Quality Programs', tabs: [...tabs, ...hsPrograms.map((program) => ({ id: program.id, label: program.label, page: program.id }))] }
      : (tabs.length > 1 ? { domainLabel: 'Quality Programs', tabs } : null);
  }

  const measurePage =
    findQualityProgramByPattern(lobProgramPages, allowedPages, /(measure|hedis|quality|performance)/i);
  if (measurePage) tabs.push({ id: 'measure-performance', label: 'Measure Performance', page: measurePage });

  const gapPage =
    findQualityProgramByPattern(lobProgramPages, allowedPages, /(gap|gaps)/i);
  if (gapPage) tabs.push({ id: 'gap-closure', label: 'Gap Closure', page: gapPage });

  const providerPage =
    findQualityProgramByPattern(lobProgramPages, allowedPages, /(provider|network|practice)/i);
  if (providerPage) tabs.push({ id: 'provider-performance', label: 'Provider Performance', page: providerPage });

  const benchmarkPage =
    findQualityProgramByPattern(lobProgramPages, allowedPages, /(benchmark|star|trending|cut-point|comparison)/i);
  if (benchmarkPage) tabs.push({ id: 'benchmarks', label: 'Benchmarks', page: benchmarkPage });

  const deduped = tabs.filter((tab, idx) => tabs.findIndex((other) => other.page === tab.page) === idx);
  return deduped.length > 1 ? { domainLabel: 'Quality Programs', tabs: deduped } : null;
}

function titleCase(input: string): string {
  return input
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (m) => m.toUpperCase());
}

function getWorkspaceMeta(
  activePage: string,
  persona: Persona,
  qualityProgramSet: Set<string>,
): { title: string; description: string } {
  if (activePage === 'quality-programs' || qualityProgramSet.has(activePage)) {
    return {
      title: QUALITY_MODULE_HEADER.title,
      description: QUALITY_MODULE_HEADER.subtitle,
    };
  }

  const explicit: Record<string, { title: string; description: string }> = {
    overview: { title: persona.title, description: 'Performance snapshot across quality, risk, operations, and care management workflows.' },
    'cm-work-queue': { title: 'Care Management Overview', description: 'Prioritized work queue and action-oriented tasks for active members.' },
    'cm-team-queue': { title: 'Care Management Team Queue', description: 'Shared team view of workload, SLAs, and care coordination priorities.' },
    'cm-care-plans': { title: 'Care Plans', description: 'Template-driven care plans with owner accountability and progress tracking.' },
    'cm-assessments': { title: 'Assessments', description: 'Member assessments, risk findings, and follow-up workflow execution.' },
    'cm-assessment-plans': { title: 'Assessment Plans', description: 'Scheduled assessment workflows, cadence, and due-date management.' },
    'cm-outreach': { title: 'Outreach & Engagement', description: 'Multi-channel outreach operations and closed-loop engagement performance.' },
    'cm-referrals': { title: 'Referrals', description: 'Referral lifecycle management, routing, and status progression.' },
    'cm-transitions': { title: 'Transitions of Care', description: 'Post-discharge and transition workflows to reduce avoidable utilization.' },
    'cm-documentation': { title: 'Documentation', description: 'Care management notes, auditability, and operational documentation workflows.' },
    'cm-ccm-billing': { title: 'CCM Billing', description: 'Time capture, billing readiness, and compliance for chronic care management.' },
    cohorts: { title: 'Patient Cohorts', description: 'Segmented cohort analytics and patient-level drill-downs.' },
    'chronic-disease': { title: 'Chronic Disease Management', description: 'Condition-focused population analytics and intervention targeting.' },
    stratification: { title: 'High-Risk Patients', description: 'Risk-segmented member populations with operational worklists.' },
    'population-health': { title: 'Population Health', description: 'Regional chronic disease burden, access, utilization, and social risk insights.' },
    'public-health': { title: 'Public Health', description: 'Epidemiology, vaccination coverage, outbreak monitoring, and preventive programs.' },
    'epidemiology-dashboard': { title: 'Epidemiology Dashboard', description: 'Regional public-health surveillance, infectious disease alerts, and outbreak intelligence.' },
    'preventive-programs': { title: 'Preventive Programs', description: 'Vaccination campaigns, screening programs, harm reduction services, and outreach.' },
    'mental-health-substance-use': { title: 'Mental Health & Substance Use', description: 'Crisis response, addiction treatment engagement, and psychiatric utilization trends.' },
    'opioid-crisis-monitoring': { title: 'Opioid Crisis Monitoring', description: 'Overdose surveillance, response coverage, and high-risk regional cohorts.' },
    'mental-health-utilization': { title: 'Mental Health Utilization', description: 'Program access, psychiatric admissions, and community mental-health demand.' },
    'addiction-treatment-engagement': { title: 'Addiction Treatment Engagement', description: 'Engagement rates, retention, and service utilization across addiction treatment programs.' },
    'crisis-intervention-services': { title: 'Crisis Intervention Services', description: 'Crisis encounters, stabilization pathways, and follow-up readiness.' },
    adjustment: { title: 'Risk Adjustment', description: 'RAF optimization, recapture opportunities, and coding accuracy trends.' },
    'care-gaps': { title: 'Care Gaps', description: 'Gap closure progress, measure-level performance, and actionable cohorts.' },
    'care-gaps-measures': { title: 'Measure Performance', description: 'Measure-level quality performance and closure opportunity tracking.' },
    'care-gaps-outreach': { title: 'Gap Closure Outreach', description: 'Targeted outreach operations for members with open quality gaps.' },
    'hospitals-facilities': { title: 'Hospitals & Facilities', description: 'Capacity, throughput, wait times, and operational pressure across facilities.' },
    'facility-capacity': { title: 'Facility Capacity', description: 'Bed occupancy, regional throughput, and facility-level operational load.' },
    'surgical-waitlists': { title: 'Surgical Waitlists', description: 'Procedure backlog, specialty bottlenecks, and regional waitlist pressure.' },
    'emergency-throughput': { title: 'Emergency Throughput', description: 'Emergency wait times, flow, and care-site throughput performance.' },
    'icu-capacity': { title: 'ICU Capacity', description: 'Critical care utilization, surge readiness, and capacity management.' },
    'community-health-programs': { title: 'Community Health Programs', description: 'Community-based interventions, home care, maternal health, and housing-linked programs.' },
    'indigenous-health-programs': { title: 'Indigenous Health Programs', description: 'Community-centered health services, culturally safe care, and access performance.' },
    'seniors-home-care': { title: 'Seniors Home Care', description: 'Home care coverage, visit completion, and transition support for seniors.' },
    'maternal-health-programs': { title: 'Maternal Health', description: 'Prenatal, postpartum, and maternal outreach performance across the region.' },
    'school-health-programs': { title: 'School Health Programs', description: 'School-linked screenings, immunization support, and child wellness services.' },
    'housing-health-initiatives': { title: 'Housing & Health', description: 'Housing-linked interventions, social needs closure, and care coordination outcomes.' },
    'analytics-reporting': { title: 'Analytics & Reporting', description: 'Regional reporting, benchmark visibility, and predictive surveillance operations.' },
    'regional-analytics': { title: 'Regional Analytics', description: 'Cross-regional dashboards and service-line analytics for leadership and operations.' },
    'quality-benchmark-reporting': { title: 'Quality Benchmark Reporting', description: 'Board-ready quality reporting, scorecards, and benchmark comparisons.' },
    'predictive-surveillance': { title: 'Predictive Surveillance', description: 'Predictive analytics, proactive alerts, and model-driven prioritization.' },
    'patient-360': { title: 'Patient 360', description: 'Direct patient search, cohort drill-down, and longitudinal patient context.' },
    'aco-command-center': { title: 'ACO Command Center', description: 'Real-time value-based performance across quality, risk, cost, and operations.' },
  };

  const match = explicit[activePage];
  if (match) return match;
  return {
    title: titleCase(activePage),
    description: 'Workspace context, performance indicators, and actionable operational insights.',
  };
}

export default function App() {
  const { personas, selectedMarket, setSelectedMarket, navSections, qualityGroups, isConfigLoading } = useAppConfig();
  const auth = useAuth();

  /* ── Auth state ── */
  const [isDemoAuthenticated, setIsDemoAuthenticated] = useState(false);
  const [activePersonaId, setActivePersonaId] = useState<string | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);

  /* ── App state ── */
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(SIDEBAR_COLLAPSE_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [isMobileNav, setIsMobileNav] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= MOBILE_NAV_BREAKPOINT;
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState('overview');
  const [showPatientSearch, setShowPatientSearch] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [drawerPatient, setDrawerPatient] = useState<Patient | null>(null);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [selectedLob, setSelectedLob] = useState<LobId>('commercial');
  const [isFilterRefreshing, setIsFilterRefreshing] = useState(false);
  const [lastDashboardRefreshAt, setLastDashboardRefreshAt] = useState<number>(Date.now());
  const [globalFilters, setGlobalFilters] = useState<GlobalFilterState>({
    dateRange: 'current-quarter',
    lob: 'all',
    riskTier: 'all',
  });
  const refreshSequenceRef = useRef(0);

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
      selectedLob,
      selectedMarket,
    );
  }, [activePage, allowedPages, qualityProgramIds, qualityProgramSet, selectedLob, selectedMarket]);

  useEffect(() => {
    const matchedLob = LOB_CONFIG.find((lob) => activePage.startsWith(QUALITY_LOB_PREFIX[lob.id]));
    if (matchedLob && selectedLob !== matchedLob.id) {
      setSelectedLob(matchedLob.id);
    }
  }, [activePage, selectedLob]);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(FILTER_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<GlobalFilterState>;
      if (!parsed || typeof parsed !== 'object') return;
      setGlobalFilters((prev) => ({
        ...prev,
        dateRange: parsed.dateRange || prev.dateRange,
        lob: parsed.lob || prev.lob,
        riskTier: parsed.riskTier || prev.riskTier,
      }));
    } catch {
      // Ignore invalid persisted filter state.
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_COLLAPSE_STORAGE_KEY, sidebarCollapsed ? '1' : '0');
    } catch {
      // best-effort persistence only
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    const syncMobileState = () => {
      const nextIsMobile = window.innerWidth <= MOBILE_NAV_BREAKPOINT;
      setIsMobileNav(nextIsMobile);
      if (!nextIsMobile) setMobileSidebarOpen(false);
    };

    syncMobileState();
    window.addEventListener('resize', syncMobileState);
    return () => window.removeEventListener('resize', syncMobileState);
  }, []);

  useEffect(() => {
    window.sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(globalFilters));
  }, [globalFilters]);

  useEffect(() => {
    if (!activePage.startsWith('lob-')) return;
    const legacyLob = LOB_CONFIG.find((lob) => `lob-${lob.id}` === activePage);
    if (legacyLob && selectedLob !== legacyLob.id) {
      setSelectedLob(legacyLob.id);
    }
    setActivePage('quality-programs');
  }, [activePage, selectedLob]);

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

  const openPatientRecordFromSearch = useCallback((patient: Patient, source: string) => {
    if (!patient?.id) {
      console.error('[PatientSearch] selection failed: missing stable patient id', { source, patient });
      return;
    }
    console.info('[PatientSearch] direct navigation', {
      source,
      selectedPatientId: patient.id,
      selectedPatientName: `${patient.firstName} ${patient.lastName}`,
      target: 'patient-record',
    });
    setShowSearchModal(false);
    setShowPatientSearch(false);
    setDrawerPatient(null);
    setSelectedPatient(patient);
  }, []);

  const handleSelectPersona = (personaId: string) => {
    const persona = personas.find((p) => p.id === personaId) ?? null;
    setActivePersonaId(personaId);
    setMobileSidebarOpen(false);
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
      setMobileSidebarOpen(false);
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
      setMobileSidebarOpen(false);
    }
  };

  const handleLobChange = (lob: LobId) => {
    setSelectedLob(lob);
    if (!activePersona) return;
    const domain = detectWorkspaceDomain(activePage, qualityProgramSet);
    if (domain !== 'quality') return;

    const nextWorkspaceNav = buildWorkspaceNav(
      'quality',
      activePage,
      allowedPages,
      qualityProgramIds,
      lob,
      selectedMarket,
    );

    if (!nextWorkspaceNav || nextWorkspaceNav.tabs.length === 0) {
      if (allowedPages.has('quality-programs')) setActivePage('quality-programs');
      return;
    }

    const currentTabId = workspaceNav?.tabs.find((tab) => tab.page === activePage)?.id;
    const nextPage = (currentTabId
      ? nextWorkspaceNav.tabs.find((tab) => tab.id === currentTabId)?.page
      : undefined) || nextWorkspaceNav.tabs[0].page;

    if (nextPage !== activePage) setActivePage(nextPage);
  };

  useEffect(() => {
    if (!activePersona) return;
    if (activePage === 'overview') return;
    if (!allowedPages.has(activePage)) {
      setActivePage(getFirstAllowedPage(navSections, qualityGroups, activePersona, selectedMarket));
    }
  }, [activePersona, activePage, allowedPages, navSections, qualityGroups, selectedMarket]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setShowSearchModal(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!activePersona || selectedPatient || showPatientSearch) return;
    const sequence = refreshSequenceRef.current + 1;
    refreshSequenceRef.current = sequence;
    setIsFilterRefreshing(true);

    const timer = window.setTimeout(() => {
      if (refreshSequenceRef.current !== sequence) return;
      setIsFilterRefreshing(false);
      setLastDashboardRefreshAt(Date.now());
    }, 260);

    return () => window.clearTimeout(timer);
  }, [
    activePersona,
    activePage,
    globalFilters.dateRange,
    globalFilters.lob,
    globalFilters.riskTier,
    selectedMarket,
    selectedPatient,
    showPatientSearch,
  ]);

  /* ═══ LOGIN GATE ═══ */
  if (!isDemoAuthenticated) {
    return <DemoLoginScreen onAuthenticated={() => setIsDemoAuthenticated(true)} />;
  }

  if (isConfigLoading) {
    return (
      <div
        data-testid="app-config-loading"
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f8fafc',
          color: '#334155',
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        Loading workspace configuration…
      </div>
    );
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
    openPatientRecordFromSearch(p, 'global-search-modal');
  };

  const searchModal = showSearchModal ? (
    <PatientSearchModal
      onClose={() => setShowSearchModal(false)}
      onSelectPatient={handleModalSelect}
      marketId={selectedMarket}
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

  const isCareCoordinator = activePersona.id === 'care-coordinator' && activePage === 'overview';
  const isCMPage = CM_PAGES.has(activePage);
  const isCohortsPage = activePage === 'cohorts';
  const isChronicDiseasePage = activePage === 'chronic-disease';
  const workspaceMeta = getWorkspaceMeta(activePage, activePersona, qualityProgramSet);
  const showCompactPageHeader = activePage === 'overview' && !selectedPatient;
  const showLobSelector =
    !selectedPatient &&
    detectWorkspaceDomain(activePage, qualityProgramSet) === 'quality' &&
    (selectedMarket === 'medicaid' || selectedMarket === 'medicare' || selectedMarket === 'payer-all');
  const lobSelector = showLobSelector ? (
    <label
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        fontSize: 12,
        fontWeight: 700,
        color: '#64748b',
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
      }}
    >
      Line of Business
      <AppSelect
        dataTestId="workspace-lob-select"
        ariaLabel="Line of business"
        value={selectedLob}
        onChange={(value) => handleLobChange(value as LobId)}
        options={LOB_CONFIG.map((lob) => ({ value: lob.id, label: lob.label }))}
        minWidth={170}
        selectStyle={{ height: 34, borderColor: '#cbd5e1', color: '#0f172a', fontWeight: 600 }}
      />
    </label>
  ) : undefined;

  const handleGlobalFilterChange = (nextFilters: GlobalFilterState) => {
    setGlobalFilters(nextFilters);

    if (nextFilters.lob !== globalFilters.lob && nextFilters.lob !== 'all') {
      const lobMatch = LOB_CONFIG.find((lob) => lob.id === nextFilters.lob);
      if (lobMatch && lobMatch.id !== selectedLob) {
        setSelectedLob(lobMatch.id);
      }
    }
  };

  const mainContent = selectedPatient ? (
    <PatientRecord
      patient={selectedPatient}
      onBack={() => setSelectedPatient(null)}
    />
  ) : showPatientSearch ? (
    <PatientSearch
      onBack={() => setShowPatientSearch(false)}
      onSelectPatient={(patient) => openPatientRecordFromSearch(patient, 'patient-search-page')}
      marketId={selectedMarket}
    />
  ) : isCareCoordinator ? (
    <CareCoordinatorDashboard onSelectPatient={openPatientDrawer} />
  ) : isCMPage ? (
    <CareManagementDashboard
      activePage={activePage}
      activePersona={activePersona as Persona}
      onSelectPatient={openPatientDrawer}
      onNavigate={handleNavigate}
    />
  ) : isChronicDiseasePage ? (
    <ChronicDiseaseManagement onSelectPatient={openPatientDrawer} globalFilters={globalFilters} />
  ) : isCohortsPage ? (
    <PatientCohorts onSelectPatient={openPatientDrawer} globalFilters={globalFilters} />
  ) : (
    <Dashboard
      persona={activePersona}
      activePage={activePage}
      selectedLob={selectedLob}
      globalFilters={globalFilters}
      onNavigate={handleNavigate}
      onSelectPatient={openPatientDrawer}
    />
  );

  return (
    <div style={{ height: '100dvh', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <UtilityHeader
        environmentLabel={selectedMarket ? `${MARKET_LABELS[selectedMarket]} · Demo` : 'Demo Environment'}
        leftControl={activePersona && isMobileNav ? (
          <button
            type="button"
            data-testid="utility-nav-toggle"
            aria-label="Open navigation"
            onClick={() => setMobileSidebarOpen(true)}
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              border: '1px solid #dbe3ec',
              background: 'rgba(255,255,255,0.92)',
              color: '#64748b',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            <Menu style={{ width: 18, height: 18 }} />
          </button>
        ) : undefined}
        onSignOut={() => { void handleSignOut(); }}
      />
      <div style={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden' }}>
        <Sidebar
          persona={activePersona}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(c => !c)}
          activePage={activePage}
          onNavigate={handleNavigate}
          isMobile={isMobileNav}
          mobileOpen={mobileSidebarOpen}
          onRequestClose={() => setMobileSidebarOpen(false)}
        />

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          {showCompactPageHeader && (
            <div
              style={{
                padding: '10px 16px',
                marginBottom: 8,
                borderBottom: '1px solid #e2e8f0',
                background: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0 }}>
                <div>
                  <h1 data-testid="dashboard-title" style={{ margin: 0, fontSize: 24, lineHeight: 1.15, fontWeight: 800, color: '#151744' }}>
                    {workspaceMeta.title}
                  </h1>
                  <div style={{ marginTop: 2, fontSize: 11, color: '#64748b', fontWeight: 600 }}>
                    LIVE • Last refreshed 4 min ago
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {lobSelector}
              </div>
            </div>
          )}
          {!selectedPatient && workspaceNav && (
            <TopWorkspaceNav
              domainLabel={workspaceNav.domainLabel}
              tabs={workspaceNav.tabs}
              activePage={activePage}
              onNavigate={handleNavigate}
            />
          )}
          {!selectedPatient && (
            <GlobalFilterBar
              filters={globalFilters}
              lobOptions={LOB_CONFIG.map((lob) => ({ id: lob.id, label: lob.label }))}
              onChange={handleGlobalFilterChange}
              isRefreshing={isFilterRefreshing}
              lastRefreshedAt={lastDashboardRefreshAt}
            />
          )}
          <div
            data-testid="app-main-content-region"
            style={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'hidden', position: 'relative' }}
          >
            <div
              style={{
                flex: 1,
                minWidth: 0,
                minHeight: 0,
                display: 'flex',
                opacity: !selectedPatient && !showPatientSearch && isFilterRefreshing ? 0.66 : 1,
                transition: 'opacity 0.18s ease',
              }}
            >
              {mainContent}
            </div>
            {!selectedPatient && !showPatientSearch && isFilterRefreshing && (
              <div
                data-testid="dashboard-refresh-overlay"
                aria-live="polite"
                style={{
                  position: 'absolute',
                  top: 12,
                  right: 18,
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  zIndex: 2,
                }}
              >
                <div
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 999,
                    background: '#2563eb',
                    animation: 'ciPulse 900ms ease-in-out infinite',
                  }}
                />
                <span style={{ fontSize: 12, fontWeight: 700, color: '#1e40af' }}>Refreshing data...</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {searchModal}
      {patientDrawer}
      <CCMFloatingTimer />
      <CCMStopModal />
    </div>
  );
}
