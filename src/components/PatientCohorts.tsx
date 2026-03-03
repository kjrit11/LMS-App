import { useState, useMemo } from 'react';
import {
  Search, Filter, ArrowUpDown, Download, ChevronDown, ChevronRight,
  UsersRound, BarChart3, Bell, Activity, AlertTriangle, Pill,
  TrendingUp, Clock, Target, ArrowLeft, ExternalLink,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { COLORS, FONTS, CHART_COLORS } from '@/config/tokens';
import { COHORTS, COHORT_ALERTS, PAYER_COLORS } from '@/config/cohortData';
import PatientDrillList from './PatientDrillList';
import DrillThroughView from './DrillThroughView';
import type { CohortDefinition, CohortAlert, PatientFilter, DrillDetail } from '@/types';
import type { Patient } from '@/config/patientData';

/* ═══════════════════════════════════════════════════════════════
   COHORT → PATIENT FILTER MAPPING
   Maps each cohort to a PatientFilter for drilling into its members.
   ═══════════════════════════════════════════════════════════════ */

const COHORT_PATIENT_FILTERS: Record<string, Omit<PatientFilter, 'label'>> = {
  'diabetes-mgmt': { conditions: ['Diabetes'] },
  'chf-care': { conditions: ['Congestive Heart Failure'] },
  'copd-respiratory': { conditions: ['COPD'] },
  'ckd-stages': { conditions: ['CKD'] },
  'behavioral-health': { conditions: ['Depressive', 'Anxiety', 'Bipolar'] },
  'maternal-health': { programs: ['PCM'] },
  'hypertension-ctrl': { conditions: ['Hypertension'] },
  'oncology-survivors': { conditions: ['Cancer'] },
  'chronic-pain': { conditions: ['Chronic Pain'] },
  'metabolic-syndrome': { conditions: ['Hyperlipidemia', 'Obesity'] },
};

function getCohortFilter(cohort: CohortDefinition): PatientFilter {
  const base = COHORT_PATIENT_FILTERS[cohort.id] || {};
  return {
    ...base,
    label: `${cohort.name} Cohort Members`,
  };
}

/* ═══════════════════════════════════════════════════════════════
   COHORT CARD DRILL-THROUGH DATA
   Builds DrillDetail objects for each metric card in the cohort detail view.
   ═══════════════════════════════════════════════════════════════ */

function buildCohortCardDrills(cohort: CohortDefinition): Record<string, DrillDetail> {
  const baseFilter = getCohortFilter(cohort);
  const hiPct = ((cohort.riskDistribution[0].count / cohort.memberCount) * 100).toFixed(1);
  const medPct = ((cohort.riskDistribution[1].count / cohort.memberCount) * 100).toFixed(1);
  const loPct = ((cohort.riskDistribution[2].count / cohort.memberCount) * 100).toFixed(1);

  return {
    /* ── Members card ── */
    members: {
      title: `${cohort.name} — Member Analysis`,
      subtitle: `${cohort.memberCount.toLocaleString()} members across risk tiers • ${cohort.payer}`,
      color: CHART_COLORS.chart2,
      summaryCards: [
        { label: 'Total Members', value: cohort.memberCount.toLocaleString() },
        { label: 'High Risk', value: cohort.riskDistribution[0].count.toLocaleString(), subtext: `${hiPct}% of cohort` },
        { label: 'Medium Risk', value: cohort.riskDistribution[1].count.toLocaleString(), subtext: `${medPct}% of cohort` },
        { label: 'Low Risk', value: cohort.riskDistribution[2].count.toLocaleString(), subtext: `${loPct}% of cohort` },
      ],
      breakdownTable: {
        headers: ['Risk Level', 'Members', '% of Cohort', 'Avg RAF', 'Avg Conditions'],
        rows: cohort.riskDistribution.map(r => ({
          'Risk Level': r.level,
          'Members': r.count,
          '% of Cohort': `${((r.count / cohort.memberCount) * 100).toFixed(1)}%`,
          'Avg RAF': r.level === 'High' ? '2.81' : r.level === 'Medium' ? '1.42' : '0.68',
          'Avg Conditions': r.level === 'High' ? 6 : r.level === 'Medium' ? 3 : 1,
        })),
      },
      chart: {
        type: 'line' as const,
        title: 'Member Enrollment Trend',
        data: cohort.trendData.map(t => ({ month: t.month, members: t.members })),
        lines: [{ key: 'members', color: CHART_COLORS.chart2, name: 'Members' }],
      },
      insights: [
        { type: 'negative' as const, text: `${cohort.riskDistribution[0].count} high-risk members (${hiPct}%) require priority care coordination` },
        { type: (cohort.trendData[5].members > cohort.trendData[0].members ? 'positive' : 'warning') as 'positive' | 'warning', text: `Enrollment ${cohort.trendData[5].members > cohort.trendData[0].members ? 'grew' : 'declined'} from ${cohort.trendData[0].members.toLocaleString()} to ${cohort.trendData[5].members.toLocaleString()} over the past 6 months` },
        { type: 'neutral' as const, text: `${cohort.payer} line of business with ${cohort.description.toLowerCase()}` },
      ],
      patientFilter: baseFilter,
      rowFilters: [
        { ...baseFilter, riskLevels: ['HIGH'], label: `${cohort.name} — High Risk` },
        { ...baseFilter, riskLevels: ['MEDIUM'], label: `${cohort.name} — Medium Risk` },
        { ...baseFilter, riskLevels: ['LOW'], label: `${cohort.name} — Low Risk` },
      ],
    },

    /* ── HEDIS Rate card ── */
    hedis: {
      title: `${cohort.name} — HEDIS Performance`,
      subtitle: `Current rate ${cohort.hedisRate}% against ${cohort.hedisTarget}% target`,
      color: cohort.hedisRate >= cohort.hedisTarget ? COLORS.emerald : cohort.hedisRate >= cohort.hedisTarget - 5 ? COLORS.amber : COLORS.rose,
      summaryCards: [
        { label: 'HEDIS Rate', value: `${cohort.hedisRate}%`, subtext: `Target: ${cohort.hedisTarget}%` },
        { label: 'Gap to Target', value: `${(cohort.hedisTarget - cohort.hedisRate).toFixed(1)}%`, subtext: cohort.hedisRate >= cohort.hedisTarget ? 'At or above' : 'Below target' },
        { label: 'Open Gaps', value: cohort.topCareGaps.reduce((s, g) => s + g.openCount, 0).toLocaleString(), subtext: `Across ${cohort.topCareGaps.length} measures` },
        { label: 'Top Measure Gap', value: cohort.topCareGaps[0]?.measure || 'N/A', subtext: `${cohort.topCareGaps[0]?.openCount || 0} open` },
      ],
      breakdownTable: {
        headers: ['Measure', 'Open Gaps', 'Gap Rate', 'Est. Impact', 'Priority'],
        rows: cohort.topCareGaps.map(g => ({
          'Measure': g.measure,
          'Open Gaps': g.openCount,
          'Gap Rate': `${g.rate}%`,
          'Est. Impact': `${(g.rate * 0.15).toFixed(1)}%`,
          'Priority': g.rate > 20 ? 'Critical' : g.rate > 12 ? 'High' : 'Standard',
        })),
      },
      chart: {
        type: 'bar' as const,
        title: 'Care Gap Distribution by Measure',
        data: cohort.topCareGaps.map(g => ({ measure: g.measure, 'Open Gaps': g.openCount, 'Gap Rate': g.rate })),
        bars: [{ key: 'Open Gaps', color: CHART_COLORS.chart3, name: 'Open Gaps' }],
      },
      insights: [
        { type: (cohort.hedisRate >= cohort.hedisTarget ? 'positive' : 'negative') as 'positive' | 'negative', text: `HEDIS composite rate is ${cohort.hedisRate >= cohort.hedisTarget ? 'at or above' : `${(cohort.hedisTarget - cohort.hedisRate).toFixed(1)}pp below`} the ${cohort.hedisTarget}% target` },
        { type: 'warning' as const, text: `${cohort.topCareGaps[0]?.measure} is the highest-gap measure at ${cohort.topCareGaps[0]?.rate}% — ${cohort.topCareGaps[0]?.openCount} members need outreach` },
        { type: 'neutral' as const, text: `Closing the top 2 measures could improve the composite rate by an estimated ${((cohort.topCareGaps[0]?.rate || 0) * 0.15 + (cohort.topCareGaps[1]?.rate || 0) * 0.15).toFixed(1)}%` },
      ],
      patientFilter: { ...baseFilter, careGapStatus: ['Open'], label: `${cohort.name} — Open Care Gaps` },
      rowFilters: cohort.topCareGaps.map(g => ({
        ...baseFilter,
        careGapMeasures: [g.measure],
        careGapStatus: ['Open'] as ('Open' | 'Closed' | 'Pending')[],
        label: `${cohort.name} — ${g.measure} Gaps`,
      })),
    },

    /* ── Gap Closure card ── */
    gap: {
      title: `${cohort.name} — Gap Closure Analysis`,
      subtitle: `${cohort.gapClosure}% of identified care gaps have been closed`,
      color: cohort.gapClosure >= 65 ? COLORS.emerald : cohort.gapClosure >= 45 ? COLORS.amber : COLORS.rose,
      summaryCards: [
        { label: 'Gap Closure Rate', value: `${cohort.gapClosure}%` },
        { label: 'Total Open Gaps', value: cohort.topCareGaps.reduce((s, g) => s + g.openCount, 0).toLocaleString() },
        { label: 'Highest Gap Rate', value: `${cohort.topCareGaps[0]?.rate || 0}%`, subtext: cohort.topCareGaps[0]?.measure || '' },
        { label: 'Members w/ Gaps', value: Math.round(cohort.memberCount * (1 - cohort.gapClosure / 100)).toLocaleString(), subtext: `of ${cohort.memberCount.toLocaleString()} total` },
      ],
      breakdownTable: {
        headers: ['Measure', 'Open', 'Closed', 'Closure Rate', 'Status'],
        rows: cohort.topCareGaps.map(g => {
          const closedCount = Math.round(g.openCount * (cohort.gapClosure / (100 - cohort.gapClosure)));
          return {
            'Measure': g.measure,
            'Open': g.openCount,
            'Closed': closedCount,
            'Closure Rate': `${Math.round((closedCount / (closedCount + g.openCount)) * 100)}%`,
            'Status': g.rate > 20 ? 'At Risk' : g.rate > 12 ? 'Needs Attention' : 'On Track',
          };
        }),
      },
      chart: {
        type: 'bar' as const,
        title: 'Open vs Closed Gaps by Measure',
        data: cohort.topCareGaps.map(g => {
          const closedCount = Math.round(g.openCount * (cohort.gapClosure / (100 - cohort.gapClosure)));
          return { measure: g.measure, Open: g.openCount, Closed: closedCount };
        }),
        bars: [
          { key: 'Closed', color: CHART_COLORS.chart2, name: 'Closed' },
          { key: 'Open', color: CHART_COLORS.chart5, name: 'Open' },
        ],
      },
      insights: [
        { type: (cohort.gapClosure >= 65 ? 'positive' : cohort.gapClosure >= 45 ? 'warning' : 'negative') as 'positive' | 'warning' | 'negative', text: `Overall closure rate of ${cohort.gapClosure}% is ${cohort.gapClosure >= 65 ? 'above the 65% benchmark' : 'below the 65% benchmark — additional outreach recommended'}` },
        { type: 'negative' as const, text: `${cohort.topCareGaps[0]?.measure} has the most open gaps (${cohort.topCareGaps[0]?.openCount}) — prioritize for closure campaigns` },
        { type: 'neutral' as const, text: `Estimated ${Math.round(cohort.memberCount * (1 - cohort.gapClosure / 100))} members still have at least one open care gap` },
      ],
      patientFilter: { ...baseFilter, careGapStatus: ['Open'], label: `${cohort.name} — Members with Open Gaps` },
      rowFilters: cohort.topCareGaps.map(g => ({
        ...baseFilter,
        careGapMeasures: [g.measure],
        careGapStatus: ['Open'] as ('Open' | 'Closed' | 'Pending')[],
        label: `${cohort.name} — ${g.measure} Open Gaps`,
      })),
    },

    /* ── PMPM Cost card ── */
    pmpm: {
      title: `${cohort.name} — Cost Analysis`,
      subtitle: `$${cohort.pmpm.toLocaleString()} per member per month`,
      color: COLORS.navy,
      summaryCards: [
        { label: 'PMPM Cost', value: `$${cohort.pmpm.toLocaleString()}` },
        { label: 'Annual Per Member', value: `$${(cohort.pmpm * 12).toLocaleString()}` },
        { label: 'Total Annual Spend', value: `$${((cohort.pmpm * 12 * cohort.memberCount) / 1000000).toFixed(1)}M`, subtext: `${cohort.memberCount.toLocaleString()} members` },
        { label: 'High-Risk PMPM (est)', value: `$${Math.round(cohort.pmpm * 2.4).toLocaleString()}`, subtext: `${cohort.riskDistribution[0].count} members` },
      ],
      breakdownTable: {
        headers: ['Risk Tier', 'Members', 'Est. PMPM', 'Annual Spend', '% of Total'],
        rows: [
          { 'Risk Tier': 'High', 'Members': cohort.riskDistribution[0].count, 'Est. PMPM': `$${Math.round(cohort.pmpm * 2.4).toLocaleString()}`, 'Annual Spend': `$${((Math.round(cohort.pmpm * 2.4) * 12 * cohort.riskDistribution[0].count) / 1000000).toFixed(1)}M`, '% of Total': `${Math.round((cohort.riskDistribution[0].count * 2.4 / (cohort.riskDistribution[0].count * 2.4 + cohort.riskDistribution[1].count * 1.0 + cohort.riskDistribution[2].count * 0.4)) * 100)}%` },
          { 'Risk Tier': 'Medium', 'Members': cohort.riskDistribution[1].count, 'Est. PMPM': `$${Math.round(cohort.pmpm * 1.0).toLocaleString()}`, 'Annual Spend': `$${((Math.round(cohort.pmpm * 1.0) * 12 * cohort.riskDistribution[1].count) / 1000000).toFixed(1)}M`, '% of Total': `${Math.round((cohort.riskDistribution[1].count * 1.0 / (cohort.riskDistribution[0].count * 2.4 + cohort.riskDistribution[1].count * 1.0 + cohort.riskDistribution[2].count * 0.4)) * 100)}%` },
          { 'Risk Tier': 'Low', 'Members': cohort.riskDistribution[2].count, 'Est. PMPM': `$${Math.round(cohort.pmpm * 0.4).toLocaleString()}`, 'Annual Spend': `$${((Math.round(cohort.pmpm * 0.4) * 12 * cohort.riskDistribution[2].count) / 1000000).toFixed(1)}M`, '% of Total': `${Math.round((cohort.riskDistribution[2].count * 0.4 / (cohort.riskDistribution[0].count * 2.4 + cohort.riskDistribution[1].count * 1.0 + cohort.riskDistribution[2].count * 0.4)) * 100)}%` },
        ],
      },
      chart: {
        type: 'bar' as const,
        title: 'Estimated PMPM by Risk Tier',
        data: [
          { tier: 'High', PMPM: Math.round(cohort.pmpm * 2.4) },
          { tier: 'Medium', PMPM: Math.round(cohort.pmpm * 1.0) },
          { tier: 'Low', PMPM: Math.round(cohort.pmpm * 0.4) },
        ],
        bars: [{ key: 'PMPM', color: CHART_COLORS.chart1, name: 'Est. PMPM ($)' }],
      },
      insights: [
        { type: (cohort.pmpm > 2000 ? 'negative' : cohort.pmpm > 1200 ? 'warning' : 'positive') as 'positive' | 'warning' | 'negative', text: `PMPM of $${cohort.pmpm.toLocaleString()} is ${cohort.pmpm > 2000 ? 'significantly above' : cohort.pmpm > 1200 ? 'above' : 'within'} typical benchmarks for ${cohort.payer} populations` },
        { type: 'negative' as const, text: `High-risk tier (${hiPct}% of members) drives an estimated ${Math.round((cohort.riskDistribution[0].count * 2.4 / (cohort.riskDistribution[0].count * 2.4 + cohort.riskDistribution[1].count * 1.0 + cohort.riskDistribution[2].count * 0.4)) * 100)}% of total spend` },
        { type: 'neutral' as const, text: `Total estimated annual cohort spend is $${((cohort.pmpm * 12 * cohort.memberCount) / 1000000).toFixed(1)}M across ${cohort.memberCount.toLocaleString()} members` },
      ],
      patientFilter: { ...baseFilter, riskLevels: ['HIGH'], label: `${cohort.name} — High-Cost Members` },
      rowFilters: [
        { ...baseFilter, riskLevels: ['HIGH'], label: `${cohort.name} — High Risk / High Cost` },
        { ...baseFilter, riskLevels: ['MEDIUM'], label: `${cohort.name} — Medium Risk` },
        { ...baseFilter, riskLevels: ['LOW'], label: `${cohort.name} — Low Risk / Low Cost` },
      ],
    },

    /* ── Top Care Gap card ── */
    topGap: {
      title: `${cohort.name} — ${cohort.topCareGaps[0]?.measure || 'Care Gap'} Analysis`,
      subtitle: `${cohort.topCareGaps[0]?.openCount || 0} open gaps at ${cohort.topCareGaps[0]?.rate || 0}% rate`,
      color: COLORS.rose,
      summaryCards: [
        { label: 'Measure', value: cohort.topCareGaps[0]?.measure || 'N/A' },
        { label: 'Open Gaps', value: (cohort.topCareGaps[0]?.openCount || 0).toLocaleString() },
        { label: 'Gap Rate', value: `${cohort.topCareGaps[0]?.rate || 0}%` },
        { label: 'Members Affected', value: (cohort.topCareGaps[0]?.openCount || 0).toLocaleString(), subtext: `of ${cohort.memberCount.toLocaleString()} total` },
      ],
      breakdownTable: {
        headers: ['Measure', 'Open Gaps', 'Gap Rate', 'Rank', 'Outreach Priority'],
        rows: cohort.topCareGaps.map((g, i) => ({
          'Measure': g.measure,
          'Open Gaps': g.openCount,
          'Gap Rate': `${g.rate}%`,
          'Rank': i + 1,
          'Outreach Priority': i === 0 ? 'Immediate' : i < 3 ? 'High' : 'Standard',
        })),
      },
      chart: {
        type: 'bar' as const,
        title: 'All Care Gap Measures — Open Count',
        data: cohort.topCareGaps.map(g => ({ measure: g.measure, 'Open Gaps': g.openCount })),
        bars: [{ key: 'Open Gaps', color: COLORS.rose, name: 'Open Gaps' }],
      },
      insights: [
        { type: 'negative' as const, text: `${cohort.topCareGaps[0]?.measure} is the #1 open gap with ${cohort.topCareGaps[0]?.openCount} members needing outreach` },
        { type: 'warning' as const, text: `Combined top-3 gaps account for ${cohort.topCareGaps.slice(0, 3).reduce((s, g) => s + g.openCount, 0)} open items — targeted campaigns recommended` },
        { type: 'neutral' as const, text: `Closing the top care gap could improve HEDIS composite by an estimated ${((cohort.topCareGaps[0]?.rate || 0) * 0.15).toFixed(1)}%` },
      ],
      patientFilter: { ...baseFilter, careGapMeasures: [cohort.topCareGaps[0]?.measure || ''], careGapStatus: ['Open'], label: `${cohort.name} — ${cohort.topCareGaps[0]?.measure} Gaps` },
      rowFilters: cohort.topCareGaps.map(g => ({
        ...baseFilter,
        careGapMeasures: [g.measure],
        careGapStatus: ['Open'] as ('Open' | 'Closed' | 'Pending')[],
        label: `${cohort.name} — ${g.measure} Gaps`,
      })),
    },
  };
}

/* ═══════════════════════════════════════════════════════════════
   PATIENT COHORTS — Cohort Management | Population Overview | Active Alerts
   ═══════════════════════════════════════════════════════════════ */

type TabId = 'management' | 'overview' | 'alerts';
type PayerFilter = 'All' | 'Medicare' | 'Medicaid' | 'Commercial';
type SortKey = 'members' | 'pmpm' | 'gap-closure' | 'hedis';

interface PatientCohortsProps {
  onSelectPatient?: (p: Patient) => void;
}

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

export default function PatientCohorts({ onSelectPatient }: PatientCohortsProps) {
  const [activeTab, setActiveTab] = useState<TabId>('management');
  const [expandedCohortId, setExpandedCohortId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [payerFilter, setPayerFilter] = useState<PayerFilter>('All');
  const [sortBy, setSortBy] = useState<SortKey>('members');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [showExportToast, setShowExportToast] = useState(false);

  /* ── Cohort detail drill state ── */
  const [selectedCohort, setSelectedCohort] = useState<CohortDefinition | null>(null);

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

  const handleCohortDrill = (cohort: CohortDefinition) => {
    setSelectedCohort(cohort);
    window.scrollTo?.({ top: 0 });
  };

  /* ═══ COHORT DETAIL VIEW ═══ */
  if (selectedCohort && onSelectPatient) {
    return (
      <CohortDetailView
        cohort={selectedCohort}
        onBack={() => setSelectedCohort(null)}
        onSelectPatient={onSelectPatient}
      />
    );
  }

  /* ═══ MAIN LIST VIEW ═══ */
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
            {sortDir === 'desc' ? '\u2193' : '\u2191'}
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
            onDrillCohort={handleCohortDrill}
          />
        )}
        {activeTab === 'overview' && <PopulationOverviewTab cohorts={filteredCohorts} onDrillCohort={handleCohortDrill} />}
        {activeTab === 'alerts' && <ActiveAlertsTab alerts={filteredAlerts} onDrillCohort={handleCohortDrill} />}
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
   COHORT DETAIL VIEW — shows cohort header + patient list
   ═══════════════════════════════════════════════════════════════ */

function CohortDetailView({
  cohort,
  onBack,
  onSelectPatient,
}: {
  cohort: CohortDefinition;
  onBack: () => void;
  onSelectPatient: (p: Patient) => void;
}) {
  const [cardDrill, setCardDrill] = useState<DrillDetail | null>(null);

  const hedisColor = cohort.hedisRate >= cohort.hedisTarget ? COLORS.emerald
    : cohort.hedisRate >= cohort.hedisTarget - 5 ? COLORS.amber
    : COLORS.rose;
  const gapColor = cohort.gapClosure >= 65 ? COLORS.emerald
    : cohort.gapClosure >= 45 ? COLORS.amber
    : COLORS.rose;
  const payerColor = PAYER_COLORS[cohort.payer];
  const filter = getCohortFilter(cohort);
  const drills = useMemo(() => buildCohortCardDrills(cohort), [cohort]);

  /* ── Card drill view ── */
  if (cardDrill) {
    return (
      <DrillThroughView
        detail={cardDrill}
        onBack={() => { setCardDrill(null); window.scrollTo?.({ top: 0 }); }}
        onSelectPatient={onSelectPatient}
      />
    );
  }

  const metricCards: { key: string; label: string; value: string; color: string; sub?: string }[] = [
    { key: 'members', label: 'Total Members', value: cohort.memberCount.toLocaleString(), color: COLORS.blue },
    { key: 'hedis', label: 'HEDIS Rate', value: `${cohort.hedisRate}%`, color: hedisColor, sub: `Target: ${cohort.hedisTarget}%` },
    { key: 'gap', label: 'Gap Closure', value: `${cohort.gapClosure}%`, color: gapColor },
    { key: 'pmpm', label: 'PMPM Cost', value: `$${cohort.pmpm.toLocaleString()}`, color: COLORS.navy },
    { key: 'topGap', label: 'Top Care Gap', value: cohort.topCareGaps[0]?.measure || 'N/A', color: COLORS.rose, sub: `${cohort.topCareGaps[0]?.openCount || 0} open` },
  ];

  return (
    <main style={{ flex: 1, overflow: 'auto', background: COLORS.bg, fontFamily: FONTS.body, padding: '20px 24px' }}>
      {/* Back + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, animation: 'fadeSlideUp 0.4s ease both' }}>
        <button
          onClick={onBack}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '7px 14px', borderRadius: 8,
            border: `1px solid ${COLORS.border}`, background: COLORS.white,
            cursor: 'pointer', fontFamily: FONTS.body, fontSize: 13,
            fontWeight: 600, color: COLORS.navy, transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = cohort.color; e.currentTarget.style.color = cohort.color; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.color = COLORS.navy; }}
        >
          <ArrowLeft size={15} /> Back to Cohorts
        </button>
        <span style={{ fontSize: 12, color: COLORS.slateLight }}>
          Patient Cohorts &rsaquo; {cohort.name}
        </span>
      </div>

      {/* Cohort header card */}
      <div style={{
        background: COLORS.white, borderRadius: 12, padding: '24px 28px',
        border: `1px solid ${COLORS.border}`, borderTop: `3px solid ${cohort.color}`,
        marginBottom: 20, animation: 'fadeSlideUp 0.4s ease 80ms both',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: cohort.color }} />
              <h1 style={{ fontSize: 22, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
                {cohort.name}
              </h1>
              <span style={{
                fontSize: 11, fontWeight: 700, color: payerColor,
                background: payerColor + '14', padding: '3px 10px', borderRadius: 4,
              }}>
                {cohort.payer}
              </span>
            </div>
            <p style={{ fontSize: 13, color: COLORS.slateLight, margin: 0 }}>
              {cohort.description}
            </p>
          </div>
        </div>

        {/* Summary metrics row — drill-through cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16 }}>
          {metricCards.map((m) => (
            <div
              key={m.key}
              role="button"
              tabIndex={0}
              onClick={() => { setCardDrill(drills[m.key]); window.scrollTo?.({ top: 0 }); }}
              onKeyDown={e => { if (e.key === 'Enter') { setCardDrill(drills[m.key]); window.scrollTo?.({ top: 0 }); } }}
              style={{
                background: COLORS.white, borderRadius: 8, padding: '12px 16px',
                border: `1px solid ${COLORS.borderLight}`,
                borderTop: `3px solid ${m.color}`,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = m.color;
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.10)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = COLORS.borderLight;
                e.currentTarget.style.borderTopColor = m.color;
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.3, marginBottom: 4 }}>
                {m.label}
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, color: m.color, fontFamily: FONTS.head }}>
                {m.value}
              </div>
              {m.sub && (
                <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 2 }}>{m.sub}</div>
              )}
              <div style={{
                fontSize: 10, color: m.color, marginTop: 8, opacity: 0.7,
                fontWeight: 600, letterSpacing: 0.2,
              }}>
                Click to drill →
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts row: Risk Distribution + Trend + Care Gaps */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16,
        marginBottom: 20, animation: 'fadeSlideUp 0.4s ease 160ms both',
      }}>
        {/* Risk Distribution */}
        <div style={{
          background: COLORS.white, borderRadius: 10, padding: 16,
          border: `1px solid ${COLORS.border}`,
        }}>
          <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 8px' }}>
            Risk Distribution
          </h4>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={cohort.riskDistribution}
                cx="50%" cy="50%"
                innerRadius={45} outerRadius={70}
                paddingAngle={3} dataKey="count" nameKey="level"
              >
                {cohort.riskDistribution.map((seg, j) => (
                  <Cell key={j} fill={seg.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend
                verticalAlign="bottom" height={30}
                formatter={(value: string) => <span style={{ fontSize: 11, color: COLORS.slate }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Member Trend */}
        <div style={{
          background: COLORS.white, borderRadius: 10, padding: 16,
          border: `1px solid ${COLORS.border}`,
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

        {/* Top Care Gaps */}
        <div style={{
          background: COLORS.white, borderRadius: 10, padding: 16,
          border: `1px solid ${COLORS.border}`,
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

      {/* Patient list */}
      <div style={{ animation: 'fadeSlideUp 0.4s ease 240ms both' }}>
        <PatientDrillList
          filter={filter}
          color={cohort.color}
          onSelectPatient={onSelectPatient}
        />
      </div>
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
  onDrillCohort,
}: {
  cohorts: CohortDefinition[];
  expandedId: string | null;
  onToggle: (id: string) => void;
  onDrillCohort: (cohort: CohortDefinition) => void;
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
          onDrill={() => onDrillCohort(cohort)}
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
  onDrill,
  delay,
}: {
  cohort: CohortDefinition;
  isExpanded: boolean;
  onToggle: () => void;
  onDrill: () => void;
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

      {/* Expanded 3-panel detail + View Members CTA */}
      {isExpanded && <CohortDetail cohort={cohort} onDrill={onDrill} />}
    </div>
  );
}

/* ── Expanded Detail — 3-panel view + View Members button ── */
function CohortDetail({ cohort, onDrill }: { cohort: CohortDefinition; onDrill: () => void }) {
  return (
    <div style={{
      padding: 20, background: COLORS.white,
      borderRadius: '0 0 10px 10px',
      border: `1px solid ${cohort.color}40`, borderTop: 'none',
      animation: 'fadeSlideUp 0.3s ease both',
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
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
                cx="50%" cy="50%"
                innerRadius={45} outerRadius={70}
                paddingAngle={3} dataKey="count" nameKey="level"
              >
                {cohort.riskDistribution.map((seg, j) => (
                  <Cell key={j} fill={seg.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend
                verticalAlign="bottom" height={30}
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

      {/* View Members CTA */}
      <button
        onClick={(e) => { e.stopPropagation(); onDrill(); }}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          width: '100%', padding: '12px 0', borderRadius: 8,
          border: `1.5px solid ${cohort.color}30`,
          background: cohort.color + '08',
          cursor: 'pointer', fontFamily: FONTS.body, fontSize: 13,
          fontWeight: 700, color: cohort.color, transition: 'all 0.2s ease',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = cohort.color + '14';
          e.currentTarget.style.borderColor = cohort.color + '50';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = cohort.color + '08';
          e.currentTarget.style.borderColor = cohort.color + '30';
        }}
      >
        <UsersRound size={15} />
        View {cohort.memberCount.toLocaleString()} Cohort Members
        <ExternalLink size={13} />
      </button>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB 2 — POPULATION OVERVIEW
   ═══════════════════════════════════════════════════════════════ */

function PopulationOverviewTab({ cohorts, onDrillCohort }: { cohorts: CohortDefinition[]; onDrillCohort: (cohort: CohortDefinition) => void }) {
  const popData = cohorts.map(c => ({ name: c.name.length > 18 ? c.name.slice(0, 16) + '...' : c.name, fullName: c.name, members: c.memberCount, fill: c.color, cohortId: c.id }));
  const hedisData = cohorts.map(c => ({ name: c.name.length > 14 ? c.name.slice(0, 12) + '...' : c.name, fullName: c.name, rate: c.hedisRate, target: c.hedisTarget, cohortId: c.id }));
  const pmpmData = [...cohorts].sort((a, b) => b.pmpm - a.pmpm).map(c => ({ name: c.name.length > 14 ? c.name.slice(0, 12) + '...' : c.name, fullName: c.name, pmpm: c.pmpm, fill: c.color, cohortId: c.id }));

  const handleBarClick = (data: { cohortId?: string }) => {
    if (data?.cohortId) {
      const cohort = COHORTS.find(c => c.id === data.cohortId);
      if (cohort) onDrillCohort(cohort);
    }
  };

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
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 4px' }}>
            Cohort Population
          </h3>
          <p style={{ fontSize: 11, color: COLORS.slateLight, margin: '0 0 12px' }}>Click a bar to view cohort members</p>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={popData} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: COLORS.slate }} axisLine={false} tickLine={false} width={120} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [v.toLocaleString(), 'Members']} labelFormatter={(_: unknown, payload: Array<{ payload?: { fullName?: string } }>) => payload?.[0]?.payload?.fullName ?? ''} />
              <Bar dataKey="members" radius={[0, 4, 4, 0]} barSize={18} cursor="pointer" onClick={handleBarClick}>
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
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 4px' }}>
            HEDIS Performance vs Target
          </h3>
          <p style={{ fontSize: 11, color: COLORS.slateLight, margin: '0 0 12px' }}>Click a bar to view cohort members</p>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={hedisData} margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: COLORS.slateLight }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={(_: unknown, payload: Array<{ payload?: { fullName?: string } }>) => payload?.[0]?.payload?.fullName ?? ''} />
              <Legend verticalAlign="top" height={28} formatter={(v: string) => <span style={{ fontSize: 11, color: COLORS.slate }}>{v}</span>} />
              <Bar dataKey="rate" name="HEDIS Rate" fill={COLORS.blue} radius={[4, 4, 0, 0]} barSize={14} cursor="pointer" onClick={handleBarClick} />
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
        <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 4px' }}>
          PMPM Cost by Cohort
        </h3>
        <p style={{ fontSize: 11, color: COLORS.slateLight, margin: '0 0 12px' }}>Click a bar to view cohort members</p>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={pmpmData} margin={{ left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: COLORS.slateLight }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={60} />
            <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `$${v.toLocaleString()}`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`$${v.toLocaleString()}`, 'PMPM']} labelFormatter={(_: unknown, payload: Array<{ payload?: { fullName?: string } }>) => payload?.[0]?.payload?.fullName ?? ''} />
            <Bar dataKey="pmpm" radius={[4, 4, 0, 0]} barSize={24} cursor="pointer" onClick={handleBarClick}>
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

function ActiveAlertsTab({ alerts, onDrillCohort }: { alerts: CohortAlert[]; onDrillCohort: (cohort: CohortDefinition) => void }) {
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
                <AlertCard key={alert.id} alert={alert} config={cfg} delay={i * 30} onDrillCohort={onDrillCohort} />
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
  onDrillCohort,
}: {
  alert: CohortAlert;
  config: { label: string; color: string; bgColor: string };
  delay: number;
  onDrillCohort: (cohort: CohortDefinition) => void;
}) {
  const severityColor = alert.severity === 'critical' ? COLORS.rose : alert.severity === 'warning' ? COLORS.amber : COLORS.blue;
  const cohort = COHORTS.find(c => c.id === alert.cohortId);
  const payerColor = cohort ? PAYER_COLORS[cohort.payer] : COLORS.slateLight;

  const handleClick = () => {
    if (cohort) onDrillCohort(cohort);
  };

  return (
    <div
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter') handleClick(); }}
      style={{
        display: 'flex', gap: 12, padding: '12px 16px',
        background: COLORS.white, borderRadius: 8,
        border: `1px solid ${COLORS.border}`,
        borderLeft: `3px solid ${severityColor}`,
        animation: `fadeSlideUp 0.3s ease ${delay}ms both`,
        cursor: 'pointer', transition: 'all 0.15s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = severityColor + '60';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = COLORS.border;
        e.currentTarget.style.borderLeftColor = severityColor;
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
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
          {/* View cohort link */}
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 3,
            fontSize: 11, fontWeight: 600, color: cohort?.color || COLORS.blue,
          }}>
            View Cohort <ChevronRight size={12} />
          </span>
          {/* Timestamp */}
          <span style={{ fontSize: 11, color: COLORS.slateLight, marginLeft: 'auto' }}>
            {alert.timestamp}
          </span>
        </div>
      </div>
    </div>
  );
}
