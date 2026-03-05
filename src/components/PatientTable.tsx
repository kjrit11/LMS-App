import { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronRight } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import type { Patient } from '@/config/patientData';

interface PatientTableProps {
  patients: Patient[];
  onSelectPatient: (patient: Patient) => void;
  pageSize?: number;
  accentColor: string;
  dataTestId?: string;
}

type SortKey = 'patient' | 'dob' | 'memberId' | 'provider' | 'riskScore' | 'gapStatus' | 'lastVisit';

function compareValues(a: string | number, b: string | number): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

export default function PatientTable({
  patients,
  onSelectPatient,
  pageSize = 10,
  accentColor,
  dataTestId = 'patient-table',
}: PatientTableProps) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('riskScore');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => {
      const openGaps = p.careGaps.filter((g) => g.status !== 'Closed').length;
      return (
        `${p.lastName}, ${p.firstName}`.toLowerCase().includes(q)
        || p.mrn.toLowerCase().includes(q)
        || p.pcp.toLowerCase().includes(q)
        || p.id.toLowerCase().includes(q)
        || String(openGaps).includes(q)
      );
    });
  }, [patients, search]);

  const sorted = useMemo(() => {
    const rows = [...filtered];
    rows.sort((a, b) => {
      const aOpenGaps = a.careGaps.filter((g) => g.status !== 'Closed').length;
      const bOpenGaps = b.careGaps.filter((g) => g.status !== 'Closed').length;
      const aVals: Record<SortKey, string | number> = {
        patient: `${a.lastName}, ${a.firstName}`,
        dob: a.dob,
        memberId: a.mrn,
        provider: a.pcp,
        riskScore: a.raf,
        gapStatus: aOpenGaps,
        lastVisit: a.lastVisit,
      };
      const bVals: Record<SortKey, string | number> = {
        patient: `${b.lastName}, ${b.firstName}`,
        dob: b.dob,
        memberId: b.mrn,
        provider: b.pcp,
        riskScore: b.raf,
        gapStatus: bOpenGaps,
        lastVisit: b.lastVisit,
      };
      const cmp = compareValues(aVals[sortKey], bVals[sortKey]);
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return rows;
  }, [filtered, sortDir, sortKey]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const paged = sorted.slice(safePage * pageSize, (safePage + 1) * pageSize);

  const toggleSort = (key: SortKey) => {
    setPage(0);
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortKey(key);
    setSortDir(key === 'patient' || key === 'provider' ? 'asc' : 'desc');
  };

  return (
    <div data-testid={dataTestId}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
          {sorted.length} patient{sorted.length === 1 ? '' : 's'}
        </div>
        <input
          data-testid="patient-table-filter-input"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          placeholder="Filter patients"
          style={{
            width: 220,
            padding: '7px 10px',
            borderRadius: 8,
            border: `1px solid ${COLORS.border}`,
            background: COLORS.white,
            fontSize: 12,
            fontFamily: FONTS.body,
            outline: 'none',
          }}
        />
      </div>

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
              {[
                ['Patient Name', 'patient'],
                ['DOB', 'dob'],
                ['Member ID', 'memberId'],
                ['Provider', 'provider'],
                ['Risk Score', 'riskScore'],
                ['Gap Status', 'gapStatus'],
                ['Last Visit', 'lastVisit'],
              ].map(([label, key]) => (
                <th
                  key={label}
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
                    cursor: 'pointer',
                  }}
                  onClick={() => toggleSort(key as SortKey)}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {label}
                    <ArrowUpDown style={{ width: 11, height: 11, color: sortKey === key ? accentColor : COLORS.slateLight }} />
                  </span>
                </th>
              ))}
              <th style={{ borderBottom: `2px solid ${COLORS.border}`, width: 24 }} />
            </tr>
          </thead>
          <tbody>
            {paged.map((patient) => {
              const openGapCount = patient.careGaps.filter((g) => g.status !== 'Closed').length;
              return (
                <tr
                  key={patient.id}
                  data-testid={`patient-table-row-${patient.id}`}
                  onClick={() => onSelectPatient(patient)}
                  style={{
                    borderBottom: `1px solid ${COLORS.borderLight}`,
                    cursor: 'pointer',
                    transition: 'background 0.12s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#eef2f5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: COLORS.navy }}>{patient.lastName}, {patient.firstName}</td>
                  <td style={{ padding: '10px 12px', color: COLORS.slate }}>{patient.dob}</td>
                  <td style={{ padding: '10px 12px', color: COLORS.slate }}>{patient.mrn}</td>
                  <td style={{ padding: '10px 12px', color: COLORS.slate }}>{patient.pcp}</td>
                  <td style={{ padding: '10px 12px', color: COLORS.navy, fontWeight: 600 }}>{patient.raf.toFixed(2)}</td>
                  <td style={{ padding: '10px 12px', color: COLORS.slate }}>{openGapCount} open</td>
                  <td style={{ padding: '10px 12px', color: COLORS.slate }}>{patient.lastVisit}</td>
                  <td style={{ padding: '10px 8px' }}>
                    <ChevronRight style={{ width: 16, height: 16, color: COLORS.slateLight }} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {paged.length === 0 && (
        <div style={{ textAlign: 'center', padding: '22px 0', color: COLORS.slateLight, fontSize: 13, fontFamily: FONTS.body }}>
          No patients found.
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
        <span style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
          Showing {sorted.length === 0 ? 0 : safePage * pageSize + 1}-{Math.min((safePage + 1) * pageSize, sorted.length)} of {sorted.length}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            data-testid="patient-table-prev"
            disabled={safePage === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            style={{
              padding: '5px 10px',
              borderRadius: 6,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.white,
              color: safePage === 0 ? COLORS.borderLight : COLORS.slate,
              cursor: safePage === 0 ? 'default' : 'pointer',
              fontSize: 12,
              fontFamily: FONTS.body,
            }}
          >
            Prev
          </button>
          <button
            data-testid="patient-table-next"
            disabled={safePage >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            style={{
              padding: '5px 10px',
              borderRadius: 6,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.white,
              color: safePage >= totalPages - 1 ? COLORS.borderLight : COLORS.slate,
              cursor: safePage >= totalPages - 1 ? 'default' : 'pointer',
              fontSize: 12,
              fontFamily: FONTS.body,
            }}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
