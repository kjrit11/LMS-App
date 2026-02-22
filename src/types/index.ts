import type { ComponentType } from 'react';

/* ═══════════════════════════════════════════════════════════════
   PERSONA TYPES
   ═══════════════════════════════════════════════════════════════ */
export interface Persona {
  id: string;
  title: string;
  name: string;
  description: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
  navSections: string[];
  /** Nav sub-item IDs visible to this persona (e.g. chronic-disease, cohorts, cm-timeline) */
  navSubItems: string[];
  /** Quality program IDs visible to this persona (empty array = all visible) */
  qualityPrograms: string[];
}

export interface PersonaTheme {
  accent: string;
  accentLight: string;
  gradient: string;
}

/* ═══════════════════════════════════════════════════════════════
   NAVIGATION TYPES
   ═══════════════════════════════════════════════════════════════ */
export interface NavSubItem {
  id: string;
  label: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
}

export interface NavSection {
  id: string;
  label: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
  subs?: NavSubItem[];
  isQuality?: boolean;
}

export interface QualityProgram {
  id: string;
  label: string;
}

export interface QualityGroup {
  id: string;
  label: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
  programs: QualityProgram[];
}

/* ═══════════════════════════════════════════════════════════════
   DASHBOARD TYPES
   ═══════════════════════════════════════════════════════════════ */
export interface KpiData {
  label: string;
  value: string;
  prev: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
  trend: 'up' | 'down';
  suffix: string;
  color: string;
  drillKey?: string;
}

export interface ChartLine {
  key: string;
  color: string;
  name?: string;
}

export interface ChartArea {
  key: string;
  color: string;
  name: string;
}

export interface ChartBar {
  key: string;
  color: string;
  name: string;
}

export interface ChartConfig {
  title: string;
  type: 'line' | 'area' | 'bar' | 'radar';
  data: Record<string, unknown>[];
  lines?: ChartLine[];
  areas?: ChartArea[];
  bars?: ChartBar[];
  drillKey?: string;
}

export interface TableConfig {
  title: string;
  headers: string[];
  rows: string[][];
  drillKey?: string;
  rowDrillKeys?: string[];
  /** Column indices that should render filter dropdowns (populated from unique values) */
  filterableColumns?: number[];
}

export interface ProgressItem {
  label: string;
  value: number;
  target: number;
  color: string;
  suffix?: string;
}

export interface AlertItem {
  type: 'positive' | 'negative' | 'warning' | 'info';
  title: string;
  message: string;
}

export interface ActivityItem {
  time: string;
  label: string;
  detail: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
  color: string;
}

export interface DonutSegment {
  name: string;
  value: number;
  color: string;
}

export interface DonutConfig {
  title: string;
  segments: DonutSegment[];
  centerLabel?: string;
  centerValue?: string;
}

export interface DashboardData {
  greeting: string;
  subtitle: string;
  kpis: KpiData[];
  charts: ChartConfig[];
  table: TableConfig;
  /** Optional — progress bars shown below KPIs */
  progressItems?: ProgressItem[];
  /** Optional — alert banners shown at top of content */
  alerts?: AlertItem[];
  /** Optional — activity feed panel */
  activities?: ActivityItem[];
  /** Optional — donut/ring charts in a row below the main charts */
  donuts?: DonutConfig[];
}

/* ═══════════════════════════════════════════════════════════════
   DRILL-THROUGH TYPES
   ═══════════════════════════════════════════════════════════════ */
export interface DrillInsight {
  type: 'positive' | 'negative' | 'neutral' | 'warning';
  text: string;
}

export interface DrillSummaryCard {
  label: string;
  value: string;
  subtext?: string;
}

export interface DrillChart {
  title: string;
  type: 'line' | 'area' | 'bar' | 'radar';
  data: Record<string, unknown>[];
  lines?: ChartLine[];
  areas?: ChartArea[];
  bars?: ChartBar[];
}

export interface PatientFilter {
  /** Filter patients by condition name (substring match on patient conditions) */
  conditions?: string[];
  /** Filter patients by risk level */
  riskLevels?: ('HIGH' | 'MEDIUM' | 'LOW')[];
  /** Filter patients by program enrollment */
  programs?: string[];
  /** Filter patients by care gap measure code (e.g. 'BCS', 'CBP', 'CDC-A1c') */
  careGapMeasures?: string[];
  /** Filter patients by care gap status */
  careGapStatus?: ('Open' | 'Closed' | 'Pending')[];
  /** Label shown above the patient list */
  label: string;
}

export interface DrillDetail {
  title: string;
  subtitle: string;
  color: string;
  summaryCards: DrillSummaryCard[];
  breakdownTable: {
    headers: string[];
    rows: Record<string, string | number>[];
  };
  chart?: DrillChart;
  insights: DrillInsight[];
  /** Optional: when set, shows a filtered patient list that can drill to patient records */
  patientFilter?: PatientFilter;
  /** Optional: per-row patient filters — clicking a breakdown row narrows the patient list.
   *  Index aligns with breakdownTable.rows. */
  rowFilters?: PatientFilter[];
}

export interface DrillContext {
  type: 'kpi' | 'chart' | 'table-row';
  key: string;
}

/* ═══════════════════════════════════════════════════════════════
   AI MODEL INVENTORY TYPES
   ═══════════════════════════════════════════════════════════════ */

/** Classification: "platform" = infrastructure-level AI, "usecase" = business-specific endpoints */
export type AIModelCategory = 'platform' | 'usecase';

export interface AIModel {
  id: string;
  name: string;
  type: string; // e.g. "ML Classification", "RAG Pipeline", "LLM", "Agent", etc.
  category: AIModelCategory;
  tier: number; // 0=Core, 1=Ingestion, 2=Quality/Transform, 3=Activation (platform only)
  status: 'active' | 'development' | 'mvp' | 'planned';
  description: string;
}

export interface AIModelTier {
  tier: number;
  label: string;
  models: AIModel[];
}
