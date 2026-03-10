import { useState, useMemo } from 'react';
import {
  ArrowRightLeft, AlertTriangle, Clock, CheckCircle2,
  Calendar, Building2, Activity, ArrowLeft, PartyPopper, Stethoscope,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import { StatusBadge } from './shared/CMStatusBadge';
import { CMPatientList, CMPatientHeader } from './shared/CMPatientList';
import type { PatientRow, PatientListColumn } from './shared/CMPatientList';
import type { CMTransition } from '@/types';
import KpiCard from '@/components/KpiCard';
import { ChartCard, RenderChart } from '@/components/ChartCard';
import { getTransitionsCharts } from '@/config/cmChartData';

/* ═══════════════════════════════════════════════════════════════
   READMISSION RISK CONFIG
   ═══════════════════════════════════════════════════════════════ */
const RISK_COLORS: Record<string, { bg: string; text: string }> = {
  High:   { bg: '#fde0dc', text: '#c43a2e' },
  Medium: { bg: '#fdf0cc', text: '#c08a20' },
  Low:    { bg: '#d0f0ed', text: '#086e62' },
};

function ReadmissionRiskBadge({ risk }: { risk: CMTransition['readmissionRisk'] }) {
  const c = RISK_COLORS[risk] || RISK_COLORS.Low;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 10px', borderRadius: 20, background: c.bg, fontSize: 11, fontWeight: 700, color: c.text, fontFamily: FONTS.body, whiteSpace: 'nowrap' }}>
      <AlertTriangle style={{ width: 10, height: 10 }} />
      {risk} Risk
    </span>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DAYS-SINCE-DISCHARGE COLOR
   ═══════════════════════════════════════════════════════════════ */
function daysColor(days: number): string {
  if (days > 14) return COLORS.rose;
  if (days > 7) return COLORS.amber;
  return COLORS.emerald;
}

/* ═══════════════════════════════════════════════════════════════
   TRANSITIONS OF CARE — dashboard / drill / detail
   ═══════════════════════════════════════════════════════════════ */
export default function TransitionsOfCare({
  onSelectPatient,
}: {
  onSelectPatient?: (memberId: string) => void;
}) {
  const { state, dispatch } = useCMData();
  const [viewMode, setViewMode] = useState<'dashboard' | 'drill' | 'detail'>('dashboard');
  const [drillFilter, setDrillFilter] = useState<string | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  /* ---------- Only patients with transitions ---------- */
  const patientsWithTransitions = useMemo(() =>
    state.patients.filter(d => d.transitions.length > 0),
  [state.patients]);

  /* ---------- KPI computations ---------- */
  const kpiValues = useMemo(() => {
    const allTrans = patientsWithTransitions.flatMap(d => d.transitions);
    const activeTrans = allTrans.filter(t => t.status === 'Active').length;
    const highRisk = allTrans.filter(t => t.readmissionRisk === 'High').length;
    const overdue = allTrans.filter(t => t.status === 'Overdue').length;
    const totalDays = allTrans.reduce((s, t) => s + t.daysSinceDischarge, 0);
    const avgDays = allTrans.length > 0 ? Math.round(totalDays / allTrans.length) : 0;
    return { activeTrans, highRisk, overdue, avgDays };
  }, [patientsWithTransitions]);

  /* ---------- chart data ---------- */
  const { chart1, chart2 } = useMemo(() => getTransitionsCharts(), []);

  /* ---------- all rows (for drill-through) ---------- */
  const allRows: PatientRow[] = useMemo(() =>
    patientsWithTransitions.map(d => {
      const active = d.transitions.filter(t => t.status === 'Active').length;
      const mostRecent = [...d.transitions].sort((a, b) => a.daysSinceDischarge - b.daysSinceDischarge)[0];
      const daysSince = mostRecent?.daysSinceDischarge ?? 0;
      const highestRisk = d.transitions.some(t => t.readmissionRisk === 'High') ? 'High'
        : d.transitions.some(t => t.readmissionRisk === 'Medium') ? 'Medium' : 'Low';
      const totalChecklist = d.transitions.flatMap(t => t.followUpChecklist).length;
      const completedChecklist = d.transitions.flatMap(t => t.followUpChecklist).filter(c => c.completed).length;
      const checklistPct = totalChecklist > 0 ? Math.round((completedChecklist / totalChecklist) * 100) : 0;
      return {
        patient: d.patient,
        stats: {
          active,
          daysSince,
          readmissionRisk: highestRisk,
          checklistPct: `${checklistPct}%`,
        },
      };
    }),
  [patientsWithTransitions]);

  /* ---------- drill columns ---------- */
  const drillColumns: PatientListColumn[] = [
    { label: 'Active Transitions', key: 'active' },
    {
      label: 'Days Since DC', key: 'daysSince',
      render: (v) => (
        <span style={{ fontWeight: 700, color: daysColor(Number(v)) }}>{v}d</span>
      ),
    },
    {
      label: 'Readmission Risk', key: 'readmissionRisk',
      render: (v) => {
        const c = RISK_COLORS[String(v)] || RISK_COLORS.Low;
        return <span style={{ fontWeight: 700, color: c.text, background: c.bg, padding: '2px 8px', borderRadius: 12, fontSize: 11 }}>{v}</span>;
      },
    },
    { label: 'Checklist %', key: 'checklistPct' },
  ];

  /* ---------- filtered rows for drill ---------- */
  const filteredRows = useMemo(() => {
    if (!drillFilter) return allRows;
    switch (drillFilter) {
      case 'active': {
        const ids = new Set(
          patientsWithTransitions
            .filter(d => d.transitions.some(t => t.status === 'Active'))
            .map(d => d.patient.id)
        );
        return allRows.filter(r => ids.has(r.patient.id));
      }
      case 'high-risk': {
        const ids = new Set(
          patientsWithTransitions
            .filter(d => d.transitions.some(t => t.readmissionRisk === 'High'))
            .map(d => d.patient.id)
        );
        return allRows.filter(r => ids.has(r.patient.id));
      }
      case 'overdue': {
        const ids = new Set(
          patientsWithTransitions
            .filter(d => d.transitions.some(t => t.status === 'Overdue'))
            .map(d => d.patient.id)
        );
        return allRows.filter(r => ids.has(r.patient.id));
      }
      case 'all':
        return allRows;
      default:
        return allRows;
    }
  }, [drillFilter, allRows, patientsWithTransitions]);

  /* ---------- drill label ---------- */
  const drillLabel = useMemo(() => {
    switch (drillFilter) {
      case 'active': return 'Active Transitions';
      case 'high-risk': return 'High Readmission Risk';
      case 'overdue': return 'Overdue Follow-ups';
      case 'all': return 'All Patients with Transitions';
      default: return '';
    }
  }, [drillFilter]);

  const memberCounts = useMemo(() => ({
    active: allRows.filter(r => Number(r.stats.active) > 0).length,
    highRisk: allRows.filter(r => r.stats.readmissionRisk === 'High').length,
    overdue: filteredRows.length,
  }), [allRows, filteredRows.length]);

  /* ---------- detail-view data ---------- */
  const detail = useMemo(() => {
    if (!selectedPatientId) return null;
    return patientsWithTransitions.find(d => d.patient.id === selectedPatientId) ?? null;
  }, [selectedPatientId, patientsWithTransitions]);

  const handleSelectFromDrill = (id: string) => {
    setSelectedPatientId(id);
    setViewMode('detail');
    onSelectPatient?.(id);
  };

  /* ═══════════════════════════════════════════════════════════════
     DETAIL VIEW
     ═══════════════════════════════════════════════════════════════ */
  const handleToggleChecklist = (transitionId: string, itemIndex: number, currentItems: CMTransition['followUpChecklist']) => {
    const updated = currentItems.map((item, i) =>
      i === itemIndex ? { ...item, completed: !item.completed } : item
    );
    dispatch({
      type: 'UPDATE_TRANSITION',
      memberId: selectedPatientId!,
      transitionId,
      updates: { followUpChecklist: updated },
    });
  };

  if (viewMode === 'detail' && detail) {
    const sorted = [...detail.transitions].sort((a, b) => {
      const order: Record<string, number> = { Overdue: 0, Active: 1, Completed: 2 };
      return (order[a.status] ?? 3) - (order[b.status] ?? 3);
    });

    return (
      <div style={{ fontFamily: FONTS.body }}>
        <CMPatientHeader
          patient={detail.patient}
          onBack={() => {
            setSelectedPatientId(null);
            setViewMode(drillFilter ? 'drill' : 'dashboard');
          }}
        />

        {sorted.map(tr => {
          const totalItems = tr.followUpChecklist.length;
          const completedItems = tr.followUpChecklist.filter(c => c.completed).length;
          const progressPct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

          return (
            <div key={tr.id} style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, marginBottom: 14, overflow: 'hidden' }}>
              {/* --- Card header --- */}
              <div style={{ padding: '12px 16px', borderBottom: `1px solid ${COLORS.borderLight}`, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <ArrowRightLeft style={{ width: 15, height: 15, color: COLORS.blue, flexShrink: 0 }} />
                <span style={{ fontWeight: 700, fontSize: 13, color: COLORS.navy, fontFamily: FONTS.head }}>{tr.transitionType}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Building2 style={{ width: 11, height: 11, color: COLORS.slateLight }} />
                  <span style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 500 }}>{tr.facility}</span>
                </div>
                <StatusBadge status={tr.status} />
                <div style={{ flex: 1 }} />
                <ReadmissionRiskBadge risk={tr.readmissionRisk} />
              </div>

              {/* --- Date bar --- */}
              <div style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', borderBottom: `1px solid ${COLORS.borderLight}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <DateBox label="Admit" date={tr.admitDate} />
                  <div style={{ width: 24, height: 1, background: COLORS.border }} />
                  <DateBox label="Discharge" date={tr.dischargeDate} />
                </div>
                <div style={{ flex: 1 }} />
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: daysColor(tr.daysSinceDischarge), fontFamily: FONTS.head, lineHeight: 1 }}>
                    {tr.daysSinceDischarge}
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', marginTop: 2 }}>Days Since Discharge</div>
                </div>
              </div>

              {/* --- Day counter warning banner --- */}
              {tr.daysSinceDischarge > 7 && tr.status !== 'Completed' && (
                <div style={{
                  margin: '0 16px 8px', padding: '6px 10px', borderRadius: 6,
                  background: tr.daysSinceDischarge > 14 ? '#fde0dc' : '#fdf0cc',
                  border: `1px solid ${tr.daysSinceDischarge > 14 ? '#fca5a5' : '#f5d87a'}`,
                  display: 'flex', alignItems: 'center', gap: 6,
                  marginTop: 8,
                }}>
                  <AlertTriangle style={{ width: 12, height: 12, color: tr.daysSinceDischarge > 14 ? COLORS.rose : COLORS.amber }} />
                  <span style={{ fontSize: 11, fontWeight: 600, color: tr.daysSinceDischarge > 14 ? '#991b1b' : '#92400e' }}>
                    {tr.daysSinceDischarge > 14 ? 'Critical: Over 14 days since discharge' : 'Warning: Over 7 days since discharge'}
                  </span>
                </div>
              )}

              {/* --- Follow-up checklist --- */}
              <div style={{ padding: '10px 16px' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <CheckCircle2 style={{ width: 11, height: 11 }} /> Follow-up Checklist ({completedItems}/{totalItems})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {tr.followUpChecklist.map((item, i) => (
                    <div
                      key={i}
                      onClick={() => handleToggleChecklist(tr.id, i, tr.followUpChecklist)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px',
                        cursor: 'pointer', borderRadius: 6,
                        transition: 'background 0.1s',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = COLORS.bg)}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      {item.completed ? (
                        <CheckCircle2 style={{ width: 16, height: 16, color: COLORS.emerald, flexShrink: 0 }} />
                      ) : (
                        <div style={{
                          width: 16, height: 16, borderRadius: 8,
                          border: `2px solid ${COLORS.border}`, flexShrink: 0,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }} />
                      )}
                      <span style={{
                        fontSize: 12, fontWeight: 500,
                        color: item.completed ? COLORS.slateLight : COLORS.navy,
                        textDecoration: item.completed ? 'line-through' : 'none',
                        flex: 1,
                      }}>
                        {item.item}
                      </span>
                      {item.completed && (
                        <span style={{ fontSize: 11, color: COLORS.slateLight }}>
                          Done
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* --- Checklist progress bar --- */}
              <div style={{ padding: '8px 16px 12px', borderTop: `1px solid ${COLORS.borderLight}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#e2e8f0', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%', borderRadius: 3,
                      background: progressPct === 100 ? COLORS.emerald : progressPct >= 50 ? COLORS.blue : COLORS.amber,
                      width: `${progressPct}%`, transition: 'width 0.3s',
                    }} />
                  </div>
                  <span style={{
                    fontSize: 11, fontWeight: 700, minWidth: 32, textAlign: 'right',
                    color: progressPct === 100 ? COLORS.emerald : progressPct >= 50 ? COLORS.blue : COLORS.amber,
                  }}>
                    {progressPct}%
                  </span>
                </div>
              </div>

              {/* --- Transition Completed banner --- */}
              {progressPct === 100 && (
                <div style={{
                  margin: '0 16px 12px', padding: '12px 16px', borderRadius: 8,
                  background: 'linear-gradient(135deg, #d0f0ed, #a7f3d0)',
                  border: '1px solid #6ee7b7',
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <PartyPopper style={{ width: 20, height: 20, color: '#0a8a7a' }} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#065f46', fontFamily: FONTS.head }}>
                      Transition Completed!
                    </div>
                    <div style={{ fontSize: 11, color: '#08776a' }}>
                      All follow-up tasks have been completed for this transition.
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DRILL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'drill') {
    return (
      <div style={{ fontFamily: FONTS.body }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <button
            onClick={() => { setViewMode('dashboard'); setDrillFilter(null); }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '6px 14px', borderRadius: 8,
              border: `1px solid ${COLORS.border}`, background: COLORS.white,
              color: COLORS.navy, fontSize: 13, fontWeight: 600,
              cursor: 'pointer', fontFamily: FONTS.body,
            }}
          >
            <ArrowLeft style={{ width: 14, height: 14 }} /> Back
          </button>
          <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
            Showing: {drillLabel}
          </span>
          <span style={{ fontSize: 12, color: COLORS.slateLight }}>{filteredRows.length} patients</span>
        </div>
        <CMPatientList
          data={filteredRows}
          columns={drillColumns}
          kpis={[]}
          onSelect={handleSelectFromDrill}
        />
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DASHBOARD VIEW
     ═══════════════════════════════════════════════════════════════ */
  return (
    <div style={{ fontFamily: FONTS.body }}>
      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 24 }}>
        <KpiCard
          label="Members in Transition"
          value={String(memberCounts.active)}
          prev="18"
          icon={ArrowRightLeft}
          trend="up"
          suffix=""
          color={COLORS.blue}
          delay={0}
          onClick={() => { setDrillFilter('active'); setViewMode('drill'); }}
        />
        <KpiCard
          label="High Readmission Risk"
          value={String(memberCounts.highRisk)}
          prev="8"
          icon={AlertTriangle}
          trend="down"
          suffix=""
          color={COLORS.rose}
          delay={100}
          onClick={() => { setDrillFilter('high-risk'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Members Overdue Follow-up"
          value={String(memberCounts.overdue)}
          prev="6"
          icon={Clock}
          trend="down"
          suffix=""
          color={COLORS.amber}
          delay={200}
          onClick={() => { setDrillFilter('overdue'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Avg Days Since DC"
          value={String(kpiValues.avgDays)}
          prev="9"
          icon={Activity}
          trend="up"
          suffix=""
          color={COLORS.slate}
          delay={300}
        />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        <ChartCard title={chart1.title} delay={300}>
          <RenderChart chart={chart1} />
        </ChartCard>
        <ChartCard title={chart2.title} delay={400}>
          <RenderChart chart={chart2} />
        </ChartCard>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════════ */
function DateBox({ label, date }: { label: string; date: string }) {
  return (
    <div style={{ background: COLORS.bg, borderRadius: 6, padding: '5px 10px', textAlign: 'center', minWidth: 90 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.3px', marginBottom: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
        <Calendar style={{ width: 9, height: 9 }} /> {label}
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy }}>{date}</div>
    </div>
  );
}
