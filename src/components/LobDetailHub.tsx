import { useState, useCallback, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { LOB_CONFIG, type LobId } from '@/config/navigation';
import { useAppConfig } from '@/config/AppConfigContext';
import { NAV_PAGE_DATA } from '@/config/navPageData';
import { NAV_DRILL_DATA } from '@/config/navDrillData';
import KpiCard from './KpiCard';
import { ChartCard, RenderChart } from './ChartCard';
import DataTable from './DataTable';
import DrillThroughView from './DrillThroughView';
import { ProgressRow, AlertBanners, DonutRow } from './DashboardWidgets';
import type { Patient } from '@/config/patientData';
import type { Persona, QualityGroup, DrillDetail, DashboardData } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   LOB DETAIL HUB — Tabbed Quality Program Dashboard
   Shows sub-program categories as horizontal tabs and renders
   individual program dashboards inline.
   ═══════════════════════════════════════════════════════════════ */

interface LobDetailHubProps {
  lobId: LobId;
  persona: Persona;
  onNavigate: (page: string) => void;
  onSelectPatient?: (p: Patient) => void;
}

export default function LobDetailHub({ lobId, persona, onNavigate, onSelectPatient }: LobDetailHubProps) {
  const { qualityGroups } = useAppConfig();
  const lob = LOB_CONFIG.find((l) => l.id === lobId);

  if (!lob) return null;

  const personaProgIds = persona.qualityPrograms;
  const visibleGroups: (QualityGroup & { programs: { id: string; label: string }[] })[] = qualityGroups
    .map((g) => ({
      ...g,
      programs: g.programs.filter((p) => personaProgIds.includes(p.id)),
    }))
    .filter((g) => g.programs.length > 0 && g.id.startsWith(lob.groupPrefix));

  const [activeGroupIdx, setActiveGroupIdx] = useState(0);
  const [activeProgramId, setActiveProgramId] = useState<string | null>(null);
  const [drillDetail, setDrillDetail] = useState<DrillDetail | null>(null);

  const currentGroup = visibleGroups[activeGroupIdx] ?? null;

  // Default to first program when group changes
  useEffect(() => {
    if (currentGroup?.programs.length) {
      setActiveProgramId(currentGroup.programs[0].id);
    }
    setDrillDetail(null);
  }, [activeGroupIdx, currentGroup?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reset when LOB changes
  useEffect(() => {
    setActiveGroupIdx(0);
    setDrillDetail(null);
  }, [lobId]);

  const programData: DashboardData | undefined = activeProgramId
    ? NAV_PAGE_DATA[activeProgramId]
    : undefined;

  const drillMap: Record<string, DrillDetail> = activeProgramId
    ? (NAV_DRILL_DATA[activeProgramId] || {})
    : {};

  const openDrill = useCallback(
    (key: string) => {
      const detail = drillMap?.[key];
      if (detail?.breakdownTable) {
        setDrillDetail(detail);
        window.scrollTo?.({ top: 0 });
      }
    },
    [drillMap],
  );

  const Icon = lob.icon;
  const totalPrograms = visibleGroups.reduce((s, g) => s + g.programs.length, 0);

  /* ── Drill-through overlay ── */
  if (drillDetail) {
    return (
      <DrillThroughView
        detail={drillDetail}
        onBack={() => setDrillDetail(null)}
        onSelectPatient={onSelectPatient}
      />
    );
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', background: COLORS.bg }}>
      {/* ═══ HEADER ═══ */}
      <div
        style={{
          padding: '24px 40px 0',
          background: COLORS.white,
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        {/* Back button */}
        <button
          onClick={() => onNavigate('quality-programs')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '5px 12px 5px 8px',
            border: `1px solid ${COLORS.border}`,
            borderRadius: 8,
            background: COLORS.white,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
            color: COLORS.slateLight,
            fontFamily: FONTS.body,
            marginBottom: 16,
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#7b8fa0';
            e.currentTarget.style.color = COLORS.navy;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = COLORS.border;
            e.currentTarget.style.color = COLORS.slateLight;
          }}
        >
          <ArrowLeft style={{ width: 14, height: 14 }} />
          All Quality Programs
        </button>

        {/* LOB title row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: '#eef2f5',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon style={{ width: 22, height: 22, color: '#7b8fa0' }} />
          </div>
          <div>
            <h1
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                marginBottom: 2,
              }}
            >
              {lob.label}
            </h1>
            <p style={{ fontSize: 14, color: COLORS.slateLight, fontFamily: FONTS.body }}>
              {visibleGroups.length} {visibleGroups.length === 1 ? 'category' : 'categories'} &middot;{' '}
              {totalPrograms} programs
            </p>
          </div>
        </div>

        {/* ═══ CATEGORY TAB BAR ═══ */}
        <div
          style={{
            display: 'flex',
            gap: 0,
            overflowX: 'auto',
            marginLeft: -4,
            marginRight: -4,
            scrollbarWidth: 'none',
          }}
        >
          {visibleGroups.map((group, idx) => {
            const GroupIcon = group.icon;
            const isActive = idx === activeGroupIdx;
            return (
              <button
                key={group.id}
                onClick={() => setActiveGroupIdx(idx)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '10px 16px',
                  border: 'none',
                  borderBottom: isActive
                    ? `2px solid ${lob.color}`
                    : '2px solid transparent',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? lob.color : COLORS.slateLight,
                  fontFamily: FONTS.body,
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = COLORS.navy;
                    e.currentTarget.style.borderBottomColor = '#b8c4ce';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.color = COLORS.slateLight;
                    e.currentTarget.style.borderBottomColor = 'transparent';
                  }
                }}
              >
                <GroupIcon
                  style={{
                    width: 14,
                    height: 14,
                    opacity: isActive ? 1 : 0.6,
                    flexShrink: 0,
                  }}
                />
                {group.label.replace(lob.label + ' ', '').replace('Medicare ', '').replace('Medicaid ', '').replace('Commercial ', '').replace('CA ', '').replace('Medi-Cal ', '')}
              </button>
            );
          })}
        </div>
      </div>

      {/* ═══ CONTENT AREA ═══ */}
      <div style={{ padding: '24px 40px 60px', maxWidth: 1280 }}>
        {/* Program pills — sub-programs within the selected category */}
        {currentGroup && currentGroup.programs.length > 1 && (
          <div
            style={{
              display: 'flex',
              gap: 8,
              marginBottom: 24,
              flexWrap: 'wrap',
            }}
          >
            {currentGroup.programs.map((prog) => {
              const isSelected = prog.id === activeProgramId;
              return (
                <button
                  key={prog.id}
                  onClick={() => {
                    setActiveProgramId(prog.id);
                    setDrillDetail(null);
                  }}
                  style={{
                    padding: '6px 16px',
                    borderRadius: 20,
                    border: `1px solid ${isSelected ? lob.color : COLORS.border}`,
                    background: isSelected ? lob.color + '10' : COLORS.white,
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: isSelected ? 600 : 500,
                    color: isSelected ? lob.color : COLORS.slate,
                    fontFamily: FONTS.body,
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = lob.color + '60';
                      e.currentTarget.style.background = lob.color + '08';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.borderColor = COLORS.border;
                      e.currentTarget.style.background = COLORS.white;
                    }
                  }}
                >
                  {prog.label}
                </button>
              );
            })}
          </div>
        )}

        {/* ── Dashboard content for the selected program ── */}
        {programData ? (
          <ProgramDashboardContent
            key={activeProgramId}
            data={programData}
            drillMap={drillMap}
            openDrill={openDrill}
            activeProgramId={activeProgramId ?? ''}
          />
        ) : (
          <div
            style={{
              padding: 40,
              textAlign: 'center',
              color: COLORS.slateLight,
              fontFamily: FONTS.body,
            }}
          >
            <p style={{ fontSize: 14 }}>Dashboard data not configured for this program.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PROGRAM DASHBOARD CONTENT — renders KPIs, charts, tables
   for a single quality program within the tabbed view.
   ═══════════════════════════════════════════════════════════════ */

interface ProgramDashboardContentProps {
  data: DashboardData;
  drillMap: Record<string, DrillDetail>;
  openDrill: (key: string) => void;
  activeProgramId: string;
}

function ProgramDashboardContent({ data, drillMap, openDrill, activeProgramId }: ProgramDashboardContentProps) {
  return (
    <>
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
            key={`${activeProgramId}-kpi-${i}`}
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
            key={`${activeProgramId}-chart-${i}`}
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
        <DonutRow
          donuts={data.donuts}
          delay={650}
          onDonutClick={
            data.donuts.some((_, i) => drillMap[`donut-${i}`])
              ? (i) => {
                  if (drillMap[`donut-${i}`]) openDrill(`donut-${i}`);
                }
              : undefined
          }
        />
      )}

      {/* Data Table */}
      <DataTable
        key={`${activeProgramId}-table`}
        {...data.table}
        delay={700}
        onRowClick={(rowIndex) => {
          if (drillMap[`table-${rowIndex}`]) {
            openDrill(`table-${rowIndex}`);
          }
        }}
      />
    </>
  );
}
