import { useState, useMemo } from 'react';
import {
  Search, ArrowUpDown, Calendar, FileText, Target,
  Megaphone, Star, X, Filter, ChevronDown,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { PATIENTS, type Patient } from '@/config/patientData';

/* ═══════════════════════════════════════════════════════════════
   TYPES & CONSTANTS
   ═══════════════════════════════════════════════════════════════ */
type SortDir = 'asc' | 'desc';

const ACCENT = '#334155';

const PROGRAM_COLORS: Record<string, { bg: string; text: string }> = {
  CCM: { bg: '#dbeafe', text: '#2563eb' },
  BHI: { bg: '#EFF6FF', text: '#2563EB' },
  PCM: { bg: '#fce7f3', text: '#db2777' },
  TCM: { bg: '#fef3c7', text: '#d97706' },
  RPM: { bg: '#d1fae5', text: '#059669' },
  AWV: { bg: '#cffafe', text: '#0891b2' },
};

const RISK_COLORS: Record<string, { bg: string; text: string }> = {
  HIGH: { bg: '#fee2e2', text: '#dc2626' },
  MEDIUM: { bg: '#fef3c7', text: '#d97706' },
  LOW: { bg: '#d1fae5', text: '#059669' },
};

/* Page metadata for each care management sub-page */
const PAGE_META: Record<string, { title: string; subtitle: string; icon: typeof Calendar }> = {
  'cm-timeline': { title: 'Timeline', subtitle: 'Longitudinal view of care events and interactions for your assigned patients', icon: Calendar },
  'cm-assessments': { title: 'Assessments', subtitle: 'Health risk assessments and screening status for your assigned patients', icon: FileText },
  'cm-tasks': { title: 'Tasks', subtitle: 'Task management and follow-ups for your assigned patients', icon: Target },
  'cm-outreaches': { title: 'Outreaches', subtitle: 'Member outreach and engagement tracking for your assigned patients', icon: Megaphone },
  'cm-goals': { title: 'Goals', subtitle: 'Care goals and outcome tracking for your assigned patients', icon: Star },
};

/* ═══════════════════════════════════════════════════════════════
   ASSIGNED PATIENTS — same 45 as CareCoordinatorDashboard
   ═══════════════════════════════════════════════════════════════ */
const ASSIGNED = PATIENTS.slice(0, 45);

/* ═══════════════════════════════════════════════════════════════
   FILTER DROPDOWN (reused pattern)
   ═══════════════════════════════════════════════════════════════ */
import { useRef, useEffect } from 'react';

function FilterDropdown({ label, options, selected, onToggle }: {
  label: string; options: string[]; selected: string[]; onToggle: (v: string) => void;
}) {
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
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '5px 10px', borderRadius: 8,
          border: `1px solid ${hasSelection ? ACCENT + '40' : COLORS.border}`,
          background: hasSelection ? ACCENT + '08' : COLORS.white,
          cursor: 'pointer', fontSize: 12, fontWeight: hasSelection ? 600 : 500,
          color: hasSelection ? ACCENT : COLORS.slateLight, fontFamily: FONTS.body,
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
          }}>{selected.length}</span>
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
                onClick={() => onToggle(opt)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                  padding: '7px 14px', border: 'none',
                  background: isSelected ? ACCENT + '08' : 'transparent',
                  cursor: 'pointer', fontSize: 12, color: isSelected ? ACCENT : COLORS.slate,
                  fontWeight: isSelected ? 600 : 400, fontFamily: FONTS.body, textAlign: 'left',
                }}
              >
                <span style={{
                  width: 16, height: 16, borderRadius: 4,
                  border: `1.5px solid ${isSelected ? ACCENT : '#cbd5e1'}`,
                  background: isSelected ? ACCENT : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {isSelected && <span style={{ color: '#fff', fontSize: 10, fontWeight: 800 }}>&#10003;</span>}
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
   COMPONENT
   ═══════════════════════════════════════════════════════════════ */
interface Props {
  activePage: string;
  onSelectPatient: (p: Patient) => void;
}

export default function CareManagementSubPage({ activePage, onSelectPatient }: Props) {
  const meta = PAGE_META[activePage] || PAGE_META['cm-timeline'];
  const Icon = meta.icon;

  const [searchText, setSearchText] = useState('');
  const [riskFilter, setRiskFilter] = useState<string[]>([]);
  const [programFilter, setProgramFilter] = useState<string[]>([]);
  const [sortField, setSortField] = useState<string>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const toggleFilter = (arr: string[], setArr: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setArr(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]);
  };

  const hasActiveFilters = searchText.length > 0 || riskFilter.length > 0 || programFilter.length > 0;

  const clearFilters = () => { setSearchText(''); setRiskFilter([]); setProgramFilter([]); };

  const allPrograms = useMemo(() => {
    const s = new Set<string>();
    ASSIGNED.forEach(p => p.programs.forEach(prog => s.add(prog)));
    return Array.from(s).sort();
  }, []);

  /* ── Build display rows from assigned patients ── */
  const rows = useMemo(() => {
    let list = ASSIGNED.map(p => {
      const activeConditions = p.conditions.filter(c => c.status === 'Active').map(c => c.name);
      const openGaps = p.careGaps.filter(g => g.status === 'Open').length;
      const lastEncounter = p.encounters.length > 0
        ? p.encounters.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
        : null;

      return { patient: p, activeConditions, openGaps, lastEncounter };
    });

    // Filters
    if (searchText) {
      const q = searchText.toLowerCase();
      list = list.filter(r =>
        `${r.patient.firstName} ${r.patient.lastName}`.toLowerCase().includes(q) ||
        r.activeConditions.some(c => c.toLowerCase().includes(q))
      );
    }
    if (riskFilter.length > 0) {
      list = list.filter(r => riskFilter.includes(r.patient.riskLevel));
    }
    if (programFilter.length > 0) {
      list = list.filter(r => r.patient.programs.some(prog => programFilter.includes(prog)));
    }

    // Sort
    const riskOrder: Record<string, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    list.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'name': cmp = `${a.patient.firstName} ${a.patient.lastName}`.localeCompare(`${b.patient.firstName} ${b.patient.lastName}`); break;
        case 'risk': cmp = riskOrder[a.patient.riskLevel] - riskOrder[b.patient.riskLevel]; break;
        case 'programs': cmp = a.patient.programs.length - b.patient.programs.length; break;
        case 'gaps': cmp = a.openGaps - b.openGaps; break;
        case 'raf': cmp = a.patient.raf - b.patient.raf; break;
        default: cmp = 0;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return list;
  }, [searchText, riskFilter, programFilter, sortField, sortDir]);

  const handleSort = (field: string) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  };

  /* ── Columns per sub-page ── */
  const columns = getColumns(activePage);

  return (
    <div style={{ flex: 1, overflowY: 'auto', background: COLORS.bg, fontFamily: FONTS.body }}>
      {/* ── Header ── */}
      <div style={{ padding: '32px 40px 24px', background: COLORS.white, borderBottom: `1px solid ${COLORS.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Icon style={{ width: 18, height: 18, color: ACCENT }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: ACCENT, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Care Management
          </span>
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 4 }}>
          {meta.title}
        </h1>
        <p style={{ fontSize: 14, color: COLORS.slateLight }}>{meta.subtitle}</p>
      </div>

      {/* ── Content ── */}
      <div style={{ padding: '28px 40px 60px', maxWidth: 1400 }}>
        {/* ── Patient Table Card ── */}
        <div style={{
          background: COLORS.white, borderRadius: 14, border: `1px solid ${COLORS.border}`, overflow: 'hidden',
        }}>
          {/* Table Header with filters */}
          <div style={{ padding: '18px 24px 14px', borderBottom: `1px solid ${COLORS.border}` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <h2 style={{ fontSize: 17, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 2 }}>
                  My Patients
                </h2>
                <p style={{ fontSize: 12, color: COLORS.slateLight }}>
                  {hasActiveFilters
                    ? `${rows.length} of ${ASSIGNED.length} assigned patients`
                    : `${ASSIGNED.length} patients assigned to you`
                  }
                </p>
              </div>
              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '5px 12px', borderRadius: 8,
                    border: `1px solid ${COLORS.border}`, background: COLORS.white,
                    cursor: 'pointer', fontSize: 12, fontWeight: 500, color: COLORS.slateLight,
                    fontFamily: FONTS.body,
                  }}
                >
                  <X style={{ width: 12, height: 12 }} />
                  Clear Filters
                </button>
              )}
            </div>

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
              <div style={{ position: 'relative', marginLeft: 'auto' }}>
                <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 14, height: 14, color: '#94a3b8', pointerEvents: 'none' }} />
                <input
                  value={searchText}
                  onChange={e => setSearchText(e.target.value)}
                  placeholder="Search name or condition..."
                  style={{
                    width: 220, padding: '6px 10px 6px 32px', borderRadius: 8,
                    border: `1px solid ${COLORS.border}`, fontSize: 12, fontFamily: FONTS.body,
                    outline: 'none', background: COLORS.bg,
                  }}
                  onFocus={e => e.target.style.borderColor = ACCENT}
                  onBlur={e => e.target.style.borderColor = COLORS.border}
                />
              </div>
            </div>
          </div>

          {/* Table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {columns.map(col => (
                    <th
                      key={col.key}
                      onClick={col.sortable ? () => handleSort(col.key) : undefined}
                      style={{
                        padding: '10px 16px', fontSize: 11, fontWeight: 600,
                        color: sortField === col.key ? ACCENT : COLORS.slateLight,
                        textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'left',
                        background: COLORS.bg, borderBottom: `1px solid ${COLORS.border}`,
                        fontFamily: FONTS.body, cursor: col.sortable ? 'pointer' : 'default',
                        userSelect: 'none', whiteSpace: 'nowrap',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {col.label}
                        {col.sortable && <ArrowUpDown style={{ width: 12, height: 12, opacity: sortField === col.key ? 1 : 0.3 }} />}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ patient: p, activeConditions, openGaps, lastEncounter }) => {
                  const rc = RISK_COLORS[p.riskLevel];
                  return (
                    <tr
                      key={p.id}
                      style={{ borderBottom: `1px solid ${COLORS.borderLight}`, transition: 'background 0.1s' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      {columns.map(col => (
                        <td key={col.key} style={{ padding: '10px 16px', fontSize: 13, color: COLORS.slate }}>
                          {renderCell(col.key, p, activeConditions, openGaps, lastEncounter, activePage, onSelectPatient)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={columns.length} style={{ padding: 40, textAlign: 'center', color: COLORS.slateLight, fontSize: 14 }}>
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

/* ═══════════════════════════════════════════════════════════════
   COLUMN DEFINITIONS PER SUB-PAGE
   ═══════════════════════════════════════════════════════════════ */
interface Column { key: string; label: string; sortable: boolean; }

function getColumns(page: string): Column[] {
  const base: Column[] = [
    { key: 'name', label: 'Patient Name', sortable: true },
    { key: 'risk', label: 'Risk', sortable: true },
    { key: 'programs', label: 'Programs', sortable: true },
  ];

  switch (page) {
    case 'cm-timeline':
      return [...base,
        { key: 'lastEvent', label: 'Last Event', sortable: false },
        { key: 'conditions', label: 'Active Conditions', sortable: false },
        { key: 'lastVisit', label: 'Last Visit', sortable: false },
      ];
    case 'cm-assessments':
      return [...base,
        { key: 'assessments', label: 'Assessments', sortable: false },
        { key: 'riskScore', label: 'HRA Risk', sortable: false },
        { key: 'nextDue', label: 'Next Due', sortable: false },
      ];
    case 'cm-tasks':
      return [...base,
        { key: 'gaps', label: 'Open Gaps', sortable: true },
        { key: 'conditions', label: 'Active Conditions', sortable: false },
        { key: 'raf', label: 'RAF', sortable: true },
      ];
    case 'cm-outreaches':
      return [...base,
        { key: 'lastVisit', label: 'Last Contact', sortable: false },
        { key: 'gaps', label: 'Open Gaps', sortable: true },
        { key: 'conditions', label: 'Active Conditions', sortable: false },
      ];
    case 'cm-goals':
      return [...base,
        { key: 'conditions', label: 'Active Conditions', sortable: false },
        { key: 'gaps', label: 'Open Gaps', sortable: true },
        { key: 'raf', label: 'RAF', sortable: true },
      ];
    default:
      return [...base,
        { key: 'conditions', label: 'Active Conditions', sortable: false },
        { key: 'gaps', label: 'Open Gaps', sortable: true },
      ];
  }
}

/* ═══════════════════════════════════════════════════════════════
   CELL RENDERER
   ═══════════════════════════════════════════════════════════════ */
function renderCell(
  key: string,
  p: Patient,
  activeConditions: string[],
  openGaps: number,
  lastEncounter: { date: string; type: string; provider: string } | null,
  _activePage: string,
  onSelectPatient: (p: Patient) => void,
): React.ReactNode {
  switch (key) {
    case 'name':
      return (
        <div>
          <button
            onClick={() => onSelectPatient(p)}
            style={{
              background: 'none', border: 'none', padding: 0, cursor: 'pointer',
              fontSize: 13, fontWeight: 600, color: ACCENT, fontFamily: FONTS.body,
            }}
            onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
          >
            {p.firstName} {p.lastName}
          </button>
          <div style={{ fontSize: 10, color: COLORS.slateLight, marginTop: 1 }}>
            MRN: {p.mrn}
          </div>
        </div>
      );

    case 'risk': {
      const rc = RISK_COLORS[p.riskLevel];
      return (
        <span style={{
          display: 'inline-block', padding: '2px 10px', borderRadius: 20,
          background: rc.bg, fontSize: 11, fontWeight: 600, color: rc.text,
        }}>
          {p.riskLevel}
        </span>
      );
    }

    case 'programs':
      return (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {p.programs.map(prog => {
            const pgc = PROGRAM_COLORS[prog] || { bg: '#f1f5f9', text: '#64748b' };
            return (
              <span key={prog} style={{
                display: 'inline-block', padding: '1px 8px', borderRadius: 20,
                background: pgc.bg, fontSize: 10, fontWeight: 600, color: pgc.text,
              }}>{prog}</span>
            );
          })}
        </div>
      );

    case 'conditions':
      return (
        <span style={{ fontSize: 12, color: COLORS.slate }}>
          {activeConditions.length > 0
            ? activeConditions.slice(0, 2).join(', ') + (activeConditions.length > 2 ? ` +${activeConditions.length - 2}` : '')
            : '—'
          }
        </span>
      );

    case 'gaps':
      return (
        <span style={{
          fontWeight: openGaps > 2 ? 600 : 400,
          color: openGaps > 2 ? '#dc2626' : COLORS.slate,
        }}>
          {openGaps}
        </span>
      );

    case 'raf':
      return (
        <span style={{ fontWeight: 500 }}>{p.raf.toFixed(2)}</span>
      );

    case 'lastVisit':
      return <span>{p.lastVisit}</span>;

    case 'lastEvent':
      if (!lastEncounter) return <span>—</span>;
      return (
        <div>
          <div style={{ fontSize: 12, fontWeight: 500 }}>{lastEncounter.type}</div>
          <div style={{ fontSize: 10, color: COLORS.slateLight }}>{lastEncounter.date}</div>
        </div>
      );

    case 'assessments': {
      const completed = p.assessments.filter(a => a.date).length;
      return (
        <span style={{ fontSize: 12 }}>
          {completed}/{p.assessments.length} completed
        </span>
      );
    }

    case 'riskScore': {
      const hra = p.assessments.find(a => a.type.includes('HRA'));
      return hra ? (
        <span style={{
          display: 'inline-block', padding: '2px 8px', borderRadius: 4,
          background: hra.risk === 'HIGH' ? '#fee2e2' : hra.risk === 'MEDIUM' ? '#fef3c7' : '#d1fae5',
          color: hra.risk === 'HIGH' ? '#dc2626' : hra.risk === 'MEDIUM' ? '#d97706' : '#059669',
          fontSize: 11, fontWeight: 600,
        }}>
          {hra.risk}
        </span>
      ) : <span>—</span>;
    }

    case 'nextDue': {
      const upcoming = p.assessments.filter(a => a.nextDue).sort((a, b) =>
        new Date(a.nextDue).getTime() - new Date(b.nextDue).getTime()
      )[0];
      return upcoming ? <span style={{ fontSize: 12 }}>{upcoming.nextDue}</span> : <span>—</span>;
    }

    default:
      return <span>—</span>;
  }
}
