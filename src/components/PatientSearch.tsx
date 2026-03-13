import { useState, useMemo } from 'react';
import { Search, ArrowLeft, Filter, User } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { PATIENTS, type Patient } from '@/config/patientData';
import AppSelect from '@/components/shared/AppSelect';
import { formatRAF } from '@/lib/formatters';
import type { MarketId } from '@/types';

interface Props {
  onBack: () => void;
  onSelectPatient: (p: Patient) => void;
  marketId?: MarketId | null;
}

const RISK_COLORS = { HIGH: '#c94a3a', MEDIUM: '#d09020', LOW: '#08776a' };
const PROGRAM_COLORS: Record<string, { bg: string; fg: string }> = {
  BHI: { bg: '#EFF6FF', fg: '#2563EB' }, PCM: { bg: '#cffafe', fg: '#0891b2' },
  CCM: { bg: '#EFF6FF', fg: '#2563EB' }, TCM: { bg: '#fff7ed', fg: '#ea580c' },
  RPM: { bg: '#d0f0ed', fg: '#059669' }, AWV: { bg: '#EFF6FF', fg: '#3B82F6' },
};
const PAGE_SIZE = 25;

export default function PatientSearch({ onBack, onSelectPatient, marketId = null }: Props) {
  const [query, setQuery] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [payerFilter, setPayerFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<'name'|'age'|'raf'|'risk'|'lastVisit'>('name');
  const [sortDir, setSortDir] = useState<'asc'|'desc'>('asc');
  const [page, setPage] = useState(0);

  const marketPatients = useMemo(
    () => (marketId ? PATIENTS.filter((patient) => patient.organizationId === marketId) : PATIENTS),
    [marketId],
  );
  const payers = useMemo(() => [...new Set(marketPatients.map(p => p.payer))].sort(), [marketPatients]);

  const filtered = useMemo(() => {
    let list = marketPatients;
    if (query) {
      const q = query.toLowerCase();
      list = list.filter(p =>
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.pcp.toLowerCase().includes(q) ||
        p.conditions.some(c => c.name.toLowerCase().includes(q))
      );
    }
    if (riskFilter !== 'all') list = list.filter(p => p.riskLevel === riskFilter);
    if (payerFilter !== 'all') list = list.filter(p => p.payer === payerFilter);

    list = [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'name') cmp = `${a.lastName}${a.firstName}`.localeCompare(`${b.lastName}${b.firstName}`);
      else if (sortField === 'age') cmp = a.age - b.age;
      else if (sortField === 'raf') cmp = a.raf - b.raf;
      else if (sortField === 'risk') cmp = (a.riskLevel === 'HIGH' ? 3 : a.riskLevel === 'MEDIUM' ? 2 : 1) - (b.riskLevel === 'HIGH' ? 3 : b.riskLevel === 'MEDIUM' ? 2 : 1);
      return sortDir === 'desc' ? -cmp : cmp;
    });
    return list;
  }, [marketPatients, payerFilter, query, riskFilter, sortDir, sortField]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageData = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
    setPage(0);
  };

  const SortIcon = ({ field }: { field: typeof sortField }) => (
    <span style={{ marginLeft: 4, fontSize: 11, color: sortField === field ? COLORS.slate : '#b8c4ce' }}>
      {sortField === field ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
    </span>
  );

  const handleSelectPatient = (patient: Patient, source: string) => {
    console.info('[PatientSearchPage] select patient', {
      source,
      selectedPatientId: patient.id,
      selectedPatientName: `${patient.firstName} ${patient.lastName}`,
      target: 'patient-record',
    });
    onSelectPatient(patient);
  };

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', background: COLORS.bg, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '20px 32px 16px', background: COLORS.white, borderBottom: `1px solid ${COLORS.border}` }}>
        <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: COLORS.slate, fontSize: 13, fontWeight: 600, fontFamily: FONTS.body, marginBottom: 12, padding: 0 }}>
          <ArrowLeft style={{ width: 14, height: 14 }} /> Back
        </button>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>Patient Registry</h1>
            <p style={{ fontSize: 13, color: COLORS.slateLight, margin: '2px 0 0', fontFamily: FONTS.body }}>{filtered.length} patients • {marketPatients.filter(p => p.riskLevel === 'HIGH').length} high risk</p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {/* Search */}
            <div style={{ position: 'relative', width: 280 }}>
              <Search style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#7b8fa0' }} />
              <input
                value={query}
                onChange={e => { setQuery(e.target.value); setPage(0); }}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  const first = filtered[0];
                  if (!first) return;
                  e.preventDefault();
                  handleSelectPatient(first, filtered.length === 1 ? 'search-enter-single-match' : 'search-enter-first-result');
                }}
                placeholder="Search name, MRN, condition..."
                style={{ width: '100%', padding: '9px 12px 9px 34px', borderRadius: 8, border: `1.5px solid ${COLORS.border}`, fontSize: 13, fontFamily: FONTS.body, outline: 'none', background: '#eef2f5', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = COLORS.slate}
                onBlur={e => e.target.style.borderColor = COLORS.border}
              />
            </div>
            {/* Risk filter */}
            <div style={{ position: 'relative' }}>
              <Filter style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', width: 13, height: 13, color: '#7b8fa0', pointerEvents: 'none' }} />
              <AppSelect
                dataTestId="patient-search-risk-filter"
                ariaLabel="Patient risk filter"
                value={riskFilter}
                onChange={(value) => { setRiskFilter(value); setPage(0); }}
                options={[
                  { value: 'all', label: 'All Risk' },
                  { value: 'HIGH', label: 'High Risk' },
                  { value: 'MEDIUM', label: 'Medium Risk' },
                  { value: 'LOW', label: 'Low Risk' },
                ]}
                selectStyle={{ height: 36, borderWidth: 1.5, background: '#eef2f5', paddingLeft: 28 }}
              />
            </div>
            {/* Payer filter */}
            <div style={{ position: 'relative' }}>
              <AppSelect
                dataTestId="patient-search-payer-filter"
                ariaLabel="Patient payer filter"
                value={payerFilter}
                onChange={(value) => { setPayerFilter(value); setPage(0); }}
                options={[{ value: 'all', label: 'All Payers' }, ...payers.map((payer) => ({ value: payer, label: payer }))]}
                minWidth={180}
                selectStyle={{ height: 36, borderWidth: 1.5, background: '#eef2f5' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: '16px 32px 0' }}>
        <div style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, fontFamily: FONTS.body }}>
            <thead>
              <tr style={{ background: '#eef2f5', borderBottom: `2px solid ${COLORS.border}` }}>
                {[
                  { label: 'Patient', field: 'name' as const, w: '' },
                  { label: 'Age', field: 'age' as const, w: '60px' },
                  { label: 'Risk', field: 'risk' as const, w: '80px' },
                  { label: 'RAF', field: 'raf' as const, w: '70px' },
                  { label: 'Conditions', field: undefined, w: '80px' },
                  { label: 'Programs', field: undefined, w: '120px' },
                  { label: 'PCP', field: undefined, w: '' },
                  { label: 'Payer', field: undefined, w: '' },
                  { label: 'Last Visit', field: 'lastVisit' as const, w: '100px' },
                ].map((col) => (
                  <th
                    key={col.label}
                    onClick={() => col.field && toggleSort(col.field)}
                    style={{
                      padding: '10px 12px', textAlign: 'left', fontWeight: 700,
                      color: COLORS.slateLight, fontSize: 11, textTransform: 'uppercase',
                      letterSpacing: '0.5px', cursor: col.field ? 'pointer' : 'default',
                      width: col.w || undefined, whiteSpace: 'nowrap', userSelect: 'none',
                    }}
                  >
                    {col.label}{col.field && <SortIcon field={col.field} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageData.map((p) => (
                <tr
                  key={p.id}
                  data-testid={`patient-search-page-result-${p.id}`}
                  onClick={() => handleSelectPatient(p, 'table-row-click')}
                  style={{ borderBottom: `1px solid ${COLORS.borderLight}`, cursor: 'pointer', transition: 'background 0.1s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#eef2f5')}
                  onMouseLeave={e => (e.currentTarget.style.background = '')}
                >
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#eef2f5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <User style={{ width: 14, height: 14, color: '#7b8fa0' }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: COLORS.navy }}>{p.lastName}, {p.firstName}</div>
                        <div style={{ fontSize: 11, color: COLORS.slateLight }}>MRN: {p.mrn}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '10px 12px', color: COLORS.slate }}>{p.age}y</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: RISK_COLORS[p.riskLevel] + '18', color: RISK_COLORS[p.riskLevel] }}>
                      {p.riskLevel}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: COLORS.navy }}>{formatRAF(p.raf)}</td>
                  <td style={{ padding: '10px 12px', color: COLORS.slate }}>{p.conditions.filter(c => c.status === 'Active').length}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {p.programs.slice(0, 3).map(pr => {
                        const pc = PROGRAM_COLORS[pr] || { bg: '#eef2f5', fg: '#7b8fa0' };
                        return (
                          <span key={pr} style={{ padding: '1px 6px', borderRadius: 4, fontSize: 11, fontWeight: 700, background: pc.bg, color: pc.fg }}>
                            {pr}
                          </span>
                        );
                      })}
                      {p.programs.length > 3 && <span style={{ fontSize: 11, color: COLORS.slateLight }}>+{p.programs.length - 3}</span>}
                    </div>
                  </td>
                  <td style={{ padding: '10px 12px', color: COLORS.slate, fontSize: 12 }}>{p.pcp}</td>
                  <td style={{ padding: '10px 12px', color: COLORS.slate, fontSize: 12 }}>{p.payer}</td>
                  <td style={{ padding: '10px 12px', color: COLORS.slateLight, fontSize: 12 }}>{p.lastVisit}</td>
                </tr>
              ))}
              {pageData.length === 0 && (
                <tr><td colSpan={9} style={{ padding: 48, textAlign: 'center', color: COLORS.slateLight }}>No patients match your search criteria.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 4px 20px' }}>
            <span style={{ fontSize: 12, color: COLORS.slateLight }}>
              Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
            </span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button disabled={page === 0} onClick={() => setPage(p => p - 1)} style={{ padding: '6px 12px', borderRadius: 6, border: `1px solid ${COLORS.border}`, background: COLORS.white, cursor: page === 0 ? 'not-allowed' : 'pointer', fontSize: 12, color: page === 0 ? '#b8c4ce' : COLORS.slate, fontFamily: FONTS.body }}>Prev</button>
              {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 7) pageNum = i;
                else if (page < 3) pageNum = i;
                else if (page > totalPages - 4) pageNum = totalPages - 7 + i;
                else pageNum = page - 3 + i;
                return (
                  <button key={pageNum} onClick={() => setPage(pageNum)} style={{ padding: '6px 10px', borderRadius: 6, border: `1px solid ${page === pageNum ? COLORS.slate : COLORS.border}`, background: page === pageNum ? COLORS.slate : COLORS.white, color: page === pageNum ? '#fff' : COLORS.slate, cursor: 'pointer', fontSize: 12, fontFamily: FONTS.body, fontWeight: page === pageNum ? 700 : 400, minWidth: 32 }}>
                    {pageNum + 1}
                  </button>
                );
              })}
              <button disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)} style={{ padding: '6px 12px', borderRadius: 6, border: `1px solid ${COLORS.border}`, background: COLORS.white, cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer', fontSize: 12, color: page >= totalPages - 1 ? '#b8c4ce' : COLORS.slate, fontFamily: FONTS.body }}>Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
