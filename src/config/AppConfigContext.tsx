import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode, type ComponentType } from 'react';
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
import { configService } from '@/services/configService';
import type { ConfigType } from '@/services/configService';
import type { NavSection, NavSubItem, QualityGroup, QualityProgram, Persona, AIModel, AIModelCategory, MarketId } from '@/types';

// Suppress unused import warnings — ConfigType and AIModelCategory are used as type references
void (undefined as unknown as ConfigType);
void (undefined as unknown as AIModelCategory);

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
   SERIALIZATION HELPERS
   ═══════════════════════════════════════════════════════════════ */

/* -- Serializable shapes (icon components replaced with string keys) -- */
interface SerializedNavSubItem {
  id: string; label: string; iconKey: string; active?: boolean;
}
interface SerializedNavSection {
  id: string;
  sectionKey?: string;
  displayName?: string;
  label: string;
  iconKey: string;
  subs?: SerializedNavSubItem[];
  isQuality?: boolean;
  navOrder?: number;
  allowedMarkets?: MarketId[];
  allowedPersonas?: string[];
  marketVisibility?: MarketId[];
}
interface SerializedQualityGroup {
  id: string; label: string; iconKey: string; programs: QualityProgram[];
}
interface SerializedPersona {
  id: string; title: string; name: string; description: string; iconKey: string;
  navSections: string[]; navSubItems: string[]; qualityPrograms: string[];
}

function unwrapConfigPayload<T>(raw: unknown): T | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  if ('data' in record) {
    const payload = record.data;
    return (payload && typeof payload === 'object' ? payload : null) as T | null;
  }
  return raw as T;
}

/* -- Serialize (state → API) -- */
function serializeNavSections(sections: NavSection[]): SerializedNavSection[] {
  return sections.map((s) => ({
    id: s.id,
    sectionKey: s.sectionKey,
    displayName: s.displayName,
    label: s.label,
    iconKey: getIconKey(s.icon),
    isQuality: s.isQuality,
    navOrder: s.navOrder,
    allowedMarkets: s.allowedMarkets ? [...s.allowedMarkets] : undefined,
    allowedPersonas: s.allowedPersonas ? [...s.allowedPersonas] : undefined,
    marketVisibility: s.marketVisibility ? [...s.marketVisibility] : undefined,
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

/* -- Deserialize (API → state) -- */
function deserializeNavSections(data: SerializedNavSection[]): NavSection[] {
  return data.map((s) => ({
    id: s.id,
    sectionKey: s.sectionKey,
    displayName: s.displayName,
    label: s.label,
    icon: resolveIcon(s.iconKey),
    isQuality: s.isQuality,
    navOrder: s.navOrder,
    allowedMarkets: s.allowedMarkets ? [...s.allowedMarkets] : undefined,
    allowedPersonas: s.allowedPersonas ? [...s.allowedPersonas] : undefined,
    marketVisibility: s.marketVisibility ? [...s.marketVisibility] : undefined,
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
  isConfigLoading: boolean;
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
  upsertPersona: (marketId: MarketId, persona: Persona) => void;
  replaceMarketPersonas: (marketId: MarketId, personas: Persona[]) => void;
  removePersona: (marketId: MarketId, personaId: string) => void;
  updatePersona: (marketId: MarketId, personaId: string, updates: Partial<Pick<Persona, 'title' | 'name' | 'description' | 'icon'>>) => void;
  savePersonasConfig: (
    snapshot?: Record<MarketId, Persona[]>,
    options?: {
      source?: 'selection-access' | 'persona-editor';
      marketId?: MarketId;
      personaId?: string;
      scopeKey?: string;
      changes?: Array<{ key: string; oldValue: boolean; newValue: boolean }>;
    }
  ) => Promise<void>;
  /* AI Models */
  addAIModel: (model: AIModel) => void;
  removeAIModel: (id: string) => void;
  updateAIModel: (id: string, updates: Partial<AIModel>) => void;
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
  const acoSections = ['cost-utilization', 'provider-performance', 'attribution', 'patient-engagement', 'aco-command-center'];
  const marketPersonaMap: Record<MarketId, string[]> = {
    // Teton Health Plan - Medicaid
    medicaid: ['analytics-director', 'care-coordinator', 'quality-director', 'executive'],
    // Tri-City Health Plan - Medicare
    medicare: ['executive', 'risk-director', 'quality-director', 'cfo'],
    // Alpine Health Plan (Commercial payer)
    'payer-all': ['executive', 'analytics-director', 'cfo', 'quality-director'],
    // Sandhill ACO
    acos: ['executive', 'analytics-director', 'care-coordinator', 'risk-director'],
    // Hoback Health System
    'health-system': ['executive', 'quality-director', 'care-coordinator'],
    // Vancouver Health Authority
    'vancouver-health-authority': [
      'vha-ceo',
      'vha-chief-medical-officer',
      'vha-chief-data-analytics-officer',
      'vha-population-health-director',
      'vha-care-management-director',
      'vha-public-health-officer',
      'vha-population-health-analyst',
      'vha-quality-analyst',
      'vha-data-scientist',
      'vha-primary-care-provider',
      'vha-hospitalist',
      'vha-care-coordinator',
    ],
  };
  for (const market of MARKET_IDS) {
    const base = clonePersonas().filter((persona) => marketPersonaMap[market].includes(persona.id));
    result[market] = market === 'acos'
      ? base.map((persona) => ({
          ...persona,
          navSections: Array.from(new Set([...persona.navSections, ...acoSections])),
        }))
      : base;
  }
  return result;
}

function clonePersonasByMarketSnapshot(snapshot: Record<MarketId, Persona[]>): Record<MarketId, Persona[]> {
  const cloned = {} as Record<MarketId, Persona[]>;
  for (const market of MARKET_IDS) {
    cloned[market] = (snapshot[market] || []).map((persona) => ({
      ...persona,
      navSections: [...(persona.navSections || [])],
      navSubItems: [...(persona.navSubItems || [])],
      qualityPrograms: [...(persona.qualityPrograms || [])],
    }));
  }
  return cloned;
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
  const [navSections, setNavSections] = useState<NavSection[]>(cloneNavSections);
  const [qualityGroups, setQualityGroups] = useState<QualityGroup[]>(cloneQualityGroups);
  const [personasByMarket, setPersonasByMarket] = useState<Record<MarketId, Persona[]>>(clonePersonasByMarket);
  const [selectedMarket, setSelectedMarket] = useState<MarketId | null>(null);
  const [aiModels, setAIModels] = useState<AIModel[]>(cloneAIModels);
  const [isConfigLoading, setIsConfigLoading] = useState(true);

  // Track whether the initial API load has completed to avoid saving defaults on mount
  const hasLoadedRef = useRef(false);

  // Debounce timer refs for API saves
  const navSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const personasSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const modelsSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Derived: backward-compatible personas for the selected market
  const personas = selectedMarket ? (personasByMarket[selectedMarket] || []) : [];

  /* ── Load config from API on mount ── */
  useEffect(() => {
    let cancelled = false;

    async function loadFromAPI() {
      try {
        const [navResult, personasResult, modelsResult] = await Promise.all([
          configService.get('navigation'),
          configService.get('personas'),
          configService.get('aiModels'),
        ]);

        if (cancelled) return;

        // Navigation config
        if (navResult) {
          const navData = unwrapConfigPayload<{ navSections?: SerializedNavSection[]; qualityGroups?: SerializedQualityGroup[] }>(navResult);
          if (navData && Array.isArray(navData.navSections) && navData.navSections.length > 0) {
            setNavSections(deserializeNavSections(navData.navSections));
          }
          if (navData && Array.isArray(navData.qualityGroups) && navData.qualityGroups.length > 0) {
            setQualityGroups(deserializeQualityGroups(navData.qualityGroups));
          }
        }

        // Personas config
        if (personasResult) {
          const personasData = unwrapConfigPayload<{ personasByMarket?: Record<MarketId, SerializedPersona[]> }>(personasResult);
          if (personasData && personasData.personasByMarket && typeof personasData.personasByMarket === 'object') {
            setPersonasByMarket(deserializePersonasByMarket(personasData.personasByMarket));
          }
        }

        // AI Models config
        if (modelsResult) {
          const modelsData = unwrapConfigPayload<{ models?: AIModel[] }>(modelsResult);
          if (modelsData && Array.isArray(modelsData.models) && modelsData.models.length > 0) {
            setAIModels(modelsData.models);
          }
        }
      } catch {
        // API unavailable — keep defaults
      } finally {
        if (!cancelled) {
          hasLoadedRef.current = true;
          setIsConfigLoading(false);
        }
      }
    }

    loadFromAPI();
    return () => { cancelled = true; };
  }, []);

  /* ── Persist navigation config to API (debounced) ── */
  useEffect(() => {
    if (!hasLoadedRef.current) return;
    if (navSaveTimerRef.current) clearTimeout(navSaveTimerRef.current);
    navSaveTimerRef.current = setTimeout(() => {
      configService.save('navigation', {
        navSections: serializeNavSections(navSections),
        qualityGroups: serializeQualityGroups(qualityGroups),
      }).catch(() => { /* ignore */ });
    }, 300);
    return () => { if (navSaveTimerRef.current) clearTimeout(navSaveTimerRef.current); };
  }, [navSections, qualityGroups]);

  /* ── Persist personas config to API (debounced) ── */
  useEffect(() => {
    if (!hasLoadedRef.current) return;
    if (personasSaveTimerRef.current) clearTimeout(personasSaveTimerRef.current);
    personasSaveTimerRef.current = setTimeout(() => {
      configService.save('personas', {
        personasByMarket: serializePersonasByMarket(personasByMarket),
      }).catch(() => { /* ignore */ });
    }, 300);
    return () => { if (personasSaveTimerRef.current) clearTimeout(personasSaveTimerRef.current); };
  }, [personasByMarket]);

  /* ── Persist AI models config to API (debounced) ── */
  useEffect(() => {
    if (!hasLoadedRef.current) return;
    if (modelsSaveTimerRef.current) clearTimeout(modelsSaveTimerRef.current);
    modelsSaveTimerRef.current = setTimeout(() => {
      configService.save('aiModels', {
        models: aiModels,
      }).catch(() => { /* ignore */ });
    }, 300);
    return () => { if (modelsSaveTimerRef.current) clearTimeout(modelsSaveTimerRef.current); };
  }, [aiModels]);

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

  const upsertPersona = useCallback((marketId: MarketId, persona: Persona) => {
    setPersonasByMarket((prev) => {
      const existing = prev[marketId] || [];
      const idx = existing.findIndex((p) => p.id === persona.id);
      if (idx === -1) {
        return {
          ...prev,
          [marketId]: [...existing, persona],
        };
      }
      const next = [...existing];
      next[idx] = persona;
      return {
        ...prev,
        [marketId]: next,
      };
    });
  }, []);

  const removePersona = useCallback((marketId: MarketId, personaId: string) => {
    setPersonasByMarket((prev) => ({
      ...prev,
      [marketId]: prev[marketId].filter((p) => p.id !== personaId),
    }));
  }, []);

  const replaceMarketPersonas = useCallback((marketId: MarketId, personas: Persona[]) => {
    setPersonasByMarket((prev) => ({
      ...prev,
      [marketId]: personas.map((persona) => ({
        ...persona,
        navSections: [...(persona.navSections || [])],
        navSubItems: [...(persona.navSubItems || [])],
        qualityPrograms: [...(persona.qualityPrograms || [])],
      })),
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

  const savePersonasConfig = useCallback(async (
    snapshot?: Record<MarketId, Persona[]>,
    options?: {
      source?: 'selection-access' | 'persona-editor';
      marketId?: MarketId;
      personaId?: string;
      scopeKey?: string;
      changes?: Array<{ key: string; oldValue: boolean; newValue: boolean }>;
    },
  ) => {
    const toPersist = clonePersonasByMarketSnapshot(snapshot || personasByMarket);
    await configService.save('personas', {
      personasByMarket: serializePersonasByMarket(toPersist),
      selectionAccessAudit: options?.source === 'selection-access'
        ? {
            marketId: options.marketId,
            personaId: options.personaId,
            scopeKey: options.scopeKey,
            changes: options.changes || [],
            changedAt: new Date().toISOString(),
          }
        : undefined,
    });

    // Read-after-write keeps UI aligned with what was actually committed.
    const persisted = await configService.get('personas');
    if (persisted) {
      const personasData = unwrapConfigPayload<{ personasByMarket?: Record<MarketId, SerializedPersona[]> }>(persisted);
      if (personasData && personasData.personasByMarket && typeof personasData.personasByMarket === 'object') {
        setPersonasByMarket(deserializePersonasByMarket(personasData.personasByMarket));
      }
    }
  }, [personasByMarket]);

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

  /* ── Reset ── */
  const resetToDefaults = useCallback(async () => {
    const defaultNav = cloneNavSections();
    const defaultQuality = cloneQualityGroups();
    const defaultPersonas = clonePersonasByMarket();
    const defaultModels = cloneAIModels();
    setNavSections(defaultNav);
    setQualityGroups(defaultQuality);
    setPersonasByMarket(defaultPersonas);
    setAIModels(defaultModels);
    // Persist defaults to API
    try {
      await Promise.all([
        configService.save('navigation', { navSections: serializeNavSections(defaultNav), qualityGroups: serializeQualityGroups(defaultQuality) }),
        configService.save('personas', { personasByMarket: serializePersonasByMarket(defaultPersonas) }),
        configService.save('aiModels', { models: defaultModels }),
      ]);
    } catch { /* ignore */ }
  }, []);

  const value: AppConfigContextType = {
    navSections,
    qualityGroups,
    personas,
    personasByMarket,
    selectedMarket,
    aiModels,
    isConfigLoading,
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
    upsertPersona,
    replaceMarketPersonas,
    removePersona,
    updatePersona,
    savePersonasConfig,
    addAIModel,
    removeAIModel,
    updateAIModel,
    resetToDefaults,
  };

  return (
    <AppConfigContext.Provider value={value}>
      {children}
    </AppConfigContext.Provider>
  );
}
