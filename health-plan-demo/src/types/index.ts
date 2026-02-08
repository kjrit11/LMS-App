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
}

export interface DashboardData {
  greeting: string;
  subtitle: string;
  kpis: KpiData[];
  charts: ChartConfig[];
  table: TableConfig;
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
}

export interface DrillContext {
  type: 'kpi' | 'chart' | 'table-row';
  key: string;
}
