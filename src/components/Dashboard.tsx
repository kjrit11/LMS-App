import { useState, useCallback, useEffect, useRef } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import { PERSONA_DASHBOARDS } from '@/config/dashboardData';
import { DRILL_DATA } from '@/config/drillThroughData';
import { NAV_PAGE_DATA } from '@/config/navPageData';
import { NAV_DRILL_DATA } from '@/config/navDrillData';
import { LOB_CONFIG, type LobId } from '@/config/navigation';
import { MARKET_LABELS } from '@/config/markets';
import { useAppConfig } from '@/config/AppConfigContext';
import KpiCard from './KpiCard';
import { ChartCard, RenderChart } from './ChartCard';
import DataTable from './DataTable';
import DrillThroughView from './DrillThroughView';
import LobQualityPage from './LobQualityPage';
import { ProgressRow, AlertBanners, ActivityFeed, DonutRow } from './DashboardWidgets';
import type { Patient } from '@/config/patientData';
import type { Persona, DrillDetail, DashboardData } from '@/types';

interface DashboardProps {
  persona: Persona;
  activePage: string;
  onNavigate?: (page: string) => void;
  onSelectPatient?: (p: Patient) => void;
}

export default function Dashboard({ persona, activePage, onNavigate, onSelectPatient }: DashboardProps) {
  const { selectedMarket } = useAppConfig();
  const [drillStack, setDrillStack] = useState<DrillDetail[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const marketLabel = selectedMarket ? MARKET_LABELS[selectedMarket] : 'Platform';

  // Reset drill-through when persona or page changes
  useEffect(() => {
    setDrillStack([]);
  }, [persona.id, activePage]);

  // Scroll to top when page changes
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [activePage]);

  // Determine which data & drill map to use
  const isOverview = activePage === 'overview';
  const data: DashboardData | undefined = isOverview
    ? PERSONA_DASHBOARDS[persona.id]
    : NAV_PAGE_DATA[activePage];

  const drillMap: Record<string, DrillDetail> = isOverview
    ? (DRILL_DATA[persona.id] || {})
    : (NAV_DRILL_DATA[activePage] || {});

  const drillDetail = drillStack.length > 0 ? drillStack[drillStack.length - 1] : null;

  const openDrill = useCallback(
    (key: string) => {
      const detail = drillMap?.[key];
      if (detail && detail.breakdownTable) {
        setDrillStack(prev => [...prev, detail]);
        window.scrollTo?.({ top: 0 });
      }
    },
    [drillMap]
  );

  const closeDrill = useCallback(() => {
    setDrillStack(prev => prev.slice(0, -1));
    window.scrollTo?.({ top: 0 });
  }, []);

  const handleRowDrill = useCallback(
    (rowIndex: number) => {
      const detail = drillMap?.[`table-${rowIndex}`];
      if (detail && detail.breakdownTable) {
        setDrillStack(prev => [...prev, detail]);
        window.scrollTo?.({ top: 0 });
      }
    },
    [drillMap]
  );

  // LOB quality pages — e.g. lob-medicare, lob-medicaid, lob-ca-medical, lob-commercial
  const lobMatch = activePage.startsWith('lob-')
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

  /* -- Drill-through detail view -- */
  if (drillDetail) {
    return <DrillThroughView detail={drillDetail} onBack={closeDrill} onSelectPatient={onSelectPatient} onRowDrill={handleRowDrill} />;
  }

  /* -- Main dashboard -- */
  return (
    <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', background: COLORS.bg }}>
      {/* -- Header -- */}
      <div
        style={{
          padding: '32px 40px 24px',
          background: COLORS.white,
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <div style={{ width: 6, height: 6, borderRadius: 3, background: '#7b8fa0' }} />
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: '#7b8fa0',
              fontFamily: FONTS.body,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            Live
          </span>
          <span
            style={{
              fontSize: 11,
              color: '#7b8fa0',
              fontFamily: FONTS.body,
              marginLeft: 4,
            }}
          >
            {marketLabel} · Last refreshed 4 min ago
          </span>
        </div>
        <h1
          data-testid="dashboard-title"
          style={{
            fontSize: 26,
            fontWeight: 800,
            color: COLORS.navy,
            fontFamily: FONTS.head,
            marginBottom: 4,
          }}
        >
          {data.greeting}
        </h1>
        <p style={{ fontSize: 14, color: COLORS.slateLight, fontFamily: FONTS.body }}>
          {data.subtitle}
        </p>
      </div>

      {/* -- Content -- */}
      <div style={{ padding: '28px 40px 60px', maxWidth: 1280 }}>
        {/* Alert Banners */}
        {data.alerts && data.alerts.length > 0 && (
          <AlertBanners alerts={data.alerts} delay={50} />
        )}

        {/* KPI Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 20,
            marginBottom: 28,
          }}
        >
          {data.kpis.map((kpi, i) => (
            <KpiCard
              key={`${activePage}-kpi-${i}`}
              {...kpi}
              delay={100 + i * 80}
              onClick={drillMap[`kpi-${i}`] ? () => openDrill(`kpi-${i}`) : undefined}
            />
          ))}
        </div>

        {/* Progress Bars */}
        {data.progressItems && data.progressItems.length > 0 && (
          <ProgressRow items={data.progressItems} delay={380} />
        )}

        {/* Charts Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 20,
            marginBottom: 28,
          }}
        >
          {data.charts.map((chart, i) => (
            <ChartCard
              key={`${activePage}-chart-${i}`}
              title={chart.title}
              delay={450 + i * 100}
              onClick={drillMap[`chart-${i}`] ? () => openDrill(`chart-${i}`) : undefined}
            >
              <RenderChart chart={chart} />
            </ChartCard>
          ))}
        </div>

        {/* Donut Charts */}
        {data.donuts && data.donuts.length > 0 && (
          <DonutRow donuts={data.donuts} delay={650} onDonutClick={
            data.donuts.some((_, i) => drillMap[`donut-${i}`])
              ? (i) => { if (drillMap[`donut-${i}`]) openDrill(`donut-${i}`); }
              : undefined
          } />
        )}

        {/* Activity Feed + Data Table side by side when both exist, or table full-width */}
        {data.activities && data.activities.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <DataTable
              key={`${activePage}-table`}
              {...data.table}
              delay={700}
              onRowClick={(rowIndex) => {
                if (drillMap[`table-${rowIndex}`]) {
                  openDrill(`table-${rowIndex}`);
                }
              }}
            />
            <ActivityFeed activities={data.activities} delay={750} />
          </div>
        ) : (
          <DataTable
            key={`${activePage}-table`}
            {...data.table}
            delay={700}
            onRowClick={(rowIndex) => {
              if (drillMap[`table-${rowIndex}`]) {
                openDrill(`table-${rowIndex}`);
              }
            }}
          />
        )}
      </div>
    </div>
  );
}
