/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS
   ═══════════════════════════════════════════════════════════════ */

export const COLORS = {
  navy: '#151744',
  navyLight: '#1e2060',
  slate: '#2c3e50',
  slateLight: '#7b8fa0',
  border: '#b8c4ce',
  borderLight: '#d0d8e0',
  bg: '#eef2f5',
  white: '#ffffff',
  // Primary brand
  primary: '#2e3192',
  primaryDark: '#151744',
  primaryLight: '#6366b0',
  primaryLightest: '#e0e1f5',
  // Clinical status colors — used only for clinically meaningful badges/indicators
  blue: '#2e3192',
  blueLight: '#e0e1f5',
  emerald: '#0a8a7a',
  emeraldLight: '#d0f0ed',
  amber: '#f0a530',
  amberLight: '#fdf0cc',
  rose: '#e85d4a',
  roseLight: '#fde0dc',
  violet: '#7c3aed',
  violetLight: '#ede9fe',
  cyan: '#0891b2',
  cyanLight: '#cffafe',
} as const;

/* Chart-specific palette for consistent data visualization */
export const CHART_COLORS = {
  chart1: '#151744',  // Navy — primary series, "best" status
  chart2: '#2e3192',  // Indigo — second series, strong accent
  chart3: '#6366b0',  // Medium indigo — third series
  chart4: '#8e91c8',  // Light indigo — fourth series
  chart5: '#e0e1f5',  // Pale indigo — fifth series
  chart6: '#7b8fa0',  // Slate — sixth series, muted differentiation
  muted:  '#7b8fa0',  // Slate — "other", "unknown", "not started"
  target: '#b8c4ce',  // Light gray — targets, baselines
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
    accent: '#2e3192',
    accentLight: '#e0e1f5',
    gradient: 'linear-gradient(135deg, #151744 0%, #2e3192 100%)',
  },
  'risk-director': {
    accent: '#2e3192',
    accentLight: '#e0e1f5',
    gradient: 'linear-gradient(135deg, #151744 0%, #2e3192 100%)',
  },
  'executive': {
    accent: '#2e3192',
    accentLight: '#e0e1f5',
    gradient: 'linear-gradient(135deg, #151744 0%, #2e3192 100%)',
  },
  'cfo': {
    accent: '#2e3192',
    accentLight: '#e0e1f5',
    gradient: 'linear-gradient(135deg, #151744 0%, #2e3192 100%)',
  },
  'analytics-director': {
    accent: '#2e3192',
    accentLight: '#e0e1f5',
    gradient: 'linear-gradient(135deg, #151744 0%, #2e3192 100%)',
  },
  'care-coordinator': {
    accent: '#2e3192',
    accentLight: '#e0e1f5',
    gradient: 'linear-gradient(135deg, #151744 0%, #2e3192 100%)',
  },
};

export const DEFAULT_PERSONA_THEME = {
  accent: '#2e3192',
  accentLight: '#e0e1f5',
  gradient: 'linear-gradient(135deg, #151744 0%, #2e3192 100%)',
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
