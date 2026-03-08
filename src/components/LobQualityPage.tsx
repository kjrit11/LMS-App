import { useState, useCallback, useEffect, useMemo } from 'react';
import { LayoutGrid, FileText, ChevronLeft } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { LOB_CONFIG, type LobId } from '@/config/navigation';
import { LOB_OVERVIEW_DATA } from '@/config/_lob_overview_data';
import { NAV_PAGE_DATA } from '@/config/navPageData';
import { NAV_DRILL_DATA } from '@/config/navDrillData';
import { useAppConfig } from '@/config/AppConfigContext';
import { QUALITY_MODULE_HEADER } from '@/config/qualityModuleConfig';
import KpiCard from './KpiCard';
import { ChartCard, RenderChart } from './ChartCard';
import DataTable from './DataTable';
import DrillThroughView from './DrillThroughView';
import { ProgressRow, AlertBanners, DonutRow } from './DashboardWidgets';
import type { Patient } from '@/config/patientData';
import type { Persona, DrillDetail, DashboardData, QualityGroup } from '@/types';
import type { ComponentType } from 'react';

/* ═══════════════════════════════════════════════════════════════
   LOB QUALITY PAGE — Tab-based quality program viewer
   ═══════════════════════════════════════════════════════════════ */

interface LobQualityPageProps {
  lobId: LobId;
  persona: Persona;
  onNavigate: (page: string) => void;
  onSelectPatient?: (p: Patient) => void;
}

interface TabDef {
  id: string;
  label: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
}

export default function LobQualityPage({ lobId, persona, onNavigate, onSelectPatient }: LobQualityPageProps) {
  const { qualityGroups } = useAppConfig();
  const lob = LOB_CONFIG.find((l) => l.id === lobId)!;

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedProgram, setSelectedProgram] = useState<string | null>(null);
  const [drillStack, setDrillStack] = useState<DrillDetail[]>([]);

  // Reset when LOB changes
  useEffect(() => {
    setActiveTab('overview');
    setSelectedProgram(null);
    setDrillStack([]);
  }, [lobId]);

  // Reset program selection when tab changes
  useEffect(() => {
    setSelectedProgram(null);
    setDrillStack([]);
  }, [activeTab]);

  useEffect(() => {
    document.title = `${QUALITY_MODULE_HEADER.title} | CareIntelligence`;
  }, []);

  /* ── Filter quality groups for this LOB + persona ── */
  const visibleGroups: QualityGroup[] = useMemo(() => {
    const personaProgIds = persona.qualityPrograms;
    return qualityGroups
      .filter((g) => g.id.startsWith(lob.groupPrefix))
      .map((g) => ({
        ...g,
        programs: g.programs.filter((p) => personaProgIds.includes(p.id)),
      }))
      .filter((g) => g.programs.length > 0);
  }, [qualityGroups, lob.groupPrefix, persona.qualityPrograms]);

  /* ── Build tab list ── */
  const tabs: TabDef[] = useMemo(() => {
    const stripPrefixes = ['Medicare ', 'Medicaid ', 'Medi-Cal ', 'CA ', 'Commercial ', 'MA '];
    return [
      { id: 'overview', label: 'Overview', icon: LayoutGrid },
      ...visibleGroups.map((g) => {
        let label = g.label;
        for (const prefix of stripPrefixes) {
          if (label.startsWith(prefix)) {
            label = label.slice(prefix.length);
            break;
          }
        }
        return { id: g.id, label, icon: g.icon };
      }),
    ];
  }, [visibleGroups]);

  /* ── Drill-through helpers ── */
  const drillDetail = drillStack.length > 0 ? drillStack[drillStack.length - 1] : null;

  const openDrill = useCallback(
    (key: string) => {
      const programId = selectedProgram;
      if (!programId) return;
      const drillMap = NAV_DRILL_DATA[programId] || {};
      const detail = drillMap[key];
      if (detail && detail.breakdownTable) {
        setDrillStack(prev => [...prev, detail]);
        window.scrollTo?.({ top: 0 });
      }
    },
    [selectedProgram],
  );

  const closeDrill = useCallback(() => {
    setDrillStack(prev => prev.slice(0, -1));
    window.scrollTo?.({ top: 0 });
  }, []);

  const handleRowDrill = useCallback(
    (rowIndex: number) => {
      const programId = selectedProgram;
      if (!programId) return;
      const drillMap = NAV_DRILL_DATA[programId] || {};
      const detail = drillMap[`table-${rowIndex}`];
      if (detail && detail.breakdownTable) {
        setDrillStack(prev => [...prev, detail]);
        window.scrollTo?.({ top: 0 });
      }
    },
    [selectedProgram],
  );

  /* ── Render helpers ── */
  const LobIcon = lob.icon;

  const renderDashboard = (data: DashboardData, pageKey: string, drillMap: Record<string, DrillDetail>) => (
    <div style={{ padding: '28px 40px 60px', maxWidth: 1280 }}>
      {/* Alert Banners */}
      {data.alerts && data.alerts.length > 0 && (
        <AlertBanners alerts={data.alerts} delay={50} />
      )}

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20, marginBottom: 28 }}>
        {data.kpis.map((kpi, i) => (
          <KpiCard
            key={`${pageKey}-kpi-${i}`}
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
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28 }}>
        {data.charts.map((chart, i) => (
          <ChartCard
            key={`${pageKey}-chart-${i}`}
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
        <DonutRow donuts={data.donuts} delay={650} />
      )}

      {/* Data Table */}
      <DataTable
        key={`${pageKey}-table`}
        {...data.table}
        delay={700}
        onRowClick={(rowIndex) => {
          if (drillMap[`table-${rowIndex}`]) {
            openDrill(`table-${rowIndex}`);
          }
        }}
      />
    </div>
  );

  /* ── Overview Tab ── */
  const renderOverview = () => {
    const data = LOB_OVERVIEW_DATA[lobId];
    if (!data) {
      return <div style={{ padding: 40, color: COLORS.slateLight }}>Overview data not configured.</div>;
    }
    return renderDashboard(data, `lob-overview-${lobId}`, {});
  };

  /* ── Quality Group Tab — program selector ── */
  const renderGroupPrograms = (group: QualityGroup) => {
    const GroupIcon = group.icon;
    return (
      <div style={{ padding: '28px 40px 60px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: COLORS.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <GroupIcon style={{ width: 20, height: 20, color: COLORS.navy }} />
          </div>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
              {group.label}
            </h2>
            <p style={{ fontSize: 13, color: COLORS.slateLight, margin: 0 }}>
              {group.programs.length} program{group.programs.length !== 1 ? 's' : ''} available
            </p>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280, 1fr))',
          gap: 16,
        }}>
          {group.programs.map((prog) => (
            <button
              key={prog.id}
              onClick={() => setSelectedProgram(prog.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '20px 24px', border: `1px solid ${COLORS.border}`,
                borderRadius: 12, background: COLORS.white,
                cursor: 'pointer', textAlign: 'left',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = lob.color;
                (e.currentTarget as HTMLButtonElement).style.boxShadow = `0 2px 8px ${lob.color}20`;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.borderColor = COLORS.border;
                (e.currentTarget as HTMLButtonElement).style.boxShadow = 'none';
              }}
            >
              <div style={{
                width: 36, height: 36, borderRadius: 8,
                background: lob.colorLight, display: 'flex',
                alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <FileText size={16} style={{ color: lob.color }} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.body }}>
                  {prog.label}
                </div>
                <div style={{ fontSize: 12, color: COLORS.slateLight, marginTop: 2 }}>
                  View dashboard →
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  };

  /* ── Program Dashboard (within a group tab) ── */
  const renderProgramDashboard = () => {
    if (!selectedProgram) return null;
    const data = NAV_PAGE_DATA[selectedProgram];
    if (!data) {
      return <div style={{ padding: 40, color: COLORS.slateLight }}>Dashboard data not configured for this program.</div>;
    }

    const drillMap = NAV_DRILL_DATA[selectedProgram] || {};

    // If drill-through is active, show it
    if (drillDetail) {
      return <DrillThroughView detail={drillDetail} onBack={closeDrill} onSelectPatient={onSelectPatient} onRowDrill={handleRowDrill} />;
    }

    return (
      <div>
        {/* Back button */}
        <div style={{ padding: '16px 40px 0' }}>
          <button
            onClick={() => { setSelectedProgram(null); setDrillStack([]); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 13, fontWeight: 600, color: COLORS.slateLight,
              fontFamily: FONTS.body, padding: 0,
            }}
          >
            <ChevronLeft size={16} /> Back
          </button>
        </div>

        {/* Dashboard header */}
        <div style={{ padding: '12px 40px 0' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 4 }}>
            {data.greeting}
          </h2>
          <p style={{ fontSize: 13, color: COLORS.slateLight, fontFamily: FONTS.body }}>
            {data.subtitle}
          </p>
        </div>

        {renderDashboard(data, selectedProgram, drillMap)}
      </div>
    );
  };

  /* ── Tab content routing ── */
  const renderTabContent = () => {
    if (activeTab === 'overview') {
      return renderOverview();
    }

    const group = visibleGroups.find((g) => g.id === activeTab);
    if (!group) return null;

    if (selectedProgram) {
      return renderProgramDashboard();
    }

    return renderGroupPrograms(group);
  };

  /* ═══ MAIN RENDER ═══ */
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: COLORS.bg }}>
      {/* Header */}
      <div style={{ padding: '20px 40px 0', background: COLORS.white, flexShrink: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          animation: 'fadeSlideUp 0.5s ease 0ms both',
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: lob.colorLight, display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <LobIcon style={{ width: 20, height: 20, color: lob.color }} />
          </div>
          <div>
            <h1 data-testid="quality-header-title" style={{ fontSize: 24, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
              {QUALITY_MODULE_HEADER.title}
            </h1>
            <p data-testid="quality-header-subtitle" style={{ fontSize: 13, color: COLORS.slateLight, fontFamily: FONTS.body, margin: 0 }}>
              {QUALITY_MODULE_HEADER.subtitle}
            </p>
            <p data-testid="quality-header-context-chip" style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, margin: '4px 0 0' }}>
              Context: {lob.label}
            </p>
          </div>
        </div>

        {/* Tab Bar */}
        <div style={{
          display: 'flex', gap: 0, borderBottom: `2px solid ${COLORS.border}`,
          marginTop: 16, animation: 'fadeSlideUp 0.5s ease 80ms both',
          overflowX: 'auto',
        }}>
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '10px 18px', border: 'none', cursor: 'pointer',
                  background: 'transparent', fontFamily: FONTS.body,
                  fontSize: 12, fontWeight: active ? 700 : 500,
                  color: active ? COLORS.navy : COLORS.slateLight,
                  borderBottom: active ? `2px solid ${COLORS.navy}` : '2px solid transparent',
                  marginBottom: -2, transition: 'all 0.2s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                <Icon style={{ width: 14, height: 14 }} /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content — scrollable */}
      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {renderTabContent()}
      </div>
    </div>
  );
}
