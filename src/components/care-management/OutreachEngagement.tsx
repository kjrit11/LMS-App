import { useState, useMemo } from 'react';
import {
  Phone, MessageSquare, Mail, Send, Users, Activity,
  CheckCircle2, ArrowUpRight, ArrowDownLeft, Calendar,
  PhoneCall, Clock, Plus, Megaphone, ListOrdered,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import { useToast } from '@/context/ToastContext';
import { CMPatientList, CMPatientHeader } from './shared/CMPatientList';
import type { PatientRow, PatientListColumn } from './shared/CMPatientList';
import type { CMOutreachRecord, CMCampaign } from '@/types';
import type { PatientCMData } from '@/config/careManagementData';
import KpiCard from '@/components/KpiCard';
import { ChartCard, RenderChart } from '@/components/ChartCard';
import { getOutreachCharts } from '@/config/cmChartData';
import CampaignBuilder from './outreach/CampaignBuilder';
import ContactLogModal from './outreach/ContactLogModal';
import { OutreachWorklist } from './outreach/OutreachWorklist';
import { OutreachDetail } from './outreach/OutreachDetail';
import type { CMDemoPatient } from '@/config/cmPatients';
import { CMViewHeader } from './shared/CMWorkflowUI';

/* ═══════════════════════════════════════════════════════════════
   OUTREACH & ENGAGEMENT — dashboard / drill / detail
   ═══════════════════════════════════════════════════════════════ */
export default function OutreachEngagement({
  onSelectPatient,
}: {
  onSelectPatient?: (memberId: string) => void;
}) {
  const { state, dispatch } = useCMData();
  const { addToast } = useToast();

  const [viewMode, setViewMode] = useState<'dashboard' | 'drill' | 'detail' | 'outreach-worklist' | 'outreach-call'>('dashboard');
  const [drillFilter, setDrillFilter] = useState<string | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [showCampaignBuilder, setShowCampaignBuilder] = useState(false);
  const [showContactLog, setShowContactLog] = useState(false);
  const [selectedCMPatient, setSelectedCMPatient] = useState<CMDemoPatient | null>(null);

  /* ---------- KPI computations ---------- */
  const kpiValues = useMemo(() => {
    const scores = state.patients.map(d => d.engagementScore.score);
    const avg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    const unreached = state.patients.filter(d => d.engagementScore.score < 40).length;
    const allOutreach = state.patients.flatMap(d => d.outreach);
    const pendingFollowups = allOutreach.filter(o => o.followUpDate && !o.closedLoop).length;
    const closedLoopCount = allOutreach.filter(o => o.closedLoop).length;
    const closedLoopRate = allOutreach.length > 0 ? Math.round((closedLoopCount / allOutreach.length) * 100) : 0;
    return { avg, unreached, pendingFollowups, closedLoopRate };
  }, [state.patients]);

  /* ---------- chart data ---------- */
  const { chart1, chart2 } = useMemo(() => getOutreachCharts(), []);

  /* ---------- all rows (for drill-through) ---------- */
  const allRows: PatientRow[] = useMemo(() =>
    state.patients.map(d => {
      const total = d.outreach.length;
      const successful = d.outreach.filter(o => o.outcome.includes('Reached') || o.outcome.includes('Delivered')).length;
      return {
        patient: d.patient,
        stats: {
          engScore: d.engagementScore.score,
          totalContacts: total,
          successful,
          lastContact: d.engagementScore.lastContactDate || '--',
        },
      };
    }),
  [state.patients]);

  /* ---------- drill columns ---------- */
  const drillColumns: PatientListColumn[] = [
    {
      label: 'Engagement Score', key: 'engScore',
      render: (v) => {
        const n = Number(v);
        const color = n >= 60 ? '#0a8a7a' : n >= 40 ? '#f0a530' : '#e85d4a';
        return <span style={{ fontWeight: 800, color }}>{n}</span>;
      },
    },
    { label: 'Total Contacts', key: 'totalContacts' },
    { label: 'Successful Contacts', key: 'successful' },
    { label: 'Last Contact', key: 'lastContact' },
  ];

  /* ---------- filtered rows for drill ---------- */
  const filteredRows = useMemo(() => {
    if (!drillFilter) return allRows;
    switch (drillFilter) {
      case 'all':
        return [...allRows].sort((a, b) => Number(b.stats.engScore) - Number(a.stats.engScore));
      case 'unreached':
        return allRows.filter(r => Number(r.stats.engScore) < 40);
      case 'pending-followup': {
        const memberIdsWithPending = new Set(
          state.patients
            .filter(d => d.outreach.some(o => o.followUpDate && !o.closedLoop))
            .map(d => d.patient.id)
        );
        return allRows.filter(r => memberIdsWithPending.has(r.patient.id));
      }
      case 'closed-loop': {
        const memberIdsClosedLoop = new Set(
          state.patients
            .filter(d => d.outreach.length > 0 && d.outreach.every(o => o.closedLoop))
            .map(d => d.patient.id)
        );
        return allRows.filter(r => memberIdsClosedLoop.has(r.patient.id));
      }
      default:
        return allRows;
    }
  }, [drillFilter, allRows, state.patients]);

  /* ---------- drill label ---------- */
  const drillLabel = useMemo(() => {
    switch (drillFilter) {
      case 'all': return 'All Patients by Engagement';
      case 'unreached': return 'Unreached (Score < 40)';
      case 'pending-followup': return 'Pending Follow-ups';
      case 'closed-loop': return 'Closed Loop Patients';
      default: return '';
    }
  }, [drillFilter]);

  const memberCounts = useMemo(() => ({
    unreached: allRows.filter(r => Number(r.stats.engScore) < 40).length,
    pendingFollowup: allRows.filter(r => {
      const patient = state.patients.find(d => d.patient.id === r.patient.id);
      return Boolean(patient?.outreach.some(o => o.followUpDate && !o.closedLoop));
    }).length,
    closedLoop: allRows.filter(r => {
      const patient = state.patients.find(d => d.patient.id === r.patient.id);
      return Boolean(patient && patient.outreach.length > 0 && patient.outreach.every(o => o.closedLoop));
    }).length,
  }), [allRows, state.patients]);

  /* ---------- detail-view data ---------- */
  const detail = useMemo(() => {
    if (!selectedPatientId) return null;
    return state.patients.find(d => d.patient.id === selectedPatientId) ?? null;
  }, [selectedPatientId, state.patients]);

  const handleSelectFromDrill = (id: string) => {
    setSelectedPatientId(id);
    setViewMode('detail');
    onSelectPatient?.(id);
  };

  /* ═══════════════════════════════════════════════════════════════
     OUTREACH PRIORITY WORKLIST VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'outreach-worklist') {
    return (
      <div style={{ fontFamily: FONTS.body }}>
        <CMViewHeader
          onBack={() => setViewMode('dashboard')}
          title="Outreach Priority Worklist"
          subtitle="Ranked outreach workflow aligned with the same Care Management detail navigation model."
        />
        <OutreachWorklist
          onSelectPatient={(patient) => {
            setSelectedCMPatient(patient);
            setViewMode('outreach-call');
          }}
        />
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     OUTREACH CALL DETAIL VIEW (9-section workflow)
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'outreach-call' && selectedCMPatient) {
    return (
      <OutreachDetail
        patient={selectedCMPatient}
        onBack={() => {
          setSelectedCMPatient(null);
          setViewMode('outreach-worklist');
        }}
      />
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DETAIL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'detail' && detail) {
    return (
      <>
        <DetailView
          detail={detail}
          onBack={() => {
            setSelectedPatientId(null);
            setViewMode(drillFilter ? 'drill' : 'dashboard');
          }}
          onLogContact={() => setShowContactLog(true)}
        />
        {showContactLog && (
          <ContactLogModal
            patientName={`${detail.patient.firstName} ${detail.patient.lastName}`}
            onSave={(record) => {
              dispatch({
                type: 'ADD_OUTREACH_RECORD',
                memberId: selectedPatientId!,
                record: { ...record, memberId: selectedPatientId! },
              });
              addToast('Contact logged successfully');
              setShowContactLog(false);
            }}
            onClose={() => setShowContactLog(false)}
          />
        )}
      </>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DRILL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'drill') {
    return (
      <div style={{ fontFamily: FONTS.body }}>
        <CMViewHeader
          onBack={() => { setViewMode('dashboard'); setDrillFilter(null); }}
          title={`Showing: ${drillLabel}`}
          subtitle={`${filteredRows.length} patients`}
        />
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
      {/* Priority Worklist CTA */}
      <div style={{
        background: 'linear-gradient(135deg, #151744 0%, #1E293B 50%, #2c3e50 100%)',
        borderRadius: 12, padding: '16px 20px', marginBottom: 20,
        display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
      }}>
        <ListOrdered style={{ width: 28, height: 28, color: 'rgba(255,255,255,0.7)', flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.white, fontFamily: FONTS.body, marginBottom: 2 }}>
            Outreach Priority Worklist
          </div>
          <div style={{ fontSize: 12, color: '#b8c4ce', fontFamily: FONTS.body }}>
            7 members in your panel · Sorted by urgency score. Start a guided 9-section outreach call workflow.
          </div>
        </div>
        <button
          onClick={() => setViewMode('outreach-worklist')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px',
            borderRadius: 10, border: 'none', background: COLORS.primary, color: COLORS.white,
            fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: FONTS.body, flexShrink: 0,
          }}
        >
          <Phone style={{ width: 16, height: 16 }} />
          Open Priority Worklist
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 24 }}>
        <KpiCard
          label="Avg Engagement"
          value={String(kpiValues.avg)}
          prev="52"
          icon={Activity}
          trend="up"
          suffix=""
          color={COLORS.blue}
          delay={0}
        />
        <KpiCard
          label="Members Unreached (<40)"
          value={String(memberCounts.unreached)}
          prev="18"
          icon={Users}
          trend="down"
          suffix=""
          color={COLORS.rose}
          delay={100}
          onClick={() => { setDrillFilter('unreached'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Members Pending Follow-up"
          value={String(memberCounts.pendingFollowup)}
          prev="34"
          icon={Clock}
          trend="down"
          suffix=""
          color={COLORS.amber}
          delay={200}
          onClick={() => { setDrillFilter('pending-followup'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Closed Loop Members"
          value={String(memberCounts.closedLoop)}
          prev="18"
          icon={CheckCircle2}
          trend="up"
          suffix=""
          color={COLORS.emerald}
          delay={300}
          onClick={() => { setDrillFilter('closed-loop'); setViewMode('drill'); }}
        />
      </div>

      {/* Campaign Cards */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
            Active Campaigns
          </h3>
          <button
            onClick={() => setShowCampaignBuilder(true)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '5px 12px', borderRadius: 6, border: `1px solid ${COLORS.blue}`,
              background: COLORS.blue, color: COLORS.white, fontSize: 11, fontWeight: 600,
              cursor: 'pointer', fontFamily: FONTS.body,
            }}
          >
            <Plus style={{ width: 12, height: 12 }} /> New Campaign
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
          {state.campaigns.map(camp => (
            <CampaignCard key={camp.id} campaign={camp} onClick={() => setViewMode('outreach-worklist')} />
          ))}
        </div>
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

      {/* Campaign Builder Modal */}
      {showCampaignBuilder && (
        <CampaignBuilder
          onSave={(campaign) => {
            dispatch({ type: 'ADD_CAMPAIGN', campaign });
            addToast('Campaign created successfully');
            setShowCampaignBuilder(false);
          }}
          onClose={() => setShowCampaignBuilder(false)}
        />
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   CAMPAIGN CARD
   ═══════════════════════════════════════════════════════════════ */
function CampaignCard({ campaign, onClick }: { campaign: CMCampaign; onClick?: () => void }) {
  const statusColors: Record<string, string> = {
    Active: COLORS.emerald,
    Paused: COLORS.amber,
    Completed: COLORS.slate,
    Draft: COLORS.slateLight,
  };
  const sc = statusColors[campaign.status] || COLORS.slate;
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? `Open campaign ${campaign.name}` : undefined}
      onKeyDown={onClick ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      } : undefined}
      style={{
      background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`,
      padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8,
      cursor: onClick ? 'pointer' : 'default',
      transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
    }}
      onMouseEnter={(e) => {
        if (!onClick) return;
        e.currentTarget.style.borderColor = '#7b8fa0';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)';
      }}
      onMouseLeave={(e) => {
        if (!onClick) return;
        e.currentTarget.style.borderColor = COLORS.border;
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Megaphone style={{ width: 14, height: 14, color: COLORS.blue }} />
        <span style={{ fontWeight: 700, fontSize: 13, color: COLORS.navy, fontFamily: FONTS.head, flex: 1 }}>
          {campaign.name}
        </span>
        <span style={{
          padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700,
          background: sc + '15',
          color: sc,
        }}>
          {campaign.status}
        </span>
      </div>
      <div style={{ fontSize: 11, color: COLORS.slateLight }}>{campaign.targetCriteria}</div>
      <div style={{ display: 'flex', gap: 16 }}>
        <MiniStat label="Members" value={String(campaign.memberCount)} />
        <MiniStat label="Response" value={`${campaign.responseRate}%`} />
        <MiniStat label="Channels" value={campaign.channels.join(', ')} />
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy }}>{value}</div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DETAIL VIEW COMPONENT
   ═══════════════════════════════════════════════════════════════ */
function DetailView({ detail, onBack, onLogContact }: {
  detail: PatientCMData;
  onBack: () => void;
  onLogContact: () => void;
}) {
  const [channelFilter, setChannelFilter] = useState<'All' | CMOutreachRecord['channel']>('All');

  const es = detail.engagementScore;
  const scoreColor = es.score > 70 ? '#0a8a7a' : es.score >= 40 ? '#f0a530' : '#e85d4a';

  const filteredOutreach = useMemo(() => {
    if (channelFilter === 'All') return detail.outreach;
    return detail.outreach.filter(o => o.channel === channelFilter);
  }, [detail.outreach, channelFilter]);

  const channels: ('All' | CMOutreachRecord['channel'])[] = ['All', 'Phone', 'SMS', 'Email', 'Mail'];
  const channelIcons: Record<string, React.ComponentType<{ style?: React.CSSProperties }>> = {
    Phone: Phone,
    SMS: MessageSquare,
    Email: Mail,
    Mail: Send,
  };

  return (
    <div style={{ fontFamily: FONTS.body }}>
      <CMPatientHeader patient={detail.patient} onBack={onBack} />

      {/* Engagement score card */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
        {/* Score ring */}
        <div style={{
          background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`,
          padding: '16px 24px', display: 'flex', alignItems: 'center', gap: 16, minWidth: 220,
        }}>
          <div style={{ position: 'relative', width: 64, height: 64 }}>
            <svg width={64} height={64} viewBox="0 0 64 64">
              <circle cx={32} cy={32} r={28} fill="none" stroke="#e2e8f0" strokeWidth={6} />
              <circle
                cx={32} cy={32} r={28} fill="none" stroke={scoreColor} strokeWidth={6}
                strokeLinecap="round"
                strokeDasharray={`${(es.score / 100) * 175.9} 175.9`}
                transform="rotate(-90 32 32)"
              />
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: scoreColor, fontFamily: FONTS.head }}>{es.score}</span>
            </div>
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Engagement Score</div>
            <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 2 }}>
              {es.successfulContacts}/{es.totalAttempts} contacts successful
            </div>
          </div>
        </div>

        {/* Rate cards */}
        <div style={{
          background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`,
          padding: '12px 20px', display: 'flex', gap: 24, alignItems: 'center',
        }}>
          <RateStat label="Response Rate" value={`${es.responseRate}%`} color={es.responseRate >= 60 ? COLORS.emerald : es.responseRate >= 40 ? COLORS.amber : COLORS.rose} />
          <div style={{ width: 1, height: 32, background: COLORS.borderLight }} />
          <RateStat label="Appt Adherence" value={`${es.appointmentAdherence}%`} color={es.appointmentAdherence >= 70 ? COLORS.emerald : es.appointmentAdherence >= 50 ? COLORS.amber : COLORS.rose} />
          <div style={{ width: 1, height: 32, background: COLORS.borderLight }} />
          <RateStat label="Last Contact" value={es.lastContactDate || '--'} color={COLORS.slate} />
        </div>
      </div>

      {/* Channel filter tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 12, borderBottom: `2px solid ${COLORS.border}` }}>
        {channels.map(ch => {
          const isActive = channelFilter === ch;
          const count = ch === 'All' ? detail.outreach.length : detail.outreach.filter(o => o.channel === ch).length;
          return (
            <button
              key={ch}
              onClick={() => setChannelFilter(ch)}
              style={{
                padding: '8px 16px', border: 'none', borderBottom: `2px solid ${isActive ? COLORS.blue : 'transparent'}`,
                background: 'transparent', color: isActive ? COLORS.blue : COLORS.slateLight,
                fontWeight: 700, fontSize: 11, fontFamily: FONTS.body, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 5, marginBottom: -2,
                transition: 'color 0.1s, border-color 0.1s',
              }}
            >
              {ch} <span style={{ fontSize: 11, fontWeight: 600, opacity: 0.7 }}>({count})</span>
            </button>
          );
        })}
      </div>

      {/* Contact log table */}
      <div style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, overflow: 'hidden', marginBottom: 14 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: FONTS.body, fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              <th style={thStyle}>Date</th>
              <th style={thStyle}>Channel</th>
              <th style={thStyle}>Dir</th>
              <th style={thStyle}>Performed By</th>
              <th style={thStyle}>Outcome</th>
              <th style={thStyle}>Summary</th>
              <th style={{ ...thStyle, textAlign: 'center' }}>Loop</th>
            </tr>
          </thead>
          <tbody>
            {filteredOutreach.map(o => {
              const ChIcon = channelIcons[o.channel] || Phone;
              const isReached = o.outcome.includes('Reached') || o.outcome.includes('Delivered');
              return (
                <tr key={o.id} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}
                  onMouseEnter={e => (e.currentTarget.style.background = COLORS.bg)}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <td style={{ padding: '7px 8px', whiteSpace: 'nowrap', fontSize: 11 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar style={{ width: 10, height: 10, color: COLORS.slateLight }} />
                      {o.date}
                    </span>
                  </td>
                  <td style={{ padding: '7px 8px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600, color: COLORS.navy }}>
                      <ChIcon style={{ width: 12, height: 12, color: COLORS.blue }} />
                      {o.channel}
                    </span>
                  </td>
                  <td style={{ padding: '7px 6px' }}>
                    {o.direction === 'Outbound'
                      ? <ArrowUpRight style={{ width: 13, height: 13, color: COLORS.blue }} />
                      : <ArrowDownLeft style={{ width: 13, height: 13, color: COLORS.emerald }} />}
                  </td>
                  <td style={{ padding: '7px 8px', fontSize: 11, color: COLORS.slate }}>{o.performedBy}</td>
                  <td style={{ padding: '7px 8px' }}>
                    <OutcomeBadge outcome={o.outcome} reached={isReached} />
                  </td>
                  <td style={{ padding: '7px 8px', fontSize: 11, color: COLORS.slateLight, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {o.summary}
                  </td>
                  <td style={{ padding: '7px 8px', textAlign: 'center' }}>
                    {o.closedLoop
                      ? <CheckCircle2 style={{ width: 14, height: 14, color: COLORS.emerald }} />
                      : <span style={{ width: 14, height: 14, display: 'inline-block', borderRadius: 7, border: `1.5px solid ${COLORS.border}` }} />}
                  </td>
                </tr>
              );
            })}
            {filteredOutreach.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: 24, textAlign: 'center', color: COLORS.slateLight, fontSize: 12 }}>
                  No outreach records for this channel.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Quick-action row */}
      <div style={{ display: 'flex', gap: 8 }}>
        <ActionButton icon={PhoneCall} label="Log Contact" color={COLORS.blue} onClick={onLogContact} />
        <ActionButton icon={Calendar} label="Schedule Follow-up" color={COLORS.amber} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════════ */
function RateStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 18, fontWeight: 800, color, fontFamily: FONTS.head, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.3px' }}>{label}</div>
    </div>
  );
}

function OutcomeBadge({ outcome, reached }: { outcome: string; reached: boolean }) {
  const bg = reached ? '#d0f0ed' : outcome.includes('Voicemail') ? '#fdf0cc' : '#eef2f5';
  const color = reached ? '#086e62' : outcome.includes('Voicemail') ? '#c08a20' : '#7b8fa0';
  return (
    <span style={{ display: 'inline-flex', padding: '2px 8px', borderRadius: 20, background: bg, fontSize: 11, fontWeight: 700, color, fontFamily: FONTS.body, whiteSpace: 'nowrap' }}>
      {outcome}
    </span>
  );
}

function ActionButton({ icon: Icon, label, color, onClick }: {
  icon: React.ComponentType<{ style?: React.CSSProperties }>;
  label: string;
  color: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 6,
        padding: '7px 14px', borderRadius: 8, border: `1px solid ${color}30`,
        background: color + '10', color, fontSize: 11, fontWeight: 700,
        cursor: 'pointer', fontFamily: FONTS.body, transition: 'background 0.12s',
      }}
      onMouseEnter={e => (e.currentTarget.style.background = color + '20')}
      onMouseLeave={e => (e.currentTarget.style.background = color + '10')}
    >
      <Icon style={{ width: 13, height: 13 }} /> {label}
    </button>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SHARED STYLES
   ═══════════════════════════════════════════════════════════════ */
const thStyle: React.CSSProperties = {
  textAlign: 'left', padding: '8px 8px', fontSize: 11, fontWeight: 700,
  color: '#7b8fa0', textTransform: 'uppercase', letterSpacing: '0.5px',
  whiteSpace: 'nowrap',
};
