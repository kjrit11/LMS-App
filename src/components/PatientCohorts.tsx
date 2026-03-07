import { useState, useMemo } from 'react';
import {
  Search, Filter, ArrowUpDown, Download, ChevronDown, ChevronRight,
  UsersRound, BarChart3, Bell, Activity, AlertTriangle, Pill,
  TrendingUp, Clock, Target, Plus, Hammer, ArrowLeft, ExternalLink,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { COLORS, FONTS, CHART_COLORS } from '@/config/tokens';
import { COHORTS, COHORT_ALERTS, PAYER_COLORS } from '@/config/cohortData';
import { PATIENTS } from '@/config/patientData';
import PatientDrillList from './PatientDrillList';
import DrillThroughView from './DrillThroughView';
import type { Patient } from '@/config/patientData';
import type { CohortDefinition, CohortAlert, PatientFilter, DrillDetail, DynamicCohort } from '@/types';
import CohortBuilder from './cohorts/CohortBuilder';
import CohortDetailView from './cohorts/CohortDetail';
import { filterPatients } from './cohorts/cohortFilterEngine';
import AppSelect from '@/components/shared/AppSelect';
import type { GlobalFilterState } from '@/design-system/components/GlobalFilterBar';
import { formatRAF } from '@/lib/formatters';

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
   PATIENT COHORTS — 5-Tab Hub
   ═══════════════════════════════════════════════════════════════ */

type TabId = 'management' | 'builder' | 'detail' | 'overview' | 'alerts';
type PayerFilter = 'All' | 'Medicare' | 'Medicaid' | 'Commercial';
type SortKey = 'members' | 'pmpm' | 'gap-closure' | 'hedis';

interface PatientCohortsProps {
  onSelectPatient?: (p: Patient) => void;
  globalFilters: GlobalFilterState;
}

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

function matchesGlobalRiskTier(highRiskShare: number, riskTier: string): boolean {
  if (riskTier === 'all') return true;
  if (riskTier === 'critical' || riskTier === 'high') return highRiskShare >= 25;
  if (riskTier === 'medium') return highRiskShare >= 12 && highRiskShare < 25;
  if (riskTier === 'low') return highRiskShare < 12;
  return true;
}

export default function PatientCohorts({ onSelectPatient, globalFilters }: PatientCohortsProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [expandedCohortId, setExpandedCohortId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [payerFilter, setPayerFilter] = useState<PayerFilter>('All');
  const [sortBy, setSortBy] = useState<SortKey>('members');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [showExportToast, setShowExportToast] = useState(false);

  // Dynamic cohort state
  const [dynamicCohorts, setDynamicCohorts] = useState<DynamicCohort[]>([]);
  const [selectedCohortId, setSelectedCohortId] = useState<string | null>(null);

  /* ── Filtering & Sorting ── */
  const filteredCohorts = useMemo(() => {
    let list = [...COHORTS];
    if (payerFilter !== 'All') list = list.filter(c => c.payer === payerFilter);
    if (globalFilters.riskTier !== 'all') {
      list = list.filter((cohort) => {
        const highRiskSegment = cohort.riskDistribution.find((segment) => segment.level.toLowerCase() === 'high');
        const highRiskShare = highRiskSegment ? (highRiskSegment.count / cohort.memberCount) * 100 : 0;
        return matchesGlobalRiskTier(highRiskShare, globalFilters.riskTier);
      });
    }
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
  }, [globalFilters.riskTier, payerFilter, searchQuery, sortBy, sortDir]);

  // Filter dynamic cohorts too
  const filteredDynamicCohorts = useMemo(() => {
    if (!searchQuery) return dynamicCohorts;
    const q = searchQuery.toLowerCase();
    return dynamicCohorts.filter(c => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
  }, [dynamicCohorts, searchQuery]);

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
    if (globalFilters.riskTier !== 'all') {
      list = list.filter((alert) => {
        if (globalFilters.riskTier === 'critical') return alert.severity === 'critical';
        if (globalFilters.riskTier === 'high') return alert.severity === 'critical' || alert.severity === 'warning';
        if (globalFilters.riskTier === 'medium') return alert.severity === 'warning';
        if (globalFilters.riskTier === 'low') return alert.severity === 'info';
        return true;
      });
    }
    return list;
  }, [globalFilters.riskTier, payerFilter, searchQuery]);

  const handleExport = () => {
    setShowExportToast(true);
    setTimeout(() => setShowExportToast(false), 2500);
  };

  const handleSort = (key: SortKey) => {
    if (sortBy === key) setSortDir(d => d === 'desc' ? 'asc' : 'desc');
    else { setSortBy(key); setSortDir('desc'); }
  };

  const handleSaveCohort = (cohort: DynamicCohort) => {
    setDynamicCohorts(prev => [...prev, cohort]);
    setActiveTab('management');
  };

  const handleSelectCohort = (id: string, type: 'predefined' | 'dynamic') => {
    setSelectedCohortId(`${type}:${id}`);
    setActiveTab('detail');
  };

  // Resolve selected cohort
  const selectedPredefined = selectedCohortId?.startsWith('predefined:')
    ? COHORTS.find(c => c.id === selectedCohortId.slice(11)) ?? null : null;
  const selectedDynamic = selectedCohortId?.startsWith('dynamic:')
    ? dynamicCohorts.find(c => c.id === selectedCohortId.slice(8)) ?? null : null;

  // Build tab list
  const tabs: { id: TabId; label: string; icon: typeof UsersRound; badge?: number }[] = [
    { id: 'overview', label: 'Population Overview', icon: BarChart3 },
    { id: 'management', label: 'Cohort Management', icon: UsersRound },
    { id: 'builder', label: 'Cohort Builder', icon: Hammer },
    ...(selectedCohortId ? [{ id: 'detail' as TabId, label: `Detail: ${selectedPredefined?.name ?? selectedDynamic?.name ?? ''}`, icon: BarChart3 }] : []),
    { id: 'alerts', label: 'Active Alerts', icon: Bell, badge: filteredAlerts.length },
  ];

  const showToolbar = activeTab === 'management' || activeTab === 'alerts';

  /* ═══ RENDER ═══ */
  return (
    <main style={{ flex: 1, minHeight: 0, overflow: 'hidden', background: COLORS.bg, fontFamily: FONTS.body, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '20px 24px 0', flexShrink: 0 }}>
        <div style={{ animation: 'fadeSlideUp 0.5s ease 0ms both' }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
            Patient Cohorts
          </h1>
          <p style={{ fontSize: 14, color: COLORS.slateLight, margin: '4px 0 16px' }}>
            Manage and monitor clinical cohort performance across all lines of business
          </p>
        </div>

        {/* Tab Bar */}
        <div style={{
          display: 'flex', gap: 0, borderBottom: `2px solid ${COLORS.border}`,
          marginBottom: 0, animation: 'fadeSlideUp 0.5s ease 80ms both',
        }}>
          {tabs.map(tab => {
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
                <Icon size={14} /> {tab.label}
                {tab.badge !== undefined && (
                  <span style={{
                    background: COLORS.rose, color: COLORS.white,
                    fontSize: 11, fontWeight: 700, borderRadius: 10,
                    padding: '1px 6px', marginLeft: 2,
                  }}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Toolbar (management + alerts only) */}
      {showToolbar && (
        <div style={{
          display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap',
          padding: '12px 24px', flexShrink: 0, animation: 'fadeSlideUp 0.5s ease 120ms both',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: COLORS.white, border: `1px solid ${COLORS.border}`,
            borderRadius: 8, padding: '6px 12px', flex: '1 1 220px', maxWidth: 320,
          }}>
            <Search size={15} color={COLORS.slateLight} />
            <input
              type="text" placeholder="Search cohorts or alerts..."
              value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              style={{ border: 'none', outline: 'none', background: 'transparent', fontFamily: FONTS.body, fontSize: 13, color: COLORS.navy, width: '100%' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '6px 10px' }}>
            <Filter size={14} color={COLORS.slateLight} />
            <AppSelect
              value={payerFilter}
              onChange={(value) => setPayerFilter(value as PayerFilter)}
              ariaLabel="Payer filter"
              options={PAYER_OPTIONS.map((payer) => ({ value: payer, label: payer === 'All' ? 'All Payers' : payer }))}
              selectStyle={{ height: 28, border: 'none', background: 'transparent', padding: '0 22px 0 0' }}
            />
          </div>
          {activeTab === 'management' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '6px 10px' }}>
              <ArrowUpDown size={14} color={COLORS.slateLight} />
              <AppSelect
                value={sortBy}
                onChange={(value) => handleSort(value as SortKey)}
                ariaLabel="Cohort sort"
                options={SORT_OPTIONS.map((sortOption) => ({ value: sortOption.key, label: `Sort: ${sortOption.label}` }))}
                selectStyle={{ height: 28, border: 'none', background: 'transparent', padding: '0 22px 0 0' }}
              />
              <button onClick={() => setSortDir(d => d === 'desc' ? 'asc' : 'desc')} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }} title={sortDir === 'desc' ? 'Descending' : 'Ascending'}>
                {sortDir === 'desc' ? '\u2193' : '\u2191'}
              </button>
            </div>
          )}
          {activeTab === 'management' && (
            <button
              onClick={() => setActiveTab('builder')}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: COLORS.blue, color: COLORS.white, border: 'none',
                borderRadius: 8, padding: '7px 14px', cursor: 'pointer',
                fontFamily: FONTS.body, fontSize: 13, fontWeight: 600,
              }}
            >
              <Plus size={14} /> New Cohort
            </button>
          )}
          <button onClick={handleExport} style={{ display: 'flex', alignItems: 'center', gap: 6, background: COLORS.navy, color: COLORS.white, border: 'none', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontFamily: FONTS.body, fontSize: 13, fontWeight: 600 }}>
            <Download size={14} /> Export
          </button>
        </div>
      )}

      {/* Tab Content */}
      <div
        data-testid="population-health-scroll-region"
        style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: activeTab === 'builder' || activeTab === 'detail' ? 0 : '0 24px 24px' }}
      >
        <div style={{ animation: 'fadeSlideUp 0.4s ease 0ms both' }}>
          {activeTab === 'management' && (
            <CohortManagementTab
              cohorts={filteredCohorts}
              dynamicCohorts={filteredDynamicCohorts}
              expandedId={expandedCohortId}
              onToggle={id => setExpandedCohortId(prev => prev === id ? null : id)}
              onSelectCohort={handleSelectCohort}
              onNewCohort={() => setActiveTab('builder')}
            />
          )}
          {activeTab === 'builder' && (
            <CohortBuilder onSave={handleSaveCohort} onSelectPatient={onSelectPatient} />
          )}
          {activeTab === 'detail' && (
            <CohortDetailView
              cohort={selectedPredefined}
              dynamicCohort={selectedDynamic}
              onBack={() => setActiveTab('management')}
              onSelectPatient={onSelectPatient}
            />
          )}
          {activeTab === 'overview' && <PopulationOverviewTab cohorts={filteredCohorts} dynamicCohorts={dynamicCohorts} />}
          {activeTab === 'alerts' && <ActiveAlertsTab alerts={filteredAlerts} />}
        </div>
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
  dynamicCohorts,
  expandedId,
  onToggle,
  onSelectCohort,
  onNewCohort,
}: {
  cohorts: CohortDefinition[];
  dynamicCohorts: DynamicCohort[];
  expandedId: string | null;
  onToggle: (id: string) => void;
  onSelectCohort: (id: string, type: 'predefined' | 'dynamic') => void;
  onNewCohort: () => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 12 }}>
      {/* Dynamic cohorts section */}
      {dynamicCohorts.length > 0 && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.blue, fontFamily: FONTS.head, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Custom Cohorts
            </span>
            <div style={{ flex: 1, height: 1, background: COLORS.border }} />
          </div>
          {dynamicCohorts.map((dc, i) => (
            <DynamicCohortRow key={dc.id} cohort={dc} delay={i * 40} onClick={() => onSelectCohort(dc.id, 'dynamic')} />
          ))}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '8px 0 4px' }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.head, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Pre-defined Cohorts
            </span>
            <div style={{ flex: 1, height: 1, background: COLORS.border }} />
          </div>
        </>
      )}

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
          onDetail={() => onSelectCohort(cohort.id, 'predefined')}
          delay={i * 40}
        />
      ))}

      {cohorts.length === 0 && dynamicCohorts.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: COLORS.slateLight, fontSize: 14 }}>
          No cohorts match the current filters.
          <div style={{ marginTop: 12 }}>
            <button onClick={onNewCohort} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: COLORS.blue, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: FONTS.body }}>
              <Plus size={14} /> Create Your First Cohort
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Dynamic Cohort Row ── */
function DynamicCohortRow({ cohort, delay, onClick }: { cohort: DynamicCohort; delay: number; onClick: () => void }) {
  const patients = useMemo(() => filterPatients(PATIENTS, cohort.criteria), [cohort.criteria]);
  const avgRaf = patients.length ? (patients.reduce((s, p) => s + p.raf, 0) / patients.length) : 0;
  const highPct = patients.length ? Math.round(patients.filter(p => p.riskLevel === 'HIGH').length / patients.length * 100) : 0;

  return (
    <div
      onClick={onClick}
      style={{
        display: 'grid', gridTemplateColumns: '8px 1fr 100px 100px 100px',
        gap: 12, padding: '12px 16px', alignItems: 'center',
        background: COLORS.white, borderRadius: 10,
        border: `1px solid ${COLORS.border}`,
        cursor: 'pointer', transition: 'all 0.2s ease',
        animation: `fadeSlideUp 0.4s ease ${delay}ms both`,
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = cohort.color + '60'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; }}
    >
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: cohort.color }} />
      <div>
        <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{cohort.name}</span>
        <span style={{ fontSize: 11, color: COLORS.blue, fontWeight: 600, marginLeft: 8, background: `${COLORS.blue}12`, padding: '1px 6px', borderRadius: 4 }}>Custom</span>
        {cohort.description && <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 2 }}>{cohort.description}</div>}
      </div>
      <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, textAlign: 'right' }}>{patients.length.toLocaleString()}</span>
      <span style={{ fontSize: 12, color: COLORS.slate, textAlign: 'right' }}>RAF {formatRAF(avgRaf)}</span>
      <span style={{ fontSize: 12, fontWeight: 600, color: highPct > 30 ? COLORS.rose : COLORS.emerald, textAlign: 'right' }}>{highPct}% High Risk</span>
    </div>
  );
}

/* ── Single Cohort Row ── */
function CohortRow({
  cohort,
  isExpanded,
  onToggle,
  onDetail,
  delay,
}: {
  cohort: CohortDefinition;
  isExpanded: boolean;
  onToggle: () => void;
  onDetail: () => void;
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
        <div style={{ color: COLORS.slateLight }}>
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: cohort.color, flexShrink: 0 }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{cohort.name}</span>
          <span style={{ fontSize: 11, fontWeight: 700, color: payerColor, background: payerColor + '14', padding: '2px 8px', borderRadius: 4 }}>
            {cohort.payer}
          </span>
        </div>
        <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, textAlign: 'right' }}>{cohort.memberCount.toLocaleString()}</span>
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: hedisColor }}>{cohort.hedisRate}%</span>
          <span style={{ fontSize: 12, color: COLORS.slateLight }}> / {cohort.hedisTarget}%</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ flex: 1, height: 8, background: COLORS.borderLight, borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: `${cohort.gapClosure}%`, height: '100%', background: gapColor, borderRadius: 4, transition: 'width 0.6s ease' }} />
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, color: gapColor, minWidth: 32, textAlign: 'right' }}>{cohort.gapClosure}%</span>
        </div>
        <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, textAlign: 'right' }}>${cohort.pmpm.toLocaleString()}</span>
        <div style={{ width: 72, height: 28 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={cohort.trendData}>
              <Line type="monotone" dataKey="members" stroke={cohort.color} strokeWidth={1.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {isExpanded && (
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16,
          padding: 20, background: COLORS.white,
          borderRadius: '0 0 10px 10px',
          border: `1px solid ${cohort.color}40`, borderTop: 'none',
          animation: 'fadeSlideUp 0.3s ease both',
        }}>
          {/* Risk Distribution */}
          <div style={{ background: COLORS.bg, borderRadius: 10, padding: 16, border: `1px solid ${COLORS.borderLight}` }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 8px' }}>Risk Distribution</h4>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={cohort.riskDistribution} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="count" nameKey="level">
                  {cohort.riskDistribution.map((seg, j) => <Cell key={j} fill={seg.color} stroke="none" />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend verticalAlign="bottom" height={30} formatter={(value: string) => <span style={{ fontSize: 11, color: COLORS.slate }}>{value}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Trend */}
          <div style={{ background: COLORS.bg, borderRadius: 10, padding: 16, border: `1px solid ${COLORS.borderLight}` }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 8px' }}>6-Month Member Trend</h4>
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
          {/* Care Gaps + View Detail button */}
          <div style={{ background: COLORS.bg, borderRadius: 10, padding: 16, border: `1px solid ${COLORS.borderLight}`, display: 'flex', flexDirection: 'column' }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 12px' }}>Top Care Gaps</h4>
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
                    <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 600, color: gap.rate > 20 ? COLORS.rose : gap.rate > 12 ? COLORS.amber : COLORS.emerald }}>{gap.rate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button
              onClick={(e) => { e.stopPropagation(); onDetail(); }}
              style={{
                marginTop: 'auto', paddingTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                padding: '8px 14px', borderRadius: 8, border: `1px solid ${COLORS.blue}`,
                background: 'transparent', color: COLORS.blue, cursor: 'pointer',
                fontSize: 12, fontWeight: 600, fontFamily: FONTS.body,
              }}
            >
              View Full Detail &rarr;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB 4 — POPULATION OVERVIEW
   ═══════════════════════════════════════════════════════════════ */

function PopulationOverviewTab({ cohorts, dynamicCohorts }: { cohorts: CohortDefinition[]; dynamicCohorts: DynamicCohort[] }) {
  const popData = cohorts.map(c => ({ name: c.name.length > 18 ? c.name.slice(0, 16) + '...' : c.name, fullName: c.name, members: c.memberCount, fill: c.color }));
  // Add dynamic cohorts
  const dynPopData = dynamicCohorts.map(dc => {
    const count = filterPatients(PATIENTS, dc.criteria).length;
    return { name: dc.name.length > 18 ? dc.name.slice(0, 16) + '...' : dc.name, fullName: dc.name, members: count, fill: dc.color };
  });
  const allPopData = [...dynPopData, ...popData];

  const hedisData = cohorts.map(c => ({ name: c.name.length > 14 ? c.name.slice(0, 12) + '...' : c.name, fullName: c.name, rate: c.hedisRate, target: c.hedisTarget }));
  const pmpmData = [...cohorts].sort((a, b) => b.pmpm - a.pmpm).map(c => ({ name: c.name.length > 14 ? c.name.slice(0, 12) + '...' : c.name, fullName: c.name, pmpm: c.pmpm, fill: c.color }));

  const totalMembers = cohorts.reduce((s, c) => s + c.memberCount, 0) + dynPopData.reduce((s, d) => s + d.members, 0);
  const avgHedis = cohorts.length ? (cohorts.reduce((s, c) => s + c.hedisRate, 0) / cohorts.length).toFixed(1) : '0';
  const avgGap = cohorts.length ? (cohorts.reduce((s, c) => s + c.gapClosure, 0) / cohorts.length).toFixed(0) : '0';
  const avgPmpm = cohorts.length ? Math.round(cohorts.reduce((s, c) => s + c.pmpm, 0) / cohorts.length) : 0;

  return (
    <div style={{ paddingTop: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Members', value: totalMembers.toLocaleString(), color: COLORS.blue, icon: UsersRound },
          { label: 'Avg HEDIS Rate', value: `${avgHedis}%`, color: COLORS.emerald, icon: TrendingUp },
          { label: 'Avg Gap Closure', value: `${avgGap}%`, color: COLORS.amber, icon: Target },
          { label: 'Avg PMPM', value: `$${avgPmpm.toLocaleString()}`, color: COLORS.violet, icon: BarChart3 },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} style={{ background: COLORS.white, borderRadius: 10, padding: '16px 20px', border: `1px solid ${COLORS.border}`, animation: `fadeSlideUp 0.4s ease ${i * 60}ms both` }}>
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div style={{ background: COLORS.white, borderRadius: 10, padding: 20, border: `1px solid ${COLORS.border}`, animation: 'fadeSlideUp 0.4s ease 200ms both' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 12px' }}>Cohort Population</h3>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={allPopData} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: COLORS.slate }} axisLine={false} tickLine={false} width={120} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [v.toLocaleString(), 'Members']} labelFormatter={(_: unknown, payload: Array<{ payload?: { fullName?: string } }>) => payload?.[0]?.payload?.fullName ?? ''} />
              <Bar dataKey="members" radius={[0, 4, 4, 0]} barSize={18}>
                {allPopData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: COLORS.white, borderRadius: 10, padding: 20, border: `1px solid ${COLORS.border}`, animation: 'fadeSlideUp 0.4s ease 260ms both' }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 12px' }}>HEDIS Performance vs Target</h3>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={hedisData} margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={(_: unknown, payload: Array<{ payload?: { fullName?: string } }>) => payload?.[0]?.payload?.fullName ?? ''} />
              <Legend verticalAlign="top" height={28} formatter={(v: string) => <span style={{ fontSize: 11, color: COLORS.slate }}>{v}</span>} />
              <Bar dataKey="rate" name="HEDIS Rate" fill={COLORS.blue} radius={[4, 4, 0, 0]} barSize={14} />
              <Bar dataKey="target" name="Target" fill={COLORS.borderLight} radius={[4, 4, 0, 0]} barSize={14} stroke={COLORS.slateLight} strokeWidth={1} strokeDasharray="3 3" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ background: COLORS.white, borderRadius: 10, padding: 20, border: `1px solid ${COLORS.border}`, animation: 'fadeSlideUp 0.4s ease 320ms both' }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 12px' }}>PMPM Cost by Cohort</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={pmpmData} margin={{ left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={60} />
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
   TAB 5 — ACTIVE ALERTS
   ═══════════════════════════════════════════════════════════════ */

function ActiveAlertsTab({ alerts }: { alerts: CohortAlert[] }) {
  const grouped = useMemo(() => {
    const map: Record<CohortAlert['type'], CohortAlert[]> = { adt: [], 'gap-deadline': [], 'risk-escalation': [], pdc: [] };
    for (const a of alerts) map[a.type].push(a);
    return map;
  }, [alerts]);

  const typeOrder: CohortAlert['type'][] = ['risk-escalation', 'adt', 'gap-deadline', 'pdc'];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, paddingTop: 12 }}>
      {typeOrder.map(type => {
        const items = grouped[type];
        if (items.length === 0) return null;
        const cfg = ALERT_TYPE_CONFIG[type];
        const Icon = cfg.icon;
        return (
          <div key={type}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: cfg.bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={14} color={cfg.color} />
              </div>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>{cfg.label}s</h3>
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
        <div style={{ textAlign: 'center', padding: 40, color: COLORS.slateLight, fontSize: 14 }}>No alerts match the current filters.</div>
      )}
    </div>
  );
}

function AlertCard({ alert, config, delay }: { alert: CohortAlert; config: { label: string; color: string; bgColor: string }; delay: number }) {
  const severityColor = alert.severity === 'critical' ? COLORS.rose : alert.severity === 'warning' ? COLORS.amber : COLORS.blue;
  const cohort = COHORTS.find(c => c.id === alert.cohortId);
  const payerColor = cohort ? PAYER_COLORS[cohort.payer] : COLORS.slateLight;

  return (
    <div style={{
      display: 'flex', gap: 12, padding: '12px 16px', background: COLORS.white, borderRadius: 8,
      border: `1px solid ${COLORS.border}`, borderLeft: `3px solid ${severityColor}`,
      animation: `fadeSlideUp 0.3s ease ${delay}ms both`,
    }}>
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: severityColor, marginTop: 5, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy }}>{alert.title}</span>
          <span style={{ fontSize: 11, fontWeight: 600, color: severityColor, background: severityColor + '14', padding: '1px 6px', borderRadius: 4, textTransform: 'uppercase' }}>{alert.severity}</span>
        </div>
        <p style={{ fontSize: 12, color: COLORS.slate, margin: '0 0 6px', lineHeight: 1.4 }}>{alert.detail}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: payerColor, background: payerColor + '14', padding: '2px 8px', borderRadius: 4 }}>{alert.cohortName}</span>
          {alert.patientName && <span style={{ fontSize: 11, color: COLORS.slateLight }}>{alert.patientName} ({alert.mrn})</span>}
          <span style={{ fontSize: 11, color: COLORS.slateLight, marginLeft: 'auto' }}>{alert.timestamp}</span>
        </div>
      </div>
    </div>
  );
}
