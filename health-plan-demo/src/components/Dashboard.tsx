import { useState, useCallback, useEffect } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import { PERSONA_DASHBOARDS } from '@/config/dashboardData';
import { DRILL_DATA } from '@/config/drillThroughData';
import { NAV_PAGE_DATA } from '@/config/navPageData';
import { NAV_DRILL_DATA } from '@/config/navDrillData';
import KpiCard from './KpiCard';
import { ChartCard, RenderChart } from './ChartCard';
import DataTable from './DataTable';
import DrillThroughView from './DrillThroughView';
import type { Patient } from '@/config/patientData';
import type { Persona, DrillDetail, DashboardData } from '@/types';

interface DashboardProps {
  persona: Persona;
  activePage: string;
  onSelectPatient?: (p: Patient) => void;
}

export default function Dashboard({ persona, activePage, onSelectPatient }: DashboardProps) {
  const [drillDetail, setDrillDetail] = useState<DrillDetail | null>(null);

  // Reset drill-through when persona or page changes
  useEffect(() => {
    setDrillDetail(null);
  }, [persona.id, activePage]);

  // Determine which data & drill map to use
  const isOverview = activePage === 'overview';
  const data: DashboardData | undefined = isOverview
    ? PERSONA_DASHBOARDS[persona.id]
    : NAV_PAGE_DATA[activePage];

  const drillMap: Record<string, DrillDetail> = isOverview
    ? (DRILL_DATA[persona.id] || {})
    : (NAV_DRILL_DATA[activePage] || {});

  const openDrill = useCallback(
    (key: string) => {
      const detail = drillMap?.[key];
      if (detail && detail.breakdownTable) {
        setDrillDetail(detail);
        window.scrollTo?.({ top: 0 });
      }
    },
    [drillMap]
  );

  const closeDrill = useCallback(() => {
    setDrillDetail(null);
  }, []);

  if (!data) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: COLORS.slateLight }}>Dashboard data not configured for this view.</p>
      </div>
    );
  }

  /* -- Drill-through detail view -- */
  if (drillDetail) {
    return <DrillThroughView detail={drillDetail} onBack={closeDrill} onSelectPatient={onSelectPatient} />;
  }

  /* -- Main dashboard -- */
  return (
    <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, background: COLORS.bg }}>
      {/* -- Header -- */}
      <div
        style={{
          padding: '32px 40px 24px',
          background: COLORS.white,
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <div style={{ width: 6, height: 6, borderRadius: 3, background: '#94a3b8' }} />
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: '#94a3b8',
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
              color: '#94a3b8',
              fontFamily: FONTS.body,
              marginLeft: 4,
            }}
          >
            Payor Segment • Last refreshed 4 min ago
          </span>
        </div>
        <h1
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
        {/* KPI Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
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

        {/* Data Table */}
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
      </div>
    </div>
  );
}
