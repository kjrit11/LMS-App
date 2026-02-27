/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS
   ═══════════════════════════════════════════════════════════════ */

export const COLORS = {
  navy: '#0f1a2e',
  navyLight: '#1a2740',
  slate: '#334155',
  slateLight: '#64748b',
  border: '#e2e8f0',
  borderLight: '#f1f5f9',
  bg: '#f8fafc',
  white: '#ffffff',
  // Clinical status colors — used only for clinically meaningful badges/indicators
  blue: '#2563eb',
  blueLight: '#dbeafe',
  emerald: '#059669',
  emeraldLight: '#d1fae5',
  amber: '#d97706',
  amberLight: '#fef3c7',
  rose: '#e11d48',
  roseLight: '#ffe4e6',
  violet: '#7c3aed',
  violetLight: '#ede9fe',
  cyan: '#0891b2',
  cyanLight: '#cffafe',
} as const;

/* Chart-specific blue/gray palette for consistent data visualization */
export const CHART_COLORS = {
  chart1: '#1e3a5f',  // Navy blue (darkest) — primary series, "best" status
  chart2: '#2563eb',  // Medium blue — second series, strong accent
  chart3: '#3b82f6',  // Bright blue — third series
  chart4: '#60a5fa',  // Light blue — fourth series
  chart5: '#93c5fd',  // Pale blue — fifth series
  chart6: '#7c8da4',  // Blue-gray — sixth series, muted differentiation
  muted:  '#94a3b8',  // Gray — "other", "unknown", "not started"
  target: '#e2e8f0',  // Light gray — targets, baselines
} as const;

export const FONTS = {
  head: "'Libre Franklin', sans-serif",
  body: "'Source Sans 3', sans-serif",
} as const;

export type PersonaThemeMap = Record<string, {
  accent: string;
  accentLight: string;
  gradient: string;
}>;

export const PERSONA_THEMES: PersonaThemeMap = {
  'quality-director': {
    accent: '#334155',
    accentLight: '#f1f5f9',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #475569 100%)',
  },
  'risk-director': {
    accent: '#334155',
    accentLight: '#f1f5f9',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #475569 100%)',
  },
  'executive': {
    accent: '#334155',
    accentLight: '#f1f5f9',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #475569 100%)',
  },
  'cfo': {
    accent: '#334155',
    accentLight: '#f1f5f9',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #475569 100%)',
  },
  'analytics-director': {
    accent: '#334155',
    accentLight: '#f1f5f9',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #475569 100%)',
  },
  'care-coordinator': {
    accent: '#334155',
    accentLight: '#f1f5f9',
    gradient: 'linear-gradient(135deg, #0f172a 0%, #475569 100%)',
  },
};
