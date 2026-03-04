import { useState, useMemo, useEffect, useRef } from 'react';
import {
  Users, ClipboardList, AlertTriangle, Phone, Clock,
  CheckCircle2, AlarmClock, ChevronDown, ArrowUpDown,
  Bell, Calendar, Search, Filter, X, HeartPulse, Activity,
  RotateCcw,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar,
} from 'recharts';
import { COLORS, FONTS } from '@/config/tokens';
import { PATIENTS, type Patient } from '@/config/patientData';
import { useCCMTimer } from '@/hooks/useCCMTimer';

/* ═══════════════════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════════════════ */
type TaskPriority = 'Overdue' | 'Today' | 'Upcoming';
type TaskType = 'Outreach' | 'Assessment' | 'Review' | 'Follow-up';
type FilterTab = 'All' | 'Outreach' | 'Assessments' | 'Reviews' | 'Follow-ups';
type CallOutcome = 'Reached' | 'Voicemail' | 'No Answer' | 'Wrong Number' | 'Refused' | '';
type PatientStatus = 'On Track' | 'Attention' | 'At Risk' | 'New';
type SortField = 'name' | 'riskTier' | 'programs' | 'lastContact' | 'openTasks' | 'nextDue' | 'status';
type SortDir = 'asc' | 'desc';

interface Task {
  id: string;
  priority: TaskPriority;
  patientName: string;
  patientId: string;
  taskType: TaskType;
  dueDate: string;
  program: string;
  attempts?: number;
  callOutcome?: CallOutcome;
  callDuration?: string;
}

interface AssignedPatient {
  id: string;
  name: string;
  riskTier: 'HIGH' | 'MEDIUM' | 'LOW';
  programs: string[];
  lastContact: string;
  openTasks: number;
  nextDue: string;
  status: PatientStatus;
  conditions: string[];
  careGapCount: number;
  raf: number;
}

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════════ */
const ACCENT = '#2c3e50';
const ACCENT_LIGHT = '#eef2f5';
const ACCENT_MED = '#d0d8e0';

const PRIORITY_COLORS: Record<TaskPriority, { bg: string; text: string; dot: string }> = {
  Overdue: { bg: '#fde0dc', text: '#e85d4a', dot: '#e85d4a' },
  Today: { bg: '#fef8e8', text: '#f0a530', dot: '#f0a530' },
  Upcoming: { bg: '#e6f5f3', text: '#08776a', dot: '#0a8a7a' },
};

const STATUS_COLORS: Record<PatientStatus, { bg: string; text: string }> = {
  'On Track': { bg: '#d0f0ed', text: '#0a8a7a' },
  'Attention': { bg: '#fdf0cc', text: '#f0a530' },
  'At Risk': { bg: '#fde0dc', text: '#e85d4a' },
  'New': { bg: '#e0e1f5', text: '#2e3192' },
};

const PROGRAM_COLORS: Record<string, { bg: string; text: string }> = {
  CCM: { bg: '#e0e1f5', text: '#2e3192' },
  BHI: { bg: '#ede9fe', text: '#7c3aed' },
  PCM: { bg: '#fce7f3', text: '#db2777' },
  TCM: { bg: '#fdf0cc', text: '#f0a530' },
  RPM: { bg: '#d0f0ed', text: '#0a8a7a' },
  AWV: { bg: '#cffafe', text: '#0891b2' },
};

const COHORT_CONDITIONS = [
  { key: 'Diabetes', label: 'Diabetes', color: '#2e3192', bg: '#e0e1f5' },
  { key: 'Hypertension', label: 'Hypertension', color: '#e85d4a', bg: '#fde0dc' },
  { key: 'Heart Failure', label: 'Heart Failure', color: '#7c3aed', bg: '#ede9fe' },
  { key: 'COPD', label: 'COPD', color: '#f0a530', bg: '#fdf0cc' },
  { key: 'CKD', label: 'CKD', color: '#0891b2', bg: '#cffafe' },
  { key: 'Depression', label: 'Depression', color: '#0a8a7a', bg: '#d0f0ed' },
] as const;

const RISK_BAR_COLORS = { HIGH: '#e85d4a', MEDIUM: '#f0a530', LOW: '#08776a' };

/* ═══════════════════════════════════════════════════════════════
   FILTER DROPDOWN COMPONENT
   ═══════════════════════════════════════════════════════════════ */
interface DropdownProps {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (val: string) => void;
  multi?: boolean;
}

function FilterDropdown({ label, options, selected, onToggle, multi = true }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const hasSelection = selected.length > 0;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '5px 10px',
          borderRadius: 8,
          border: `1px solid ${hasSelection ? ACCENT + '40' : COLORS.border}`,
          background: hasSelection ? ACCENT + '08' : COLORS.white,
          cursor: 'pointer',
          fontSize: 12,
          fontWeight: hasSelection ? 600 : 500,
          color: hasSelection ? ACCENT : COLORS.slateLight,
          fontFamily: FONTS.body,
          transition: 'all 0.15s',
          whiteSpace: 'nowrap',
        }}
      >
        <Filter style={{ width: 12, height: 12 }} />
        {label}
        {hasSelection && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 18, height: 18, borderRadius: 9, background: ACCENT, color: '#fff',
            fontSize: 10, fontWeight: 700,
          }}>
            {selected.length}
          </span>
        )}
        <ChevronDown style={{ width: 12, height: 12, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, marginTop: 4, minWidth: 180,
          background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10,
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 50, padding: '6px 0',
          maxHeight: 240, overflowY: 'auto',
        }}>
          {options.map(opt => {
            const isSelected = selected.includes(opt);
            return (
              <button
                key={opt}
                onClick={() => { onToggle(opt); if (!multi) setOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                  padding: '7px 14px', border: 'none', background: isSelected ? ACCENT + '08' : 'transparent',
                  cursor: 'pointer', fontSize: 12, color: isSelected ? ACCENT : COLORS.slate,
                  fontWeight: isSelected ? 600 : 400, fontFamily: FONTS.body, textAlign: 'left',
                }}
              >
                <span style={{
                  width: 16, height: 16, borderRadius: 4,
                  border: `1.5px solid ${isSelected ? ACCENT : '#b8c4ce'}`,
                  background: isSelected ? ACCENT : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  {isSelected && <span style={{ color: '#fff', fontSize: 10, fontWeight: 800 }}>✓</span>}
                </span>
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SEEDED DATA GENERATION
   ═══════════════════════════════════════════════════════════════ */
function sr(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
function pk<T>(a: T[], r: () => number): T { return a[Math.floor(r() * a.length)]; }

function generateTasks(patients: Patient[]): Task[] {
  const r = sr(42);
  const types: TaskType[] = ['Outreach', 'Assessment', 'Review', 'Follow-up'];
  const tasks: Task[] = [];
  const programs = ['CCM', 'BHI', 'PCM', 'TCM', 'RPM', 'AWV'];

  for (let i = 0; i < 32; i++) {
    const p = patients[Math.floor(r() * patients.length)];
    const priority: TaskPriority = r() < 0.25 ? 'Overdue' : r() < 0.55 ? 'Today' : 'Upcoming';
    const type = pk(types, r);
    const dayOffset = priority === 'Overdue' ? -Math.floor(r() * 7 + 1) :
      priority === 'Today' ? 0 : Math.floor(r() * 14 + 1);
    const d = new Date(2026, 1, 8 + dayOffset);
    const due = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;

    const task: Task = {
      id: `task-${i}`,
      priority,
      patientName: `${p.firstName} ${p.lastName}`,
      patientId: p.id,
      taskType: type,
      dueDate: due,
      program: pk(programs, r),
    };

    if (type === 'Outreach') {
      task.attempts = Math.floor(r() * 4);
      task.callOutcome = r() < 0.3 ? 'Reached' : r() < 0.5 ? 'Voicemail' : r() < 0.7 ? 'No Answer' : '';
      task.callDuration = task.callOutcome === 'Reached' ? `${Math.floor(r() * 20 + 3)}m` : '';
    }

    tasks.push(task);
  }

  const order: Record<TaskPriority, number> = { Overdue: 0, Today: 1, Upcoming: 2 };
  tasks.sort((a, b) => order[a.priority] - order[b.priority]);
  return tasks;
}

function generateAssignedPatients(patients: Patient[]): AssignedPatient[] {
  const r = sr(99);
  const subset = patients.slice(0, 83);

  return subset.map((p) => {
    const st: PatientStatus = p.riskLevel === 'HIGH' ? (r() < 0.6 ? 'At Risk' : 'Attention') :
      p.riskLevel === 'MEDIUM' ? pk(['Attention', 'On Track'] as PatientStatus[], r) :
        r() < 0.15 ? 'New' : 'On Track';
    const dayOffset = Math.floor(r() * 30);
    const d = new Date(2026, 0, 9 + dayOffset);
    const lc = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
    const nd = new Date(2026, 1, 8 + Math.floor(r() * 21));
    const next = `${String(nd.getMonth() + 1).padStart(2, '0')}/${String(nd.getDate()).padStart(2, '0')}/${nd.getFullYear()}`;

    return {
      id: p.id,
      name: `${p.firstName} ${p.lastName}`,
      riskTier: p.riskLevel,
      programs: p.programs.length > 0 ? p.programs : ['CCM'],
      lastContact: lc,
      openTasks: Math.floor(r() * 5),
      nextDue: next,
      status: st,
      conditions: p.conditions.filter(c => c.status === 'Active').map(c => c.name),
      careGapCount: p.careGaps.filter(g => g.status === 'Open').length,
      raf: p.raf,
    };
  });
}

/* ═══════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════ */
interface Props {
  onSelectPatient: (p: Patient) => void;
}

export default function CareCoordinatorDashboard({ onSelectPatient }: Props) {
  const assignedPatients = useMemo(() => PATIENTS.slice(0, 250), []);
  const tasks = useMemo(() => generateTasks(assignedPatients), [assignedPatients]);
  const patientList = useMemo(() => generateAssignedPatients(assignedPatients), [assignedPatients]);

  /* ── CCM timer integration ── */
  const { rollups, entries, activeSession } = useCCMTimer();

  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const [taskSearch, setTaskSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('riskTier');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [snoozedTasks, setSnoozedTasks] = useState<Set<string>>(new Set());

  /* ── Cohort & filter state ── */
  const [selectedCohorts, setSelectedCohorts] = useState<Set<string>>(new Set());
  const [riskFilter, setRiskFilter] = useState<string[]>([]);
  const [programFilter, setProgramFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [patientSearch, setPatientSearch] = useState('');

  /* ── Metric calculations ── */
  const activeTasks = tasks.filter(t => !completedTasks.has(t.id) && !snoozedTasks.has(t.id));
  const overdue = activeTasks.filter(t => t.priority === 'Overdue').length;
  const todayCount = activeTasks.filter(t => t.priority === 'Today').length;
  const outreachPending = activeTasks.filter(t => t.taskType === 'Outreach').length;
  const ccmMinutes = rollups.reduce((sum, r) => sum + r.totalMinutes, 0);

  /* ── Cohort stats (computed from full patient list) ── */
  const cohortStats = useMemo(() => {
    return COHORT_CONDITIONS.map(cond => {
      const pts = patientList.filter(p =>
        p.conditions.some(c => c.toLowerCase().includes(cond.key.toLowerCase()))
      );
      const high = pts.filter(p => p.riskTier === 'HIGH').length;
      const medium = pts.filter(p => p.riskTier === 'MEDIUM').length;
      const low = pts.filter(p => p.riskTier === 'LOW').length;
      const openGaps = pts.reduce((sum, p) => sum + p.careGapCount, 0);
      const avgRaf = pts.length > 0 ? pts.reduce((sum, p) => sum + p.raf, 0) / pts.length : 0;
      return { ...cond, count: pts.length, high, medium, low, openGaps, avgRaf };
    });
  }, [patientList]);

  /* ── Task filtering ── */
  const filteredTasks = activeTasks.filter(t => {
    if (activeTab === 'Outreach' && t.taskType !== 'Outreach') return false;
    if (activeTab === 'Assessments' && t.taskType !== 'Assessment') return false;
    if (activeTab === 'Reviews' && t.taskType !== 'Review') return false;
    if (activeTab === 'Follow-ups' && t.taskType !== 'Follow-up') return false;
    if (taskSearch && !t.patientName.toLowerCase().includes(taskSearch.toLowerCase())) return false;
    return true;
  });

  /* ── Patient filtering & sorting ── */
  const hasActiveFilters = selectedCohorts.size > 0 || riskFilter.length > 0 || programFilter.length > 0 || statusFilter.length > 0 || patientSearch.length > 0;

  const filteredAndSortedPatients = useMemo(() => {
    let list = [...patientList];

    // Cohort condition filter (union)
    if (selectedCohorts.size > 0) {
      const cohortKeys = Array.from(selectedCohorts);
      list = list.filter(p =>
        p.conditions.some(c =>
          cohortKeys.some(ck => c.toLowerCase().includes(ck.toLowerCase()))
        )
      );
    }

    // Risk filter
    if (riskFilter.length > 0) {
      list = list.filter(p => riskFilter.includes(p.riskTier));
    }

    // Program filter
    if (programFilter.length > 0) {
      list = list.filter(p => p.programs.some(prog => programFilter.includes(prog)));
    }

    // Status filter
    if (statusFilter.length > 0) {
      list = list.filter(p => statusFilter.includes(p.status));
    }

    // Text search
    if (patientSearch) {
      const q = patientSearch.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.conditions.some(c => c.toLowerCase().includes(q))
      );
    }

    // Sort
    const riskOrder: Record<string, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    const statusOrder: Record<string, number> = { 'At Risk': 4, 'Attention': 3, 'New': 2, 'On Track': 1 };
    list.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'name': cmp = a.name.localeCompare(b.name); break;
        case 'riskTier': cmp = riskOrder[a.riskTier] - riskOrder[b.riskTier]; break;
        case 'programs': cmp = a.programs.length - b.programs.length; break;
        case 'lastContact': cmp = new Date(a.lastContact).getTime() - new Date(b.lastContact).getTime(); break;
        case 'openTasks': cmp = a.openTasks - b.openTasks; break;
        case 'nextDue': cmp = new Date(a.nextDue).getTime() - new Date(b.nextDue).getTime(); break;
        case 'status': cmp = statusOrder[a.status] - statusOrder[b.status]; break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [patientList, selectedCohorts, riskFilter, programFilter, statusFilter, patientSearch, sortField, sortDir]);

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  };

  const toggleCohort = (key: string) => {
    setSelectedCohorts(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const toggleFilter = (arr: string[], setArr: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setArr(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]);
  };

  const clearAllFilters = () => {
    setSelectedCohorts(new Set());
    setRiskFilter([]);
    setProgramFilter([]);
    setStatusFilter([]);
    setPatientSearch('');
  };

  const completeTask = (id: string) => setCompletedTasks(prev => new Set(prev).add(id));
  const snoozeTask = (id: string) => setSnoozedTasks(prev => new Set(prev).add(id));

  const findPatient = (patientId: string) => PATIENTS.find(p => p.id === patientId);

  const today = 'February 8, 2026';
  const alertCount = overdue + activeTasks.filter(t => t.priority === 'Today' && t.taskType === 'Outreach').length;

  /* ── Cohort summary stats ── */
  const cohortSummary = useMemo(() => {
    if (selectedCohorts.size === 0) return null;
    const pts = filteredAndSortedPatients;
    const totalGaps = pts.reduce((s, p) => s + p.careGapCount, 0);
    const avgRaf = pts.length > 0 ? (pts.reduce((s, p) => s + p.raf, 0) / pts.length).toFixed(2) : '0';
    const programCounts: Record<string, number> = {};
    pts.forEach(p => p.programs.forEach(prog => { programCounts[prog] = (programCounts[prog] || 0) + 1; }));
    const topPrograms = Object.entries(programCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);
    return { total: pts.length, totalGaps, avgRaf, topPrograms };
  }, [selectedCohorts, filteredAndSortedPatients]);

  /* ── Filter option lists ── */
  const allConditions = useMemo(() => {
    const s = new Set<string>();
    patientList.forEach(p => p.conditions.forEach(c => s.add(c)));
    return Array.from(s).sort();
  }, [patientList]);
  const allPrograms = useMemo(() => {
    const s = new Set<string>();
    patientList.forEach(p => p.programs.forEach(prog => s.add(prog)));
    return Array.from(s).sort();
  }, [patientList]);

  /* ── Styles ── */
  const cardStyle: React.CSSProperties = {
    background: COLORS.white,
    borderRadius: 12,
    border: `1px solid ${COLORS.border}`,
    padding: '18px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    transition: 'all 0.2s',
    cursor: 'default',
  };

  return (
    <div style={{ flex: 1, overflowY: 'auto', minHeight: 0, background: COLORS.bg, fontFamily: FONTS.body }}>
      {/* ═══ HEADER ═══ */}
      <div
        style={{
          padding: '24px 40px 20px',
          background: COLORS.white,
          borderBottom: `1px solid ${COLORS.border}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: 3, background: ACCENT }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: ACCENT, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Care Coordinator
              </span>
              <span style={{ fontSize: 11, color: COLORS.slateLight, marginLeft: 4 }}>
                {today}
              </span>
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 2 }}>
              Good morning, Diana
            </h1>
            <p style={{ fontSize: 14, color: COLORS.slateLight }}>
              Your daily command center — {assignedPatients.length} patients, {activeTasks.length} active tasks
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                position: 'relative',
                width: 40,
                height: 40,
                borderRadius: 10,
                background: alertCount > 0 ? '#fde0dc' : COLORS.bg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1px solid ${alertCount > 0 ? '#fcd0cc' : COLORS.border}`,
              }}
            >
              <Bell style={{ width: 18, height: 18, color: alertCount > 0 ? '#e85d4a' : COLORS.slateLight }} />
              {alertCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    background: '#e85d4a',
                    color: '#fff',
                    fontSize: 10,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {alertCount}
                </span>
              )}
            </div>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: `linear-gradient(135deg, #151744 0%, #2c3e50 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 14,
                fontWeight: 700,
                fontFamily: FONTS.head,
              }}
            >
              DR
            </div>
          </div>
        </div>
      </div>

      {/* ═══ CONTENT ═══ */}
      <div style={{ padding: '24px 40px 60px', maxWidth: 1400 }}>

        {/* ── Metric Cards Row ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16, marginBottom: 28, animation: 'fadeSlideUp 0.5s ease both' }}>
          {[
            { label: 'My Patients', value: String(assignedPatients.length), icon: Users, color: ACCENT, bg: ACCENT_LIGHT },
            { label: 'Tasks Due Today', value: String(todayCount), icon: ClipboardList, color: '#f0a530', bg: '#fef8e8' },
            { label: 'Overdue', value: String(overdue), icon: AlertTriangle, color: '#e85d4a', bg: '#fde0dc' },
            { label: 'Outreach Pending', value: String(outreachPending), icon: Phone, color: '#7c3aed', bg: '#f5f3ff' },
            { label: 'CCM Minutes', value: String(ccmMinutes), icon: Clock, color: '#2e3192', bg: '#e0e1f5' },
          ].map((m, i) => (
            <div
              key={i}
              style={{
                ...cardStyle,
                animation: `fadeSlideUp 0.4s ease ${100 + i * 60}ms both`,
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = m.color + '60'; e.currentTarget.style.boxShadow = `0 4px 12px ${m.color}15`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.3px' }}>
                  {m.label}
                </span>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: m.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <m.icon style={{ width: 18, height: 18, color: m.color }} />
                </div>
              </div>
              <span style={{ fontSize: 30, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, lineHeight: 1.1 }}>
                {m.value}
              </span>
              {m.label === 'CCM Minutes' && (
                <div style={{ marginTop: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: COLORS.slateLight, marginBottom: 3 }}>
                    <span>This month</span>
                    <span>{m.value}/1200 target</span>
                  </div>
                  <div style={{ height: 4, borderRadius: 2, background: '#d0d8e0' }}>
                    <div style={{ height: 4, borderRadius: 2, background: m.color, width: `${(ccmMinutes / 1200) * 100}%`, transition: 'width 0.5s ease' }} />
                  </div>
                </div>
              )}
              {m.label === 'Overdue' && overdue > 0 && (
                <span style={{ fontSize: 11, color: '#e85d4a', fontWeight: 500, marginTop: 2 }}>Requires immediate attention</span>
              )}
            </div>
          ))}
        </div>

        {/* ── CCM Stats Row ── */}
        {(() => {
          const ccmWithEntries = rollups.filter(r => r.entryCount > 0).length;
          const ccmEligible = rollups.filter(r => r.billableStatus === 'Eligible' || r.billableStatus === 'Eligible 60+').length;
          const ccmAtRisk = rollups.filter(r => r.billableStatus === 'In Progress').length;
          const ccmAvgMin = ccmWithEntries > 0 ? (ccmMinutes / ccmWithEntries).toFixed(1) : '0.0';

          const ccmStats = [
            { label: 'CCM Members', value: String(ccmWithEntries), color: COLORS.navy },
            { label: 'Eligible', value: String(ccmEligible), color: COLORS.emerald },
            { label: 'At Risk', value: String(ccmAtRisk), color: COLORS.amber },
            { label: 'Avg Min/Member', value: ccmAvgMin, color: COLORS.blue },
          ];

          return (
            <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
              {ccmStats.map((s, i) => (
                <div key={i} style={{
                  background: COLORS.white,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 8,
                  padding: '10px 14px',
                  minWidth: 120,
                }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.slateLight, marginBottom: 2 }}>{s.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: s.color, fontFamily: FONTS.head }}>{s.value}</div>
                </div>
              ))}
            </div>
          );
        })()}

        {/* ── CCM Charts Row ── */}
        {(() => {
          // Chart A: CCM Minutes by Week (aggregate entries into 4 weeks of Feb 2026)
          const weekData = [
            { name: 'Week 1', minutes: 0 },
            { name: 'Week 2', minutes: 0 },
            { name: 'Week 3', minutes: 0 },
            { name: 'Week 4', minutes: 0 },
          ];
          entries.forEach(e => {
            const d = new Date(e.startTime);
            if (d.getFullYear() === 2026 && d.getMonth() === 1) {
              const day = d.getDate();
              if (day <= 7) weekData[0].minutes += e.durationMinutes;
              else if (day <= 14) weekData[1].minutes += e.durationMinutes;
              else if (day <= 21) weekData[2].minutes += e.durationMinutes;
              else weekData[3].minutes += e.durationMinutes;
            }
          });
          const weekChartData = weekData.map(w => ({ ...w, minutes: Math.round(w.minutes) }));

          // Chart B: Minutes by Care Manager (top 8)
          const managerMap: Record<string, number> = {};
          rollups.forEach(r => {
            managerMap[r.careManager] = (managerMap[r.careManager] || 0) + r.totalMinutes;
          });
          const managerData = Object.entries(managerMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([name, minutes]) => ({
              name: name.length > 12 ? name.slice(0, 11) + '\u2026' : name,
              minutes: Math.round(minutes),
            }));

          return (
            <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
              {/* Chart A */}
              <div style={{
                flex: 1, minWidth: 300,
                background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, padding: 16,
              }}>
                <div style={{ fontFamily: FONTS.head, fontSize: 14, fontWeight: 700, color: COLORS.navy, marginBottom: 12 }}>
                  CCM Minutes by Week
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={weekChartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} width={40} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: `1px solid ${COLORS.border}` }} />
                    <Line type="monotone" dataKey="minutes" stroke={COLORS.blue} strokeWidth={2} dot={{ r: 4, fill: COLORS.blue }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Chart B */}
              <div style={{
                flex: 1, minWidth: 300,
                background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, padding: 16,
              }}>
                <div style={{ fontFamily: FONTS.head, fontSize: 14, fontWeight: 700, color: COLORS.navy, marginBottom: 12 }}>
                  Minutes by Care Manager
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={managerData}>
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: COLORS.slateLight }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: COLORS.slateLight }} axisLine={false} tickLine={false} width={40} />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: `1px solid ${COLORS.border}` }} />
                    <Bar dataKey="minutes" fill={COLORS.blue} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          );
        })()}

        {/* ── Chronic Disease Cohort Cards ── */}
        <div style={{ marginBottom: 28, animation: 'fadeSlideUp 0.5s ease 350ms both' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <HeartPulse style={{ width: 18, height: 18, color: ACCENT }} />
            <h2 style={{ fontSize: 15, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Chronic Disease Cohorts</h2>
            <span style={{ fontSize: 12, color: COLORS.slateLight }}>Click to filter patient panel</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14 }}>
            {cohortStats.map((cond) => {
              const isSelected = selectedCohorts.has(cond.key);
              const total = cond.count;
              return (
                <div
                  key={cond.key}
                  onClick={() => toggleCohort(cond.key)}
                  style={{
                    background: COLORS.white,
                    borderRadius: 12,
                    border: `1.5px solid ${isSelected ? cond.color : COLORS.border}`,
                    padding: '14px 16px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: isSelected ? `0 4px 12px ${cond.color}20` : 'none',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                  onMouseEnter={e => {
                    if (!isSelected) { e.currentTarget.style.borderColor = cond.color + '60'; e.currentTarget.style.boxShadow = `0 2px 8px ${cond.color}15`; }
                  }}
                  onMouseLeave={e => {
                    if (!isSelected) { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.boxShadow = 'none'; }
                  }}
                >
                  {isSelected && (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: cond.color }} />
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: isSelected ? cond.color : COLORS.slate }}>
                      {cond.label}
                    </span>
                    <div style={{
                      width: 28, height: 28, borderRadius: 8,
                      background: isSelected ? cond.color + '15' : cond.bg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <Activity style={{ width: 14, height: 14, color: cond.color }} />
                    </div>
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, lineHeight: 1.1, marginBottom: 8 }}>
                    {cond.count}
                  </div>
                  {/* Risk breakdown bar */}
                  {total > 0 && (
                    <div style={{ marginBottom: 6 }}>
                      <div style={{ display: 'flex', height: 4, borderRadius: 2, overflow: 'hidden', background: '#eef2f5' }}>
                        {cond.high > 0 && <div style={{ width: `${(cond.high / total) * 100}%`, background: RISK_BAR_COLORS.HIGH }} />}
                        {cond.medium > 0 && <div style={{ width: `${(cond.medium / total) * 100}%`, background: RISK_BAR_COLORS.MEDIUM }} />}
                        {cond.low > 0 && <div style={{ width: `${(cond.low / total) * 100}%`, background: RISK_BAR_COLORS.LOW }} />}
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 4, fontSize: 10, color: COLORS.slateLight }}>
                        <span><span style={{ color: RISK_BAR_COLORS.HIGH, fontWeight: 600 }}>{cond.high}</span> H</span>
                        <span><span style={{ color: RISK_BAR_COLORS.MEDIUM, fontWeight: 600 }}>{cond.medium}</span> M</span>
                        <span><span style={{ color: RISK_BAR_COLORS.LOW, fontWeight: 600 }}>{cond.low}</span> L</span>
                      </div>
                    </div>
                  )}
                  <div style={{ fontSize: 11, color: COLORS.slateLight }}>
                    {cond.openGaps} open gap{cond.openGaps !== 1 ? 's' : ''}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Cohort Summary Panel (when cohorts selected) ── */}
        {cohortSummary && (
          <div
            style={{
              background: COLORS.white,
              borderRadius: 14,
              border: `1px solid ${COLORS.border}`,
              padding: '18px 24px',
              marginBottom: 28,
              animation: 'fadeSlideUp 0.3s ease both',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
                  Cohort Summary
                </h3>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {Array.from(selectedCohorts).map(key => {
                    const cond = COHORT_CONDITIONS.find(c => c.key === key);
                    if (!cond) return null;
                    return (
                      <span
                        key={key}
                        onClick={() => toggleCohort(key)}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: 4,
                          padding: '2px 10px 2px 10px', borderRadius: 20,
                          background: cond.bg, color: cond.color,
                          fontSize: 11, fontWeight: 600, cursor: 'pointer',
                        }}
                      >
                        {cond.label}
                        <X style={{ width: 10, height: 10 }} />
                      </span>
                    );
                  })}
                </div>
              </div>
              <button
                onClick={clearAllFilters}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  padding: '5px 12px', borderRadius: 8,
                  border: `1px solid ${COLORS.border}`, background: COLORS.white,
                  cursor: 'pointer', fontSize: 12, fontWeight: 500, color: COLORS.slateLight,
                  fontFamily: FONTS.body,
                }}
              >
                <RotateCcw style={{ width: 12, height: 12 }} />
                Clear All
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              <div style={{ padding: '12px 16px', borderRadius: 10, background: COLORS.bg }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', marginBottom: 4 }}>Patients</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{cohortSummary.total}</div>
              </div>
              <div style={{ padding: '12px 16px', borderRadius: 10, background: COLORS.bg }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', marginBottom: 4 }}>Avg RAF</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{cohortSummary.avgRaf}</div>
              </div>
              <div style={{ padding: '12px 16px', borderRadius: 10, background: COLORS.bg }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', marginBottom: 4 }}>Open Gaps</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{cohortSummary.totalGaps}</div>
              </div>
              <div style={{ padding: '12px 16px', borderRadius: 10, background: COLORS.bg }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', marginBottom: 4 }}>Top Programs</div>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
                  {cohortSummary.topPrograms.map(([prog, count]) => {
                    const pgc = PROGRAM_COLORS[prog] || { bg: '#eef2f5', text: '#7b8fa0' };
                    return (
                      <span key={prog} style={{
                        display: 'inline-block', padding: '1px 8px', borderRadius: 20,
                        background: pgc.bg, fontSize: 10, fontWeight: 600, color: pgc.text,
                      }}>
                        {prog} ({count})
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Task Queue ── */}
        <div
          style={{
            background: COLORS.white,
            borderRadius: 14,
            border: `1px solid ${COLORS.border}`,
            marginBottom: 28,
            overflow: 'hidden',
            animation: 'fadeSlideUp 0.5s ease 400ms both',
          }}
        >
          {/* Task Queue Header */}
          <div style={{ padding: '18px 24px 14px', borderBottom: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 2 }}>Task Queue</h2>
              <p style={{ fontSize: 12, color: COLORS.slateLight }}>{filteredTasks.length} tasks</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ position: 'relative' }}>
                <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: '#7b8fa0', pointerEvents: 'none' }} />
                <input
                  value={taskSearch}
                  onChange={e => setTaskSearch(e.target.value)}
                  placeholder="Search patients..."
                  style={{
                    width: 200,
                    padding: '7px 10px 7px 32px',
                    borderRadius: 8,
                    border: `1px solid ${COLORS.border}`,
                    fontSize: 13,
                    fontFamily: FONTS.body,
                    outline: 'none',
                    background: COLORS.bg,
                  }}
                  onFocus={e => e.target.style.borderColor = ACCENT}
                  onBlur={e => e.target.style.borderColor = COLORS.border}
                />
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div style={{ display: 'flex', gap: 0, borderBottom: `1px solid ${COLORS.border}`, padding: '0 24px' }}>
            {(['All', 'Outreach', 'Assessments', 'Reviews', 'Follow-ups'] as FilterTab[]).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: '10px 18px',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: activeTab === tab ? 600 : 500,
                  color: activeTab === tab ? ACCENT : COLORS.slateLight,
                  borderBottom: `2px solid ${activeTab === tab ? ACCENT : 'transparent'}`,
                  fontFamily: FONTS.body,
                  transition: 'all 0.15s',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Task Table */}
          <div style={{ overflowX: 'auto', maxHeight: 480, overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  {['Priority', 'Patient Name', 'Task Type', 'Due Date', 'Program', ...(activeTab === 'Outreach' ? ['Attempts', 'Outcome', 'Duration'] : []), 'Actions'].map(h => (
                    <th
                      key={h}
                      style={{
                        padding: '10px 16px',
                        fontSize: 11,
                        fontWeight: 600,
                        color: COLORS.slateLight,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        textAlign: 'left',
                        background: COLORS.bg,
                        borderBottom: `1px solid ${COLORS.border}`,
                        fontFamily: FONTS.body,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => {
                  const pc = PRIORITY_COLORS[task.priority];
                  const pgc = PROGRAM_COLORS[task.program] || { bg: '#eef2f5', text: '#7b8fa0' };
                  return (
                    <tr
                      key={task.id}
                      style={{
                        borderBottom: `1px solid ${COLORS.borderLight}`,
                        transition: 'background 0.1s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#eef2f5'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      {/* Priority */}
                      <td style={{ padding: '10px 16px' }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '3px 10px',
                          borderRadius: 20,
                          background: pc.bg,
                          fontSize: 12,
                          fontWeight: 600,
                          color: pc.text,
                        }}>
                          <span style={{ width: 6, height: 6, borderRadius: 3, background: pc.dot }} />
                          {task.priority}
                        </span>
                      </td>

                      {/* Patient Name (clickable) */}
                      <td style={{ padding: '10px 16px' }}>
                        <button
                          onClick={() => {
                            const patient = findPatient(task.patientId);
                            if (patient) onSelectPatient(patient);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            fontSize: 13,
                            fontWeight: 600,
                            color: ACCENT,
                            fontFamily: FONTS.body,
                            textDecoration: 'none',
                          }}
                          onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                          onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
                        >
                          {task.patientName}
                        </button>
                      </td>

                      {/* Task Type */}
                      <td style={{ padding: '10px 16px', fontSize: 13, color: COLORS.slate }}>
                        {task.taskType}
                      </td>

                      {/* Due Date */}
                      <td style={{ padding: '10px 16px', fontSize: 13, color: task.priority === 'Overdue' ? '#e85d4a' : COLORS.slate, fontWeight: task.priority === 'Overdue' ? 600 : 400 }}>
                        {task.dueDate}
                      </td>

                      {/* Program Badge */}
                      <td style={{ padding: '10px 16px' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 10px',
                          borderRadius: 20,
                          background: pgc.bg,
                          fontSize: 11,
                          fontWeight: 600,
                          color: pgc.text,
                        }}>
                          {task.program}
                        </span>
                      </td>

                      {/* Outreach-specific columns */}
                      {activeTab === 'Outreach' && (
                        <>
                          <td style={{ padding: '10px 16px', fontSize: 13, color: COLORS.slate, textAlign: 'center' }}>
                            {task.attempts ?? '—'}
                          </td>
                          <td style={{ padding: '10px 16px', fontSize: 12, color: COLORS.slate }}>
                            {task.callOutcome ? (
                              <span style={{
                                padding: '2px 8px',
                                borderRadius: 4,
                                background: task.callOutcome === 'Reached' ? '#d0f0ed' : task.callOutcome === 'No Answer' ? '#fde0dc' : '#eef2f5',
                                color: task.callOutcome === 'Reached' ? '#0a8a7a' : task.callOutcome === 'No Answer' ? '#e85d4a' : '#7b8fa0',
                                fontWeight: 500,
                              }}>
                                {task.callOutcome}
                              </span>
                            ) : '—'}
                          </td>
                          <td style={{ padding: '10px 16px', fontSize: 13, color: COLORS.slate }}>
                            {task.callDuration || '—'}
                          </td>
                        </>
                      )}

                      {/* Actions */}
                      <td style={{ padding: '10px 16px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            onClick={() => completeTask(task.id)}
                            title="Complete"
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 6,
                              border: `1px solid ${COLORS.border}`,
                              background: COLORS.white,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.15s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = '#0a8a7a'; e.currentTarget.style.background = '#e6f5f3'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.background = COLORS.white; }}
                          >
                            <CheckCircle2 style={{ width: 14, height: 14, color: '#0a8a7a' }} />
                          </button>
                          <button
                            onClick={() => snoozeTask(task.id)}
                            title="Snooze"
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 6,
                              border: `1px solid ${COLORS.border}`,
                              background: COLORS.white,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.15s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = '#f0a530'; e.currentTarget.style.background = '#fef8e8'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.background = COLORS.white; }}
                          >
                            <AlarmClock style={{ width: 14, height: 14, color: '#f0a530' }} />
                          </button>
                          <button
                            onClick={() => {
                              const patient = findPatient(task.patientId);
                              if (patient) onSelectPatient(patient);
                            }}
                            title="Open Record"
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 6,
                              border: `1px solid ${COLORS.border}`,
                              background: COLORS.white,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'all 0.15s',
                            }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = ACCENT; e.currentTarget.style.background = ACCENT_LIGHT; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.background = COLORS.white; }}
                          >
                            <ClipboardList style={{ width: 14, height: 14, color: ACCENT }} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredTasks.length === 0 && (
                  <tr>
                    <td colSpan={activeTab === 'Outreach' ? 9 : 6} style={{ padding: 40, textAlign: 'center', color: COLORS.slateLight, fontSize: 14 }}>
                      No tasks match the current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Patient Panel ── */}
        <div
          style={{
            background: COLORS.white,
            borderRadius: 14,
            border: `1px solid ${COLORS.border}`,
            overflow: 'hidden',
            animation: 'fadeSlideUp 0.5s ease 600ms both',
          }}
        >
          {/* Patient Panel Header with Filters */}
          <div style={{ padding: '18px 24px 14px', borderBottom: `1px solid ${COLORS.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <h2 style={{ fontSize: 17, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 2 }}>Assigned Patients</h2>
                <p style={{ fontSize: 12, color: COLORS.slateLight }}>
                  {hasActiveFilters
                    ? `${filteredAndSortedPatients.length} of ${patientList.length} patients`
                    : `${patientList.length} patients in your panel`
                  }
                </p>
              </div>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '5px 12px', borderRadius: 8,
                    border: `1px solid ${COLORS.border}`, background: COLORS.white,
                    cursor: 'pointer', fontSize: 12, fontWeight: 500, color: COLORS.slateLight,
                    fontFamily: FONTS.body,
                  }}
                >
                  <RotateCcw style={{ width: 12, height: 12 }} />
                  Clear Filters
                </button>
              )}
            </div>

            {/* Filter Bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <FilterDropdown
                label="Risk Level"
                options={['HIGH', 'MEDIUM', 'LOW']}
                selected={riskFilter}
                onToggle={val => toggleFilter(riskFilter, setRiskFilter, val)}
              />
              <FilterDropdown
                label="Program"
                options={allPrograms}
                selected={programFilter}
                onToggle={val => toggleFilter(programFilter, setProgramFilter, val)}
              />
              <FilterDropdown
                label="Status"
                options={['On Track', 'Attention', 'At Risk', 'New']}
                selected={statusFilter}
                onToggle={val => toggleFilter(statusFilter, setStatusFilter, val)}
              />
              <div style={{ position: 'relative', marginLeft: 'auto' }}>
                <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: '#7b8fa0', pointerEvents: 'none' }} />
                <input
                  value={patientSearch}
                  onChange={e => setPatientSearch(e.target.value)}
                  placeholder="Search name or condition..."
                  style={{
                    width: 220,
                    padding: '6px 10px 6px 32px',
                    borderRadius: 8,
                    border: `1px solid ${COLORS.border}`,
                    fontSize: 12,
                    fontFamily: FONTS.body,
                    outline: 'none',
                    background: COLORS.bg,
                  }}
                  onFocus={e => e.target.style.borderColor = ACCENT}
                  onBlur={e => e.target.style.borderColor = COLORS.border}
                />
              </div>
            </div>

            {/* Active Filter Chips */}
            {hasActiveFilters && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
                {Array.from(selectedCohorts).map(key => {
                  const cond = COHORT_CONDITIONS.find(c => c.key === key);
                  if (!cond) return null;
                  return (
                    <span
                      key={`cohort-${key}`}
                      onClick={() => toggleCohort(key)}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        padding: '2px 10px', borderRadius: 20,
                        background: cond.bg, color: cond.color,
                        fontSize: 11, fontWeight: 600, cursor: 'pointer',
                      }}
                    >
                      {cond.label} <X style={{ width: 10, height: 10 }} />
                    </span>
                  );
                })}
                {riskFilter.map(r => (
                  <span
                    key={`risk-${r}`}
                    onClick={() => toggleFilter(riskFilter, setRiskFilter, r)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '2px 10px', borderRadius: 20,
                      background: ACCENT + '10', color: ACCENT,
                      fontSize: 11, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    {r} <X style={{ width: 10, height: 10 }} />
                  </span>
                ))}
                {programFilter.map(p => {
                  const pgc = PROGRAM_COLORS[p] || { bg: '#eef2f5', text: '#7b8fa0' };
                  return (
                    <span
                      key={`prog-${p}`}
                      onClick={() => toggleFilter(programFilter, setProgramFilter, p)}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        padding: '2px 10px', borderRadius: 20,
                        background: pgc.bg, color: pgc.text,
                        fontSize: 11, fontWeight: 600, cursor: 'pointer',
                      }}
                    >
                      {p} <X style={{ width: 10, height: 10 }} />
                    </span>
                  );
                })}
                {statusFilter.map(s => {
                  const sc = STATUS_COLORS[s as PatientStatus] || { bg: '#eef2f5', text: '#7b8fa0' };
                  return (
                    <span
                      key={`stat-${s}`}
                      onClick={() => toggleFilter(statusFilter, setStatusFilter, s)}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        padding: '2px 10px', borderRadius: 20,
                        background: sc.bg, color: sc.text,
                        fontSize: 11, fontWeight: 600, cursor: 'pointer',
                      }}
                    >
                      {s} <X style={{ width: 10, height: 10 }} />
                    </span>
                  );
                })}
                {patientSearch && (
                  <span
                    onClick={() => setPatientSearch('')}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      padding: '2px 10px', borderRadius: 20,
                      background: '#eef2f5', color: COLORS.slate,
                      fontSize: 11, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    "{patientSearch}" <X style={{ width: 10, height: 10 }} />
                  </span>
                )}
              </div>
            )}
          </div>

          <div style={{ overflowX: 'auto', maxHeight: 600, overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                <tr>
                  {([
                    { label: 'Name', field: 'name' as SortField },
                    { label: 'Risk Tier', field: 'riskTier' as SortField },
                    { label: 'Programs', field: 'programs' as SortField },
                    { label: 'Last Contact', field: 'lastContact' as SortField },
                    { label: 'Open Tasks', field: 'openTasks' as SortField },
                    { label: 'Next Due', field: 'nextDue' as SortField },
                    { label: 'Status', field: 'status' as SortField },
                  ]).map(col => (
                    <th
                      key={col.field}
                      onClick={() => handleSort(col.field)}
                      style={{
                        padding: '10px 16px',
                        fontSize: 11,
                        fontWeight: 600,
                        color: sortField === col.field ? ACCENT : COLORS.slateLight,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        textAlign: 'left',
                        background: COLORS.bg,
                        borderBottom: `1px solid ${COLORS.border}`,
                        fontFamily: FONTS.body,
                        cursor: 'pointer',
                        userSelect: 'none',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {col.label}
                        <ArrowUpDown style={{ width: 12, height: 12, opacity: sortField === col.field ? 1 : 0.3 }} />
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedPatients.map((pt) => {
                  const sc = STATUS_COLORS[pt.status];
                  const riskColor = pt.riskTier === 'HIGH' ? { bg: '#fde0dc', text: '#e85d4a' } :
                    pt.riskTier === 'MEDIUM' ? { bg: '#fdf0cc', text: '#f0a530' } :
                      { bg: '#d0f0ed', text: '#0a8a7a' };
                  return (
                    <tr
                      key={pt.id}
                      style={{ borderBottom: `1px solid ${COLORS.borderLight}`, transition: 'background 0.1s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#eef2f5'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '10px 16px' }}>
                        <button
                          onClick={() => {
                            const patient = findPatient(pt.id);
                            if (patient) onSelectPatient(patient);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: 'pointer',
                            fontSize: 13,
                            fontWeight: 600,
                            color: ACCENT,
                            fontFamily: FONTS.body,
                          }}
                          onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                          onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
                        >
                          {pt.name}
                        </button>
                        {pt.conditions.length > 0 && (
                          <div style={{ fontSize: 10, color: COLORS.slateLight, marginTop: 2 }}>
                            {pt.conditions.slice(0, 3).join(', ')}{pt.conditions.length > 3 ? ` +${pt.conditions.length - 3}` : ''}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '10px 16px' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 10px',
                          borderRadius: 20,
                          background: riskColor.bg,
                          fontSize: 11,
                          fontWeight: 600,
                          color: riskColor.text,
                        }}>
                          {pt.riskTier}
                        </span>
                      </td>
                      <td style={{ padding: '10px 16px' }}>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {pt.programs.map(prog => {
                            const pgc = PROGRAM_COLORS[prog] || { bg: '#eef2f5', text: '#7b8fa0' };
                            return (
                              <span key={prog} style={{
                                display: 'inline-block',
                                padding: '1px 8px',
                                borderRadius: 20,
                                background: pgc.bg,
                                fontSize: 10,
                                fontWeight: 600,
                                color: pgc.text,
                              }}>
                                {prog}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td style={{ padding: '10px 16px', fontSize: 13, color: COLORS.slate }}>
                        {pt.lastContact}
                      </td>
                      <td style={{ padding: '10px 16px', fontSize: 13, color: pt.openTasks > 2 ? '#e85d4a' : COLORS.slate, fontWeight: pt.openTasks > 2 ? 600 : 400 }}>
                        {pt.openTasks}
                      </td>
                      <td style={{ padding: '10px 16px', fontSize: 13, color: COLORS.slate }}>
                        {pt.nextDue}
                      </td>
                      <td style={{ padding: '10px 16px' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '2px 10px',
                          borderRadius: 20,
                          background: sc.bg,
                          fontSize: 11,
                          fontWeight: 600,
                          color: sc.text,
                        }}>
                          {pt.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {filteredAndSortedPatients.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ padding: 40, textAlign: 'center', color: COLORS.slateLight, fontSize: 14 }}>
                      No patients match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
