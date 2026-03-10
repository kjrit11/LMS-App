import { useState, useMemo } from 'react';
import {
  AlertTriangle, ArrowLeft,
  Activity, ClipboardCheck, FileText, X, ChevronRight,
  CheckCircle2, Zap, SmilePlus, Target,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import { PATIENTS } from '@/config/patientData';
import type { Patient } from '@/config/patientData';
import { CMPatientList } from './shared/CMPatientList';
import type { PatientRow, PatientListColumn } from './shared/CMPatientList';
import { generateDailySchedule } from '@/config/scheduleData';
import type { CMAlert, ScheduleItem } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════════ */
const LOGGED_IN_USER = 'D. Reyes';

/** Build a quick lookup map: memberId -> Patient */
const PATIENT_MAP: Record<string, Patient> = {};
for (const p of PATIENTS) { PATIENT_MAP[p.id] = p; }

/* Priority ranking for "worst" display */
const PRIORITY_RANK: Record<string, number> = { Critical: 4, High: 3, Medium: 2, Low: 1 };
const SLA_RANK: Record<string, number> = { breached: 3, 'at-risk': 2, 'on-track': 1 };

/* Alert type icon mapping */
const ALERT_TYPE_CONFIG: Record<string, { icon: typeof Activity; color: string }> = {
  'adt': { icon: Activity, color: COLORS.rose },
  'risk-change': { icon: AlertTriangle, color: COLORS.amber },
  'care-gap': { icon: ClipboardCheck, color: COLORS.blue },
  'documentation-due': { icon: FileText, color: COLORS.slate },
};

/* ═══════════════════════════════════════════════════════════════
   COMPONENT — My Work Queue (daily priority panel / drill)
   ═══════════════════════════════════════════════════════════════ */
export default function MyWorkQueue({
  onSelectPatient,
}: {
  onSelectPatient?: (memberId: string) => void;
}) {
  const { state, dispatch, fullWorkQueue } = useCMData();
  const [viewMode, setViewMode] = useState<'dashboard' | 'drill'>('dashboard');
  const [drillFilter, setDrillFilter] = useState<string | null>(null);
  const [showAllAlerts, setShowAllAlerts] = useState(false);

  /* --- base queue (my items) ----------------------------------------- */
  const myQueue = useMemo(
    () => fullWorkQueue.filter(i => i.assignee === LOGGED_IN_USER),
    [fullWorkQueue],
  );

  /* --- KPI counts ---------------------------------------------------- */
  const dueTodayCount = myQueue.filter(i => i.slaHoursRemaining >= 0 && i.slaHoursRemaining <= 8).length;

  /* --- schedule ------------------------------------------------------ */
  const schedule = useMemo(() => generateDailySchedule(), []);

  /* --- active alerts ------------------------------------------------- */
  const activeAlerts = useMemo(
    () => state.alerts.filter(a => !a.dismissed),
    [state.alerts],
  );

  /* --- patient rows (group queue items by patient) -------------------- */
  const rows: PatientRow[] = useMemo(() => {
    const grouped: Record<string, typeof myQueue> = {};
    for (const item of myQueue) {
      if (!grouped[item.memberId]) grouped[item.memberId] = [];
      grouped[item.memberId].push(item);
    }

    return Object.entries(grouped).map(([memberId, items]) => {
      const patient = PATIENT_MAP[memberId];
      if (!patient) return null;

      const totalItems = items.length;
      const highestPriority = items.reduce(
        (best, it) => (PRIORITY_RANK[it.priority] ?? 0) > (PRIORITY_RANK[best] ?? 0) ? it.priority : best,
        items[0].priority,
      );
      const worstSla = items.reduce(
        (worst, it) => (SLA_RANK[it.slaStatus] ?? 0) > (SLA_RANK[worst] ?? 0) ? it.slaStatus : worst,
        items[0].slaStatus,
      );

      return {
        patient,
        stats: { totalItems, highestPriority, worstSla },
      };
    }).filter(Boolean) as PatientRow[];
  }, [myQueue]);

  /* --- drill columns ------------------------------------------------- */
  const drillColumns: PatientListColumn[] = [
    { label: 'Total Items', key: 'totalItems' },
    {
      label: 'Highest Priority', key: 'highestPriority',
      render: (v) => {
        const color = v === 'Critical' ? '#991b1b' : v === 'High' ? '#e85d4a' : v === 'Medium' ? '#f0a530' : COLORS.blue;
        return <span style={{ fontWeight: 700, color }}>{v}</span>;
      },
    },
    {
      label: 'Worst SLA', key: 'worstSla',
      render: (v) => {
        const color = v === 'breached' ? '#e85d4a' : v === 'at-risk' ? '#f0a530' : '#0a8a7a';
        const label = v === 'breached' ? 'Breached' : v === 'at-risk' ? 'At Risk' : 'On Track';
        return <span style={{ fontWeight: 700, color }}>{label}</span>;
      },
    },
  ];

  /* --- filtered rows for drill --------------------------------------- */
  const filteredRows = useMemo(() => {
    if (!drillFilter) return rows;
    if (drillFilter === 'all') return rows;

    if (drillFilter === 'due-today') {
      const patientsWithDueToday = new Set(
        myQueue.filter(i => i.slaHoursRemaining >= 0 && i.slaHoursRemaining <= 8).map(i => i.memberId),
      );
      return rows.filter(r => patientsWithDueToday.has(r.patient.id));
    }

    if (drillFilter === 'overdue') {
      const patientsWithOverdue = new Set(
        myQueue.filter(i => i.slaStatus === 'breached').map(i => i.memberId),
      );
      return rows.filter(r => patientsWithOverdue.has(r.patient.id));
    }

    if (drillFilter === 'escalated') {
      const patientsWithEscalated = new Set(
        myQueue.filter(i => i.escalated).map(i => i.memberId),
      );
      return rows.filter(r => patientsWithEscalated.has(r.patient.id));
    }

    return rows;
  }, [rows, drillFilter, myQueue]);

  const drillLabels: Record<string, string> = {
    'all': 'All Patients — Open Items',
    'due-today': 'Patients with Items Due Today',
    'overdue': 'Patients with Overdue Items',
    'escalated': 'Patients with Escalated Items',
  };

  const performanceKpis = useMemo(() => {
    const overduePatients = new Set(
      myQueue.filter(i => i.slaStatus === 'breached').map(i => i.memberId),
    ).size;
    const escalatedPatients = new Set(
      myQueue.filter(i => i.escalated).map(i => i.memberId),
    ).size;
    return [
      { icon: CheckCircle2, value: String(rows.length), label: 'Active Members', color: COLORS.emerald, drillFilter: 'all' },
      { icon: Zap, value: String(filteredRows.length), label: 'Due Today', color: COLORS.amber, drillFilter: 'due-today' },
      { icon: SmilePlus, value: String(overduePatients), label: 'Overdue', color: COLORS.blue, drillFilter: 'overdue' },
      { icon: Target, value: String(escalatedPatients), label: 'Escalated', color: COLORS.violet, drillFilter: 'escalated' },
    ];
  }, [filteredRows.length, myQueue, rows.length]);

  const alertDrillFilter = (alertType: CMAlert['type']): string => {
    switch (alertType) {
      case 'risk-change':
        return 'escalated';
      case 'adt':
        return 'overdue';
      case 'care-gap':
        return 'due-today';
      case 'documentation-due':
      default:
        return 'due-today';
    }
  };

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
            Showing: {drillLabels[drillFilter] ?? drillFilter}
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
     DAILY PRIORITY PANEL (Dashboard View)
     ═══════════════════════════════════════════════════════════════ */

  const visibleAlerts = showAllAlerts ? activeAlerts : activeAlerts.slice(0, 8);

  return (
    <div style={{ fontFamily: FONTS.body, display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Greeting Bar ─────────────────────────────────────────── */}
      <div
        style={{
          background: 'linear-gradient(135deg, #1E293B 0%, #1e3a5f 100%)',
          borderRadius: 14,
          padding: '22px 28px',
          color: COLORS.white,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <h2 style={{ fontFamily: FONTS.head, fontSize: 22, fontWeight: 700, margin: 0, marginBottom: 4 }}>
            Good morning, Diana
          </h2>
          <p style={{ margin: 0, fontSize: 14, opacity: 0.85 }}>
            You have <strong>{myQueue.length}</strong> active members and <strong>{dueTodayCount}</strong> items due today
          </p>
        </div>
        <button
          onClick={() => { setDrillFilter('all'); setViewMode('drill'); }}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '8px 16px', borderRadius: 8,
            border: '1px solid rgba(255,255,255,0.3)',
            background: 'rgba(255,255,255,0.1)',
            color: COLORS.white, fontSize: 13, fontWeight: 600,
            cursor: 'pointer', fontFamily: FONTS.body,
          }}
        >
          View Full Queue <ChevronRight style={{ width: 14, height: 14 }} />
        </button>
      </div>

      {/* ── Schedule Strip ───────────────────────────────────────── */}
      <div>
        <h3 style={{ fontFamily: FONTS.head, fontSize: 15, fontWeight: 700, color: COLORS.navy, margin: '0 0 10px 0' }}>
          Today's Schedule
        </h3>
        <div
          style={{
            display: 'flex',
            gap: 10,
            overflowX: 'auto',
            paddingBottom: 6,
          }}
        >
          {schedule.map((item: ScheduleItem) => {
            const isCompleted = item.completed;
            return (
              <div
                key={item.id}
                onClick={() => {
                  if (item.memberId) onSelectPatient?.(item.memberId);
                }}
                style={{
                  minWidth: 140,
                  maxWidth: 140,
                  padding: '12px 14px',
                  borderRadius: 10,
                  border: `1px solid ${COLORS.border}`,
                  background: COLORS.white,
                  opacity: isCompleted ? 0.5 : 1,
                  cursor: item.memberId ? 'pointer' : 'default',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  flexShrink: 0,
                  transition: 'border-color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (item.memberId) e.currentTarget.style.borderColor = COLORS.blue;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = COLORS.border;
                }}
              >
                <span style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: isCompleted ? COLORS.slateLight : COLORS.blue,
                  fontFamily: FONTS.body,
                  textDecoration: isCompleted ? 'line-through' : 'none',
                }}>
                  {item.time}
                </span>
                <span style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: isCompleted ? COLORS.slateLight : COLORS.navy,
                  fontFamily: FONTS.body,
                  textDecoration: isCompleted ? 'line-through' : 'none',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}>
                  {item.patientName}
                </span>
                <span style={{
                  fontSize: 11,
                  color: COLORS.slateLight,
                  fontFamily: FONTS.body,
                  textDecoration: isCompleted ? 'line-through' : 'none',
                }}>
                  {item.taskType}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Alert Inbox ──────────────────────────────────────────── */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h3 style={{ fontFamily: FONTS.head, fontSize: 15, fontWeight: 700, color: COLORS.navy, margin: 0 }}>
            Alert Inbox
            <span style={{ fontSize: 12, fontWeight: 500, color: COLORS.slateLight, marginLeft: 8 }}>
              {activeAlerts.length} active
            </span>
          </h3>
          {activeAlerts.length > 8 && (
            <button
              onClick={() => setShowAllAlerts(prev => !prev)}
              style={{
                background: 'none', border: 'none',
                color: COLORS.blue, fontSize: 12, fontWeight: 600,
                cursor: 'pointer', fontFamily: FONTS.body,
              }}
            >
              {showAllAlerts ? 'Show less' : `Show all (${activeAlerts.length})`}
            </button>
          )}
        </div>

        {activeAlerts.length === 0 ? (
          <div style={{
            padding: 24, textAlign: 'center',
            background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`,
            color: COLORS.slateLight, fontSize: 13,
          }}>
            No active alerts — you're all caught up.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {visibleAlerts.map((alert: CMAlert) => {
              const config = ALERT_TYPE_CONFIG[alert.type] ?? ALERT_TYPE_CONFIG['documentation-due'];
              const AlertIcon = config.icon;
              const timeDiff = Date.now() - new Date(alert.timestamp).getTime();
              const hoursAgo = Math.round(timeDiff / 3600000);
              const timeLabel = hoursAgo < 1 ? 'Just now' : hoursAgo < 24 ? `${hoursAgo}h ago` : `${Math.round(hoursAgo / 24)}d ago`;

              return (
                <div
                  key={alert.id}
                  onClick={() => { setDrillFilter(alertDrillFilter(alert.type)); setViewMode('drill'); }}
                  role="button"
                  tabIndex={0}
                  aria-label={`View alert cohort for ${alert.title}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setDrillFilter(alertDrillFilter(alert.type));
                      setViewMode('drill');
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: COLORS.white,
                    border: `1px solid ${COLORS.border}`,
                    borderLeft: `4px solid ${config.color}`,
                    cursor: 'pointer',
                    transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#7b8fa0';
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = COLORS.border;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: config.color + '14',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, marginTop: 2,
                  }}>
                    <AlertIcon style={{ width: 16, height: 16, color: config.color }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <span style={{
                        fontSize: 13, fontWeight: 700, color: COLORS.navy,
                        fontFamily: FONTS.body,
                      }}>
                        {alert.title}
                      </span>
                      <span style={{
                        fontSize: 11, color: COLORS.slateLight, whiteSpace: 'nowrap', flexShrink: 0,
                      }}>
                        {timeLabel}
                      </span>
                    </div>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: COLORS.slateLight, lineHeight: 1.4 }}>
                      {alert.detail}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      dispatch({ type: 'DISMISS_ALERT', alertId: alert.id });
                    }}
                    title="Dismiss alert"
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer', padding: 4,
                      color: COLORS.slateLight, flexShrink: 0, marginTop: 2,
                      borderRadius: 4,
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = COLORS.rose; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = COLORS.slateLight; }}
                  >
                    <X style={{ width: 14, height: 14 }} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Performance Snapshot ──────────────────────────────────── */}
      <div>
        <h3 style={{ fontFamily: FONTS.head, fontSize: 15, fontWeight: 700, color: COLORS.navy, margin: '0 0 10px 0' }}>
          Performance Snapshot
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {performanceKpis.map((kpi) => {
            const KpiIcon = kpi.icon;
            return (
              <div
                key={kpi.label}
                onClick={() => { setDrillFilter(kpi.drillFilter); setViewMode('drill'); }}
                role="button"
                tabIndex={0}
                aria-label={`View details for ${kpi.label}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setDrillFilter(kpi.drillFilter);
                    setViewMode('drill');
                  }
                }}
                style={{
                  background: COLORS.white,
                  borderRadius: 10,
                  padding: '16px 14px',
                  border: `1px solid ${COLORS.border}`,
                  textAlign: 'center',
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#7b8fa0'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{
                  position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                  background: kpi.color,
                }} />
                <div style={{
                  width: 36, height: 36, borderRadius: 8,
                  background: kpi.color + '14',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 8px',
                }}>
                  <KpiIcon style={{ width: 18, height: 18, color: kpi.color }} />
                </div>
                <div style={{
                  fontSize: 24, fontWeight: 700, color: COLORS.navy,
                  fontFamily: FONTS.head, lineHeight: 1, marginBottom: 4,
                }}>
                  {kpi.value}
                </div>
                <div style={{
                  fontSize: 11, color: COLORS.slateLight, fontWeight: 600,
                  fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.3px',
                }}>
                  {kpi.label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
