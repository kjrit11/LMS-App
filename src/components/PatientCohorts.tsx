import { useState, useMemo } from 'react';
import {
  Search, Filter, ArrowUpDown, Download, ChevronDown, ChevronRight,
  UsersRound, BarChart3, Bell, Activity, AlertTriangle, Pill,
  TrendingUp, Clock, Target,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { COLORS, FONTS } from '@/config/tokens';
import { COHORTS, COHORT_ALERTS, PAYER_COLORS } from '@/config/cohortData';
import type { CohortDefinition, CohortAlert } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   PATIENT COHORTS — Cohort Management | Population Overview | Active Alerts
   ═══════════════════════════════════════════════════════════════ */

type TabId = 'management' | 'overview' | 'alerts';
type PayerFilter = 'All' | 'Medicare' | 'Medicaid' | 'Commercial';
type SortKey = 'members' | 'pmpm' | 'gap-closure' | 'hedis';

const TABS: { id: TabId; label: string; icon: typeof UsersRound }[] = [
  { id: 'management', label: 'Cohort Management', icon: UsersRound },
  { id: 'overview', label: 'Population Overview', icon: BarChart3 },
  { id: 'alerts', label: 'Active Alerts', icon: Bell },
];

const PAYER_OPTIONS: PayerFilter[] = ['All', 'Medicare', 'Medicaid', 'Commercial'];
const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'members', label: 'Members' },
  { key: 'pmpm', label: 'PMPM Cost' },
  { key: 'gap-closure', label: 'Gap Closure' },
  { key: 'hedis', label: 'HEDIS Rate' },
];

const ALERT_TYPE_CONFIG: Record<CohortAlert['type'], { label: string; color: string; bgColor: string; icon: typeof Activity }> = {
  adt: { label: 'ADT Event', color: COLORS.blue, bgColor: COLORS.blueLight, icon: Activity },
  'gap-deadline': { label: 'Gap Deadline', color: COLORS.amber, bgColor: COLORS.amberLight, icon: Clock },
  'risk-escalation': { label: 'Risk Escalation', color: COLORS.rose, bgColor: COLORS.roseLight, icon: AlertTriangle },
  pdc: { label: 'PDC Alert', color: COLORS.violet, bgColor: COLORS.violetLight, icon: Pill },
};

const tooltipStyle: React.CSSProperties = {
  background: COLORS.white,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 8,
  fontSize: 12,
  fontFamily: FONTS.body,
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
};

export default function PatientCohorts() {
  const [activeTab, setActiveTab] = useState<TabId>('management');
  const [expandedCohortId, setExpandedCohortId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [payerFilter, setPayerFilter] = useState<PayerFilter>('All');
  const [sortBy, setSortBy] = useState<SortKey>('members');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [showExportToast, setShowExportToast] = useState(false);

  /* ── Filtering & Sorting ── */
  const filteredCohorts = useMemo(() => {
    let list = [...COHORTS];
    if (payerFilter !== 'All') list = list.filter(c => c.payer === payerFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
    }
    const dir = sortDir === 'desc' ? -1 : 1;
    list.sort((a, b) => {
      switch (sortBy) {
        case 'members': return (a.memberCount - b.memberCount) * dir;
        case 'pmpm': return (a.pmpm - b.pmpm) * dir;
        case 'gap-closure': return (a.gapClosure - b.gapClosure) * dir;
        case 'hedis': return (a.hedisRate - b.hedisRate) * dir;
      }
    });
    return list;
  }, [payerFilter, searchQuery, sortBy, sortDir]);

  const filteredAlerts = useMemo(() => {
    let list = [...COHORT_ALERTS];
    if (payerFilter !== 'All') {
      const cohortIds = COHORTS.filter(c => c.payer === payerFilter).map(c => c.id);
      list = list.filter(a => cohortIds.includes(a.cohortId));
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.detail.toLowerCase().includes(q) ||
        a.cohortName.toLowerCase().includes(q) ||
        (a.patientName && a.patientName.toLowerCase().includes(q))
      );
    }
    return list;
  }, [payerFilter, searchQuery]);

  const handleExport = () => {
    setShowExportToast(true);
    setTimeout(() => setShowExportToast(false), 2500);
  };

  const handleSort = (key: SortKey) => {
    if (sortBy === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortBy(key); setSortDir('desc'); }
  };

  /* ═══ RENDER ═══ */
  return (
    <main style={{ flex: 1, overflow: 'auto', background: COLORS.bg, fontFamily: FONTS.body, padding: '20px 24px' }}>
      {/* Header */}
      <div style={{ animation: 'fadeSlideUp 0.5s ease 0ms both' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
          Patient Cohorts
        </h1>
        <p style={{ fontSize: 14, color: COLORS.slateLight, margin: '4px 0 20px' }}>
          Manage and monitor clinical cohort performance across all lines of business
        </p>
      </div>

      {/* Toolbar */}
      <div style={{
        display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap',
        marginBottom: 16, animation: 'fadeSlideUp 0.5s ease 80ms both',
      }}>
        {/* Search */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: COLORS.white, border: `1px solid ${COLORS.border}`,
          borderRadius: 8, padding: '6px 12px', flex: '1 1 220px', maxWidth: 320,
        }}>
          <Search size={15} color={COLORS.slateLight} />
          <input
            type="text"
            placeholder="Search cohorts or alerts..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              border: 'none', outline: 'none', background: 'transparent',
              fontFamily: FONTS.body, fontSize: 13, color: COLORS.navy, width: '100%',
            }}
          />
        </div>

        {/* Payer Filter */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: COLORS.white, border: `1px solid ${COLORS.border}`,
          borderRadius: 8, padding: '6px 10px',
        }}>
          <Filter size={14} color={COLORS.slateLight} />
          <select
            value={payerFilter}
            onChange={e => setPayerFilter(e.target.value as PayerFilter)}
            style={{
              border: 'none', outline: 'none', background: 'transparent',
              fontFamily: FONTS.body, fontSize: 13, color: COLORS.navy, cursor: 'pointer',
            }}
          >
            {PAYER_OPTIONS.map(p => <option key={p} value={p}>{p === 'All' ? 'All Payers' : p}</option>)}
          </select>
        </div>

        {/* Sort */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: COLORS.white, border: `1px solid ${COLORS.border}`,
          borderRadius: 8, padding: '6px 10px',
        }}>
          <ArrowUpDown size={14} color={COLORS.slateLight} />
          <select
            value={sortBy}
            onChange={e => handleSort(e.target.value as SortKey)}
            style={{
              border: 'none', outline: 'none', background: 'transparent',
              fontFamily: FONTS.body, fontSize: 13, color: COLORS.navy, cursor: 'pointer',
            }}
          >
            {SORT_OPTIONS.map(s => <option key={s.key} value={s.key}>Sort: {s.label}</option>)}
          </select>
          <button
            onClick={() => setSortDir(d => d === 'desc' ? 'asc' : 'desc')}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', padding: 0,
              fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body,
            }}
            title={sortDir === 'desc' ? 'Descending' : 'Ascending'}
          >
            {sortDir === 'desc' ? '↓' : '↑'}
          </button>
        </div>

        {/* Export */}
        <button
          onClick={handleExport}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: COLORS.navy, color: COLORS.white, border: 'none',
            borderRadius: 8, padding: '7px 14px', cursor: 'pointer',
            fontFamily: FONTS.body, fontSize: 13, fontWeight: 600,
          }}
        >
          <Download size={14} /> Export
        </button>
      </div>

      {/* Tab Bar */}
      <div style={{
        display: 'flex', gap: 0, borderBottom: `2px solid ${COLORS.border}`,
        marginBottom: 20, animation: 'fadeSlideUp 0.5s ease 120ms both',
      }}>
        {TABS.map(tab => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '10px 20px', border: 'none', cursor: 'pointer',
                background: 'transparent', fontFamily: FONTS.body,
                fontSize: 13, fontWeight: active ? 700 : 500,
                color: active ? COLORS.navy : COLORS.slateLight,
                borderBottom: active ? `2px solid ${COLORS.navy}` : '2px solid transparent',
                marginBottom: -2, transition: 'all 0.2s ease',
              }}
            >
              <Icon size={15} /> {tab.label}
              {tab.id === 'alerts' && (
                <span style={{
                  background: COLORS.rose, color: COLORS.white,
                  fontSize: 10, fontWeight: 700, borderRadius: 10,
                  padding: '1px 6px', marginLeft: 2,
                }}>
                  {filteredAlerts.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div style={{ animation: 'fadeSlideUp 0.4s ease 0ms both' }}>
        {activeTab === 'management' && (
          <CohortManagementTab
            cohorts={filteredCohorts}
            expandedId={expandedCohortId}
            onToggle={id => setExpandedCohortId(prev => prev === id ? null : id)}
          />
        )}
        {activeTab === 'overview' && <PopulationOverviewTab cohorts={filteredCohorts} />}
        {activeTab === 'alerts' && <ActiveAlertsTab alerts={filteredAlerts} />}
      </div>

      {/* Export toast */}
      {showExportToast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, background: COLORS.navy,
          color: COLORS.white, padding: '12px 20px', borderRadius: 10,
          fontSize: 13, fontWeight: 600, fontFamily: FONTS.body,
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)', zIndex: 1000,
          animation: 'fadeSlideUp 0.3s ease both',
        }}>
          Export started — file will download shortly
        </div>
      )}
    </main>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB 1 — COHORT MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */

function CohortManagementTab({
  cohorts,
  expandedId,
  onToggle,
}: {
  cohorts: CohortDefinition[];
  expandedId: string | null;
  onToggle: (id: string) => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Column headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '28px 1fr 100px 140px 160px 90px 80px',
        gap: 8, padding: '0 16px', alignItems: 'center',
      }}>
        <span />
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5 }}>Cohort</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'right' }}>Members</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'right' }}>HEDIS Rate</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5 }}>Gap Closure</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'right' }}>PMPM</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center' }}>Trend</span>
      </div>

      {cohorts.map((cohort, i) => (
        <CohortRow
          key={cohort.id}
          cohort={cohort}
          isExpanded={expandedId === cohort.id}
          onToggle={() => onToggle(cohort.id)}
          delay={i * 40}
        />
      ))}

      {cohorts.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: COLORS.slateLight, fontSize: 14 }}>
          No cohorts match the current filters.
        </div>
      )}
    </div>
  );
}

/* ── Single Cohort Row ── */
function CohortRow({
  cohort,
  isExpanded,
  onToggle,
  delay,
}: {
  cohort: CohortDefinition;
  isExpanded: boolean;
  onToggle: () => void;
  delay: number;
}) {
  const hedisColor = cohort.hedisRate >= cohort.hedisTarget ? COLORS.emerald
    : cohort.hedisRate >= cohort.hedisTarget - 5 ? COLORS.amber
    : COLORS.rose;

  const gapColor = cohort.gapClosure >= 65 ? COLORS.emerald
    : cohort.gapClosure >= 45 ? COLORS.amber
    : COLORS.rose;

  const payerColor = PAYER_COLORS[cohort.payer];

  return (
    <div style={{ animation: `fadeSlideUp 0.4s ease ${delay}ms both` }}>
      {/* Main row */}
      <div
        onClick={onToggle}
        style={{
          display: 'grid',
          gridTemplateColumns: '28px 1fr 100px 140px 160px 90px 80px',
          gap: 8, padding: '12px 16px', alignItems: 'center',
          background: COLORS.white, borderRadius: isExpanded ? '10px 10px 0 0' : 10,
          border: `1px solid ${isExpanded ? cohort.color + '40' : COLORS.border}`,
          borderBottom: isExpanded ? `1px solid ${COLORS.borderLight}` : undefined,
          cursor: 'pointer', transition: 'all 0.2s ease',
        }}
        onMouseEnter={e => { if (!isExpanded) (e.currentTarget.style.borderColor = cohort.color + '60'); }}
        onMouseLeave={e => { if (!isExpanded) (e.currentTarget.style.borderColor = COLORS.border); }}
      >
        {/* Expand icon */}
        <div style={{ color: COLORS.slateLight }}>
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </div>

        {/* Name + payer badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: cohort.color, flexShrink: 0 }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{cohort.name}</span>
          <span style={{
            fontSize: 10, fontWeight: 700, color: payerColor,
            background: payerColor + '14', padding: '2px 8px', borderRadius: 4,
          }}>
            {cohort.payer}
          </span>
        </div>

        {/* Members */}
        <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, textAlign: 'right' }}>
          {cohort.memberCount.toLocaleString()}
        </span>

        {/* HEDIS rate / target */}
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: hedisColor }}>{cohort.hedisRate}%</span>
          <span style={{ fontSize: 12, color: COLORS.slateLight }}> / {cohort.hedisTarget}%</span>
        </div>

        {/* Gap closure progress bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            flex: 1, height: 8, background: COLORS.borderLight, borderRadius: 4, overflow: 'hidden',
          }}>
            <div style={{
              width: `${cohort.gapClosure}%`, height: '100%',
              background: gapColor, borderRadius: 4,
              transition: 'width 0.6s ease',
            }} />
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, color: gapColor, minWidth: 32, textAlign: 'right' }}>
            {cohort.gapClosure}%
          </span>
        </div>

        {/* PMPM */}
        <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, textAlign: 'right' }}>
          ${cohort.pmpm.toLocaleString()}
        </span>

        {/* Sparkline */}
        <div style={{ width: 72, height: 28 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={cohort.trendData}>
              <Line type="monotone" dataKey="members" stroke={cohort.color} strokeWidth={1.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Expanded 3-panel detail */}
      {isExpanded && <CohortDetail cohort={cohort} />}
    </div>
  );
}

/* ── Expanded Detail — 3-panel view ── */
function CohortDetail({ cohort }: { cohort: CohortDefinition }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16,
      padding: 20, background: COLORS.white,
      borderRadius: '0 0 10px 10px',
      border: `1px solid ${cohort.color}40`, borderTop: 'none',
      animation: 'fadeSlideUp 0.3s ease both',
    }}>
      {/* Panel 1: Risk Distribution (Radial/Pie Chart) */}
      <div style={{
        background: COLORS.bg, borderRadius: 10, padding: 16,
        border: `1px solid ${COLORS.borderLight}`,
      }}>
        <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 8px' }}>
          Risk Distribution
        </h4>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie
              data={cohort.riskDistribution}
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={70}
              paddingAngle={3}
              dataKey="count"
              nameKey="level"
            >
              {cohort.riskDistribution.map((seg, j) => (
                <Cell key={j} fill={seg.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend
              verticalAlign="bottom"
              height={30}
              formatter={(value: string) => <span style={{ fontSize: 11, color: COLORS.slate }}>{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Panel 2: 6-Month Member Trend */}
      <div style={{
        background: COLORS.bg, borderRadius: 10, padding: 16,
        border: `1px solid ${COLORS.borderLight}`,
      }}>
        <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 8px' }}>
          6-Month Member Trend
        </h4>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={cohort.trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} width={40} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line type="monotone" dataKey="members" stroke={cohort.color} strokeWidth={2} dot={{ r: 3, fill: cohort.color }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Panel 3: Top Care Gaps */}
      <div style={{
        background: COLORS.bg, borderRadius: 10, padding: 16,
        border: `1px solid ${COLORS.borderLight}`,
      }}>
        <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 12px' }}>
          Top Care Gaps
        </h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '4px 0', color: COLORS.slateLight, fontWeight: 600, fontSize: 11, borderBottom: `1px solid ${COLORS.border}` }}>Measure</th>
              <th style={{ textAlign: 'right', padding: '4px 0', color: COLORS.slateLight, fontWeight: 600, fontSize: 11, borderBottom: `1px solid ${COLORS.border}` }}>Open</th>
              <th style={{ textAlign: 'right', padding: '4px 0', color: COLORS.slateLight, fontWeight: 600, fontSize: 11, borderBottom: `1px solid ${COLORS.border}` }}>Rate</th>
            </tr>
          </thead>
          <tbody>
            {cohort.topCareGaps.map(gap => (
              <tr key={gap.measure}>
                <td style={{ padding: '6px 0', fontWeight: 600, color: COLORS.navy }}>{gap.measure}</td>
                <td style={{ padding: '6px 0', textAlign: 'right', color: COLORS.slate }}>{gap.openCount}</td>
                <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 600, color: gap.rate > 20 ? COLORS.rose : gap.rate > 12 ? COLORS.amber : COLORS.emerald }}>
                  {gap.rate}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB 2 — POPULATION OVERVIEW
   ═══════════════════════════════════════════════════════════════ */

function PopulationOverviewTab({ cohorts }: { cohorts: CohortDefinition[] }) {
  const popData = cohorts.map(c => ({ name: c.name.length > 18 ? c.name.slice(0, 16) + '...' : c.name, fullName: c.name, members: c.memberCount, fill: c.color }));
  const hedisData = cohorts.map(c => ({ name: c.name.length > 14 ? c.name.slice(0, 12) + '...' : c.name, fullName: c.name, rate: c.hedisRate, target: c.hedisTarget }));
  const pmpmData = [...cohorts].sort((a, b) => b.pmpm - a.pmpm).map(c => ({ name: c.name.length > 14 ? c.name.slice(0, 12) + '...' : c.name, fullName: c.name, pmpm: c.pmpm, fill: c.color }));

  /* Summary KPIs */
  const totalMembers = cohorts.reduce((s, c) => s + c.memberCount, 0);
  const avgHedis = cohorts.length ? (cohorts.reduce((s, c) => s + c.hedisRate, 0) / cohorts.length).toFixed(1) : '0';
  const avgGap = cohorts.length ? (cohorts.reduce((s, c) => s + c.gapClosure, 0) / cohorts.length).toFixed(0) : '0';
  const avgPmpm = cohorts.length ? Math.round(cohorts.reduce((s, c) => s + c.pmpm, 0) / cohorts.length) : 0;

  return (
    <div>
      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Members', value: totalMembers.toLocaleString(), color: COLORS.blue, icon: UsersRound },
          { label: 'Avg HEDIS Rate', value: `${avgHedis}%`, color: COLORS.emerald, icon: TrendingUp },
          { label: 'Avg Gap Closure', value: `${avgGap}%`, color: COLORS.amber, icon: Target },
          { label: 'Avg PMPM', value: `$${avgPmpm.toLocaleString()}`, color: COLORS.violet, icon: BarChart3 },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} style={{
              background: COLORS.white, borderRadius: 10, padding: '16px 20px',
              border: `1px solid ${COLORS.border}`,
              animation: `fadeSlideUp 0.4s ease ${i * 60}ms both`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: kpi.color + '14', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={16} color={kpi.color} />
                </div>
                <span style={{ fontSize: 12, color: COLORS.slateLight }}>{kpi.label}</span>
              </div>
              <span style={{ fontSize: 24, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{kpi.value}</span>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Horizontal bar: Population by Cohort */}
        <div style={{
          background: COLORS.white, borderRadius: 10, padding: 20,
          border: `1px solid ${COLORS.border}`,
          animation: 'fadeSlideUp 0.4s ease 200ms both',
        }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 12px' }}>
            Cohort Population
          </h3>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={popData} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: COLORS.slate }} axisLine={false} tickLine={false} width={120} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [v.toLocaleString(), 'Members']} labelFormatter={(_: unknown, payload: Array<{ payload?: { fullName?: string } }>) => payload?.[0]?.payload?.fullName ?? ''} />
              <Bar dataKey="members" radius={[0, 4, 4, 0]} barSize={18}>
                {popData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* HEDIS Performance vs Target */}
        <div style={{
          background: COLORS.white, borderRadius: 10, padding: 20,
          border: `1px solid ${COLORS.border}`,
          animation: 'fadeSlideUp 0.4s ease 260ms both',
        }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 12px' }}>
            HEDIS Performance vs Target
          </h3>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={hedisData} margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: COLORS.slateLight }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={(_: unknown, payload: Array<{ payload?: { fullName?: string } }>) => payload?.[0]?.payload?.fullName ?? ''} />
              <Legend verticalAlign="top" height={28} formatter={(v: string) => <span style={{ fontSize: 11, color: COLORS.slate }}>{v}</span>} />
              <Bar dataKey="rate" name="HEDIS Rate" fill={COLORS.blue} radius={[4, 4, 0, 0]} barSize={14} />
              <Bar dataKey="target" name="Target" fill={COLORS.borderLight} radius={[4, 4, 0, 0]} barSize={14} stroke={COLORS.slateLight} strokeWidth={1} strokeDasharray="3 3" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* PMPM Cost bar chart */}
      <div style={{
        background: COLORS.white, borderRadius: 10, padding: 20,
        border: `1px solid ${COLORS.border}`,
        animation: 'fadeSlideUp 0.4s ease 320ms both',
      }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 12px' }}>
          PMPM Cost by Cohort
        </h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={pmpmData} margin={{ left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: COLORS.slateLight }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={60} />
            <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `$${v.toLocaleString()}`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`$${v.toLocaleString()}`, 'PMPM']} labelFormatter={(_: unknown, payload: Array<{ payload?: { fullName?: string } }>) => payload?.[0]?.payload?.fullName ?? ''} />
            <Bar dataKey="pmpm" radius={[4, 4, 0, 0]} barSize={24}>
              {pmpmData.map((d, i) => <Cell key={i} fill={d.fill} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB 3 — ACTIVE ALERTS
   ═══════════════════════════════════════════════════════════════ */

function ActiveAlertsTab({ alerts }: { alerts: CohortAlert[] }) {
  const grouped = useMemo(() => {
    const map: Record<CohortAlert['type'], CohortAlert[]> = { adt: [], 'gap-deadline': [], 'risk-escalation': [], pdc: [] };
    for (const a of alerts) map[a.type].push(a);
    return map;
  }, [alerts]);

  const typeOrder: CohortAlert['type'][] = ['risk-escalation', 'adt', 'gap-deadline', 'pdc'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {typeOrder.map(type => {
        const items = grouped[type];
        if (items.length === 0) return null;
        const cfg = ALERT_TYPE_CONFIG[type];
        const Icon = cfg.icon;
        return (
          <div key={type}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 6,
                background: cfg.bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={14} color={cfg.color} />
              </div>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
                {cfg.label}s
              </h3>
              <span style={{ fontSize: 12, color: COLORS.slateLight }}>({items.length})</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {items.map((alert, i) => (
                <AlertCard key={alert.id} alert={alert} config={cfg} delay={i * 30} />
              ))}
            </div>
          </div>
        );
      })}

      {alerts.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: COLORS.slateLight, fontSize: 14 }}>
          No alerts match the current filters.
        </div>
      )}
    </div>
  );
}

function AlertCard({
  alert,
  config,
  delay,
}: {
  alert: CohortAlert;
  config: { label: string; color: string; bgColor: string };
  delay: number;
}) {
  const severityColor = alert.severity === 'critical' ? COLORS.rose : alert.severity === 'warning' ? COLORS.amber : COLORS.blue;
  const cohort = COHORTS.find(c => c.id === alert.cohortId);
  const payerColor = cohort ? PAYER_COLORS[cohort.payer] : COLORS.slateLight;

  return (
    <div style={{
      display: 'flex', gap: 12, padding: '12px 16px',
      background: COLORS.white, borderRadius: 8,
      border: `1px solid ${COLORS.border}`,
      borderLeft: `3px solid ${severityColor}`,
      animation: `fadeSlideUp 0.3s ease ${delay}ms both`,
    }}>
      {/* Severity dot */}
      <div style={{
        width: 8, height: 8, borderRadius: '50%',
        background: severityColor, marginTop: 5, flexShrink: 0,
      }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy }}>{alert.title}</span>
          <span style={{
            fontSize: 10, fontWeight: 600, color: severityColor,
            background: severityColor + '14', padding: '1px 6px', borderRadius: 4,
            textTransform: 'uppercase',
          }}>
            {alert.severity}
          </span>
        </div>
        <p style={{ fontSize: 12, color: COLORS.slate, margin: '0 0 6px', lineHeight: 1.4 }}>
          {alert.detail}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {/* Cohort badge */}
          <span style={{
            fontSize: 10, fontWeight: 700, color: payerColor,
            background: payerColor + '14', padding: '2px 8px', borderRadius: 4,
          }}>
            {alert.cohortName}
          </span>
          {/* Patient info */}
          {alert.patientName && (
            <span style={{ fontSize: 11, color: COLORS.slateLight }}>
              {alert.patientName} ({alert.mrn})
            </span>
          )}
          {/* Timestamp */}
          <span style={{ fontSize: 11, color: COLORS.slateLight, marginLeft: 'auto' }}>
            {alert.timestamp}
          </span>
        </div>
      </div>
    </div>
  );
}

