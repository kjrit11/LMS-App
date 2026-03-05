import type { DrillQueryContext } from '@/types';

const DETAIL_ROUTE_RE = /^\/dashboard\/([^/]+)\/detail\/([^/?#]+)/;

export function slugifyMetricId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'metric';
}

export function buildDetailRoute(personaId: string, metricId: string): string {
  return `/dashboard/${personaId}/detail/${slugifyMetricId(metricId)}`;
}

export function buildDashboardRoute(personaId: string): string {
  return `/dashboard/${personaId}`;
}

export function parseDetailRoute(pathname: string): { personaId: string; metricId: string } | null {
  const match = pathname.match(DETAIL_ROUTE_RE);
  if (!match) return null;
  return { personaId: decodeURIComponent(match[1]), metricId: decodeURIComponent(match[2]) };
}

export function writeUrl(path: string, mode: 'push' | 'replace'): void {
  const state = window.history.state ?? {};
  if (mode === 'push') {
    window.history.pushState({ ...state, ci: true }, '', path);
    return;
  }
  window.history.replaceState({ ...state, ci: true }, '', path);
}

export function defaultQueryContext(sourceType: DrillQueryContext['sourceType'], metricId: string, filters: DrillQueryContext['filters'], timeframe = 'Current Year'): DrillQueryContext {
  return {
    sourceType,
    metricId,
    filters,
    timeframe,
  };
}
