import type { DashboardData } from '@/types';
import type { GlobalFilterState } from '@/design-system/components/GlobalFilterBar';
import { formatMetricValue, formatRAF, parseMetricNumber } from '@/lib/formatters';
import { enforceDashboardMetricConsistency } from '@/lib/metricConsistency';

const RISK_TOKENS: Record<string, string[]> = {
  critical: ['critical', 'very high', 'severe', 'high'],
  high: ['high', 'severe'],
  medium: ['medium', 'moderate'],
  low: ['low', 'mild'],
};

function cloneDashboardData(data: DashboardData): DashboardData {
  return {
    ...data,
    kpis: [...data.kpis],
    charts: data.charts.map((chart) => ({ ...chart, data: [...chart.data] })),
    table: { ...data.table, rows: data.table.rows.map((row) => [...row]) },
    progressItems: data.progressItems ? [...data.progressItems] : undefined,
    alerts: data.alerts ? [...data.alerts] : undefined,
    activities: data.activities ? [...data.activities] : undefined,
    donuts: data.donuts ? data.donuts.map((donut) => ({ ...donut, segments: donut.segments.map((segment) => ({ ...segment })) })) : undefined,
  };
}

function matchesRiskValue(value: unknown, riskTier: string): boolean {
  if (riskTier === 'all') return true;
  if (value === null || value === undefined) return false;
  const text = String(value).toLowerCase();
  return (RISK_TOKENS[riskTier] || []).some((token) => text.includes(token));
}

function scaleDisplayValue(raw: string, factor: number, label: string, suffix?: string): string {
  if (factor === 1) return raw;
  const parsed = parseMetricNumber(raw);
  if (parsed === null) return raw;

  const scaled = parsed * factor;
  return formatMetricValue(label, String(scaled), { suffix: suffix ?? '' });
}

function shouldScaleMetric(label: string, raw: string, suffix?: string): boolean {
  const text = `${label} ${suffix ?? ''}`.toLowerCase();
  if (raw.includes('★') || text.includes('rating') || text.includes('raf') || text.includes('mlr') || text.includes('nps')) {
    return false;
  }
  if (raw.includes('%') || (suffix ?? '').includes('%')) {
    return false;
  }
  return [
    'member',
    'members',
    'lives',
    'patients',
    'gaps',
    'claims',
    'visits',
    'admissions',
    'revenue',
    'cost',
    'spend',
    'dollars',
    'pmpm',
    'recaptured',
    'opportunities',
    'tracked',
    'eligible',
  ].some((token) => text.includes(token) || raw.includes('$'));
}

function shouldScaleDonut(title: string, centerLabel?: string): boolean {
  const text = `${title} ${centerLabel ?? ''}`.toLowerCase();
  return ['member', 'members', 'lives', 'population', 'patients', 'revenue', 'cost', 'spend'].some((token) => text.includes(token));
}

function getDateFactor(dateRange: string): number {
  if (dateRange === 'last-quarter') return 0.95;
  if (dateRange === 'ytd') return 1.08;
  return 1;
}

function getRiskFactor(riskTier: string): number {
  if (riskTier === 'critical') return 0.78;
  if (riskTier === 'high') return 0.86;
  if (riskTier === 'medium') return 0.96;
  if (riskTier === 'low') return 1.04;
  return 1;
}

function getLobFactor(lob: string): number {
  if (!lob || lob === 'all') return 1;
  if (lob === 'medicaid') return 0.92;
  if (lob === 'medicare') return 1.03;
  return 0.98;
}

function isShortHorizonTemporalSeries(data: Record<string, unknown>[]): boolean {
  if (data.length === 0) return false;
  const first = data[0];
  const xKey = Object.keys(first).find((key) => typeof first[key] === 'string');
  if (!xKey) return false;
  const values = data.map((record) => String(record[xKey]));
  return values.every((value) =>
    ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].includes(value.toLowerCase())
    || /^q[1-4]/i.test(value)
    || /\d{4}-\d{2}-\d{2}/.test(value),
  );
}

function applyDateRangeToChartData(data: Record<string, unknown>[], dateRange: string): Record<string, unknown>[] {
  if (!isShortHorizonTemporalSeries(data)) {
    return data;
  }
  if (dateRange === 'current-quarter') {
    return data.slice(-3);
  }
  if (dateRange === 'last-quarter') {
    if (data.length >= 6) return data.slice(-6, -3);
    return data.slice(0, Math.min(3, data.length));
  }
  return data;
}

export function applyGlobalFiltersToDashboardData(data: DashboardData, filters: GlobalFilterState): DashboardData {
  const next = cloneDashboardData(data);

  if (filters.riskTier !== 'all') {
    const filteredRows = next.table.rows.filter((row) => row.some((cell) => matchesRiskValue(cell, filters.riskTier)));
    if (filteredRows.length > 0) {
      next.table.rows = filteredRows;
    }

    next.charts = next.charts.map((chart) => {
      const filteredData = chart.data.filter((record) => Object.values(record).some((value) => matchesRiskValue(value, filters.riskTier)));
      return filteredData.length > 0 ? { ...chart, data: filteredData } : chart;
    });

    next.alerts = next.alerts?.filter((alert) => matchesRiskValue(`${alert.title} ${alert.message}`, filters.riskTier));
    if (next.alerts && next.alerts.length === 0) next.alerts = data.alerts;
  }

  if (filters.dateRange !== 'ytd') {
    next.charts = next.charts.map((chart) => ({
      ...chart,
      data: applyDateRangeToChartData(chart.data, filters.dateRange),
    }));
  }

  const scaleFactor = getDateFactor(filters.dateRange) * getRiskFactor(filters.riskTier) * getLobFactor(filters.lob);
  if (scaleFactor !== 1) {
    next.kpis = next.kpis.map((kpi) => ({
      ...kpi,
      value: shouldScaleMetric(kpi.label, kpi.value, kpi.suffix)
        ? scaleDisplayValue(kpi.value, scaleFactor, kpi.label, kpi.suffix)
        : kpi.value,
      prev: shouldScaleMetric(kpi.label, kpi.prev, kpi.suffix)
        ? scaleDisplayValue(kpi.prev, scaleFactor, kpi.label, kpi.suffix)
        : kpi.prev,
    }));

    next.donuts = next.donuts?.map((donut) => ({
      ...donut,
      segments: shouldScaleDonut(donut.title, donut.centerLabel)
        ? donut.segments.map((segment) => ({
            ...segment,
            value: Math.max(0, Math.round(segment.value * scaleFactor)),
          }))
        : donut.segments,
    }));

    next.progressItems = next.progressItems?.map((item) => ({
      ...item,
      value: shouldScaleMetric(item.label, String(item.value), item.suffix)
        ? Math.max(0, Math.round(item.value * scaleFactor))
        : item.value,
      target: shouldScaleMetric(item.label, String(item.target), item.suffix)
        ? Math.max(0, Math.round(item.target * scaleFactor))
        : item.target,
    }));
  }

  // RAF values must always remain fixed to 2 decimals after any dynamic filtering.
  next.kpis = next.kpis.map((kpi) =>
    kpi.label.toLowerCase().includes('raf')
      ? { ...kpi, value: formatRAF(kpi.value), prev: formatRAF(kpi.prev) }
      : kpi,
  );

  return enforceDashboardMetricConsistency(next);
}
