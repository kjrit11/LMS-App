import React, { useState, useMemo, useRef } from 'react';
import {
  Users, CheckCircle2, AlertTriangle, Clock, BarChart3,
  Filter, ChevronRight, ChevronUp, ChevronDown, Search,
  CheckCircle, XCircle,
  DollarSign,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCCMTimer } from '@/hooks/useCCMTimer';
import { PATIENTS } from '@/config/patientData';
import { CPT_CODES, computeCPTEligibility, CCM_TIME_ENTRIES } from '@/config/ccmData';
import { ChartCard, RenderChart } from '@/components/ChartCard';
import AppSelect from '@/components/shared/AppSelect';
import { getBillingCharts } from '@/config/cmChartData';
import type { CCMBillableStatus } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   STATUS BADGE STYLES
   ═══════════════════════════════════════════════════════════════ */
const STATUS_STYLES: Record<CCMBillableStatus, { bg: string; text: string }> = {
  'Not Started': { bg: '#7b8fa0', text: '#ffffff' },
  'In Progress': { bg: '#fdf0cc', text: '#92400e' },
  'Eligible':    { bg: '#d0f0ed', text: '#065f46' },
  'Eligible 60+': { bg: '#EFF6FF', text: '#151744' },
};

/* Row background by status */
const ROW_BG: Partial<Record<CCMBillableStatus, string>> = {
  'Eligible':     '#e6f5f3',
  'Eligible 60+': '#e6f5f3',
  'In Progress':  '#fef8e8',
};

/* ═══════════════════════════════════════════════════════════════
   FILTER OPTIONS
   ═══════════════════════════════════════════════════════════════ */
type StatusFilterValue = 'all' | 'eligible' | 'at-risk' | 'not-started';

const STATUS_FILTER_OPTIONS: { value: StatusFilterValue; label: string }[] = [
  { value: 'all', label: 'All Statuses' },
  { value: 'eligible', label: 'Eligible Only' },
  { value: 'at-risk', label: 'At Risk (10-19 min)' },
  { value: 'not-started', label: 'Not Started' },
];

/* ═══════════════════════════════════════════════════════════════
   SORT HELPERS
   ═══════════════════════════════════════════════════════════════ */
type SortColumn = 'totalMinutes' | 'status' | null;
type SortDir = 'asc' | 'desc';

const STATUS_ORDER: Record<CCMBillableStatus, number> = {
  'Not Started': 0,
  'In Progress': 1,
  'Eligible': 2,
  'Eligible 60+': 3,
};

/* ═══════════════════════════════════════════════════════════════
   BUILD PATIENT LOOKUP MAP
   ═══════════════════════════════════════════════════════════════ */
const PATIENT_MAP = new Map(PATIENTS.map(p => [p.id, p]));

/* ═══════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════ */
interface Props {
  onSelectPatient: (memberId: string) => void;
}

export default function CCMBilling({ onSelectPatient }: Props) {
  const { rollups } = useCCMTimer();
  const tableRef = useRef<HTMLDivElement>(null);

  /* --- filter state ------------------------------------------------- */
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('all');
  const [careManagerFilter, setCareManagerFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortCol, setSortCol] = useState<SortColumn>(null);
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  /* --- unique care managers ----------------------------------------- */
  const careManagers = useMemo(() => {
    const set = new Set(rollups.map(r => r.careManager));
    return Array.from(set).sort();
  }, [rollups]);

  /* --- KPI calculations --------------------------------------------- */
  const membersWithEntries = useMemo(() => rollups.filter(r => r.entryCount > 0), [rollups]);
  const totalMembers = membersWithEntries.length;
  const eligibleCount = useMemo(
    () => rollups.filter(r => r.billableStatus === 'Eligible' || r.billableStatus === 'Eligible 60+').length,
    [rollups],
  );
  const atRiskCount = useMemo(
    () => rollups.filter(r => r.billableStatus === 'In Progress').length,
    [rollups],
  );
  const notStartedCount = useMemo(
    () => rollups.filter(r => r.billableStatus === 'Not Started' && r.totalMinutes === 0).length,
    [rollups],
  );
  const avgMinutes = useMemo(() => {
    if (totalMembers === 0) return 0;
    const total = membersWithEntries.reduce((sum, r) => sum + r.totalMinutes, 0);
    return Math.round((total / totalMembers) * 10) / 10;
  }, [membersWithEntries, totalMembers]);

  /* --- CPT eligibility & revenue ------------------------------------ */
  const cptEligibility = useMemo(() => computeCPTEligibility(rollups), [rollups]);
  const totalProjectedRevenue = useMemo(() => cptEligibility.reduce((s, c) => s + c.projectedRevenue, 0), [cptEligibility]);

  /* --- billing charts ----------------------------------------------- */
  const billingCharts = useMemo(() => getBillingCharts(), []);

  /* --- filtered & sorted data --------------------------------------- */
  const filtered = useMemo(() => {
    let list = [...rollups];

    // status filter
    if (statusFilter === 'eligible') {
      list = list.filter(r => r.billableStatus === 'Eligible' || r.billableStatus === 'Eligible 60+');
    } else if (statusFilter === 'at-risk') {
      list = list.filter(r => r.billableStatus === 'In Progress');
    } else if (statusFilter === 'not-started') {
      list = list.filter(r => r.billableStatus === 'Not Started');
    }

    // care manager filter
    if (careManagerFilter !== 'all') {
      list = list.filter(r => r.careManager === careManagerFilter);
    }

    // search by member name
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      list = list.filter(r => r.memberName.toLowerCase().includes(term));
    }

    // sort
    if (sortCol === 'totalMinutes') {
      list.sort((a, b) => sortDir === 'asc' ? a.totalMinutes - b.totalMinutes : b.totalMinutes - a.totalMinutes);
    } else if (sortCol === 'status') {
      list.sort((a, b) => {
        const diff = STATUS_ORDER[a.billableStatus] - STATUS_ORDER[b.billableStatus];
        return sortDir === 'asc' ? diff : -diff;
      });
    }

    return list;
  }, [rollups, statusFilter, careManagerFilter, searchTerm, sortCol, sortDir]);

  /* --- sort handler ------------------------------------------------- */
  const handleSort = (col: SortColumn) => {
    if (sortCol === col) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir('desc');
    }
  };

  const drillToCohort = (nextStatus: StatusFilterValue) => {
    setStatusFilter(nextStatus);
    setCareManagerFilter('all');
    setSearchTerm('');
    setExpandedRow(null);
    tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /* --- styles ------------------------------------------------------- */
  const selectStyle: React.CSSProperties = {
    padding: '4px 8px', borderRadius: 6, border: `1px solid ${COLORS.border}`,
    fontSize: 11, fontFamily: FONTS.body, color: COLORS.slate, cursor: 'pointer',
    background: COLORS.white, outline: 'none',
  };

  const inputStyle: React.CSSProperties = {
    ...selectStyle,
    width: 180,
    paddingLeft: 26,
  };

  return (
    <div style={{ fontFamily: FONTS.body }}>
      {/* ─── KPI chips ─── */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
        <KpiChip icon={Users} label="Total Members" value={totalMembers} color={COLORS.blue} onClick={() => drillToCohort('all')} />
        <KpiChip icon={CheckCircle2} label="Eligible" value={eligibleCount} color={COLORS.emerald} onClick={() => drillToCohort('eligible')} />
        <KpiChip icon={AlertTriangle} label="At Risk 10-19m" value={atRiskCount} color={COLORS.amber} onClick={() => drillToCohort('at-risk')} />
        <KpiChip icon={Clock} label="Not Started" value={notStartedCount} color={COLORS.slateLight} onClick={() => drillToCohort('not-started')} />
        <KpiChip icon={BarChart3} label="Avg Minutes" value={avgMinutes} color={COLORS.violet} isDecimal onClick={() => { drillToCohort('all'); setSortCol('totalMinutes'); setSortDir('desc'); }} />
      </div>

      {/* ─── CPT Code Summary ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {CPT_CODES.map((cpt, i) => {
          const elig = cptEligibility[i];
          return (
            <div
              key={cpt.code}
              onClick={() => { drillToCohort('eligible'); setSortCol('totalMinutes'); setSortDir('desc'); }}
              style={{
                background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`,
                padding: '12px 14px', borderTop: `3px solid ${cpt.color}`,
                cursor: 'pointer', transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#7b8fa0'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style={{ fontSize: 16, fontWeight: 800, color: cpt.color, fontFamily: FONTS.head }}>{cpt.code}</div>
              <div style={{ fontSize: 11, color: COLORS.slateLight, marginBottom: 8, lineHeight: 1.3 }}>{cpt.description}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, lineHeight: 1 }}>{elig.eligible}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase' }}>Eligible</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.emerald, fontFamily: FONTS.head }}>${elig.projectedRevenue.toLocaleString()}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase' }}>Projected</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── Total Projected Revenue Banner ─── */}
      <div
        onClick={() => { drillToCohort('eligible'); setSortCol('totalMinutes'); setSortDir('desc'); }}
        style={{
        background: 'linear-gradient(135deg, #1E293B, #1e3a5f)', borderRadius: 10,
        padding: '14px 20px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12,
        cursor: 'pointer',
      }}>
        <DollarSign style={{ width: 20, height: 20, color: '#0a8a7a' }} />
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#7b8fa0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Projected Monthly Revenue</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: '#0a8a7a', fontFamily: FONTS.head }}>${totalProjectedRevenue.toLocaleString()}</div>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: '#7b8fa0' }}>@ ${CPT_CODES[0].reimbursementRate}/member (99490)</div>
          <div style={{ fontSize: 11, fontWeight: 600, color: '#e2e8f0' }}>Feb 2026 billing period</div>
        </div>
      </div>

      {/* ─── Revenue Charts ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 16 }}>
        <ChartCard
          title={billingCharts.chart1.title}
          delay={0}
          onClick={() => { drillToCohort('eligible'); setSortCol('totalMinutes'); setSortDir('desc'); }}
        >
          <RenderChart chart={billingCharts.chart1} />
        </ChartCard>
        <ChartCard
          title={billingCharts.chart2.title}
          delay={100}
          onClick={() => { drillToCohort('at-risk'); setSortCol('totalMinutes'); setSortDir('desc'); }}
        >
          <RenderChart chart={billingCharts.chart2} />
        </ChartCard>
      </div>

      {/* ─── Filter bar ─── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap',
        background: COLORS.white, borderRadius: 8, border: `1px solid ${COLORS.border}`, padding: '8px 12px',
      }}>
        <Filter style={{ width: 13, height: 13, color: COLORS.slateLight, flexShrink: 0 }} />

        <AppSelect
          value={statusFilter}
          onChange={(value) => setStatusFilter(value as StatusFilterValue)}
          options={STATUS_FILTER_OPTIONS.map((option) => ({ value: option.value, label: option.label }))}
          selectStyle={selectStyle}
        />

        <AppSelect
          value={careManagerFilter}
          onChange={setCareManagerFilter}
          options={[
            { value: 'all', label: 'All Care Managers' },
            ...careManagers.map((manager) => ({ value: manager, label: manager })),
          ]}
          selectStyle={selectStyle}
        />

        <div style={{ position: 'relative' }}>
          <Search style={{
            width: 12, height: 12, color: COLORS.slateLight,
            position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)',
          }} />
          <input
            type="text"
            placeholder="Search member..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ flex: 1 }} />

        <span style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600, whiteSpace: 'nowrap' }}>
          {filtered.length} members
        </span>
      </div>

      {/* ─── Table ─── */}
      <div ref={tableRef} style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: FONTS.body, fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              <th style={thStyle}>Member</th>
              <th style={thStyle}>MRN</th>
              <th
                style={{ ...thStyle, cursor: 'pointer', userSelect: 'none' }}
                onClick={() => handleSort('totalMinutes')}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  Total Minutes
                  <SortIcon active={sortCol === 'totalMinutes'} dir={sortCol === 'totalMinutes' ? sortDir : null} />
                </span>
              </th>
              <th
                style={{ ...thStyle, cursor: 'pointer', userSelect: 'none' }}
                onClick={() => handleSort('status')}
              >
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  Status
                  <SortIcon active={sortCol === 'status'} dir={sortCol === 'status' ? sortDir : null} />
                </span>
              </th>
              <th style={thStyle}>Billable CPT</th>
              <th style={thStyle}>Projected $</th>
              <th style={thStyle}>Last Activity</th>
              <th style={thStyle}>Care Manager</th>
              <th style={{ ...thStyle, textAlign: 'center' }}>Doc Complete?</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(row => {
              const patient = PATIENT_MAP.get(row.memberId);
              const mrn = patient?.mrn ?? `MRN-${row.memberId.slice(-6).toUpperCase()}`;
              const statusStyle = STATUS_STYLES[row.billableStatus];
              const bg = ROW_BG[row.billableStatus];

              return (
                <React.Fragment key={row.memberId}>
                  <tr
                    style={{
                      borderBottom: `1px solid ${COLORS.borderLight}`,
                      background: bg,
                      transition: 'background 0.15s',
                      cursor: 'pointer',
                    }}
                    onClick={() => setExpandedRow(expandedRow === row.memberId ? null : row.memberId)}
                    onMouseEnter={e => { e.currentTarget.style.background = bg ? bg : COLORS.bg; }}
                    onMouseLeave={e => { e.currentTarget.style.background = bg ?? ''; }}
                  >
                    {/* Member */}
                    <td style={{ padding: '7px 8px', minWidth: 160 }}>
                      <div
                        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                        onClick={(e) => { e.stopPropagation(); onSelectPatient(row.memberId); }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, color: COLORS.navy, fontSize: 12, lineHeight: 1.2 }}>
                            {row.memberName}
                          </div>
                        </div>
                        <ChevronRight style={{ width: 12, height: 12, color: COLORS.slateLight, flexShrink: 0 }} />
                      </div>
                    </td>

                    {/* MRN */}
                    <td style={{ padding: '7px 8px', fontSize: 11, color: COLORS.slateLight }}>{mrn}</td>

                    {/* Total Minutes with progress bar */}
                    <td style={{ padding: '7px 8px', minWidth: 120 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontWeight: row.totalMinutes >= 20 ? 800 : 400, color: COLORS.navy, minWidth: 48 }}>
                          {row.totalMinutes.toFixed(1)} min
                        </span>
                        <div style={{ flex: 1, height: 4, borderRadius: 2, background: '#e2e8f0', overflow: 'hidden', minWidth: 40 }}>
                          <div style={{
                            height: '100%', borderRadius: 2,
                            background: row.totalMinutes >= 20 ? COLORS.emerald : row.totalMinutes >= 10 ? COLORS.amber : COLORS.slateLight,
                            width: `${Math.min(100, (row.totalMinutes / 20) * 100)}%`,
                          }} />
                        </div>
                      </div>
                    </td>

                    {/* Status */}
                    <td style={{ padding: '7px 8px' }}>
                      <span style={{
                        display: 'inline-block', padding: '2px 8px', borderRadius: 10,
                        fontSize: 11, fontWeight: 700,
                        background: statusStyle.bg, color: statusStyle.text,
                      }}>
                        {row.billableStatus}
                      </span>
                    </td>

                    {/* Billable CPT */}
                    <td style={{ padding: '7px 8px' }}>
                      <span style={{
                        fontSize: 11, fontWeight: 700, color: COLORS.navy,
                        fontFamily: 'monospace',
                      }}>
                        {row.totalMinutes >= 90 ? '99489' : row.totalMinutes >= 60 ? '99487' : row.totalMinutes >= 40 ? '99439' : row.totalMinutes >= 20 ? '99490' : '--'}
                      </span>
                    </td>

                    {/* Projected Revenue */}
                    <td style={{ padding: '7px 8px' }}>
                      {row.totalMinutes >= 20 ? (
                        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.emerald }}>
                          ${(row.totalMinutes >= 90 ? 72.47 : row.totalMinutes >= 60 ? 131.83 : row.totalMinutes >= 40 ? 47.48 : 62.69).toFixed(2)}
                        </span>
                      ) : (
                        <span style={{ fontSize: 11, color: COLORS.slateLight }}>--</span>
                      )}
                    </td>

                    {/* Last Activity */}
                    <td style={{ padding: '7px 8px', fontSize: 11, color: COLORS.slateLight }}>
                      {row.lastActivityDate || '--'}
                    </td>

                    {/* Care Manager */}
                    <td style={{ padding: '7px 8px', fontSize: 11, color: COLORS.slate }}>
                      {row.careManager}
                    </td>

                    {/* Doc Complete */}
                    <td style={{ padding: '7px 8px', textAlign: 'center' }}>
                      {row.documentationComplete
                        ? <CheckCircle style={{ width: 15, height: 15, color: COLORS.emerald }} />
                        : <XCircle style={{ width: 15, height: 15, color: COLORS.rose }} />
                      }
                    </td>
                  </tr>

                  {/* Expanded time entries row */}
                  {expandedRow === row.memberId && (
                    <tr>
                      <td colSpan={9} style={{ padding: 0, background: COLORS.bg }}>
                        <div style={{ padding: '12px 16px' }}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', marginBottom: 8 }}>
                            Time Entries — {row.memberName}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {CCM_TIME_ENTRIES
                              .filter(e => e.memberId === row.memberId)
                              .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
                              .slice(0, 10)
                              .map(entry => (
                                <div key={entry.id} style={{
                                  display: 'flex', alignItems: 'center', gap: 12, padding: '6px 10px',
                                  background: COLORS.white, borderRadius: 6, border: `1px solid ${COLORS.borderLight}`,
                                  fontSize: 11,
                                }}>
                                  <span style={{ fontWeight: 700, color: COLORS.navy, minWidth: 70 }}>
                                    {new Date(entry.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                  </span>
                                  <span style={{ fontWeight: 600, color: COLORS.blue, minWidth: 50 }}>
                                    {entry.durationMinutes} min
                                  </span>
                                  <span style={{
                                    padding: '1px 6px', borderRadius: 4, background: '#EFF6FF',
                                    color: '#151744', fontSize: 11, fontWeight: 600,
                                  }}>{entry.activityType}</span>
                                  <span style={{ color: COLORS.slateLight, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {entry.note}
                                  </span>
                                </div>
                              ))
                            }
                            {CCM_TIME_ENTRIES.filter(e => e.memberId === row.memberId).length === 0 && (
                              <div style={{ padding: 12, textAlign: 'center', color: COLORS.slateLight, fontSize: 12 }}>
                                No time entries recorded this month.
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={9} style={{ padding: 32, textAlign: 'center', color: COLORS.slateLight, fontSize: 13 }}>
                  No members match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════════ */
function KpiChip({
  icon: Icon, label, value, color, isDecimal, onClick,
}: {
  icon: React.ComponentType<{ style?: React.CSSProperties }>;
  label: string;
  value: number;
  color: string;
  isDecimal?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      padding: '8px 14px', borderRadius: 8,
      background: COLORS.white, border: `1px solid ${COLORS.border}`,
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
      <div style={{
        width: 28, height: 28, borderRadius: 6,
        background: color + '14', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon style={{ width: 14, height: 14, color }} />
      </div>
      <div>
        <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, lineHeight: 1 }}>
          {isDecimal ? value.toFixed(1) : value}
        </div>
        <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, marginTop: 1 }}>{label}</div>
      </div>
    </button>
  );
}

function SortIcon({ active, dir }: { active: boolean; dir: SortDir | null }) {
  if (!active || !dir) {
    return <ChevronDown style={{ width: 10, height: 10, color: COLORS.border, opacity: 0.6 }} />;
  }
  return dir === 'asc'
    ? <ChevronUp style={{ width: 10, height: 10, color: COLORS.blue }} />
    : <ChevronDown style={{ width: 10, height: 10, color: COLORS.blue }} />;
}

/* ═══════════════════════════════════════════════════════════════
   SHARED STYLES
   ═══════════════════════════════════════════════════════════════ */
const thStyle: React.CSSProperties = {
  textAlign: 'left', padding: '8px 8px', fontSize: 11, fontWeight: 700,
  color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px',
  whiteSpace: 'nowrap',
};
