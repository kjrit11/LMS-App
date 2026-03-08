import type { DashboardData, DonutConfig } from '@/types';
import { formatCountCompact, parseMetricNumber } from '@/lib/formatters';

function isMemberMetricLabel(text: string): boolean {
  const value = text.toLowerCase();
  return value.includes('member') || value.includes('lives') || value.includes('population');
}

function normalizeMemberDonutCenter(donut: DonutConfig, totalMembers: number | null): DonutConfig {
  const segmentSum = donut.segments.reduce((sum, segment) => sum + segment.value, 0);
  const canonical = totalMembers ?? (segmentSum > 0 ? segmentSum : null);
  if (canonical === null) return donut;

  // Keep segment rollups coherent with the canonical total for this metric family.
  if (segmentSum > 0 && segmentSum !== canonical) {
    const scale = canonical / segmentSum;
    let running = 0;
    const scaled = donut.segments.map((segment, index) => {
      if (index === donut.segments.length - 1) {
        return { ...segment, value: Math.max(0, canonical - running) };
      }
      const nextValue = Math.max(0, Math.round(segment.value * scale));
      running += nextValue;
      return { ...segment, value: nextValue };
    });
    return {
      ...donut,
      segments: scaled,
      centerValue: formatCountCompact(canonical),
    };
  }

  return {
    ...donut,
    centerValue: formatCountCompact(canonical),
  };
}

export function enforceDashboardMetricConsistency(data: DashboardData): DashboardData {
  const memberKpi = data.kpis.find((kpi) => isMemberMetricLabel(kpi.label));
  const totalMembers = memberKpi ? parseMetricNumber(memberKpi.value) : null;

  const normalizedDonuts = data.donuts?.map((donut) => {
    const memberContext = isMemberMetricLabel(donut.centerLabel || '') || isMemberMetricLabel(donut.title);
    if (!memberContext) return donut;
    return normalizeMemberDonutCenter(donut, totalMembers);
  });

  return {
    ...data,
    donuts: normalizedDonuts,
  };
}

