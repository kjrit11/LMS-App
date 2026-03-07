import { useState, useMemo, useRef } from 'react';
import {
  Search, Filter, ArrowUpDown, Download, ChevronDown, ChevronRight,
  HeartPulse, BarChart3, Bell, Activity, AlertTriangle, Pill,
  TrendingUp, Clock, Target, Users, X,
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { COLORS, FONTS } from '@/config/tokens';
import { CHRONIC_DISEASES, CHRONIC_DISEASE_ALERTS, CATEGORY_COLORS } from '@/config/chronicDiseaseData';
import { PATIENTS, type Patient } from '@/config/patientData';
import PatientDrillList from '@/components/PatientDrillList';
import AppSelect from '@/components/shared/AppSelect';
import type { ChronicDiseaseProgram, ChronicDiseaseAlert, DiseaseCategory, PatientFilter } from '@/types';
import type { GlobalFilterState } from '@/design-system/components/GlobalFilterBar';

/* ═══════════════════════════════════════════════════════════════
   CHRONIC DISEASE MANAGEMENT — Disease Programs | Population Overview | Active Alerts
   ═══════════════════════════════════════════════════════════════ */

type TabId = 'programs' | 'overview' | 'alerts';
type CategoryFilter = 'All' | DiseaseCategory;
type SortKey = 'members' | 'pmpm' | 'control-rate' | 'readmit';

const TABS: { id: TabId; label: string; icon: typeof HeartPulse }[] = [
  { id: 'programs', label: 'Disease Programs', icon: HeartPulse },
  { id: 'overview', label: 'Population Overview', icon: BarChart3 },
  { id: 'alerts', label: 'Active Alerts', icon: Bell },
];

const CATEGORY_OPTIONS: CategoryFilter[] = ['All', 'Cardiovascular', 'Respiratory', 'Renal', 'Metabolic', 'Behavioral'];
const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'members', label: 'Members' },
  { key: 'pmpm', label: 'PMPM Cost' },
  { key: 'control-rate', label: 'Control Rate' },
  { key: 'readmit', label: 'Readmit Rate' },
];

const ALERT_TYPE_CONFIG: Record<ChronicDiseaseAlert['type'], { label: string; color: string; bgColor: string; icon: typeof Activity }> = {
  readmission: { label: 'Readmission Risk', color: COLORS.rose, bgColor: COLORS.roseLight, icon: Activity },
  'control-drop': { label: 'Control Drop', color: COLORS.amber, bgColor: COLORS.amberLight, icon: AlertTriangle },
  'intervention-gap': { label: 'Intervention Gap', color: COLORS.amber, bgColor: COLORS.amberLight, icon: Clock },
  'med-adherence': { label: 'Medication Adherence', color: COLORS.violet, bgColor: COLORS.violetLight, icon: Pill },
};

const tooltipStyle: React.CSSProperties = {
  background: COLORS.white,
  border: `1px solid ${COLORS.border}`,
  borderRadius: 8,
  fontSize: 12,
  fontFamily: FONTS.body,
  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
};

/* ── Disease → patient condition substring mapping ── */
const DISEASE_CONDITION_MAP: Record<string, string[]> = {
  'diabetes-t2': ['Diabetes'],
  hypertension: ['Hypertension'],
  'heart-failure': ['Heart Failure'],
  copd: ['COPD'],
  'ckd-stage3': ['CKD'],
  depression: ['Depressive Disorder'],
  asthma: ['Asthma'],
  cad: ['Atrial Fibrillation', 'Peripheral Vascular'],
  obesity: ['Obesity'],
  anxiety: ['Anxiety'],
};

const SEVERITY_RISK_MAP: Record<string, 'HIGH' | 'MEDIUM' | 'LOW'> = {
  Severe: 'HIGH',
  Moderate: 'MEDIUM',
  Mild: 'LOW',
};

const ALL_CHRONIC_CONDITIONS = Object.values(DISEASE_CONDITION_MAP).flat();

interface Props {
  onSelectPatient: (p: Patient) => void;
  globalFilters: GlobalFilterState;
}

function matchesGlobalRiskTier(risk: 'HIGH' | 'MEDIUM' | 'LOW', riskTier: string): boolean {
  if (riskTier === 'all') return true;
  if (riskTier === 'critical' || riskTier === 'high') return risk === 'HIGH';
  if (riskTier === 'medium') return risk === 'MEDIUM';
  if (riskTier === 'low') return risk === 'LOW';
  return true;
}

function getProgramRisk(program: ChronicDiseaseProgram): 'HIGH' | 'MEDIUM' | 'LOW' {
  const dominant = [...program.severityDistribution].sort((a, b) => b.count - a.count)[0];
  if (!dominant) return 'MEDIUM';
  return SEVERITY_RISK_MAP[dominant.level] || 'MEDIUM';
}

export default function ChronicDiseaseManagement({ onSelectPatient, globalFilters }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>('programs');
  const [expandedDiseaseId, setExpandedDiseaseId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [sortBy, setSortBy] = useState<SortKey>('members');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [showExportToast, setShowExportToast] = useState(false);

  /* ── Drill-down state ── */
  const [drillFilter, setDrillFilter] = useState<PatientFilter | null>(null);
  const [drillColor, setDrillColor] = useState<string>(COLORS.blue);
  const drillRef = useRef<HTMLDivElement>(null);

  const openDrill = (filter: PatientFilter, color: string) => {
    setDrillFilter(filter);
    setDrillColor(color);
    setTimeout(() => drillRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  };
  const closeDrill = () => { setDrillFilter(null); };

  /* ── Filtering & Sorting ── */
  const filteredDiseases = useMemo(() => {
    let list = [...CHRONIC_DISEASES];
    if (categoryFilter !== 'All') list = list.filter(d => d.category === categoryFilter);
    if (globalFilters.riskTier !== 'all') {
      list = list.filter((disease) => matchesGlobalRiskTier(getProgramRisk(disease), globalFilters.riskTier));
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(d => d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q));
    }
    const dir = sortDir === 'desc' ? -1 : 1;
    list.sort((a, b) => {
      switch (sortBy) {
        case 'members': return (a.memberCount - b.memberCount) * dir;
        case 'pmpm': return (a.pmpm - b.pmpm) * dir;
        case 'control-rate': return (a.controlRate - b.controlRate) * dir;
        case 'readmit': return (a.readmitRate - b.readmitRate) * dir;
      }
    });
    return list;
  }, [categoryFilter, globalFilters.riskTier, searchQuery, sortBy, sortDir]);

  const filteredAlerts = useMemo(() => {
    let list = [...CHRONIC_DISEASE_ALERTS];
    const diseaseById = new Map(CHRONIC_DISEASES.map((d) => [d.id, d]));
    if (globalFilters.riskTier !== 'all') {
      list = list.filter((a) => {
        const disease = diseaseById.get(a.diseaseId);
        if (!disease) return true;
        return matchesGlobalRiskTier(getProgramRisk(disease), globalFilters.riskTier);
      });
    }
    if (categoryFilter !== 'All') {
      const diseaseIds = CHRONIC_DISEASES.filter(d => d.category === categoryFilter).map(d => d.id);
      list = list.filter(a => diseaseIds.includes(a.diseaseId));
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.detail.toLowerCase().includes(q) ||
        a.diseaseName.toLowerCase().includes(q) ||
        (a.patientName && a.patientName.toLowerCase().includes(q))
      );
    }
    return list;
  }, [categoryFilter, globalFilters.riskTier, searchQuery]);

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
    <main data-testid="chronic-disease-scroll-region" style={{ flex: 1, minHeight: 0, overflow: 'auto', background: COLORS.bg, fontFamily: FONTS.body, padding: '20px 24px' }}>
      {/* Header */}
      <div style={{ animation: 'fadeSlideUp 0.5s ease 0ms both' }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
          Chronic Disease Management
        </h1>
        <p style={{ fontSize: 14, color: COLORS.slateLight, margin: '4px 0 20px' }}>
          Disease prevalence, control rates, and intervention outcomes across all programs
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
            placeholder="Search diseases or alerts..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              border: 'none', outline: 'none', background: 'transparent',
              fontFamily: FONTS.body, fontSize: 13, color: COLORS.navy, width: '100%',
            }}
          />
        </div>

        {/* Category Filter */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: COLORS.white, border: `1px solid ${COLORS.border}`,
          borderRadius: 8, padding: '6px 10px',
        }}>
          <Filter size={14} color={COLORS.slateLight} />
          <AppSelect
            value={categoryFilter}
            onChange={(value) => setCategoryFilter(value as CategoryFilter)}
            ariaLabel="Disease category filter"
            options={CATEGORY_OPTIONS.map((category) => ({ value: category, label: category === 'All' ? 'All Categories' : category }))}
            selectStyle={{ height: 28, border: 'none', background: 'transparent', padding: '0 22px 0 0' }}
          />
        </div>

        {/* Sort */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: COLORS.white, border: `1px solid ${COLORS.border}`,
          borderRadius: 8, padding: '6px 10px',
        }}>
          <ArrowUpDown size={14} color={COLORS.slateLight} />
          <AppSelect
            value={sortBy}
            onChange={(value) => handleSort(value as SortKey)}
            ariaLabel="Disease sort"
            options={SORT_OPTIONS.map((sortOption) => ({ value: sortOption.key, label: `Sort: ${sortOption.label}` }))}
            selectStyle={{ height: 28, border: 'none', background: 'transparent', padding: '0 22px 0 0' }}
          />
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
              onClick={() => { setActiveTab(tab.id); closeDrill(); }}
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
                  fontSize: 11, fontWeight: 700, borderRadius: 10,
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
        {activeTab === 'programs' && (
          <DiseaseProgramsTab
            diseases={filteredDiseases}
            expandedId={expandedDiseaseId}
            onToggle={id => setExpandedDiseaseId(prev => prev === id ? null : id)}
            onDrill={openDrill}
          />
        )}
        {activeTab === 'overview' && <PopulationOverviewTab diseases={filteredDiseases} onDrill={openDrill} />}
        {activeTab === 'alerts' && <ActiveAlertsTab alerts={filteredAlerts} onDrill={openDrill} onSelectPatient={onSelectPatient} />}
      </div>

      {/* ── Drill-down patient list ── */}
      {drillFilter && (
        <div ref={drillRef} style={{ marginTop: 20, animation: 'fadeSlideUp 0.4s ease both' }}>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: 10,
          }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
              {drillFilter.label || 'Patient List'}
            </h3>
            <button
              onClick={closeDrill}
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                background: 'none', border: `1px solid ${COLORS.border}`,
                borderRadius: 6, padding: '4px 10px', cursor: 'pointer',
                fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body,
              }}
            >
              <X size={13} /> Close
            </button>
          </div>
          <PatientDrillList filter={drillFilter} color={drillColor} onSelectPatient={onSelectPatient} />
        </div>
      )}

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
   TAB 1 — DISEASE PROGRAMS
   ═══════════════════════════════════════════════════════════════ */

function DiseaseProgramsTab({
  diseases,
  expandedId,
  onToggle,
  onDrill,
}: {
  diseases: ChronicDiseaseProgram[];
  expandedId: string | null;
  onToggle: (id: string) => void;
  onDrill: (filter: PatientFilter, color: string) => void;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {/* Column headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '28px 1fr 100px 140px 120px 90px 80px 36px',
        gap: 8, padding: '0 16px', alignItems: 'center',
      }}>
        <span />
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5 }}>Condition</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'right' }}>Members</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'right' }}>Control Rate</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'right' }}>Readmit Rate</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'right' }}>PMPM</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center' }}>Trend</span>
        <span />
      </div>

      {diseases.map((disease, i) => (
        <DiseaseRow
          key={disease.id}
          disease={disease}
          isExpanded={expandedId === disease.id}
          onToggle={() => onToggle(disease.id)}
          onDrill={onDrill}
          delay={i * 40}
        />
      ))}

      {diseases.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: COLORS.slateLight, fontSize: 14 }}>
          No disease programs match the current filters.
        </div>
      )}
    </div>
  );
}

/* ── Single Disease Row ── */
function DiseaseRow({
  disease,
  isExpanded,
  onToggle,
  onDrill,
  delay,
}: {
  disease: ChronicDiseaseProgram;
  isExpanded: boolean;
  onToggle: () => void;
  onDrill: (filter: PatientFilter, color: string) => void;
  delay: number;
}) {
  const controlColor = disease.controlRate >= disease.controlTarget ? COLORS.emerald
    : disease.controlRate >= disease.controlTarget - 5 ? COLORS.amber
    : COLORS.rose;

  const readmitColor = disease.readmitRate <= 8 ? COLORS.emerald
    : disease.readmitRate <= 14 ? COLORS.amber
    : COLORS.rose;

  const catColor = CATEGORY_COLORS[disease.category];

  const handleDrillPatients = (e: React.MouseEvent) => {
    e.stopPropagation();
    const conditions = DISEASE_CONDITION_MAP[disease.id] || [disease.name];
    onDrill({ conditions, label: `${disease.name} — All Patients` }, disease.color);
  };

  return (
    <div style={{ animation: `fadeSlideUp 0.4s ease ${delay}ms both` }}>
      {/* Main row */}
      <div
        onClick={onToggle}
        style={{
          display: 'grid',
          gridTemplateColumns: '28px 1fr 100px 140px 120px 90px 80px 36px',
          gap: 8, padding: '12px 16px', alignItems: 'center',
          background: COLORS.white, borderRadius: isExpanded ? '10px 10px 0 0' : 10,
          border: `1px solid ${isExpanded ? disease.color + '40' : COLORS.border}`,
          borderBottom: isExpanded ? `1px solid ${COLORS.borderLight}` : undefined,
          cursor: 'pointer', transition: 'all 0.2s ease',
        }}
        onMouseEnter={e => { if (!isExpanded) (e.currentTarget.style.borderColor = disease.color + '60'); }}
        onMouseLeave={e => { if (!isExpanded) (e.currentTarget.style.borderColor = COLORS.border); }}
      >
        {/* Expand icon */}
        <div style={{ color: COLORS.slateLight }}>
          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </div>

        {/* Name + category badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: disease.color, flexShrink: 0 }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{disease.name}</span>
          <span style={{
            fontSize: 11, fontWeight: 700, color: catColor,
            background: catColor + '14', padding: '2px 8px', borderRadius: 4,
          }}>
            {disease.category}
          </span>
        </div>

        {/* Members */}
        <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, textAlign: 'right' }}>
          {disease.memberCount.toLocaleString()}
        </span>

        {/* Control rate / target */}
        <div style={{ textAlign: 'right' }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: controlColor }}>{disease.controlRate}%</span>
          <span style={{ fontSize: 12, color: COLORS.slateLight }}> / {disease.controlTarget}%</span>
        </div>

        {/* Readmit rate */}
        <span style={{ fontSize: 14, fontWeight: 700, color: readmitColor, textAlign: 'right' }}>
          {disease.readmitRate}%
        </span>

        {/* PMPM */}
        <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, textAlign: 'right' }}>
          ${disease.pmpm.toLocaleString()}
        </span>

        {/* Sparkline */}
        <div style={{ width: 72, height: 28 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={disease.trendData}>
              <Line type="monotone" dataKey="rate" stroke={disease.color} strokeWidth={1.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Drill to patients */}
        <button
          onClick={handleDrillPatients}
          title="View patients"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 28, height: 28, borderRadius: 6, border: `1px solid ${COLORS.border}`,
            background: COLORS.bg, cursor: 'pointer', transition: 'all 0.15s ease',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = disease.color + '14'; e.currentTarget.style.borderColor = disease.color; }}
          onMouseLeave={e => { e.currentTarget.style.background = COLORS.bg; e.currentTarget.style.borderColor = COLORS.border; }}
        >
          <Users size={13} color={disease.color} />
        </button>
      </div>

      {/* Expanded 3-panel detail */}
      {isExpanded && <DiseaseDetail disease={disease} onDrill={onDrill} />}
    </div>
  );
}

/* ── Expanded Detail — 3-panel view ── */
function DiseaseDetail({ disease, onDrill }: { disease: ChronicDiseaseProgram; onDrill: (filter: PatientFilter, color: string) => void }) {
  const conditions = DISEASE_CONDITION_MAP[disease.id] || [disease.name];

  const handlePieClick = (_: unknown, index: number) => {
    const seg = disease.severityDistribution[index];
    if (!seg) return;
    const riskLevel = SEVERITY_RISK_MAP[seg.level];
    if (riskLevel) {
      onDrill({ conditions, riskLevels: [riskLevel], label: `${disease.name} — ${seg.level} Severity` }, seg.color);
    } else {
      onDrill({ conditions, label: `${disease.name} — ${seg.level} Severity` }, disease.color);
    }
  };

  const handleInterventionClick = (intName: string) => {
    onDrill({ conditions, label: `${disease.name} — ${intName}` }, disease.color);
  };

  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16,
      padding: 20, background: COLORS.white,
      borderRadius: '0 0 10px 10px',
      border: `1px solid ${disease.color}40`, borderTop: 'none',
      animation: 'fadeSlideUp 0.3s ease both',
    }}>
      {/* Panel 1: Severity Distribution (Pie Chart) */}
      <div style={{
        background: COLORS.bg, borderRadius: 10, padding: 16,
        border: `1px solid ${COLORS.borderLight}`,
      }}>
        <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 8px' }}>
          Severity Distribution
        </h4>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie
              data={disease.severityDistribution}
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={70}
              paddingAngle={3}
              dataKey="count"
              nameKey="level"
              style={{ cursor: 'pointer' }}
              onClick={handlePieClick}
            >
              {disease.severityDistribution.map((seg, j) => (
                <Cell key={j} fill={seg.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [v.toLocaleString(), 'Members']} />
            <Legend
              verticalAlign="bottom"
              height={30}
              formatter={(value: string) => <span style={{ fontSize: 11, color: COLORS.slate }}>{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
        <div style={{ fontSize: 11, color: COLORS.slateLight, textAlign: 'center', marginTop: 2 }}>Click a segment to view patients</div>
      </div>

      {/* Panel 2: 6-Month Control Rate Trend */}
      <div style={{
        background: COLORS.bg, borderRadius: 10, padding: 16,
        border: `1px solid ${COLORS.borderLight}`,
      }}>
        <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 8px' }}>
          6-Month Control Rate Trend
        </h4>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={disease.trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} width={40} domain={[0, 100]} tickFormatter={(v: number) => `${v}%`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v}%`, 'Control Rate']} />
            <Line type="monotone" dataKey="rate" stroke={disease.color} strokeWidth={2} dot={{ r: 3, fill: disease.color }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Panel 3: Top Interventions */}
      <div style={{
        background: COLORS.bg, borderRadius: 10, padding: 16,
        border: `1px solid ${COLORS.borderLight}`,
      }}>
        <h4 style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 12px' }}>
          Top Interventions
        </h4>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '4px 0', color: COLORS.slateLight, fontWeight: 600, fontSize: 11, borderBottom: `1px solid ${COLORS.border}` }}>Intervention</th>
              <th style={{ textAlign: 'right', padding: '4px 0', color: COLORS.slateLight, fontWeight: 600, fontSize: 11, borderBottom: `1px solid ${COLORS.border}` }}>Enrolled</th>
              <th style={{ textAlign: 'right', padding: '4px 0', color: COLORS.slateLight, fontWeight: 600, fontSize: 11, borderBottom: `1px solid ${COLORS.border}` }}>Adherence</th>
            </tr>
          </thead>
          <tbody>
            {disease.topInterventions.map(int => (
              <tr
                key={int.name}
                onClick={() => handleInterventionClick(int.name)}
                style={{ cursor: 'pointer', transition: 'background 0.15s ease' }}
                onMouseEnter={e => { e.currentTarget.style.background = disease.color + '0A'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
              >
                <td style={{ padding: '6px 0', fontWeight: 600, color: COLORS.navy }}>{int.name}</td>
                <td style={{ padding: '6px 0', textAlign: 'right', color: COLORS.slate }}>{int.enrolled.toLocaleString()}</td>
                <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 600, color: int.adherenceRate >= 75 ? COLORS.emerald : int.adherenceRate >= 60 ? COLORS.amber : COLORS.rose }}>
                  {int.adherenceRate}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ fontSize: 11, color: COLORS.slateLight, textAlign: 'center', marginTop: 6 }}>Click a row to view patients</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB 2 — POPULATION OVERVIEW
   ═══════════════════════════════════════════════════════════════ */

function PopulationOverviewTab({ diseases, onDrill }: { diseases: ChronicDiseaseProgram[]; onDrill: (filter: PatientFilter, color: string) => void }) {
  const popData = diseases.map(d => ({ name: d.name.length > 18 ? d.name.slice(0, 16) + '...' : d.name, fullName: d.name, members: d.memberCount, fill: d.color, diseaseId: d.id }));
  const controlData = diseases.map(d => ({ name: d.name.length > 14 ? d.name.slice(0, 12) + '...' : d.name, fullName: d.name, rate: d.controlRate, target: d.controlTarget, fill: d.color, diseaseId: d.id }));
  const pmpmData = [...diseases].sort((a, b) => b.pmpm - a.pmpm).map(d => ({ name: d.name.length > 14 ? d.name.slice(0, 12) + '...' : d.name, fullName: d.name, pmpm: d.pmpm, fill: d.color, diseaseId: d.id }));

  /* Summary KPIs */
  const totalMembers = diseases.reduce((s, d) => s + d.memberCount, 0);
  const avgControl = diseases.length ? (diseases.reduce((s, d) => s + d.controlRate, 0) / diseases.length).toFixed(1) : '0';
  const avgReadmit = diseases.length ? (diseases.reduce((s, d) => s + d.readmitRate, 0) / diseases.length).toFixed(1) : '0';
  const avgPmpm = diseases.length ? Math.round(diseases.reduce((s, d) => s + d.pmpm, 0) / diseases.length) : 0;

  const drillByDiseaseId = (diseaseId: string, label: string) => {
    const disease = CHRONIC_DISEASES.find(d => d.id === diseaseId);
    const conditions = DISEASE_CONDITION_MAP[diseaseId] || (disease ? [disease.name] : ALL_CHRONIC_CONDITIONS);
    onDrill({ conditions, label }, disease?.color || COLORS.blue);
  };

  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
  const handleBarClick = (data: any) => {
    if (data?.activePayload?.[0]?.payload) {
      const p = data.activePayload[0].payload;
      drillByDiseaseId(p.diseaseId, `${p.fullName} — Patients`);
    }
  };

  const kpiDrills: PatientFilter[] = [
    { conditions: ALL_CHRONIC_CONDITIONS, label: 'All Chronic Disease Members' },
    { conditions: ALL_CHRONIC_CONDITIONS, label: 'All Chronic Disease Members — Control Rate' },
    { riskLevels: ['HIGH'], label: 'High-Risk Chronic Members — Readmission' },
    { riskLevels: ['HIGH', 'MEDIUM'], conditions: ALL_CHRONIC_CONDITIONS, label: 'Medium+ Risk Chronic Members — Cost' },
  ];
  const kpiColors = [COLORS.blue, COLORS.emerald, COLORS.rose, COLORS.violet];

  return (
    <div>
      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Chronic Members', value: totalMembers.toLocaleString(), color: COLORS.blue, icon: HeartPulse },
          { label: 'Avg Control Rate', value: `${avgControl}%`, color: COLORS.emerald, icon: Target },
          { label: 'Avg Readmit Rate', value: `${avgReadmit}%`, color: COLORS.rose, icon: TrendingUp },
          { label: 'Avg PMPM', value: `$${avgPmpm.toLocaleString()}`, color: COLORS.violet, icon: BarChart3 },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div
              key={i}
              onClick={() => onDrill(kpiDrills[i], kpiColors[i])}
              style={{
                background: COLORS.white, borderRadius: 10, padding: '16px 20px',
                border: `1px solid ${COLORS.border}`, cursor: 'pointer',
                animation: `fadeSlideUp 0.4s ease ${i * 60}ms both`,
                transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = kpi.color; e.currentTarget.style.boxShadow = `0 2px 8px ${kpi.color}20`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.boxShadow = 'none'; }}
            >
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
        {/* Horizontal bar: Population by Disease */}
        <div style={{
          background: COLORS.white, borderRadius: 10, padding: 20,
          border: `1px solid ${COLORS.border}`,
          animation: 'fadeSlideUp 0.4s ease 200ms both',
        }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 12px' }}>
            Disease Population
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={popData} layout="vertical" margin={{ left: 10 }} onClick={handleBarClick}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} tickFormatter={(v: number) => v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v)} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: COLORS.slate }} axisLine={false} tickLine={false} width={120} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [v.toLocaleString(), 'Members']} labelFormatter={(_: unknown, payload: Array<{ payload?: { fullName?: string } }>) => payload?.[0]?.payload?.fullName ?? ''} />
              <Bar dataKey="members" radius={[0, 4, 4, 0]} barSize={18} style={{ cursor: 'pointer' }}>
                {popData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Control Rate vs Target */}
        <div style={{
          background: COLORS.white, borderRadius: 10, padding: 20,
          border: `1px solid ${COLORS.border}`,
          animation: 'fadeSlideUp 0.4s ease 260ms both',
        }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: '0 0 12px' }}>
            Control Rate vs Target
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={controlData} margin={{ left: 10 }} onClick={handleBarClick}>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={60} />
              <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={(_: unknown, payload: Array<{ payload?: { fullName?: string } }>) => payload?.[0]?.payload?.fullName ?? ''} />
              <Legend verticalAlign="top" height={28} formatter={(v: string) => <span style={{ fontSize: 11, color: COLORS.slate }}>{v}</span>} />
              <Bar dataKey="rate" name="Control Rate" fill={COLORS.blue} radius={[4, 4, 0, 0]} barSize={14} style={{ cursor: 'pointer' }} />
              <Bar dataKey="target" name="Target" fill={COLORS.borderLight} radius={[4, 4, 0, 0]} barSize={14} stroke={COLORS.slateLight} strokeWidth={1} strokeDasharray="3 3" style={{ cursor: 'pointer' }} />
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
          PMPM Cost by Disease
        </h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={pmpmData} margin={{ left: 10 }} onClick={handleBarClick}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.borderLight} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={60} />
            <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `$${v.toLocaleString()}`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`$${v.toLocaleString()}`, 'PMPM']} labelFormatter={(_: unknown, payload: Array<{ payload?: { fullName?: string } }>) => payload?.[0]?.payload?.fullName ?? ''} />
            <Bar dataKey="pmpm" radius={[4, 4, 0, 0]} barSize={24} style={{ cursor: 'pointer' }}>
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

function ActiveAlertsTab({ alerts, onDrill, onSelectPatient }: { alerts: ChronicDiseaseAlert[]; onDrill: (filter: PatientFilter, color: string) => void; onSelectPatient: (p: Patient) => void }) {
  const grouped = useMemo(() => {
    const map: Record<ChronicDiseaseAlert['type'], ChronicDiseaseAlert[]> = { readmission: [], 'control-drop': [], 'intervention-gap': [], 'med-adherence': [] };
    for (const a of alerts) map[a.type].push(a);
    return map;
  }, [alerts]);

  const typeOrder: ChronicDiseaseAlert['type'][] = ['readmission', 'control-drop', 'intervention-gap', 'med-adherence'];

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
                <DiseaseAlertCard key={alert.id} alert={alert} delay={i * 30} onDrill={onDrill} onSelectPatient={onSelectPatient} />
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

function DiseaseAlertCard({
  alert,
  delay,
  onDrill,
  onSelectPatient,
}: {
  alert: ChronicDiseaseAlert;
  delay: number;
  onDrill: (filter: PatientFilter, color: string) => void;
  onSelectPatient: (p: Patient) => void;
}) {
  const severityColor = alert.severity === 'critical' ? COLORS.rose : alert.severity === 'warning' ? COLORS.amber : COLORS.blue;
  const disease = CHRONIC_DISEASES.find(d => d.id === alert.diseaseId);
  const catColor = disease ? CATEGORY_COLORS[disease.category] : COLORS.slateLight;

  const handleClick = () => {
    // Try to find matching patient by name or MRN
    if (alert.patientName) {
      const nameParts = alert.patientName.toLowerCase().split(/\s+/);
      const found = PATIENTS.find(p => {
        const pName = `${p.firstName} ${p.lastName}`.toLowerCase();
        return pName === alert.patientName!.toLowerCase()
          || (nameParts.length >= 2 && pName.includes(nameParts[0]) && pName.includes(nameParts[nameParts.length - 1]));
      }) || (alert.mrn ? PATIENTS.find(p => p.mrn === alert.mrn) : undefined);

      if (found) {
        onSelectPatient(found);
        return;
      }
    }
    // Fallback: drill to disease-level patients
    const conditions = DISEASE_CONDITION_MAP[alert.diseaseId] || [alert.diseaseName];
    onDrill({ conditions, label: `${alert.diseaseName} — ${alert.title}` }, disease?.color || COLORS.blue);
  };

  return (
    <div
      onClick={handleClick}
      style={{
        display: 'flex', gap: 12, padding: '12px 16px',
        background: COLORS.white, borderRadius: 8,
        border: `1px solid ${COLORS.border}`,
        borderLeft: `3px solid ${severityColor}`,
        animation: `fadeSlideUp 0.3s ease ${delay}ms both`,
        cursor: 'pointer', transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = severityColor; e.currentTarget.style.boxShadow = `0 2px 8px ${severityColor}18`; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.borderLeftColor = severityColor; e.currentTarget.style.boxShadow = 'none'; }}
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
            fontSize: 11, fontWeight: 600, color: severityColor,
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
          {/* Disease badge */}
          <span style={{
            fontSize: 11, fontWeight: 700, color: catColor,
            background: catColor + '14', padding: '2px 8px', borderRadius: 4,
          }}>
            {alert.diseaseName}
          </span>
          {/* Patient info */}
          {alert.patientName && (
            <span style={{ fontSize: 11, color: COLORS.blue, fontWeight: 600 }}>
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
