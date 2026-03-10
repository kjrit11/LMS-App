import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import { PERSONA_DASHBOARDS } from '@/config/dashboardData';
import { DRILL_DATA } from '@/config/drillThroughData';
import { NAV_PAGE_DATA } from '@/config/navPageData';
import { NAV_DRILL_DATA } from '@/config/navDrillData';
import { LOB_CONFIG, type LobId } from '@/config/navigation';
import { MARKET_LABELS } from '@/config/markets';
import { useAppConfig } from '@/config/AppConfigContext';
import { buildDashboardRoute, buildDetailRoute, defaultQueryContext, parseDetailRoute, slugifyMetricId, writeUrl } from '@/lib/drilldown';
import DrillableCard, { type DrillableCardMeta } from './DrillableCard';
import KpiCard from './KpiCard';
import { ChartCard, RenderChart } from './ChartCard';
import DataTable from './DataTable';
import DrillThroughView from './DrillThroughView';
import LobQualityPage from './LobQualityPage';
import { ProgressRow, AlertBanners, ActivityFeed, DonutRow } from './DashboardWidgets';
import type { Patient } from '@/config/patientData';
import type { GlobalFilterState } from '@/design-system/components/GlobalFilterBar';
import { applyGlobalFiltersToDashboardData } from '@/lib/globalDashboardFilters';
import { formatMetricValue } from '@/lib/formatters';
import type { Persona, DrillDetail, DashboardData, DrillQueryContext } from '@/types';

interface DashboardProps {
  persona: Persona;
  activePage: string;
  selectedLob?: LobId;
  globalFilters: GlobalFilterState;
  onNavigate?: (page: string) => void;
  onSelectPatient?: (p: Patient) => void;
}

type DrillSourceType = DrillQueryContext['sourceType'];

interface DrillBinding extends DrillableCardMeta {
  key: string;
  sourceType: DrillSourceType;
  fallbackPayload?: unknown;
}

function normalizeCellValue(value: unknown): string | number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') return value;
  if (value === null || value === undefined) return '';
  return String(value);
}

function buildFallbackDetail(binding: DrillBinding, data: DashboardData): DrillDetail {
  if (binding.sourceType === 'kpi') {
    const payload = binding.fallbackPayload as { value: string; prev: string; displayValue: string; displayPrev: string };
    return {
      title: `${binding.title} — Detail`,
      subtitle: 'Summary metric drill-down view with cohort context and patient-level records',
      color: COLORS.blue,
      summaryCards: [
        { label: 'Current Value', value: payload.displayValue },
        { label: 'Prior Period', value: payload.displayPrev },
        { label: 'Market', value: String(binding.queryContext.filters.market) },
        { label: 'Persona', value: String(binding.queryContext.filters.persona) },
      ],
      breakdownTable: {
        headers: ['Metric', 'Current', 'Prior', 'Page', 'Status'],
        rows: [
          {
            Metric: binding.title,
            Current: payload.displayValue,
            Prior: payload.displayPrev,
            Page: String(binding.queryContext.filters.page),
            Status: 'active',
          },
        ],
      },
      insights: [{ type: 'neutral', text: 'This metric uses the same page and market filter context shown in the dashboard card.' }],
      patientFilter: { label: `${binding.title} Patient Cohort` },
    };
  }

  if (binding.sourceType === 'chart') {
    const payload = binding.fallbackPayload as DashboardData['charts'][number];
    const headers = payload.data.length > 0 ? Object.keys(payload.data[0] as Record<string, unknown>) : ['Metric'];
    const rows = payload.data.slice(0, 50).map((record) => Object.fromEntries(
      headers.map((header) => [header, normalizeCellValue((record as Record<string, unknown>)[header])]),
    ));

    return {
      title: `${binding.title} — Detail`,
      subtitle: 'Underlying chart dataset with filter context retained from dashboard',
      color: COLORS.blue,
      summaryCards: [
        { label: 'Data Points', value: String(payload.data.length) },
        { label: 'Source', value: 'Chart Dataset' },
        { label: 'Market', value: String(binding.queryContext.filters.market) },
        { label: 'Page', value: String(binding.queryContext.filters.page) },
      ],
      breakdownTable: { headers, rows },
      chart: payload,
      insights: [{ type: 'neutral', text: 'Drill-through rows are rendered from the chart datapoints currently displayed on the card.' }],
      patientFilter: { label: `${binding.title} Patient Cohort` },
    };
  }

  if (binding.sourceType === 'donut') {
    const payload = binding.fallbackPayload as NonNullable<DashboardData['donuts']>[number];
    return {
      title: `${binding.title} — Detail`,
      subtitle: 'Segment-level breakdown for this distribution metric',
      color: COLORS.blue,
      summaryCards: [
        { label: 'Segments', value: String(payload.segments.length) },
        { label: 'Center Value', value: payload.centerValue || 'N/A' },
        { label: 'Market', value: String(binding.queryContext.filters.market) },
        { label: 'Page', value: String(binding.queryContext.filters.page) },
      ],
      breakdownTable: {
        headers: ['Segment', 'Value', 'Status'],
        rows: payload.segments.map((segment: { name: string; value: number }) => ({ Segment: segment.name, Value: segment.value, Status: 'active' })),
      },
      insights: [{ type: 'neutral', text: 'Each segment maps directly to the distribution shown in the source card.' }],
      patientFilter: { label: `${binding.title} Patient Cohort` },
    };
  }

  const payload = binding.fallbackPayload as { rowIndex: number };
  const row = data.table.rows[payload.rowIndex] || [];
  const rowObject = Object.fromEntries(data.table.headers.map((header, idx) => [header, row[idx] || '']));

  return {
    title: `${binding.title} — Detail`,
    subtitle: 'Row-level drill-down from dashboard table',
    color: COLORS.blue,
    summaryCards: [
      { label: 'Source Table', value: data.table.title },
      { label: 'Selected Row', value: String(payload.rowIndex + 1) },
      { label: 'Market', value: String(binding.queryContext.filters.market) },
      { label: 'Page', value: String(binding.queryContext.filters.page) },
    ],
    breakdownTable: {
      headers: data.table.headers,
      rows: [rowObject],
    },
    insights: [{ type: 'neutral', text: 'This row-level view preserves the context from the originating dashboard table.' }],
    patientFilter: { label: `${binding.title} Patient Cohort` },
  };
}

export default function Dashboard({ persona, activePage, selectedLob = 'commercial', globalFilters, onNavigate, onSelectPatient }: DashboardProps) {
  const { selectedMarket } = useAppConfig();
  const [drillStack, setDrillStack] = useState<DrillDetail[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDrillStack([]);
    writeUrl(buildDashboardRoute(persona.id), 'replace');
  }, [persona.id, activePage]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [activePage]);

  const isOverview = activePage === 'overview';
  const qualityOverviewPage = activePage === 'quality-programs';
  const useLobQualityOverview = qualityOverviewPage && (selectedMarket === 'medicaid' || selectedMarket === 'medicare' || selectedMarket === 'payer-all');
  const rawData: DashboardData | undefined = isOverview
    ? PERSONA_DASHBOARDS[persona.id]
    : qualityOverviewPage && !useLobQualityOverview
      ? NAV_PAGE_DATA['all-programs']
      : NAV_PAGE_DATA[activePage];

  const data = useMemo(() => (rawData ? applyGlobalFiltersToDashboardData(rawData, globalFilters) : undefined), [rawData, globalFilters]);

  const drillMap: Record<string, DrillDetail> = isOverview
    ? (DRILL_DATA[persona.id] || {})
    : (NAV_DRILL_DATA[activePage] || {});

  const baseFilters = useMemo(() => ({
    market: selectedMarket ? MARKET_LABELS[selectedMarket] : 'All',
    persona: persona.title,
    page: activePage,
    dateRange: globalFilters.dateRange,
    lob: globalFilters.lob,
    riskTier: globalFilters.riskTier,
  }), [activePage, globalFilters.dateRange, globalFilters.lob, globalFilters.riskTier, persona.title, selectedMarket]);

  const drillBindings = useMemo(() => {
    const byKey = new Map<string, DrillBinding>();
    const byMetricId = new Map<string, DrillBinding>();

    if (!data) {
      return { byKey, byMetricId };
    }

    const register = (binding: DrillBinding) => {
      byKey.set(binding.key, binding);
      byMetricId.set(binding.metricId, binding);
    };

    data.kpis.forEach((kpi, index) => {
      const key = `kpi-${index}`;
      const metricId = slugifyMetricId(kpi.drillKey || `${activePage}-${kpi.label}`);
      const parsedValue = Number(String(kpi.value).replace(/[^0-9.]/g, ''));
      const displayValue = formatMetricValue(kpi.label, kpi.value, { suffix: kpi.suffix });
      register({
        key,
        sourceType: 'kpi',
        metricId,
        title: kpi.label,
        destinationRoute: buildDetailRoute(persona.id, metricId),
        queryContext: defaultQueryContext('kpi', metricId, {
          ...baseFilters,
          sourceLabel: kpi.label,
          sourceValue: displayValue,
          summaryCount: Number.isFinite(parsedValue) ? parsedValue : data.table.rows.length,
        }),
        fallbackPayload: {
          value: kpi.value,
          prev: kpi.prev,
          displayValue,
          displayPrev: formatMetricValue(kpi.label, kpi.prev, { suffix: kpi.suffix }),
        },
      });
    });

    data.charts.forEach((chart, index) => {
      const key = `chart-${index}`;
      const metricId = slugifyMetricId(chart.drillKey || `${activePage}-${chart.title}`);
      register({
        key,
        sourceType: 'chart',
        metricId,
        title: chart.title,
        destinationRoute: buildDetailRoute(persona.id, metricId),
        queryContext: defaultQueryContext('chart', metricId, {
          ...baseFilters,
          sourceLabel: chart.title,
          sourceValue: String(chart.data.length),
          summaryCount: chart.data.length,
        }),
        fallbackPayload: chart,
      });
    });

    data.donuts?.forEach((donut, index) => {
      const key = `donut-${index}`;
      const metricId = slugifyMetricId(`${activePage}-${donut.title}`);
      register({
        key,
        sourceType: 'donut',
        metricId,
        title: donut.title,
        destinationRoute: buildDetailRoute(persona.id, metricId),
        queryContext: defaultQueryContext('donut', metricId, {
          ...baseFilters,
          sourceLabel: donut.title,
          sourceValue: donut.centerValue || String(donut.segments.length),
          summaryCount: donut.segments.length,
        }),
        fallbackPayload: donut,
      });
    });

    data.table.rows.forEach((row, index) => {
      const rowLabel = row[0] || `Row ${index + 1}`;
      const key = `table-${index}`;
      const metricId = slugifyMetricId(`${activePage}-${data.table.title}-${rowLabel}`);
      register({
        key,
        sourceType: 'table-row',
        metricId,
        title: rowLabel,
        destinationRoute: buildDetailRoute(persona.id, metricId),
        queryContext: defaultQueryContext('table-row', metricId, {
          ...baseFilters,
          sourceLabel: String(rowLabel),
          sourceValue: '1',
          summaryCount: 1,
        }),
        fallbackPayload: { rowIndex: index },
      });
    });

    return { byKey, byMetricId };
  }, [activePage, baseFilters, data, persona.id]);

  const resolveDrillDetail = useCallback((binding: DrillBinding): DrillDetail => {
    const configured = drillMap?.[binding.key];
    const detail = configured?.breakdownTable ? configured : buildFallbackDetail(binding, data!);
    const queryContext = {
      ...binding.queryContext,
      filters: {
        ...binding.queryContext.filters,
        detailRowCount: detail.breakdownTable.rows.length,
      },
    };
    return {
      ...detail,
      patientFilter: detail.patientFilter || { label: `${binding.title} Patient Cohort` },
      metricId: binding.metricId,
      destinationRoute: binding.destinationRoute,
      queryContext,
    };
  }, [data, drillMap]);

  const openDrill = useCallback((meta: DrillableCardMeta, mode: 'push' | 'replace' = 'push') => {
    const binding = drillBindings.byMetricId.get(meta.metricId);
    if (!binding || !data) return;

    const detail = resolveDrillDetail(binding);
    setDrillStack((prev) => [...prev, detail]);
    writeUrl(meta.destinationRoute, mode);
    window.scrollTo?.({ top: 0 });
  }, [data, drillBindings.byMetricId, resolveDrillDetail]);

  const openDrillByKey = useCallback((key: string, mode: 'push' | 'replace' = 'push') => {
    const binding = drillBindings.byKey.get(key);
    if (!binding) return;
    openDrill(binding, mode);
  }, [drillBindings.byKey, openDrill]);

  const closeDrill = useCallback(() => {
    setDrillStack((prev) => {
      const next = prev.slice(0, -1);
      const route = next.length > 0
        ? next[next.length - 1].destinationRoute || buildDashboardRoute(persona.id)
        : buildDashboardRoute(persona.id);
      writeUrl(route, 'replace');
      return next;
    });
    window.scrollTo?.({ top: 0 });
  }, [persona.id]);

  const handleRowDrill = useCallback(
    (rowIndex: number) => {
      openDrillByKey(`table-${rowIndex}`);
    },
    [openDrillByKey],
  );

  useEffect(() => {
    if (!data || drillStack.length > 0) return;
    const parsed = parseDetailRoute(window.location.pathname);
    if (!parsed || parsed.personaId !== persona.id) return;
    const binding = drillBindings.byMetricId.get(parsed.metricId);
    if (!binding) return;
    const detail = resolveDrillDetail(binding);
    setDrillStack([detail]);
  }, [data, drillBindings.byMetricId, drillStack.length, persona.id, resolveDrillDetail]);

  const lobMatch = useLobQualityOverview
    ? LOB_CONFIG.find((lob) => lob.id === selectedLob)
    : activePage.startsWith('lob-')
      ? LOB_CONFIG.find((l) => `lob-${l.id}` === activePage)
      : null;

  if (lobMatch && onNavigate) {
    return <LobQualityPage lobId={lobMatch.id} persona={persona} onNavigate={onNavigate} onSelectPatient={onSelectPatient} />;
  }

  if (!data) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: COLORS.slateLight }}>Dashboard data not configured for this view.</p>
      </div>
    );
  }

  const drillDetail = drillStack.length > 0 ? drillStack[drillStack.length - 1] : null;
  if (drillDetail) {
    return <DrillThroughView detail={drillDetail} onBack={closeDrill} onSelectPatient={onSelectPatient} onRowDrill={handleRowDrill} />;
  }

  return (
    <div data-testid="dashboard-scroll-region" ref={scrollRef} style={{ flex: 1, minHeight: 0, overflowY: 'auto', background: COLORS.bg }}>
      <div style={{ padding: '16px 24px 60px', maxWidth: 1280 }}>
        {data.alerts && data.alerts.length > 0 && (
          <AlertBanners alerts={data.alerts} delay={50} />
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 20,
            marginBottom: 28,
          }}
        >
          {data.kpis.map((kpi, i) => {
            const binding = drillBindings.byKey.get(`kpi-${i}`);
            if (!binding) return null;
            return (
              <DrillableCard
                key={`${activePage}-kpi-${i}`}
                metricId={binding.metricId}
                title={binding.title}
                destinationRoute={binding.destinationRoute}
                queryContext={binding.queryContext}
                onDrill={openDrill}
              >
                {({ onClick, dataTestId }) => (
                  <KpiCard
                    {...kpi}
                    delay={100 + i * 80}
                    onClick={onClick}
                    dataTestId={dataTestId}
                  />
                )}
              </DrillableCard>
            );
          })}
        </div>

        {data.progressItems && data.progressItems.length > 0 && (
          <ProgressRow items={data.progressItems} delay={380} />
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
            marginBottom: 28,
          }}
        >
          {data.charts.map((chart, i) => {
            const binding = drillBindings.byKey.get(`chart-${i}`);
            if (!binding) return null;
            return (
              <DrillableCard
                key={`${activePage}-chart-${i}`}
                metricId={binding.metricId}
                title={binding.title}
                destinationRoute={binding.destinationRoute}
                queryContext={binding.queryContext}
                onDrill={openDrill}
              >
                {({ onClick, dataTestId }) => (
                  <ChartCard
                    title={chart.title}
                    delay={450 + i * 100}
                    onClick={onClick}
                    dataTestId={dataTestId}
                  >
                    <RenderChart chart={chart} />
                  </ChartCard>
                )}
              </DrillableCard>
            );
          })}
        </div>

        {data.donuts && data.donuts.length > 0 && (
          <DonutRow
            donuts={data.donuts}
            delay={650}
            onDonutClick={(i) => openDrillByKey(`donut-${i}`)}
            testIdPrefix="dashboard-donut-card"
          />
        )}

        {data.activities && data.activities.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <DataTable
              key={`${activePage}-table`}
              {...data.table}
              delay={700}
              dataTestId="dashboard-data-table"
              rowTestIdPrefix="dashboard-table-row"
              onRowClick={(rowIndex) => openDrillByKey(`table-${rowIndex}`)}
            />
            <ActivityFeed activities={data.activities} delay={750} />
          </div>
        ) : (
          <DataTable
            key={`${activePage}-table`}
            {...data.table}
            delay={700}
            dataTestId="dashboard-data-table"
            rowTestIdPrefix="dashboard-table-row"
            onRowClick={(rowIndex) => openDrillByKey(`table-${rowIndex}`)}
          />
        )}
      </div>
    </div>
  );
}
