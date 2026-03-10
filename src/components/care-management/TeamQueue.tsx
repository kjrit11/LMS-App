import { useState, useMemo } from 'react';
import {
  Users, ListChecks, AlertTriangle, CheckCircle2,
  ArrowLeft, User, Activity, Bell, Repeat, BarChart3, Clock,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData, STAFF } from '@/context/CareManagementDataContext';
import { PATIENTS } from '@/config/patientData';
import type { Patient } from '@/config/patientData';
import { CMPatientList } from './shared/CMPatientList';
import type { PatientRow, PatientListColumn } from './shared/CMPatientList';
import KpiCard from '@/components/KpiCard';
import { ChartCard, RenderChart } from '@/components/ChartCard';
import { getTeamQueueCharts } from '@/config/cmChartData';

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════════ */
const PATIENT_MAP: Record<string, Patient> = {};
for (const p of PATIENTS) { PATIENT_MAP[p.id] = p; }

const CAPACITY_DOT: Record<string, string> = {
  green: '#0a8a7a',
  amber: '#f0a530',
  red: '#e85d4a',
};

const CAPACITY_LABEL: Record<string, string> = {
  green: 'Available',
  amber: 'Near Cap.',
  red: 'Over Cap.',
};

/* ═══════════════════════════════════════════════════════════════
   COMPONENT — Team Queue (dashboard / drill)
   ═══════════════════════════════════════════════════════════════ */
export default function TeamQueue({
  onSelectPatient,
}: {
  onSelectPatient?: (memberId: string) => void;
}) {
  const { state, dispatch, fullWorkQueue, teamWorkloads } = useCMData();
  const [viewMode, setViewMode] = useState<'dashboard' | 'drill'>('dashboard');
  const [drillFilter, setDrillFilter] = useState<string | null>(null);
  const [showPerformance, setShowPerformance] = useState(false);

  /* --- KPI values ---------------------------------------------------- */
  const teamMemberCount = STAFF.length;
  const totalOpen = fullWorkQueue.length;
  const overdueItems = useMemo(() => fullWorkQueue.filter(i => i.slaStatus === 'breached').length, [fullWorkQueue]);
  const avgSlaCompliance = useMemo(
    () => Math.round(teamWorkloads.reduce((sum, m) => sum + m.slaCompliance, 0) / teamWorkloads.length),
    [teamWorkloads],
  );

  /* --- charts -------------------------------------------------------- */
  const { chart1, chart2 } = useMemo(() => getTeamQueueCharts(), []);

  /* --- helper: group queue items by patient for a set of items -------- */
  const buildPatientRows = useMemo(() => {
    return (items: typeof fullWorkQueue): PatientRow[] => {
      const grouped: Record<string, typeof items> = {};
      for (const item of items) {
        if (!grouped[item.memberId]) grouped[item.memberId] = [];
        grouped[item.memberId].push(item);
      }

      return Object.entries(grouped).map(([memberId, patientItems]) => {
        const patient = PATIENT_MAP[memberId];
        if (!patient) return null;

        const totalItems = patientItems.length;
        const overdueCount = patientItems.filter(i => i.slaStatus === 'breached').length;
        const assignee = patientItems[0].assignee;

        return {
          patient,
          stats: { totalItems, overdue: overdueCount, assignee },
        };
      }).filter(Boolean) as PatientRow[];
    };
  }, [fullWorkQueue]);

  /* --- all patient rows (full team queue grouped by patient) --------- */
  const allRows: PatientRow[] = useMemo(() => buildPatientRows(fullWorkQueue), [buildPatientRows]);

  /* --- drill columns ------------------------------------------------- */
  const drillColumns: PatientListColumn[] = [
    { label: 'Total Items', key: 'totalItems' },
    {
      label: 'Overdue', key: 'overdue',
      render: (v) => (
        <span style={{ fontWeight: 700, color: Number(v) > 0 ? '#e85d4a' : COLORS.navy }}>{v}</span>
      ),
    },
    { label: 'Assignee', key: 'assignee' },
  ];

  /* --- filtered rows for drill --------------------------------------- */
  const filteredRows = useMemo(() => {
    if (!drillFilter) return allRows;
    if (drillFilter === 'all') return allRows;
    if (drillFilter === 'overdue') {
      const overduePatientIds = new Set(
        fullWorkQueue.filter(i => i.slaStatus === 'breached').map(i => i.memberId),
      );
      return allRows.filter(r => overduePatientIds.has(r.patient.id));
    }

    // Filter by team member name
    const memberItems = fullWorkQueue.filter(i => i.assignee === drillFilter);
    return buildPatientRows(memberItems);
  }, [allRows, drillFilter, buildPatientRows]);

  const drillLabel = useMemo(() => {
    if (!drillFilter) return '';
    if (drillFilter === 'all') return 'All Team Patients';
    if (drillFilter === 'overdue') return 'Patients with Overdue Items';
    return `${drillFilter}'s Patients`;
  }, [drillFilter]);

  const assignedPatientCount = allRows.length;
  const overduePatientCount = allRows.filter(r => Number(r.stats.overdue) > 0).length;

  /* ═══════════════════════════════════════════════════════════════
     DRILL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'drill' && drillFilter) {
    return (
      <div style={{ fontFamily: FONTS.body }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <button
            onClick={() => { setViewMode('dashboard'); setDrillFilter(null); }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '6px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
              background: COLORS.white, color: COLORS.navy, fontSize: 13, fontWeight: 600,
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
          onSelect={(id) => onSelectPatient?.(id)}
        />
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DASHBOARD VIEW
     ═══════════════════════════════════════════════════════════════ */
  return (
    <div style={{ fontFamily: FONTS.body }}>
      {/* KPI grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 24 }}>
        <KpiCard
          label="Team Members"
          value={String(teamMemberCount)}
          prev="8"
          icon={Users}
          trend="up"
          suffix=""
          color={COLORS.blue}
          delay={0}
        />
        <KpiCard
          label="Assigned Patients"
          value={String(assignedPatientCount)}
          prev="312"
          icon={ListChecks}
          trend="up"
          suffix=""
          color={COLORS.slate}
          delay={100}
          onClick={() => { setDrillFilter('all'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Overdue Patients"
          value={String(overduePatientCount)}
          prev="34"
          icon={AlertTriangle}
          trend="down"
          suffix=""
          color={COLORS.rose}
          delay={200}
          onClick={() => { setDrillFilter('overdue'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Avg SLA"
          value={String(avgSlaCompliance)}
          prev="82%"
          icon={CheckCircle2}
          trend="up"
          suffix="%"
          color={COLORS.emerald}
          delay={300}
        />
      </div>

      {/* Charts — stacked vertically for better label readability with 8 members */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
        <ChartCard title={chart1.title} delay={300}>
          <RenderChart chart={chart1} />
        </ChartCard>
        <ChartCard title={chart2.title} delay={400}>
          <RenderChart chart={chart2} />
        </ChartCard>
      </div>

      {/* Team member cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: 12, marginTop: 24,
      }}>
        {teamWorkloads.map(member => (
          <div
            key={member.name}
            onClick={() => { setDrillFilter(member.name); setViewMode('drill'); }}
            role="button"
            tabIndex={0}
            aria-label={`View patients for ${member.name}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setDrillFilter(member.name);
                setViewMode('drill');
              }
            }}
            style={{
              background: COLORS.white, borderRadius: 10,
              border: `1px solid ${COLORS.border}`, padding: '12px 14px',
              cursor: 'pointer', transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#7b8fa0'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.boxShadow = 'none'; }}
          >
            {/* Name row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 14, background: '#e2e8f0',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <User style={{ width: 14, height: 14, color: COLORS.slateLight }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 11, color: COLORS.navy, fontFamily: FONTS.head, whiteSpace: 'nowrap' }}>
                  {member.name}
                </div>
                <div style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600 }}>{member.role}</div>
              </div>
              {/* Capacity dot */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                <span style={{
                  width: 7, height: 7, borderRadius: '50%',
                  background: CAPACITY_DOT[member.capacityStatus],
                }} />
                <span style={{ fontSize: 11, fontWeight: 700, color: CAPACITY_DOT[member.capacityStatus] }}>
                  {CAPACITY_LABEL[member.capacityStatus]}
                </span>
              </div>
            </div>

            {/* Stats row */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
              <StatPill label="Open" value={member.openItems} color={COLORS.blue} />
              <StatPill label="Overdue" value={member.overdueItems} color={member.overdueItems > 0 ? COLORS.rose : COLORS.slateLight} />
            </div>

            {/* SLA compliance bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.3px' }}>SLA Compliance</span>
                <span style={{ fontSize: 11, fontWeight: 800, color: slaColor(member.slaCompliance) }}>{member.slaCompliance}%</span>
              </div>
              <div style={{ height: 5, borderRadius: 3, background: '#e2e8f0', overflow: 'hidden' }}>
                <div style={{
                  height: '100%', borderRadius: 3,
                  background: slaColor(member.slaCompliance),
                  width: `${member.slaCompliance}%`,
                  transition: 'width 0.3s',
                }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════════ */
function StatPill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        minWidth: 20, height: 18, borderRadius: 9, padding: '0 5px',
        background: color + '18', fontSize: 11, fontWeight: 800, color,
      }}>
        {value}
      </span>
      <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight }}>{label}</span>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════ */
function slaColor(pct: number): string {
  if (pct >= 90) return '#0a8a7a';
  if (pct >= 75) return '#f0a530';
  return '#e85d4a';
}
