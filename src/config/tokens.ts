/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS
   ═══════════════════════════════════════════════════════════════ */

export const COLORS = {
  navy: '#151744',
  navyLight: '#1F234F',
  slate: '#3F466F',
  slateLight: '#5A607F',
  border: '#B0B4C4',
  borderLight: '#C8CAD4',
  bg: '#F0F1F5',
  white: '#ffffff',
  // Primary brand
  primary: '#0066FF',
  primaryDark: '#004CCC',
  primaryLight: '#66A3FF',
  primaryLightest: '#CCE0FF',
  // Clinical status colors — used only for clinically meaningful badges/indicators
  blue: '#0066FF',
  blueLight: '#CCE0FF',
  emerald: '#10B981',
  emeraldLight: '#D1FAE5',
  amber: '#F59E0B',
  amberLight: '#FEF3C7',
  rose: '#EF4444',
  roseLight: '#FEE2E2',
  violet: '#7c3aed',
  violetLight: '#ede9fe',
  cyan: '#0891b2',
  cyanLight: '#cffafe',
} as const;

/* Chart-specific blue/gray palette for consistent data visualization */
export const CHART_COLORS = {
  chart1: '#004CCC',  // Dark blue — primary series, "best" status
  chart2: '#0066FF',  // Brand blue — second series, strong accent
  chart3: '#3B82F6',  // Bright blue — third series
  chart4: '#66A3FF',  // Light blue — fourth series
  chart5: '#CCE0FF',  // Pale blue — fifth series
  chart6: '#5A607F',  // Gray — sixth series, muted differentiation
  muted:  '#7A7F96',  // Gray — "other", "unknown", "not started"
  target: '#B0B4C4',  // Light gray — targets, baselines
} as const;

export const FONTS = {
  head: "'Inter', system-ui, sans-serif",
  body: "'Inter', system-ui, sans-serif",
} as const;

export type PersonaThemeMap = Record<string, {
  accent: string;
  accentLight: string;
  gradient: string;
}>;

export const PERSONA_THEMES: PersonaThemeMap = {
  'quality-director': {
    accent: '#0066FF',
    accentLight: '#CCE0FF',
    gradient: 'linear-gradient(135deg, #004CCC 0%, #0066FF 100%)',
  },
  'risk-director': {
    accent: '#0066FF',
    accentLight: '#CCE0FF',
    gradient: 'linear-gradient(135deg, #004CCC 0%, #0066FF 100%)',
  },
  'executive': {
    accent: '#0066FF',
    accentLight: '#CCE0FF',
    gradient: 'linear-gradient(135deg, #004CCC 0%, #0066FF 100%)',
  },
  'cfo': {
    accent: '#0066FF',
    accentLight: '#CCE0FF',
    gradient: 'linear-gradient(135deg, #004CCC 0%, #0066FF 100%)',
  },
  'analytics-director': {
    accent: '#0066FF',
    accentLight: '#CCE0FF',
    gradient: 'linear-gradient(135deg, #004CCC 0%, #0066FF 100%)',
  },
  'care-coordinator': {
    accent: '#0066FF',
    accentLight: '#CCE0FF',
    gradient: 'linear-gradient(135deg, #004CCC 0%, #0066FF 100%)',
  },
};

/* 8px spacing grid */
export const SPACING = {
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
} as const;
