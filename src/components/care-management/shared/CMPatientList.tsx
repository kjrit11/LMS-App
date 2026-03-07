import { useState, useMemo } from 'react';
import { Search, ArrowUpDown, Filter, ChevronRight, User } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import AppSelect from '@/components/shared/AppSelect';
import { RiskBadge } from './CMStatusBadge';
import type { Patient } from '@/config/patientData';

export interface PatientListColumn { label: string; key: string; render?: (val: string | number) => React.ReactNode; }
export interface PatientListKpi { label: string; value: string; icon: React.ComponentType<{ style?: React.CSSProperties }>; color: string; }
export interface PatientRow { patient: Patient; stats: Record<string, string | number>; }

export function CMPatientList({ data, columns, kpis, onSelect }: {
  data: PatientRow[];
  columns: PatientListColumn[];
  kpis: PatientListKpi[];
  onSelect: (id: string) => void;
}) {
  const [searchText, setSearchText] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'risk' | 'name'>('risk');

  const filtered = useMemo(() => {
    let list = [...data];
    if (searchText) {
      const q = searchText.toLowerCase();
      list = list.filter(d => `${d.patient.firstName} ${d.patient.lastName}`.toLowerCase().includes(q) || d.patient.mrn.toLowerCase().includes(q));
    }
    if (riskFilter !== 'All') list = list.filter(d => d.patient.riskLevel === riskFilter);
    const riskOrder: Record<string, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    list.sort((a, b) => sortBy === 'risk' ? riskOrder[b.patient.riskLevel] - riskOrder[a.patient.riskLevel] : `${a.patient.lastName}`.localeCompare(`${b.patient.lastName}`));
    return list;
  }, [data, searchText, riskFilter, sortBy]);

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '6px 12px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
    fontSize: 12, fontFamily: FONTS.body, color: COLORS.slate, outline: 'none', boxSizing: 'border-box',
  };

  return (
    <div>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(kpis.length, 5)}, 1fr)`, gap: 10, marginBottom: 16 }}>
        {kpis.map(k => {
          const Icon = k.icon;
          return (
            <div key={k.label} style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: k.color + '12', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon style={{ width: 16, height: 16, color: k.color }} />
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, lineHeight: 1 }}>{k.value}</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, marginTop: 2 }}>{k.label}</div>
              </div>
            </div>
          );
        })}
      </div>
      {/* Filters */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search style={{ position: 'absolute', left: 8, top: 7, width: 13, height: 13, color: COLORS.slateLight }} />
            <input value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Search patients..." style={{ ...inputStyle, paddingLeft: 26, width: 200 }} />
          </div>
          <Filter style={{ width: 13, height: 13, color: COLORS.slateLight }} />
          <AppSelect
            value={riskFilter}
            onChange={setRiskFilter}
            ariaLabel="Risk filter"
            options={['All', 'HIGH', 'MEDIUM', 'LOW'].map((option) => ({ value: option, label: `Risk: ${option}` }))}
            selectStyle={{ ...inputStyle, width: 'auto', height: 28, padding: '4px 24px 4px 8px', fontSize: 11, background: COLORS.white }}
          />
          <button onClick={() => setSortBy(s => s === 'risk' ? 'name' : 'risk')} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '4px 10px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.white, color: COLORS.slate, fontSize: 11, fontWeight: 500, cursor: 'pointer', fontFamily: FONTS.body }}>
            <ArrowUpDown style={{ width: 11, height: 11 }} /> {sortBy === 'risk' ? 'Risk' : 'Name'}
          </button>
        </div>
        <span style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600 }}>{filtered.length} patients</span>
      </div>
      {/* Table */}
      <div style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: FONTS.body, fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              <th style={thStyle}>Patient</th>
              <th style={thStyle}>Risk</th>
              {columns.map(c => <th key={c.key} style={{ ...thStyle, textAlign: 'center' }}>{c.label}</th>)}
              <th style={{ width: 28 }} />
            </tr>
          </thead>
          <tbody>
            {filtered.map(d => (
              <tr key={d.patient.id} onClick={() => onSelect(d.patient.id)}
                style={{ borderBottom: `1px solid ${COLORS.borderLight}`, cursor: 'pointer', transition: 'background 0.1s' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#eef2f5')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                <td style={{ padding: '8px 10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 14, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <User style={{ width: 14, height: 14, color: '#2563EB' }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: COLORS.navy, fontSize: 12 }}>{d.patient.firstName} {d.patient.lastName}</div>
                      <div style={{ fontSize: 11, color: COLORS.slateLight }}>{d.patient.age}{d.patient.gender === 'Female' ? 'F' : 'M'} · MRN {d.patient.mrn}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '8px 10px' }}><RiskBadge level={d.patient.riskLevel} /></td>
                {columns.map(c => (
                  <td key={c.key} style={{ padding: '8px 10px', textAlign: 'center', fontSize: 12, fontWeight: 600, color: COLORS.navy }}>
                    {c.render ? c.render(d.stats[c.key]) : d.stats[c.key]}
                  </td>
                ))}
                <td style={{ padding: '8px 10px' }}><ChevronRight style={{ width: 14, height: 14, color: COLORS.slateLight }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  textAlign: 'left', padding: '8px 10px', fontSize: 11, fontWeight: 700, color: '#7b8fa0',
  textTransform: 'uppercase', letterSpacing: '0.5px',
};

/* ═══════════════════════════════════════════════════════════════
   PATIENT HEADER BAR (for detail views)
   ═══════════════════════════════════════════════════════════════ */
export function CMPatientHeader({ patient, onBack }: { patient: Patient; onBack: () => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, padding: '12px 16px' }}>
      <button onClick={onBack} style={{ border: 'none', background: '#f0f4fa', borderRadius: 6, padding: 6, cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2c3e50" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
      </button>
      <div style={{ width: 32, height: 32, borderRadius: 16, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <User style={{ width: 16, height: 16, color: '#2563EB' }} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{patient.firstName} {patient.lastName}</div>
        <div style={{ fontSize: 11, color: COLORS.slateLight }}>{patient.age}{patient.gender === 'Female' ? 'F' : 'M'} · MRN {patient.mrn} · PCP: {patient.pcp}</div>
      </div>
      <RiskBadge level={patient.riskLevel} />
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {patient.conditions.filter(c => c.status === 'Active').slice(0, 3).map(c => (
          <span key={c.name} style={{ padding: '2px 8px', borderRadius: 20, background: '#eef2f5', color: COLORS.slate, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>{c.name}</span>
        ))}
      </div>
    </div>
  );
}
