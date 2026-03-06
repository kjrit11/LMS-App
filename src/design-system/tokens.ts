export const FONT_STACK = "Inter, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";

export const typography = {
  pageTitle: { fontSize: 26, fontWeight: 800, lineHeight: 1.3, letterSpacing: '-0.3px' },
  sectionHeader: { fontSize: 16, fontWeight: 700, lineHeight: 1.35, letterSpacing: '0px' },
  cardTitle: { fontSize: 14, fontWeight: 700, lineHeight: 1.35, letterSpacing: '0px' },
  kpiValue: { fontSize: 32, fontWeight: 700, lineHeight: 1, letterSpacing: '0px', fontVariantNumeric: 'tabular-nums' as const },
  kpiLabel: { fontSize: 12, fontWeight: 600, lineHeight: 1.3, letterSpacing: '0.5px', textTransform: 'uppercase' as const },
  body: { fontSize: 14, fontWeight: 500, lineHeight: 1.5, letterSpacing: '0px' },
  metadata: { fontSize: 11, fontWeight: 600, lineHeight: 1.35, letterSpacing: '0.5px' },
  axisLabel: { fontSize: 11, fontWeight: 500, lineHeight: 1.2, letterSpacing: '0px', fontVariantNumeric: 'tabular-nums' as const },
};

export const colors = {
  core: {
    primaryNavy: '#151744',
    actionBlue: '#2563EB',
    actionBlueHover: '#1D4ED8',
    bodyText: '#2c3e50',
    secondaryText: '#64748b',
    metadataText: '#7b8fa0',
    background: '#eef2f5',
    border: '#b8c4ce',
    borderLight: '#d0d8e0',
    surface: '#ffffff',
  },
  semantic: {
    success: '#0a8a7a',
    warning: '#f0a530',
    critical: '#e85d4a',
    info: '#0891b2',
  },
  semanticSurface: {
    successSurface: '#d0f0ed',
    warningSurface: '#fdf0cc',
    criticalSurface: '#fde0dc',
    infoSurface: '#cffafe',
  },
  chart: {
    chart1: '#151744',
    chart2: '#2563EB',
    chart3: '#3B82F6',
    chart4: '#60A5FA',
    chart5: '#DBEAFE',
    chart6: '#7b8fa0',
    muted: '#7b8fa0',
    target: '#b8c4ce',
  },
};

export const spacing = {
  space1: 2,
  space2: 4,
  space3: 8,
  space4: 12,
  space5: 16,
  space6: 20,
  space8: 24,
  space10: 32,
  space12: 40,
};

export const radius = {
  card: 12,
  field: 10,
  button: 10,
  badge: 999,
};

export const density = {
  compact: { rowHeight: 36, cardPadding: 16 },
  comfortable: { rowHeight: 44, cardPadding: 20 },
  spacious: { rowHeight: 52, cardPadding: 24 },
};

export type DensityMode = keyof typeof density;

export const nav = {
  sidebarWidth: 240,
  utilityHeaderHeight: 60,
  workspaceNavHeight: 42,
};

export const chartRules = {
  disallowSemanticSeriesColors: true,
  defaultHeight: 260,
  radarHeight: 280,
};

export const governance = {
  minimumFontSizePx: 11,
  numericTabularRequired: true,
  requiredStates: ['loading', 'empty', 'error'] as const,
  kpiMustDrill: true,
};

export const DESIGN_SYSTEM = {
  typography,
  colors,
  spacing,
  radius,
  density,
  nav,
  chartRules,
  governance,
  fontStack: FONT_STACK,
};
