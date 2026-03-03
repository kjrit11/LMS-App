import { useState, useCallback, useEffect, useMemo } from 'react';
import { Users } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { PERSONA_DASHBOARDS } from '@/config/dashboardData';
import { DRILL_DATA } from '@/config/drillThroughData';
import { NAV_PAGE_DATA } from '@/config/navPageData';
import { NAV_DRILL_DATA } from '@/config/navDrillData';
import { PATIENTS } from '@/config/patientData';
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

const RISK_COLORS: Record<string, { bg: string; text: string }> = {
  HIGH: { bg: '#fee2e2', text: '#dc2626' },
  MEDIUM: { bg: '#fef3c7', text: '#d97706' },
  LOW: { bg: '#d1fae5', text: '#059669' },
};

const PROGRAM_COLORS: Record<string, { bg: string; text: string }> = {
  CCM: { bg: '#dbeafe', text: '#2563eb' },
  BHI: { bg: '#ede9fe', text: '#7c3aed' },
  PCM: { bg: '#fce7f3', text: '#db2777' },
  TCM: { bg: '#fef3c7', text: '#d97706' },
  RPM: { bg: '#d1fae5', text: '#059669' },
  AWV: { bg: '#cffafe', text: '#0891b2' },
};

export default function Dashboard({ persona, activePage, onSelectPatient }: DashboardProps) {
  const [drillDetail, setDrillDetail] = useState<DrillDetail | null>(null);

  // Care coordinator's assigned patients (first 45)
  const isCmPage = activePage.startsWith('cm-');
  const isCareCoordinator = persona.id === 'care-coordinator';
  const showAssignedPatients = isCmPage && isCareCoordinator;
  const assignedPatients = useMemo(() => PATIENTS.slice(0, 45), []);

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

        {/* Assigned Patients — Care Management subcategory pages only */}
        {showAssignedPatients && (
          <div
            style={{
              marginTop: 28,
              background: COLORS.white,
              borderRadius: 14,
              border: `1px solid ${COLORS.border}`,
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '18px 24px 14px', borderBottom: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', gap: 10 }}>
              <Users style={{ width: 18, height: 18, color: COLORS.navy }} />
              <div>
                <h2 style={{ fontSize: 17, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 2 }}>
                  Assigned Patients
                </h2>
                <p style={{ fontSize: 12, color: COLORS.slateLight }}>
                  {assignedPatients.length} patients in your panel
                </p>
              </div>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Name', 'Risk Level', 'Programs', 'Conditions', 'Last Visit', 'Care Gaps'].map(h => (
                      <th
                        key={h}
                        style={{
                          padding: '10px 16px',
                          fontSize: 11,
                          fontWeight: 600,
                          color: COLORS.slateLight,
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                          textAlign: 'left',
                          background: COLORS.bg,
                          borderBottom: `1px solid ${COLORS.border}`,
                          fontFamily: FONTS.body,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {assignedPatients.map((pt) => {
                    const rc = RISK_COLORS[pt.riskLevel] || RISK_COLORS.LOW;
                    const activeConditions = pt.conditions.filter(c => c.status === 'Active');
                    const openGaps = pt.careGaps.filter(g => g.status === 'Open').length;
                    return (
                      <tr
                        key={pt.id}
                        style={{ borderBottom: `1px solid ${COLORS.borderLight}`, transition: 'background 0.1s' }}
                        onMouseEnter={e => { e.currentTarget.style.background = '#f8fafc'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        {/* Name */}
                        <td style={{ padding: '10px 16px' }}>
                          <button
                            onClick={() => onSelectPatient?.(pt)}
                            style={{
                              background: 'none', border: 'none', padding: 0, cursor: 'pointer',
                              fontSize: 13, fontWeight: 600, color: '#334155', fontFamily: FONTS.body,
                            }}
                            onMouseEnter={e => { e.currentTarget.style.textDecoration = 'underline'; }}
                            onMouseLeave={e => { e.currentTarget.style.textDecoration = 'none'; }}
                          >
                            {pt.firstName} {pt.lastName}
                          </button>
                        </td>
                        {/* Risk Level */}
                        <td style={{ padding: '10px 16px' }}>
                          <span style={{
                            display: 'inline-block', padding: '2px 10px', borderRadius: 20,
                            background: rc.bg, fontSize: 11, fontWeight: 600, color: rc.text,
                          }}>
                            {pt.riskLevel}
                          </span>
                        </td>
                        {/* Programs */}
                        <td style={{ padding: '10px 16px' }}>
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            {pt.programs.map(prog => {
                              const pgc = PROGRAM_COLORS[prog] || { bg: '#f1f5f9', text: '#64748b' };
                              return (
                                <span key={prog} style={{
                                  display: 'inline-block', padding: '1px 8px', borderRadius: 20,
                                  background: pgc.bg, fontSize: 10, fontWeight: 600, color: pgc.text,
                                }}>
                                  {prog}
                                </span>
                              );
                            })}
                          </div>
                        </td>
                        {/* Conditions */}
                        <td style={{ padding: '10px 16px', fontSize: 12, color: COLORS.slate }}>
                          {activeConditions.length > 0
                            ? activeConditions.slice(0, 3).map(c => c.name).join(', ') + (activeConditions.length > 3 ? ` +${activeConditions.length - 3}` : '')
                            : '—'}
                        </td>
                        {/* Last Visit */}
                        <td style={{ padding: '10px 16px', fontSize: 13, color: COLORS.slate }}>
                          {pt.lastVisit}
                        </td>
                        {/* Care Gaps */}
                        <td style={{ padding: '10px 16px' }}>
                          <span style={{
                            fontSize: 13,
                            fontWeight: openGaps > 0 ? 600 : 400,
                            color: openGaps > 2 ? '#dc2626' : openGaps > 0 ? '#d97706' : COLORS.slate,
                          }}>
                            {openGaps}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
