import { createContext, useContext, useState, useCallback, useEffect, type ReactNode, type ComponentType } from 'react';
import {
  LayoutGrid,
  HeartPulse,
  Trophy,
  Stethoscope,
  ShieldAlert,
  ScrollText,
  ScanLine,
  Sparkles,
  MapPin,
  Wrench,
  Activity,
  UsersRound,
  GitMerge,
  Megaphone,
  SlidersHorizontal,
  Layers,
  CircleDot,
  PieChart,
  Ruler,
  ShieldCheck,
  Timer,
  Signal,
  Eye,
  Flame,
  Focus,
  Scale,
  Cable,
  FileSearch,
  Star,
  Gauge,
  MessageCircle,
  Target,
  BarChart3,
  TrendingUp,
  Users,
  Zap,
  Globe,
  Bookmark,
  Bell,
  Calendar,
  ClipboardList,
  Database,
  FileText,
  Settings,
  Hash,
} from 'lucide-react';
import { NAV_SECTIONS, QUALITY_GROUPS } from '@/config/navigation';
import { PERSONAS } from '@/config/personas';
import { MARKET_IDS } from '@/config/markets';
import type { NavSection, NavSubItem, QualityGroup, QualityProgram, Persona, AIModel, AIModelCategory, MarketId } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   ICON MAP — curated lucide icons for admin picker
   ═══════════════════════════════════════════════════════════════ */
type IconComponent = ComponentType<{ style?: React.CSSProperties; className?: string }>;

export const ICON_MAP: Record<string, IconComponent> = {
  'LayoutGrid': LayoutGrid,
  'HeartPulse': HeartPulse,
  'Trophy': Trophy,
  'Stethoscope': Stethoscope,
  'ShieldAlert': ShieldAlert,
  'ScrollText': ScrollText,
  'ScanLine': ScanLine,
  'Sparkles': Sparkles,
  'MapPin': MapPin,
  'Wrench': Wrench,
  'Activity': Activity,
  'UsersRound': UsersRound,
  'GitMerge': GitMerge,
  'Megaphone': Megaphone,
  'SlidersHorizontal': SlidersHorizontal,
  'Layers': Layers,
  'CircleDot': CircleDot,
  'PieChart': PieChart,
  'Ruler': Ruler,
  'ShieldCheck': ShieldCheck,
  'Timer': Timer,
  'Signal': Signal,
  'Eye': Eye,
  'Flame': Flame,
  'Focus': Focus,
  'Scale': Scale,
  'Cable': Cable,
  'FileSearch': FileSearch,
  'Star': Star,
  'Gauge': Gauge,
  'MessageCircle': MessageCircle,
  'Target': Target,
  'BarChart3': BarChart3,
  'TrendingUp': TrendingUp,
  'Users': Users,
  'Zap': Zap,
  'Globe': Globe,
  'Bookmark': Bookmark,
  'Bell': Bell,
  'Calendar': Calendar,
  'ClipboardList': ClipboardList,
  'Database': Database,
  'FileText': FileText,
  'Settings': Settings,
  'Hash': Hash,
};

export const ICON_KEYS = Object.keys(ICON_MAP);

/* ═══════════════════════════════════════════════════════════════
   REVERSE ICON MAP — component → string key for serialization
   ═══════════════════════════════════════════════════════════════ */
const REVERSE_ICON_MAP = new Map<IconComponent, string>();
for (const [key, comp] of Object.entries(ICON_MAP)) {
  REVERSE_ICON_MAP.set(comp, key);
}
function getIconKey(icon: IconComponent): string {
  return REVERSE_ICON_MAP.get(icon) || 'LayoutGrid';
}
function resolveIcon(key: string): IconComponent {
  return ICON_MAP[key] || LayoutGrid;
}

/* ═══════════════════════════════════════════════════════════════
   LOCALSTORAGE PERSISTENCE — keys & serialization helpers
   ═══════════════════════════════════════════════════════════════ */
const LS_KEY_NAV       = 'ci-nav-sections';
const LS_KEY_QUALITY   = 'ci-quality-groups';
const LS_KEY_PERSONAS  = 'ci-personas-by-market';
const LS_KEY_MODELS    = 'ci-ai-models';
const LS_KEY_MARKET    = 'ci-selected-market';

/* -- Serializable shapes (icon components replaced with string keys) -- */
interface SerializedNavSubItem {
  id: string; label: string; iconKey: string; active?: boolean;
}
interface SerializedNavSection {
  id: string; label: string; iconKey: string; subs?: SerializedNavSubItem[]; isQuality?: boolean;
}
interface SerializedQualityGroup {
  id: string; label: string; iconKey: string; programs: QualityProgram[];
}
interface SerializedPersona {
  id: string; title: string; name: string; description: string; iconKey: string;
  navSections: string[]; navSubItems: string[]; qualityPrograms: string[];
}

/* -- Serialize (state → localStorage) -- */
function serializeNavSections(sections: NavSection[]): SerializedNavSection[] {
  return sections.map((s) => ({
    id: s.id, label: s.label, iconKey: getIconKey(s.icon), isQuality: s.isQuality,
    subs: s.subs?.map((sub) => ({ id: sub.id, label: sub.label, iconKey: getIconKey(sub.icon), active: sub.active })),
  }));
}
function serializeQualityGroups(groups: QualityGroup[]): SerializedQualityGroup[] {
  return groups.map((g) => ({
    id: g.id, label: g.label, iconKey: getIconKey(g.icon),
    programs: g.programs.map((p) => ({ ...p })),
  }));
}
function serializePersonasByMarket(pbm: Record<MarketId, Persona[]>): Record<MarketId, SerializedPersona[]> {
  const result = {} as Record<MarketId, SerializedPersona[]>;
  for (const market of MARKET_IDS) {
    result[market] = (pbm[market] || []).map((p) => ({
      id: p.id, title: p.title, name: p.name, description: p.description,
      iconKey: getIconKey(p.icon), navSections: [...p.navSections],
      navSubItems: [...(p.navSubItems || [])], qualityPrograms: [...p.qualityPrograms],
    }));
  }
  return result;
}

/* -- Deserialize (localStorage → state) -- */
function deserializeNavSections(data: SerializedNavSection[]): NavSection[] {
  return data.map((s) => ({
    id: s.id, label: s.label, icon: resolveIcon(s.iconKey), isQuality: s.isQuality,
    subs: s.subs?.map((sub) => ({ id: sub.id, label: sub.label, icon: resolveIcon(sub.iconKey), active: sub.active })),
  }));
}
function deserializeQualityGroups(data: SerializedQualityGroup[]): QualityGroup[] {
  return data.map((g) => ({
    id: g.id, label: g.label, icon: resolveIcon(g.iconKey),
    programs: g.programs.map((p) => ({ ...p })),
  }));
}
function deserializePersonasByMarket(data: Record<MarketId, SerializedPersona[]>): Record<MarketId, Persona[]> {
  const result = {} as Record<MarketId, Persona[]>;
  for (const market of MARKET_IDS) {
    result[market] = (data[market] || []).map((p) => ({
      id: p.id, title: p.title, name: p.name, description: p.description,
      icon: resolveIcon(p.iconKey), navSections: [...p.navSections],
      navSubItems: [...(p.navSubItems || [])], qualityPrograms: [...p.qualityPrograms],
    }));
  }
  return result;
}

/* -- Load helpers (read localStorage → fallback to defaults) -- */
function loadNavSections(): NavSection[] {
  try {
    const stored = localStorage.getItem(LS_KEY_NAV);
    if (stored) {
      const parsed = JSON.parse(stored) as SerializedNavSection[];
      if (Array.isArray(parsed) && parsed.length > 0) return deserializeNavSections(parsed);
    }
  } catch { /* ignore corrupt data */ }
  return cloneNavSections();
}
function loadQualityGroups(): QualityGroup[] {
  try {
    const stored = localStorage.getItem(LS_KEY_QUALITY);
    if (stored) {
      const parsed = JSON.parse(stored) as SerializedQualityGroup[];
      if (Array.isArray(parsed) && parsed.length > 0) return deserializeQualityGroups(parsed);
    }
  } catch { /* ignore corrupt data */ }
  return cloneQualityGroups();
}
function loadPersonasByMarket(): Record<MarketId, Persona[]> {
  try {
    const stored = localStorage.getItem(LS_KEY_PERSONAS);
    if (stored) {
      const parsed = JSON.parse(stored) as Record<MarketId, SerializedPersona[]>;
      if (parsed && typeof parsed === 'object') return deserializePersonasByMarket(parsed);
    }
  } catch { /* ignore corrupt data */ }
  return clonePersonasByMarket();
}
function loadAIModels(): AIModel[] {
  try {
    const stored = localStorage.getItem(LS_KEY_MODELS);
    if (stored) {
      const parsed = JSON.parse(stored) as AIModel[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch { /* ignore corrupt data */ }
  return cloneAIModels();
}
function loadSelectedMarket(): MarketId | null {
  try {
    const stored = localStorage.getItem(LS_KEY_MARKET);
    if (stored) {
      const parsed = JSON.parse(stored) as MarketId | null;
      if (parsed === null || MARKET_IDS.includes(parsed)) return parsed;
    }
  } catch { /* ignore corrupt data */ }
  return null;
}

/* ═══════════════════════════════════════════════════════════════
   DEFAULT AI MODEL INVENTORY
   ═══════════════════════════════════════════════════════════════ */
const DEFAULT_AI_MODELS: AIModel[] = [
  // ── Tier 0: Core Components ──
  { id: 'p-audit-tables',      name: 'Audit Tables',              type: 'Tables',                         category: 'platform', tier: 0, status: 'active',      description: 'Immutable audit logging for all AI pipeline events and predictions' },
  { id: 'p-llm-judges',        name: 'LLM Judges',               type: 'LLM',                            category: 'platform', tier: 0, status: 'active',      description: 'Automated evaluation models that score output quality, relevance, and safety' },
  { id: 'p-genie-spaces',      name: 'Genie Spaces',             type: 'Interpreter',                    category: 'platform', tier: 0, status: 'active',      description: 'Natural-language analytics workspaces for ad-hoc data exploration' },
  { id: 'p-guard-rails',       name: 'Guard Rails',              type: 'LLM Small Models',               category: 'platform', tier: 0, status: 'active',      description: 'Input/output safety filters preventing hallucination, toxicity, and PII leakage' },
  { id: 'p-ai-toolkit',        name: 'AI Toolkit',               type: 'Code Repo',                      category: 'platform', tier: 0, status: 'active',      description: 'Shared library of reusable model training, evaluation, and deployment utilities' },
  { id: 'p-tools',             name: 'Tools',                    type: 'Functions',                       category: 'platform', tier: 0, status: 'active',      description: 'Serverless function registry for agent tool-calling and orchestration' },
  { id: 'p-mcp-server',        name: 'MCP Server',               type: 'Protocol',                        category: 'platform', tier: 0, status: 'active',      description: 'Model Context Protocol server enabling secure inter-agent communication' },
  { id: 'p-uc-metrics',        name: 'UC Metrics',               type: 'Table View',                      category: 'platform', tier: 0, status: 'active',      description: 'Unified catalog metrics dashboard tracking model performance and governance' },
  { id: 'p-vector-stores',     name: 'Vector Stores',            type: 'Vector Tables',                   category: 'platform', tier: 0, status: 'active',      description: 'High-performance vector indexes for semantic search and RAG retrieval' },

  // ── Tier 1: Ingestion / Ingress ──
  { id: 'p-anomaly-detection', name: 'Anomaly Detection',        type: 'ML',                              category: 'platform', tier: 1, status: 'active',      description: 'Machine learning models detecting data quality anomalies in inbound feeds' },
  { id: 'p-semantic-checks',   name: 'Early Semantic Checks',    type: 'Agent',                           category: 'platform', tier: 1, status: 'active',      description: 'Agent validating semantic integrity and schema compliance at ingestion' },

  // ── Tier 2: Quality & Transformation ──
  { id: 'p-dq-monitoring',     name: 'Data Quality Monitoring',  type: 'Agent Coordinator / Genie',       category: 'platform', tier: 2, status: 'active',      description: 'Coordinating agent that monitors and enforces data quality rules across pipelines' },
  { id: 'p-liquid-mapping',    name: 'Liquid Template Mapping',  type: 'Agent Coding',                    category: 'platform', tier: 2, status: 'active',      description: 'Code-generation agent producing transformation templates for data mapping' },
  { id: 'p-triage-agent',      name: 'Triage Agent',             type: 'Agent Coordinator / RAG',         category: 'platform', tier: 2, status: 'active',      description: 'RAG-powered coordinator routing data issues to appropriate remediation workflows' },
  { id: 'p-research-explain',  name: 'Research / Explainability',type: 'Agent Coordinator / Genie',       category: 'platform', tier: 2, status: 'development', description: 'Analytical agent providing research-backed explanations for model decisions' },
  { id: 'p-code-mapping',      name: 'Code Mapping',             type: 'Agent',                           category: 'platform', tier: 2, status: 'active',      description: 'Automated mapping of clinical and billing code sets across standards' },
  { id: 'p-ner-extraction',    name: 'Named Entity Recognition / Extraction', type: 'LLM',               category: 'platform', tier: 2, status: 'active',      description: 'Large language model extracting clinical entities from unstructured text' },
  { id: 'p-entity-mapper',     name: 'Entity to Concept Mapper', type: 'RAG',                             category: 'platform', tier: 2, status: 'active',      description: 'Retrieval-augmented pipeline mapping extracted entities to standard clinical concepts' },

  // ── Tier 3: Activation ──
  { id: 'p-measure-readiness',  name: 'Quality Measure Readiness',   type: 'Agent Coordinator / RAG / Genie', category: 'platform', tier: 3, status: 'mvp',    description: 'End-to-end agent assessing measure data completeness and submission readiness' },
  { id: 'p-pii-governance',     name: 'PII/PHI Safety & Governance', type: 'Agent & UC Tagging',              category: 'platform', tier: 3, status: 'mvp',    description: 'Governance agent enforcing PII/PHI tagging, masking, and access policies' },
  { id: 'p-pii-leakage',        name: 'PII/PHI Leakage Detection',  type: 'Agent Genie',                     category: 'platform', tier: 3, status: 'development', description: 'Proactive detection of PII/PHI data leakage across model inputs and outputs' },
  { id: 'p-evidence-gen',       name: 'Evidence Generation',         type: 'Agent RAG / Genie',               category: 'platform', tier: 3, status: 'development', description: 'RAG agent generating supporting evidence artifacts for quality submissions' },
  { id: 'p-gap-closer',         name: 'Gap Closer Suggestion',       type: 'Agent RAG / Genie',               category: 'platform', tier: 3, status: 'planned',    description: 'Intelligent agent recommending interventions to close care and quality gaps' },

  // ── Use Case AI: Serving Endpoints ──
  { id: 'u-claims-risk',       name: 'Claims Risk Scorer',       type: 'ML Classification',               category: 'usecase', tier: 0, status: 'active', description: 'Predicts claim denial probability and flags high-risk submissions' },
  { id: 'u-care-gap',          name: 'Care Gap Prioritizer',     type: 'ML Classification',               category: 'usecase', tier: 0, status: 'active', description: 'Ranks open care gaps by clinical urgency and closability likelihood' },
  { id: 'u-fraud-detect',      name: 'Fraud Detection Engine',   type: 'ML Anomaly Detection',            category: 'usecase', tier: 0, status: 'active', description: 'Identifies anomalous billing patterns indicative of fraud or abuse' },
  { id: 'u-prior-auth',        name: 'Prior Auth Recommender',   type: 'ML + Rules Engine',               category: 'usecase', tier: 0, status: 'active', description: 'Recommends optimal prior-auth pathways based on historical approvals' },
  { id: 'u-hcc-risk',          name: 'HCC Risk Stratifier',      type: 'ML Regression',                   category: 'usecase', tier: 0, status: 'active', description: 'Calculates hierarchical condition category risk scores for RAF adjustment' },
  { id: 'u-churn-predict',     name: 'Member Churn Predictor',   type: 'ML Classification',               category: 'usecase', tier: 0, status: 'active', description: 'Predicts members at risk of plan disenrollment within 90-day window' },
  { id: 'u-benefits-agent',    name: 'Benefits Inquiry Agent',   type: 'RAG Pipeline',                    category: 'usecase', tier: 0, status: 'active', description: 'Conversational agent answering member benefits questions via retrieval' },
  { id: 'u-clinical-notes',    name: 'Clinical Note Summarizer', type: 'LLM Serving',                     category: 'usecase', tier: 0, status: 'active', description: 'Generates concise clinical summaries from encounter notes' },
  { id: 'u-formulary-agent',   name: 'Formulary Lookup Agent',   type: 'RAG Pipeline',                    category: 'usecase', tier: 0, status: 'active', description: 'RAG agent providing real-time formulary coverage and alternative lookups' },
  { id: 'u-sdoh-risk',         name: 'SDoH Risk Assessor',       type: 'ML Classification',               category: 'usecase', tier: 0, status: 'active', description: 'Assesses social determinants of health risk from demographic and claims data' },
];

function cloneAIModels(): AIModel[] {
  return DEFAULT_AI_MODELS.map((m) => ({ ...m }));
}

export const PLATFORM_TIER_LABELS: Record<number, string> = {
  0: 'Core Components',
  1: 'Ingestion / Ingress',
  2: 'Quality & Transformation',
  3: 'Activation',
};

/* ═══════════════════════════════════════════════════════════════
   CONTEXT TYPES
   ═══════════════════════════════════════════════════════════════ */
interface AppConfigState {
  navSections: NavSection[];
  qualityGroups: QualityGroup[];
  personas: Persona[];
  personasByMarket: Record<MarketId, Persona[]>;
  selectedMarket: MarketId | null;
  aiModels: AIModel[];
}

interface AppConfigActions {
  /* Quality Groups */
  addQualityGroup: (group: QualityGroup) => void;
  removeQualityGroup: (id: string) => void;
  renameQualityGroup: (id: string, label: string) => void;
  updateQualityGroupIcon: (id: string, icon: IconComponent) => void;
  addProgramToGroup: (groupId: string, program: QualityProgram) => void;
  removeProgramFromGroup: (groupId: string, programId: string) => void;
  renameProgramInGroup: (groupId: string, programId: string, label: string) => void;
  /* Nav Sections */
  addNavSection: (section: NavSection) => void;
  removeNavSection: (id: string) => void;
  renameNavSection: (id: string, label: string) => void;
  updateNavSectionIcon: (id: string, icon: IconComponent) => void;
  addNavSubItem: (sectionId: string, sub: NavSubItem) => void;
  removeNavSubItem: (sectionId: string, subId: string) => void;
  setNavSubItemActive: (sectionId: string, subId: string, active: boolean) => void;
  renameNavSubItem: (sectionId: string, subId: string, label: string) => void;
  updateNavSubItemIcon: (sectionId: string, subId: string, icon: IconComponent) => void;
  /* Market */
  setSelectedMarket: (market: MarketId | null) => void;
  /* Persona Visibility (market-scoped) */
  togglePersonaNavSection: (marketId: MarketId, personaId: string, sectionId: string) => void;
  togglePersonaNavSubItem: (marketId: MarketId, personaId: string, subItemId: string) => void;
  togglePersonaQualityProgram: (marketId: MarketId, personaId: string, programId: string) => void;
  /* Persona Lifecycle (market-scoped) */
  addPersona: (marketId: MarketId, persona: Persona) => void;
  removePersona: (marketId: MarketId, personaId: string) => void;
  updatePersona: (marketId: MarketId, personaId: string, updates: Partial<Pick<Persona, 'title' | 'name' | 'description' | 'icon'>>) => void;
  /* AI Models */
  addAIModel: (model: AIModel) => void;
  removeAIModel: (id: string) => void;
  updateAIModel: (id: string, updates: Partial<AIModel>) => void;
  /* Persistence */
  saveAll: () => void;
  /* Reset */
  resetToDefaults: () => void;
}

type AppConfigContextType = AppConfigState & AppConfigActions;

/* ═══════════════════════════════════════════════════════════════
   DEFAULT STATE (deep-clone from static config)
   ═══════════════════════════════════════════════════════════════ */
function cloneNavSections(): NavSection[] {
  return NAV_SECTIONS.map((s) => ({
    ...s,
    subs: s.subs ? s.subs.map((sub) => ({ ...sub })) : undefined,
  }));
}

function cloneQualityGroups(): QualityGroup[] {
  return QUALITY_GROUPS.map((g) => ({
    ...g,
    programs: g.programs.map((p) => ({ ...p })),
  }));
}

function clonePersonas(): Persona[] {
  return PERSONAS.map((p) => ({
    ...p,
    navSections: [...p.navSections],
    navSubItems: [...(p.navSubItems || [])],
    qualityPrograms: [...p.qualityPrograms],
  }));
}

function clonePersonasByMarket(): Record<MarketId, Persona[]> {
  const result = {} as Record<MarketId, Persona[]>;
  for (const market of MARKET_IDS) {
    result[market] = clonePersonas();
  }
  return result;
}

/* ═══════════════════════════════════════════════════════════════
   CONTEXT
   ═══════════════════════════════════════════════════════════════ */
const AppConfigContext = createContext<AppConfigContextType | null>(null);

export function useAppConfig(): AppConfigContextType {
  const ctx = useContext(AppConfigContext);
  if (!ctx) throw new Error('useAppConfig must be used within <AppConfigProvider>');
  return ctx;
}

/* ═══════════════════════════════════════════════════════════════
   PROVIDER
   ═══════════════════════════════════════════════════════════════ */
export function AppConfigProvider({ children }: { children: ReactNode }) {
  const [navSections, setNavSections] = useState<NavSection[]>(loadNavSections);
  const [qualityGroups, setQualityGroups] = useState<QualityGroup[]>(loadQualityGroups);
  const [personasByMarket, setPersonasByMarket] = useState<Record<MarketId, Persona[]>>(loadPersonasByMarket);
  const [selectedMarket, setSelectedMarket] = useState<MarketId | null>(loadSelectedMarket);
  const [aiModels, setAIModels] = useState<AIModel[]>(loadAIModels);

  // Derived: backward-compatible personas for the selected market
  const personas = selectedMarket ? (personasByMarket[selectedMarket] || []) : [];

  /* ── Persist all config state to localStorage on every change ── */
  useEffect(() => {
    localStorage.setItem(LS_KEY_NAV, JSON.stringify(serializeNavSections(navSections)));
  }, [navSections]);

  useEffect(() => {
    localStorage.setItem(LS_KEY_QUALITY, JSON.stringify(serializeQualityGroups(qualityGroups)));
  }, [qualityGroups]);

  useEffect(() => {
    localStorage.setItem(LS_KEY_PERSONAS, JSON.stringify(serializePersonasByMarket(personasByMarket)));
  }, [personasByMarket]);

  useEffect(() => {
    localStorage.setItem(LS_KEY_MODELS, JSON.stringify(aiModels));
  }, [aiModels]);

  useEffect(() => {
    localStorage.setItem(LS_KEY_MARKET, JSON.stringify(selectedMarket));
  }, [selectedMarket]);

  /* ── Quality Group actions ── */
  const addQualityGroup = useCallback((group: QualityGroup) => {
    setQualityGroups((prev) => [...prev, group]);
  }, []);

  const removeQualityGroup = useCallback((id: string) => {
    setQualityGroups((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const addProgramToGroup = useCallback((groupId: string, program: QualityProgram) => {
    setQualityGroups((prev) =>
      prev.map((g) =>
        g.id === groupId ? { ...g, programs: [...g.programs, program] } : g
      )
    );
  }, []);

  const removeProgramFromGroup = useCallback((groupId: string, programId: string) => {
    setQualityGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, programs: g.programs.filter((p) => p.id !== programId) }
          : g
      )
    );
  }, []);

  const renameQualityGroup = useCallback((id: string, label: string) => {
    setQualityGroups((prev) =>
      prev.map((g) => (g.id === id ? { ...g, label } : g))
    );
  }, []);

  const updateQualityGroupIcon = useCallback((id: string, icon: IconComponent) => {
    setQualityGroups((prev) =>
      prev.map((g) => (g.id === id ? { ...g, icon } : g))
    );
  }, []);

  const renameProgramInGroup = useCallback((groupId: string, programId: string, label: string) => {
    setQualityGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? { ...g, programs: g.programs.map((p) => (p.id === programId ? { ...p, label } : p)) }
          : g
      )
    );
  }, []);

  /* ── Nav Section actions ── */
  const addNavSection = useCallback((section: NavSection) => {
    setNavSections((prev) => [...prev, section]);
  }, []);

  const removeNavSection = useCallback((id: string) => {
    setNavSections((prev) => prev.filter((s) => s.id !== id));
    // Also remove from all personas across all markets
    setPersonasByMarket((prev) => {
      const next = { ...prev };
      for (const market of MARKET_IDS) {
        next[market] = next[market].map((p) => ({
          ...p,
          navSections: p.navSections.filter((sid) => sid !== id),
        }));
      }
      return next;
    });
  }, []);

  const addNavSubItem = useCallback((sectionId: string, sub: NavSubItem) => {
    setNavSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? { ...s, subs: [...(s.subs || []), sub] }
          : s
      )
    );
  }, []);

  const removeNavSubItem = useCallback((sectionId: string, subId: string) => {
    setNavSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? { ...s, subs: (s.subs || []).filter((sub) => sub.id !== subId) }
          : s
      )
    );
  }, []);

  const setNavSubItemActive = useCallback((sectionId: string, subId: string, active: boolean) => {
    setNavSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? { ...s, subs: (s.subs || []).map((sub) => (sub.id === subId ? { ...sub, active } : sub)) }
          : s
      )
    );
  }, []);

  const renameNavSection = useCallback((id: string, label: string) => {
    setNavSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, label } : s))
    );
  }, []);

  const updateNavSectionIcon = useCallback((id: string, icon: IconComponent) => {
    setNavSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, icon } : s))
    );
  }, []);

  const renameNavSubItem = useCallback((sectionId: string, subId: string, label: string) => {
    setNavSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? { ...s, subs: (s.subs || []).map((sub) => (sub.id === subId ? { ...sub, label } : sub)) }
          : s
      )
    );
  }, []);

  const updateNavSubItemIcon = useCallback((sectionId: string, subId: string, icon: IconComponent) => {
    setNavSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? { ...s, subs: (s.subs || []).map((sub) => (sub.id === subId ? { ...sub, icon } : sub)) }
          : s
      )
    );
  }, []);

  /* ── Persona actions (market-scoped) ── */
  const togglePersonaNavSection = useCallback((marketId: MarketId, personaId: string, sectionId: string) => {
    setPersonasByMarket((prev) => ({
      ...prev,
      [marketId]: prev[marketId].map((p) => {
        if (p.id !== personaId) return p;
        const has = p.navSections.includes(sectionId);
        return {
          ...p,
          navSections: has
            ? p.navSections.filter((s) => s !== sectionId)
            : [...p.navSections, sectionId],
        };
      }),
    }));
  }, []);

  const togglePersonaNavSubItem = useCallback((marketId: MarketId, personaId: string, subItemId: string) => {
    setPersonasByMarket((prev) => ({
      ...prev,
      [marketId]: prev[marketId].map((p) => {
        if (p.id !== personaId) return p;
        const has = (p.navSubItems || []).includes(subItemId);
        return {
          ...p,
          navSubItems: has
            ? (p.navSubItems || []).filter((s) => s !== subItemId)
            : [...(p.navSubItems || []), subItemId],
        };
      }),
    }));
  }, []);

  const togglePersonaQualityProgram = useCallback((marketId: MarketId, personaId: string, programId: string) => {
    setPersonasByMarket((prev) => ({
      ...prev,
      [marketId]: prev[marketId].map((p) => {
        if (p.id !== personaId) return p;
        const has = p.qualityPrograms.includes(programId);
        return {
          ...p,
          qualityPrograms: has
            ? p.qualityPrograms.filter((pid) => pid !== programId)
            : [...p.qualityPrograms, programId],
        };
      }),
    }));
  }, []);

  /* ── Persona lifecycle (market-scoped) ── */
  const addPersona = useCallback((marketId: MarketId, persona: Persona) => {
    setPersonasByMarket((prev) => ({
      ...prev,
      [marketId]: [...prev[marketId], persona],
    }));
  }, []);

  const removePersona = useCallback((marketId: MarketId, personaId: string) => {
    setPersonasByMarket((prev) => ({
      ...prev,
      [marketId]: prev[marketId].filter((p) => p.id !== personaId),
    }));
  }, []);

  const updatePersona = useCallback((marketId: MarketId, personaId: string, updates: Partial<Pick<Persona, 'title' | 'name' | 'description' | 'icon'>>) => {
    setPersonasByMarket((prev) => ({
      ...prev,
      [marketId]: prev[marketId].map((p) =>
        p.id === personaId ? { ...p, ...updates } : p
      ),
    }));
  }, []);

  /* ── AI Model actions ── */
  const addAIModel = useCallback((model: AIModel) => {
    setAIModels((prev) => [...prev, model]);
  }, []);

  const removeAIModel = useCallback((id: string) => {
    setAIModels((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const updateAIModel = useCallback((id: string, updates: Partial<AIModel>) => {
    setAIModels((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
    );
  }, []);

  /* ── Explicit save-all (called on logout to guarantee flush) ── */
  const saveAll = useCallback(() => {
    localStorage.setItem(LS_KEY_NAV, JSON.stringify(serializeNavSections(navSections)));
    localStorage.setItem(LS_KEY_QUALITY, JSON.stringify(serializeQualityGroups(qualityGroups)));
    localStorage.setItem(LS_KEY_PERSONAS, JSON.stringify(serializePersonasByMarket(personasByMarket)));
    localStorage.setItem(LS_KEY_MODELS, JSON.stringify(aiModels));
    localStorage.setItem(LS_KEY_MARKET, JSON.stringify(selectedMarket));
  }, [navSections, qualityGroups, personasByMarket, aiModels, selectedMarket]);

  /* ── Reset ── */
  const resetToDefaults = useCallback(() => {
    // Clear persisted config so defaults take effect
    localStorage.removeItem(LS_KEY_NAV);
    localStorage.removeItem(LS_KEY_QUALITY);
    localStorage.removeItem(LS_KEY_PERSONAS);
    localStorage.removeItem(LS_KEY_MODELS);
    // Reset state to hardcoded defaults (useEffect will re-persist)
    setNavSections(cloneNavSections());
    setQualityGroups(cloneQualityGroups());
    setPersonasByMarket(clonePersonasByMarket());
    setAIModels(cloneAIModels());
  }, []);

  const value: AppConfigContextType = {
    navSections,
    qualityGroups,
    personas,
    personasByMarket,
    selectedMarket,
    aiModels,
    addQualityGroup,
    removeQualityGroup,
    renameQualityGroup,
    updateQualityGroupIcon,
    addProgramToGroup,
    removeProgramFromGroup,
    renameProgramInGroup,
    addNavSection,
    removeNavSection,
    renameNavSection,
    updateNavSectionIcon,
    addNavSubItem,
    removeNavSubItem,
    setNavSubItemActive,
    renameNavSubItem,
    updateNavSubItemIcon,
    setSelectedMarket,
    togglePersonaNavSection,
    togglePersonaNavSubItem,
    togglePersonaQualityProgram,
    addPersona,
    removePersona,
    updatePersona,
    addAIModel,
    removeAIModel,
    updateAIModel,
    saveAll,
    resetToDefaults,
  };

  return (
    <AppConfigContext.Provider value={value}>
      {children}
    </AppConfigContext.Provider>
  );
}
