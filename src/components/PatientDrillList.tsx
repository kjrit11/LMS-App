import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { User, ChevronRight, Search, X, Filter, ChevronDown, RotateCcw } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { PATIENTS, type Patient } from '@/config/patientData';
import type { PatientFilter } from '@/types';

interface Props {
  filter: PatientFilter;
  color: string;
  onSelectPatient: (p: Patient) => void;
  /** When a row filter is active, this narrows the patient list further */
  activeRowFilter?: PatientFilter | null;
  onClearRowFilter?: () => void;
}

const RISK_COLORS = { HIGH: '#dc2626', MEDIUM: '#d97706', LOW: '#16a34a' };
const PAGE_SIZE = 10;

function applyFilter(list: Patient[], filter: PatientFilter): Patient[] {
  let result = list;

  if (filter.conditions && filter.conditions.length > 0) {
    result = result.filter(p =>
      p.conditions.some(c =>
        filter.conditions!.some(fc =>
          c.name.toLowerCase().includes(fc.toLowerCase()) && c.status === 'Active'
        )
      )
    );
  }

  if (filter.riskLevels && filter.riskLevels.length > 0) {
    result = result.filter(p => filter.riskLevels!.includes(p.riskLevel));
  }

  if (filter.programs && filter.programs.length > 0) {
    result = result.filter(p =>
      p.programs.some(prog =>
        filter.programs!.some(fp => prog.toLowerCase().includes(fp.toLowerCase()))
      )
    );
  }

  // Care gap measure filter — patient must have a care gap matching any of the specified measures
  if (filter.careGapMeasures && filter.careGapMeasures.length > 0) {
    result = result.filter(p =>
      p.careGaps.some(g => filter.careGapMeasures!.includes(g.measure))
    );
  }

  // Care gap status filter — patient must have a care gap with the specified status
  if (filter.careGapStatus && filter.careGapStatus.length > 0) {
    const measures = filter.careGapMeasures;
    result = result.filter(p =>
      p.careGaps.some(g =>
        filter.careGapStatus!.includes(g.status) &&
        (!measures || measures.length === 0 || measures.includes(g.measure))
      )
    );
  }

  return result;
}

/* ── Dropdown component ── */
interface DropdownProps {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (val: string) => void;
  color: string;
  multi?: boolean;
}

function FilterDropdown({ label, options, selected, onToggle, color, multi = true }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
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
          border: `1.5px solid ${hasSelection ? color : COLORS.border}`,
          background: hasSelection ? color + '0a' : COLORS.white,
          fontSize: 12,
          fontFamily: FONTS.body,
          fontWeight: hasSelection ? 600 : 500,
          color: hasSelection ? color : COLORS.slate,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          transition: 'all 0.15s',
        }}
      >
        {label}
        {hasSelection && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 17,
              height: 17,
              borderRadius: 10,
              background: color,
              color: '#fff',
              fontSize: 10,
              fontWeight: 700,
              padding: '0 4px',
            }}
          >
            {selected.length}
          </span>
        )}
        <ChevronDown style={{ width: 12, height: 12, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            zIndex: 100,
            background: COLORS.white,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 10,
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            minWidth: 200,
            maxHeight: 260,
            overflowY: 'auto',
            padding: '6px 0',
          }}
        >
          {options.map(opt => {
            const isSel = selected.includes(opt);
            return (
              <button
                key={opt}
                onClick={() => {
                  onToggle(opt);
                  if (!multi) setOpen(false);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  width: '100%',
                  padding: '7px 14px',
                  border: 'none',
                  background: isSel ? color + '0c' : 'transparent',
                  fontSize: 12,
                  fontFamily: FONTS.body,
                  fontWeight: isSel ? 600 : 400,
                  color: isSel ? color : COLORS.slate,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = '#F0F1F5'; }}
                onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = 'transparent'; }}
              >
                {/* Checkbox indicator */}
                <span
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 4,
                    border: `1.5px solid ${isSel ? color : '#B0B4C4'}`,
                    background: isSel ? color : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'all 0.1s',
                  }}
                >
                  {isSel && (
                    <svg width="10" height="10" viewBox="0 0 10 10">
                      <path d="M2 5 L4 7 L8 3" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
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

/* ── Main component ── */
export default function PatientDrillList({ filter, color, onSelectPatient, activeRowFilter, onClearRowFilter }: Props) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  // Local inline filters
  const [riskFilter, setRiskFilter] = useState<string[]>([]);
  const [conditionFilter, setConditionFilter] = useState<string[]>([]);
  const [pcpFilter, setPcpFilter] = useState<string[]>([]);
  const [payerFilter, setPayerFilter] = useState<string[]>([]);
  const [gapFilter, setGapFilter] = useState<string[]>([]);

  const [showFilters, setShowFilters] = useState(false);

  // Detect if this is a care-gap-related drill (has careGapMeasures in any filter)
  const hasCareGapContext = !!(
    filter.careGapMeasures?.length ||
    filter.careGapStatus?.length ||
    activeRowFilter?.careGapMeasures?.length
  );

  // Reset page when filter changes
  useEffect(() => {
    setPage(0);
  }, [activeRowFilter, riskFilter, conditionFilter, pcpFilter, payerFilter, gapFilter]);

  /* ── Build the base list (respecting parent-level + row filter) ── */
  const baseList = useMemo(() => {
    let list = applyFilter(PATIENTS, filter);
    if (activeRowFilter) list = applyFilter(list, activeRowFilter);
    return list;
  }, [filter, activeRowFilter]);

  /* ── Derive available filter options from the base list ── */
  const filterOptions = useMemo(() => {
    const conditions = new Map<string, number>();
    const pcps = new Map<string, number>();
    const payers = new Map<string, number>();
    const risks = new Map<string, number>();
    const gaps = new Map<string, number>();

    for (const p of baseList) {
      // Risk
      risks.set(p.riskLevel, (risks.get(p.riskLevel) || 0) + 1);

      // Conditions (active only)
      for (const c of p.conditions) {
        if (c.status === 'Active') {
          conditions.set(c.name, (conditions.get(c.name) || 0) + 1);
        }
      }

      // PCP
      pcps.set(p.pcp, (pcps.get(p.pcp) || 0) + 1);

      // Payer
      payers.set(p.payer, (payers.get(p.payer) || 0) + 1);

      // Care Gaps (open/pending only)
      for (const g of p.careGaps) {
        if (g.status !== 'Closed') {
          gaps.set(g.measure, (gaps.get(g.measure) || 0) + 1);
        }
      }
    }

    // Sort by frequency desc
    const sortedConditions = [...conditions.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]);
    const sortedPcps = [...pcps.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]);
    const sortedPayers = [...payers.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]);
    const sortedRisks = ['HIGH', 'MEDIUM', 'LOW'].filter(r => risks.has(r));
    const sortedGaps = [...gaps.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]);

    return { conditions: sortedConditions, pcps: sortedPcps, payers: sortedPayers, risks: sortedRisks, gaps: sortedGaps };
  }, [baseList]);

  /* ── Apply inline filters + search ── */
  const filtered = useMemo(() => {
    let list = baseList;

    // Risk inline filter
    if (riskFilter.length > 0) {
      list = list.filter(p => riskFilter.includes(p.riskLevel));
    }

    // Condition inline filter
    if (conditionFilter.length > 0) {
      list = list.filter(p =>
        p.conditions.some(c => c.status === 'Active' && conditionFilter.includes(c.name))
      );
    }

    // PCP inline filter
    if (pcpFilter.length > 0) {
      list = list.filter(p => pcpFilter.includes(p.pcp));
    }

    // Payer inline filter
    if (payerFilter.length > 0) {
      list = list.filter(p => payerFilter.includes(p.payer));
    }

    // Care gap inline filter
    if (gapFilter.length > 0) {
      list = list.filter(p =>
        p.careGaps.some(g => g.status !== 'Closed' && gapFilter.includes(g.measure))
      );
    }

    // Text search
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(p =>
        p.firstName.toLowerCase().includes(q) ||
        p.lastName.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.conditions.some(c => c.name.toLowerCase().includes(q))
      );
    }

    return list;
  }, [baseList, riskFilter, conditionFilter, pcpFilter, payerFilter, gapFilter, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const activeInlineFilterCount = riskFilter.length + conditionFilter.length + pcpFilter.length + payerFilter.length + gapFilter.length;

  const toggleRisk = useCallback((val: string) => setRiskFilter(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]), []);
  const toggleCondition = useCallback((val: string) => setConditionFilter(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]), []);
  const togglePcp = useCallback((val: string) => setPcpFilter(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]), []);
  const togglePayer = useCallback((val: string) => setPayerFilter(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]), []);
  const toggleGap = useCallback((val: string) => setGapFilter(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]), []);

  const clearAllInline = useCallback(() => {
    setRiskFilter([]);
    setConditionFilter([]);
    setPcpFilter([]);
    setPayerFilter([]);
    setGapFilter([]);
  }, []);

  return (
    <div
      style={{
        background: COLORS.white,
        borderRadius: 12,
        padding: '20px 24px',
        border: `1px solid ${COLORS.border}`,
        animation: 'fadeSlideUp 0.4s ease 600ms both',
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: activeRowFilter ? 12 : 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 4, height: 20, borderRadius: 2, background: color }} />
          <h3
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: COLORS.navy,
              fontFamily: FONTS.head,
              margin: 0,
            }}
          >
            {activeRowFilter ? activeRowFilter.label : filter.label}
          </h3>
          <span
            style={{
              fontSize: 12,
              color: COLORS.slateLight,
              fontFamily: FONTS.body,
              fontWeight: 500,
            }}
          >
            {filtered.length} patient{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* Filter toggle button */}
          <button
            onClick={() => setShowFilters(f => !f)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '6px 12px',
              borderRadius: 8,
              border: `1.5px solid ${showFilters || activeInlineFilterCount > 0 ? color : COLORS.border}`,
              background: showFilters || activeInlineFilterCount > 0 ? color + '0a' : COLORS.white,
              fontSize: 12,
              fontFamily: FONTS.body,
              fontWeight: 600,
              color: showFilters || activeInlineFilterCount > 0 ? color : COLORS.slate,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            <Filter style={{ width: 13, height: 13 }} />
            Filters
            {activeInlineFilterCount > 0 && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  minWidth: 17,
                  height: 17,
                  borderRadius: 10,
                  background: color,
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '0 4px',
                }}
              >
                {activeInlineFilterCount}
              </span>
            )}
          </button>

          {/* Search */}
          <div style={{ position: 'relative', width: 200 }}>
            <Search
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 14,
                height: 14,
                color: COLORS.slateLight,
              }}
            />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
              placeholder="Search patients..."
              style={{
                width: '100%',
                padding: '7px 10px 7px 30px',
                borderRadius: 8,
                border: `1.5px solid ${COLORS.border}`,
                fontSize: 12,
                fontFamily: FONTS.body,
                outline: 'none',
                background: '#F0F1F5',
                boxSizing: 'border-box',
              }}
              onFocus={e => (e.target.style.borderColor = color)}
              onBlur={e => (e.target.style.borderColor = COLORS.border)}
            />
          </div>
        </div>
      </div>

      {/* Active row filter chip (from breakdown table) */}
      {activeRowFilter && onClearRowFilter && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 14,
            paddingBottom: 14,
            borderBottom: `1px solid ${COLORS.borderLight}`,
          }}
        >
          <Filter style={{ width: 12, height: 12, color: COLORS.slateLight }} />
          <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Category:
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '3px 10px 3px 12px',
              borderRadius: 20,
              fontSize: 12,
              fontWeight: 600,
              background: color + '14',
              color: color,
              fontFamily: FONTS.body,
            }}
          >
            {activeRowFilter.label}
            <button
              onClick={onClearRowFilter}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 16,
                height: 16,
                borderRadius: '50%',
                border: 'none',
                background: color + '20',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <X style={{ width: 10, height: 10, color }} />
            </button>
          </span>
          <button
            onClick={onClearRowFilter}
            style={{
              marginLeft: 'auto',
              padding: '3px 10px',
              borderRadius: 6,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.white,
              fontSize: 11,
              fontFamily: FONTS.body,
              fontWeight: 500,
              color: COLORS.slateLight,
              cursor: 'pointer',
            }}
          >
            Show All
          </button>
        </div>
      )}

      {/* ── Filter bar (collapsible) ── */}
      {showFilters && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
            padding: '12px 0',
            marginBottom: 4,
            borderBottom: `1px solid ${COLORS.borderLight}`,
            borderTop: `1px solid ${COLORS.borderLight}`,
            marginTop: 12,
            animation: 'fadeSlideUp 0.2s ease both',
          }}
        >
          <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.5px', marginRight: 4 }}>
            Filter by:
          </span>

          <FilterDropdown
            label="Risk Level"
            options={filterOptions.risks}
            selected={riskFilter}
            onToggle={toggleRisk}
            color={color}
          />

          <FilterDropdown
            label="Condition"
            options={filterOptions.conditions.slice(0, 20)}
            selected={conditionFilter}
            onToggle={toggleCondition}
            color={color}
          />

          <FilterDropdown
            label="PCP"
            options={filterOptions.pcps}
            selected={pcpFilter}
            onToggle={togglePcp}
            color={color}
          />

          <FilterDropdown
            label="Payer"
            options={filterOptions.payers}
            selected={payerFilter}
            onToggle={togglePayer}
            color={color}
          />

          {(hasCareGapContext || filterOptions.gaps.length > 3) && (
            <FilterDropdown
              label="Care Gap"
              options={filterOptions.gaps}
              selected={gapFilter}
              onToggle={toggleGap}
              color={COLORS.rose}
            />
          )}

          {activeInlineFilterCount > 0 && (
            <button
              onClick={clearAllInline}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                marginLeft: 4,
                padding: '5px 10px',
                borderRadius: 8,
                border: `1px solid ${COLORS.border}`,
                background: COLORS.white,
                fontSize: 11,
                fontFamily: FONTS.body,
                fontWeight: 600,
                color: COLORS.rose,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              <RotateCcw style={{ width: 11, height: 11 }} />
              Clear All
            </button>
          )}
        </div>
      )}

      {/* Active inline filter chips */}
      {activeInlineFilterCount > 0 && !showFilters && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 6,
            padding: '10px 0',
            marginTop: 8,
            borderBottom: `1px solid ${COLORS.borderLight}`,
          }}
        >
          <Filter style={{ width: 11, height: 11, color: COLORS.slateLight, flexShrink: 0 }} />
          {riskFilter.map(r => (
            <span
              key={`rf-${r}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '2px 8px 2px 10px',
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
                background: (RISK_COLORS[r as keyof typeof RISK_COLORS] || color) + '14',
                color: RISK_COLORS[r as keyof typeof RISK_COLORS] || color,
                fontFamily: FONTS.body,
              }}
            >
              {r}
              <button
                onClick={() => toggleRisk(r)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  border: 'none',
                  background: (RISK_COLORS[r as keyof typeof RISK_COLORS] || color) + '20',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <X style={{ width: 8, height: 8, color: RISK_COLORS[r as keyof typeof RISK_COLORS] || color }} />
              </button>
            </span>
          ))}
          {conditionFilter.map(c => (
            <span
              key={`cf-${c}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '2px 8px 2px 10px',
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
                background: color + '14',
                color,
                fontFamily: FONTS.body,
              }}
            >
              {c.length > 20 ? c.slice(0, 18) + '…' : c}
              <button
                onClick={() => toggleCondition(c)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  border: 'none',
                  background: color + '20',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <X style={{ width: 8, height: 8, color }} />
              </button>
            </span>
          ))}
          {pcpFilter.map(p => (
            <span
              key={`pf-${p}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '2px 8px 2px 10px',
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
                background: COLORS.blue + '14',
                color: COLORS.blue,
                fontFamily: FONTS.body,
              }}
            >
              {p.length > 20 ? p.slice(0, 18) + '…' : p}
              <button
                onClick={() => togglePcp(p)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  border: 'none',
                  background: COLORS.blue + '20',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <X style={{ width: 8, height: 8, color: COLORS.blue }} />
              </button>
            </span>
          ))}
          {payerFilter.map(py => (
            <span
              key={`pyf-${py}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '2px 8px 2px 10px',
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
                background: COLORS.emerald + '14',
                color: COLORS.emerald,
                fontFamily: FONTS.body,
              }}
            >
              {py.length > 20 ? py.slice(0, 18) + '…' : py}
              <button
                onClick={() => togglePayer(py)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  border: 'none',
                  background: COLORS.emerald + '20',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <X style={{ width: 8, height: 8, color: COLORS.emerald }} />
              </button>
            </span>
          ))}
          {gapFilter.map(g => (
            <span
              key={`gf-${g}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '2px 8px 2px 10px',
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
                background: COLORS.rose + '14',
                color: COLORS.rose,
                fontFamily: FONTS.body,
              }}
            >
              {g}
              <button
                onClick={() => toggleGap(g)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  border: 'none',
                  background: COLORS.rose + '20',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <X style={{ width: 8, height: 8, color: COLORS.rose }} />
              </button>
            </span>
          ))}
          <button
            onClick={clearAllInline}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              marginLeft: 'auto',
              padding: '2px 8px',
              borderRadius: 6,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.white,
              fontSize: 10,
              fontFamily: FONTS.body,
              fontWeight: 600,
              color: COLORS.slateLight,
              cursor: 'pointer',
            }}
          >
            <RotateCcw style={{ width: 9, height: 9 }} />
            Clear
          </button>
        </div>
      )}

      {/* Spacer when no filters active */}
      {!activeRowFilter && activeInlineFilterCount === 0 && !showFilters && (
        <div style={{ height: 12 }} />
      )}

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontFamily: FONTS.body,
            fontSize: 13,
          }}
        >
          <thead>
            <tr>
              {['Patient', 'DOB / Age', 'Risk', 'RAF', 'Active Conditions', 'PCP', ''].map(h => (
                <th
                  key={h}
                  style={{
                    textAlign: 'left',
                    padding: '8px 12px',
                    fontSize: 11,
                    fontWeight: 700,
                    color: COLORS.slateLight,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    borderBottom: `2px solid ${COLORS.border}`,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map(p => {
              const activeConditions = p.conditions.filter(c => c.status === 'Active').slice(0, 3);
              return (
                <tr
                  key={p.id}
                  onClick={() => onSelectPatient(p)}
                  style={{
                    borderBottom: `1px solid ${COLORS.borderLight}`,
                    cursor: 'pointer',
                    transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#F0F1F5')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  {/* Patient Name */}
                  <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: '#F0F1F5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <User style={{ width: 14, height: 14, color: '#7A7F96' }} />
                      </div>
                      <div>
                        <span style={{ fontWeight: 600, color: COLORS.navy }}>
                          {p.lastName}, {p.firstName}
                        </span>
                        <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 1 }}>
                          MRN: {p.mrn}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* DOB / Age */}
                  <td style={{ padding: '10px 12px', color: COLORS.slate, whiteSpace: 'nowrap' }}>
                    <div>{p.dob}</div>
                    <div style={{ fontSize: 11, color: COLORS.slateLight }}>{p.age}yo</div>
                  </td>

                  {/* Risk */}
                  <td style={{ padding: '10px 12px' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '2px 10px',
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                        background: RISK_COLORS[p.riskLevel] + '18',
                        color: RISK_COLORS[p.riskLevel],
                      }}
                    >
                      {p.riskLevel}
                    </span>
                  </td>

                  {/* RAF */}
                  <td
                    style={{
                      padding: '10px 12px',
                      fontWeight: 600,
                      color: COLORS.navy,
                      fontFamily: FONTS.head,
                    }}
                  >
                    {p.raf}
                  </td>

                  {/* Conditions */}
                  <td style={{ padding: '10px 12px', maxWidth: 260 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                      {activeConditions.map(c => (
                        <span
                          key={c.name}
                          style={{
                            display: 'inline-block',
                            padding: '2px 8px',
                            borderRadius: 6,
                            fontSize: 10,
                            fontWeight: 600,
                            background: '#F0F1F5',
                            color: COLORS.slate,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {c.name.length > 24 ? c.name.slice(0, 22) + '...' : c.name}
                        </span>
                      ))}
                      {p.conditions.filter(c => c.status === 'Active').length > 3 && (
                        <span
                          style={{
                            fontSize: 10,
                            color: COLORS.slateLight,
                            fontWeight: 500,
                            padding: '2px 4px',
                          }}
                        >
                          +{p.conditions.filter(c => c.status === 'Active').length - 3} more
                        </span>
                      )}
                    </div>
                  </td>

                  {/* PCP */}
                  <td style={{ padding: '10px 12px', color: COLORS.slate, fontSize: 12, whiteSpace: 'nowrap' }}>
                    {p.pcp}
                  </td>

                  {/* Arrow */}
                  <td style={{ padding: '10px 8px', width: 28 }}>
                    <ChevronRight style={{ width: 16, height: 16, color: COLORS.slateLight }} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Empty state */}
      {paged.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '24px 0',
            color: COLORS.slateLight,
            fontSize: 13,
            fontFamily: FONTS.body,
          }}
        >
          No patients found matching criteria.
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 12,
            paddingTop: 12,
            borderTop: `1px solid ${COLORS.borderLight}`,
          }}
        >
          <span style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of{' '}
            {filtered.length}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              disabled={page === 0}
              onClick={() => setPage(p => p - 1)}
              style={{
                padding: '5px 12px',
                borderRadius: 6,
                border: `1px solid ${COLORS.border}`,
                background: COLORS.white,
                fontSize: 12,
                fontFamily: FONTS.body,
                fontWeight: 500,
                color: page === 0 ? COLORS.borderLight : COLORS.slate,
                cursor: page === 0 ? 'default' : 'pointer',
              }}
            >
              Prev
            </button>
            <button
              disabled={page >= totalPages - 1}
              onClick={() => setPage(p => p + 1)}
              style={{
                padding: '5px 12px',
                borderRadius: 6,
                border: `1px solid ${COLORS.border}`,
                background: COLORS.white,
                fontSize: 12,
                fontFamily: FONTS.body,
                fontWeight: 500,
                color: page >= totalPages - 1 ? COLORS.borderLight : COLORS.slate,
                cursor: page >= totalPages - 1 ? 'default' : 'pointer',
              }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
