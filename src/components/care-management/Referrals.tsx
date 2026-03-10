import { useState, useMemo } from 'react';
import {
  Send, Heart, Users, Package, ArrowRight, Calendar,
  Clock, CheckCircle2, XCircle, Zap, ArrowLeft,
  Plus, LayoutGrid, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import { useToast } from '@/context/ToastContext';
import { StatusBadge, PriorityBadge } from './shared/CMStatusBadge';
import { CMPatientList, CMPatientHeader } from './shared/CMPatientList';
import type { PatientRow, PatientListColumn } from './shared/CMPatientList';
import type { CMReferral } from '@/types';
import KpiCard from '@/components/KpiCard';
import { ChartCard, RenderChart } from '@/components/ChartCard';
import { getReferralsCharts } from '@/config/cmChartData';
import ReferralForm from './referrals/ReferralForm';

/* ═══════════════════════════════════════════════════════════════
   REFERRAL TYPE CONFIG
   ═══════════════════════════════════════════════════════════════ */
const REFERRAL_TYPE_CFG: Record<string, { icon: typeof Send; color: string; bg: string }> = {
  'Specialist':         { icon: Users,   color: '#151744', bg: '#EFF6FF' },
  'Behavioral Health':  { icon: Heart,   color: '#1D4ED8', bg: '#EFF6FF' },
  'Community Resource': { icon: Users,   color: '#c08a20', bg: '#fdf0cc' },
  'DME':               { icon: Package, color: '#0e7490', bg: '#cffafe' },
};

const STATUS_STEPS: CMReferral['status'][] = ['Pending', 'Sent', 'Accepted', 'Completed'];
const ALL_STATUSES: CMReferral['status'][] = ['Pending', 'Sent', 'Accepted', 'Completed', 'Rejected'];

/* ═══════════════════════════════════════════════════════════════
   REFERRALS — dashboard / drill / detail
   ═══════════════════════════════════════════════════════════════ */
export default function Referrals({
  onSelectPatient,
}: {
  onSelectPatient?: (memberId: string) => void;
}) {
  const { state, dispatch } = useCMData();
  const { addToast } = useToast();

  const [viewMode, setViewMode] = useState<'dashboard' | 'drill' | 'detail'>('dashboard');
  const [drillFilter, setDrillFilter] = useState<string | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [showKanban, setShowKanban] = useState(false);
  const [showNewReferral, setShowNewReferral] = useState(false);

  /* ---------- aggregate KPI values ---------- */
  const allReferrals = useMemo(() => state.patients.flatMap(d => d.referrals), [state.patients]);
  const pendingCount = useMemo(() => allReferrals.filter(r => r.status === 'Pending').length, [allReferrals]);
  const sentCount = useMemo(() => allReferrals.filter(r => r.status === 'Sent').length, [allReferrals]);
  const acceptedCompletedCount = useMemo(() => allReferrals.filter(r => r.status === 'Accepted' || r.status === 'Completed').length, [allReferrals]);
  const rejectedCount = useMemo(() => allReferrals.filter(r => r.status === 'Rejected').length, [allReferrals]);

  /* ---------- charts ---------- */
  const { chart1, chart2 } = useMemo(() => getReferralsCharts(), []);

  /* ---------- patient rows for drill list ---------- */
  const rows: PatientRow[] = useMemo(() =>
    state.patients.map(d => {
      const total = d.referrals.length;
      const pending = d.referrals.filter(r => r.status === 'Pending').length;
      const completed = d.referrals.filter(r => r.status === 'Completed').length;
      const rejected = d.referrals.filter(r => r.status === 'Rejected').length;
      return {
        patient: d.patient,
        stats: { total, pending, completed, rejected },
      };
    }),
  [state.patients]);

  const drillColumns: PatientListColumn[] = [
    { label: 'Total Referrals', key: 'total' },
    {
      label: 'Pending', key: 'pending',
      render: (v) => (
        <span style={{ color: Number(v) > 0 ? COLORS.amber : COLORS.navy, fontWeight: 700 }}>{v}</span>
      ),
    },
    { label: 'Completed', key: 'completed' },
    {
      label: 'Rejected', key: 'rejected',
      render: (v) => (
        <span style={{ color: Number(v) > 0 ? '#c43a2e' : COLORS.navy, fontWeight: 700 }}>{v}</span>
      ),
    },
  ];

  /* ---------- filtered rows for drill ---------- */
  const filteredRows = useMemo(() => {
    if (!drillFilter) return rows;
    if (drillFilter === 'pending') {
      return rows.filter(r => {
        const cm = state.patients.find(d => d.patient.id === r.patient.id);
        return cm?.referrals.some(ref => ref.status === 'Pending');
      });
    }
    if (drillFilter === 'sent') {
      return rows.filter(r => {
        const cm = state.patients.find(d => d.patient.id === r.patient.id);
        return cm?.referrals.some(ref => ref.status === 'Sent');
      });
    }
    if (drillFilter === 'accepted') {
      return rows.filter(r => {
        const cm = state.patients.find(d => d.patient.id === r.patient.id);
        return cm?.referrals.some(ref => ref.status === 'Accepted' || ref.status === 'Completed');
      });
    }
    if (drillFilter === 'rejected') {
      return rows.filter(r => {
        const cm = state.patients.find(d => d.patient.id === r.patient.id);
        return cm?.referrals.some(ref => ref.status === 'Rejected');
      });
    }
    return rows;
  }, [rows, drillFilter, state.patients]);

  const drillLabels: Record<string, string> = {
    'pending': 'Pending Referrals',
    'sent': 'Sent (Awaiting Response)',
    'accepted': 'Accepted / Completed',
    'rejected': 'Rejected Referrals',
  };

  const memberCounts = useMemo(() => ({
    pending: rows.filter(r => {
      const cm = state.patients.find(d => d.patient.id === r.patient.id);
      return cm?.referrals.some(ref => ref.status === 'Pending');
    }).length,
    sent: rows.filter(r => {
      const cm = state.patients.find(d => d.patient.id === r.patient.id);
      return cm?.referrals.some(ref => ref.status === 'Sent');
    }).length,
    accepted: rows.filter(r => {
      const cm = state.patients.find(d => d.patient.id === r.patient.id);
      return cm?.referrals.some(ref => ref.status === 'Accepted' || ref.status === 'Completed');
    }).length,
    rejected: rows.filter(r => {
      const cm = state.patients.find(d => d.patient.id === r.patient.id);
      return cm?.referrals.some(ref => ref.status === 'Rejected');
    }).length,
  }), [rows, state.patients]);

  /* ---------- detail-view data ---------- */
  const detail = useMemo(() => {
    if (!selectedPatientId) return null;
    return state.patients.find(d => d.patient.id === selectedPatientId) ?? null;
  }, [selectedPatientId, state.patients]);

  const handleDrillSelect = (id: string) => {
    setSelectedPatientId(id);
    setViewMode('detail');
    onSelectPatient?.(id);
  };

  /* ---------- Kanban data ---------- */
  const kanbanColumns = useMemo(() => {
    const columnColors: Record<string, string> = {
      Pending: COLORS.amber, Sent: COLORS.blue, Accepted: '#2563EB',
      Completed: COLORS.emerald, Rejected: COLORS.rose,
    };
    return ALL_STATUSES.map(status => ({
      status,
      color: columnColors[status],
      referrals: state.patients.flatMap(p =>
        p.referrals.filter(r => r.status === status).map(r => ({
          ...r,
          memberId: p.patient.id,
          patientName: `${p.patient.firstName} ${p.patient.lastName}`,
        }))
      ),
    }));
  }, [state.patients]);

  /* ---------- Kanban move handler ---------- */
  const moveReferral = (memberId: string, referralId: string, currentStatus: CMReferral['status'], direction: -1 | 1) => {
    const idx = ALL_STATUSES.indexOf(currentStatus);
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= ALL_STATUSES.length) return;
    const newStatus = ALL_STATUSES[newIdx];
    dispatch({
      type: 'UPDATE_REFERRAL',
      memberId,
      referralId,
      updates: { status: newStatus, lastUpdated: '02/27/2026' },
    });
  };

  /* ---------- New Referral save handler ---------- */
  const handleSaveNewReferral = (referral: CMReferral) => {
    if (!selectedPatientId) return;
    dispatch({
      type: 'ADD_REFERRAL',
      memberId: selectedPatientId,
      referral: { ...referral, memberId: selectedPatientId },
    });
    addToast('Referral created successfully');
    setShowNewReferral(false);
  };

  /* ═══════════════════════════════════════════════════════════════
     DETAIL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'detail' && detail) {
    const sorted = [...detail.referrals].sort((a, b) => {
      const order: Record<string, number> = { Pending: 0, Sent: 1, Accepted: 2, Completed: 3, Rejected: 4 };
      return (order[a.status] ?? 5) - (order[b.status] ?? 5);
    });

    return (
      <div style={{ fontFamily: FONTS.body }}>
        <CMPatientHeader patient={detail.patient} onBack={() => { setSelectedPatientId(null); setViewMode('drill'); }} />

        {/* New Referral button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
          <button
            onClick={() => setShowNewReferral(true)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '7px 16px', borderRadius: 8, border: 'none',
              background: COLORS.blue, color: COLORS.white,
              fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
            }}
          >
            <Plus style={{ width: 13, height: 13 }} /> New Referral
          </button>
        </div>

        {/* New Referral modal */}
        {showNewReferral && (
          <ReferralForm
            onSave={handleSaveNewReferral}
            onClose={() => setShowNewReferral(false)}
          />
        )}

        {sorted.length === 0 && (
          <div style={{ padding: 32, textAlign: 'center', color: COLORS.slateLight, fontSize: 13 }}>
            No referrals for this patient.
          </div>
        )}

        {sorted.map(ref => {
          const cfg = REFERRAL_TYPE_CFG[ref.referralType] || REFERRAL_TYPE_CFG['Specialist'];
          const TypeIcon = cfg.icon;

          return (
            <div key={ref.id} style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, marginBottom: 12, overflow: 'hidden' }}>
              {/* --- Card header --- */}
              <div style={{ padding: '12px 16px', borderBottom: `1px solid ${COLORS.borderLight}`, display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <TypeIcon style={{ width: 14, height: 14, color: cfg.color }} />
                </div>
                <span style={{ fontWeight: 700, fontSize: 13, color: COLORS.navy, fontFamily: FONTS.head }}>{ref.referralType}</span>
                <StatusBadge status={ref.status} />
                <PriorityBadge priority={ref.urgency} />
                <div style={{ flex: 1 }} />
                <span style={{ fontSize: 11, color: COLORS.slateLight }}>ID: {ref.id}</span>
              </div>

              {/* --- Provider row --- */}
              <div style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <ProviderBox label="Referring" name={ref.referringProvider} />
                <ArrowRight style={{ width: 16, height: 16, color: COLORS.slateLight, flexShrink: 0 }} />
                <ProviderBox label="Receiving" name={ref.receivingProvider} />
              </div>

              {/* --- Reason --- */}
              <div style={{ padding: '0 16px 10px' }}>
                <div style={{ fontSize: 11, color: COLORS.slate, lineHeight: 1.5 }}>{ref.reason}</div>
              </div>

              {/* --- Dates --- */}
              <div style={{ padding: '8px 16px', borderTop: `1px solid ${COLORS.borderLight}`, display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                <DateLabel icon={Calendar} label="Created" date={ref.createdDate} />
                <DateLabel icon={Clock} label="Last Updated" date={ref.lastUpdated} />
              </div>

              {/* --- Assessment trigger --- */}
              {ref.linkedAssessmentTrigger && (
                <div style={{
                  margin: '0 16px 10px', padding: '6px 10px', borderRadius: 6,
                  background: '#fdf0cc', border: '1px solid #f5d87a',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}>
                  <Zap style={{ width: 12, height: 12, color: COLORS.amber, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#92400e' }}>
                    Triggered by: {ref.linkedAssessmentTrigger}
                  </span>
                </div>
              )}

              {/* --- Status timeline --- */}
              <div style={{ padding: '8px 16px 12px', borderTop: `1px solid ${COLORS.borderLight}` }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 8 }}>
                  Status Timeline
                </div>
                <StatusTimeline currentStatus={ref.status} />
              </div>
            </div>
          );
        })}
      </div>
    );
  }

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
          onSelect={handleDrillSelect}
        />
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DASHBOARD VIEW
     ═══════════════════════════════════════════════════════════════ */
  return (
    <div style={{ fontFamily: FONTS.body }}>
      {/* Toggle bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setShowKanban(!showKanban)} style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '6px 14px', borderRadius: 8,
            border: `1px solid ${showKanban ? COLORS.blue : COLORS.border}`,
            background: showKanban ? COLORS.blue + '10' : COLORS.white,
            color: showKanban ? COLORS.blue : COLORS.slate,
            fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
          }}>
            <LayoutGrid style={{ width: 13, height: 13 }} /> Kanban View
          </button>
        </div>
      </div>

      {showKanban ? (
        /* ── Kanban Board ── */
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10,
          minHeight: 400,
        }}>
          {kanbanColumns.map(col => (
            <div key={col.status} style={{
              background: COLORS.bg, borderRadius: 10, border: `1px solid ${COLORS.border}`,
              display: 'flex', flexDirection: 'column', overflow: 'hidden',
            }}>
              {/* Column header */}
              <div style={{
                padding: '10px 12px', borderBottom: `2px solid ${col.color}`,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
                  {col.status}
                </span>
                <span style={{
                  fontSize: 11, fontWeight: 700, color: col.color,
                  background: col.color + '18', borderRadius: 10,
                  padding: '2px 8px', minWidth: 20, textAlign: 'center',
                }}>
                  {col.referrals.length}
                </span>
              </div>

              {/* Cards */}
              <div style={{ flex: 1, overflow: 'auto', padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {col.referrals.length === 0 && (
                  <div style={{ padding: 16, textAlign: 'center', fontSize: 11, color: COLORS.slateLight }}>
                    No referrals
                  </div>
                )}
                {col.referrals.map(ref => {
                  const cfg = REFERRAL_TYPE_CFG[ref.referralType] || REFERRAL_TYPE_CFG['Specialist'];
                  const TypeIcon = cfg.icon;
                  const statusIdx = ALL_STATUSES.indexOf(ref.status);

                  return (
                    <div key={ref.id} style={{
                      background: COLORS.white, borderRadius: 8,
                      border: `1px solid ${COLORS.border}`, padding: '8px 10px',
                      fontSize: 11,
                    }}>
                      {/* Patient name */}
                      <div style={{ fontWeight: 700, fontSize: 11, color: COLORS.navy, marginBottom: 4 }}>
                        {ref.patientName}
                      </div>

                      {/* Type + icon */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                        <div style={{
                          width: 18, height: 18, borderRadius: 4, background: cfg.bg,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}>
                          <TypeIcon style={{ width: 10, height: 10, color: cfg.color }} />
                        </div>
                        <span style={{ fontSize: 11, color: COLORS.slate, fontWeight: 600 }}>{ref.referralType}</span>
                      </div>

                      {/* Urgency badge */}
                      <div style={{ marginBottom: 6 }}>
                        <PriorityBadge priority={ref.urgency} />
                      </div>

                      {/* Move buttons */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <button
                          onClick={() => moveReferral(ref.memberId, ref.id, ref.status, -1)}
                          disabled={statusIdx <= 0}
                          style={{
                            border: `1px solid ${COLORS.border}`, background: COLORS.white,
                            borderRadius: 4, padding: '2px 6px', cursor: statusIdx > 0 ? 'pointer' : 'default',
                            opacity: statusIdx > 0 ? 1 : 0.3, display: 'flex', alignItems: 'center',
                          }}
                          title={statusIdx > 0 ? `Move to ${ALL_STATUSES[statusIdx - 1]}` : ''}
                        >
                          <ChevronLeft style={{ width: 12, height: 12, color: COLORS.slate }} />
                        </button>
                        <span style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600 }}>
                          {ref.receivingProvider.length > 18 ? ref.receivingProvider.slice(0, 18) + '...' : ref.receivingProvider}
                        </span>
                        <button
                          onClick={() => moveReferral(ref.memberId, ref.id, ref.status, 1)}
                          disabled={statusIdx >= ALL_STATUSES.length - 1}
                          style={{
                            border: `1px solid ${COLORS.border}`, background: COLORS.white,
                            borderRadius: 4, padding: '2px 6px', cursor: statusIdx < ALL_STATUSES.length - 1 ? 'pointer' : 'default',
                            opacity: statusIdx < ALL_STATUSES.length - 1 ? 1 : 0.3, display: 'flex', alignItems: 'center',
                          }}
                          title={statusIdx < ALL_STATUSES.length - 1 ? `Move to ${ALL_STATUSES[statusIdx + 1]}` : ''}
                        >
                          <ChevronRight style={{ width: 12, height: 12, color: COLORS.slate }} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* ── Standard KPI + Charts Dashboard ── */
        <>
          {/* KPI grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 24 }}>
            <KpiCard
              label="Members Pending"
              value={String(memberCounts.pending)}
              prev="22"
              icon={Clock}
              trend="down"
              suffix=""
              color={COLORS.amber}
              delay={0}
              onClick={() => { setDrillFilter('pending'); setViewMode('drill'); }}
            />
            <KpiCard
              label="Members Sent"
              value={String(memberCounts.sent)}
              prev="15"
              icon={Send}
              trend="up"
              suffix=""
              color={COLORS.blue}
              delay={100}
              onClick={() => { setDrillFilter('sent'); setViewMode('drill'); }}
            />
            <KpiCard
              label="Members Accepted / Completed"
              value={String(memberCounts.accepted)}
              prev="38"
              icon={CheckCircle2}
              trend="up"
              suffix=""
              color={COLORS.emerald}
              delay={200}
              onClick={() => { setDrillFilter('accepted'); setViewMode('drill'); }}
            />
            <KpiCard
              label="Members Rejected"
              value={String(memberCounts.rejected)}
              prev="7"
              icon={XCircle}
              trend="down"
              suffix=""
              color={COLORS.rose}
              delay={300}
              onClick={() => { setDrillFilter('rejected'); setViewMode('drill'); }}
            />
          </div>

          {/* Charts grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            <ChartCard title={chart1.title} delay={300}>
              <RenderChart chart={chart1} />
            </ChartCard>
            <ChartCard title={chart2.title} delay={400}>
              <RenderChart chart={chart2} />
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════════ */
function ProviderBox({ label, name }: { label: string; name: string }) {
  return (
    <div style={{ background: COLORS.bg, borderRadius: 6, padding: '6px 10px', minWidth: 140 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy }}>{name}</div>
    </div>
  );
}

function DateLabel({ icon: Icon, label, date }: { icon: typeof Calendar; label: string; date: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <Icon style={{ width: 10, height: 10, color: COLORS.slateLight }} />
      <span style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600 }}>{label}:</span>
      <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.navy }}>{date}</span>
    </div>
  );
}

function StatusTimeline({ currentStatus }: { currentStatus: CMReferral['status'] }) {
  const isRejected = currentStatus === 'Rejected';
  const currentIdx = STATUS_STEPS.indexOf(currentStatus);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
      {STATUS_STEPS.map((step, i) => {
        const isActive = !isRejected && i <= currentIdx;
        const isCurrent = !isRejected && i === currentIdx;
        const dotColor = isActive ? COLORS.emerald : '#b8c4ce';
        const lineColor = isActive && i < currentIdx ? COLORS.emerald : '#e2e8f0';

        return (
          <div key={step} style={{ display: 'flex', alignItems: 'center', flex: i < STATUS_STEPS.length - 1 ? 1 : 'none' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: isCurrent ? 12 : 8, height: isCurrent ? 12 : 8, borderRadius: '50%',
                background: dotColor, margin: '0 auto 4px',
                border: isCurrent ? `2px solid ${COLORS.emerald}` : 'none',
                boxShadow: isCurrent ? `0 0 0 3px ${COLORS.emerald}22` : 'none',
              }} />
              <div style={{ fontSize: 11, fontWeight: 600, color: isActive ? COLORS.navy : COLORS.slateLight, whiteSpace: 'nowrap' }}>{step}</div>
            </div>
            {i < STATUS_STEPS.length - 1 && (
              <div style={{ flex: 1, height: 2, background: lineColor, marginTop: -14, minWidth: 20 }} />
            )}
          </div>
        );
      })}
      {isRejected && (
        <div style={{ display: 'flex', alignItems: 'center', marginLeft: 12 }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: COLORS.rose, margin: '0 auto 4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <XCircle style={{ width: 8, height: 8, color: COLORS.white }} />
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.rose }}>Rejected</div>
          </div>
        </div>
      )}
    </div>
  );
}
