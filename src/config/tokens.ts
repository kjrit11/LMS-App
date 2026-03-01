/* ═══════════════════════════════════════════════════════════════
   DESIGN TOKENS
   ═══════════════════════════════════════════════════════════════ */

export const COLORS = {
  navy: '#032d4a',
  navyLight: '#043a5c',
  slate: '#2c3e50',
  slateLight: '#7b8fa0',
  border: '#b8c4ce',
  borderLight: '#d0d8e0',
  bg: '#eef2f5',
  white: '#ffffff',
  // Primary brand
  primary: '#045c8c',
  primaryDark: '#032d4a',
  primaryLight: '#4a9ec9',
  primaryLightest: '#d4e8f5',
  // Clinical status colors — used only for clinically meaningful badges/indicators
  blue: '#045c8c',
  blueLight: '#d4e8f5',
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
  chart1: '#032d4a',  // Navy — primary series, "best" status
  chart2: '#045c8c',  // Deep blue — second series, strong accent
  chart3: '#4a9ec9',  // Sky blue — third series
  chart4: '#7ab8d9',  // Light sky blue — fourth series
  chart5: '#d4e8f5',  // Pale blue — fifth series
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
    accent: '#045c8c',
    accentLight: '#d4e8f5',
    gradient: 'linear-gradient(135deg, #032d4a 0%, #045c8c 100%)',
  },
  'risk-director': {
    accent: '#045c8c',
    accentLight: '#d4e8f5',
    gradient: 'linear-gradient(135deg, #032d4a 0%, #045c8c 100%)',
  },
  'executive': {
    accent: '#045c8c',
    accentLight: '#d4e8f5',
    gradient: 'linear-gradient(135deg, #032d4a 0%, #045c8c 100%)',
  },
  'cfo': {
    accent: '#045c8c',
    accentLight: '#d4e8f5',
    gradient: 'linear-gradient(135deg, #032d4a 0%, #045c8c 100%)',
  },
  'analytics-director': {
    accent: '#045c8c',
    accentLight: '#d4e8f5',
    gradient: 'linear-gradient(135deg, #032d4a 0%, #045c8c 100%)',
  },
  'care-coordinator': {
    accent: '#045c8c',
    accentLight: '#d4e8f5',
    gradient: 'linear-gradient(135deg, #032d4a 0%, #045c8c 100%)',
  },
};

export const DEFAULT_PERSONA_THEME = {
  accent: '#045c8c',
  accentLight: '#d4e8f5',
  gradient: 'linear-gradient(135deg, #032d4a 0%, #045c8c 100%)',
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
