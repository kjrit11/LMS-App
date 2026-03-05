import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { RISK_THRESHOLDS } from '@/config/clinicalConstants';

interface Props { patient: CMDemoPatient; }

function SectionCard({ title, accent = COLORS.navy, children }: { title: string; accent?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 16, overflow: 'hidden' }}>
      <div style={{ borderLeft: `4px solid ${accent}`, padding: '12px 16px', borderBottom: `1px solid ${COLORS.border}`, background: '#F8F9FC' }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{title}</span>
      </div>
      <div style={{ padding: '16px' }}>{children}</div>
    </div>
  );
}

const TH: React.CSSProperties = { padding: '8px 12px', textAlign: 'left', color: COLORS.white, fontSize: 11, fontWeight: 700 };
const TD = (i: number): React.CSSProperties => ({ padding: '8px 12px', fontSize: 12, fontFamily: FONTS.body, background: i % 2 === 0 ? COLORS.white : '#F8F9FC' });

export function SectionConditions({ patient }: Props) {
  const { conditions, medications, allergies } = patient;

  const lowPdcMeds = medications.filter(m => m.pdc < RISK_THRESHOLDS.PDC_THRESHOLD);

  return (
    <div>
      {/* PDC Alert */}
      {lowPdcMeds.length > 0 && (
        <div style={{ background: '#fde0dc', border: `1px solid #fca5a5`, borderRadius: 8, padding: '12px 16px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <span style={{ fontSize: 20 }}>⚠️</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#991b1b', fontFamily: FONTS.head, marginBottom: 4 }}>
              Medication Non-Adherence Alert
            </div>
            <div style={{ fontSize: 12, color: '#7f1d1d', fontFamily: FONTS.body }}>
              {lowPdcMeds.length} medication(s) below PDC threshold of {RISK_THRESHOLDS.PDC_THRESHOLD}%:{' '}
              {lowPdcMeds.map(m => m.name).join(', ')}. Action required for Stars/HEDIS measure compliance.
            </div>
          </div>
        </div>
      )}

      {/* Problem List */}
      <SectionCard title={`Problem List (${conditions.length} conditions)`} accent={COLORS.navy}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: COLORS.navy }}>
                {['ICD-10', 'Condition', 'HCC', 'Status', 'Onset', 'Last Updated'].map(h => (
                  <th key={h} style={TH}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {conditions.map((c, i) => (
                <tr key={c.icd10 + i}>
                  <td style={{ ...TD(i), fontFamily: 'monospace', color: COLORS.primary, fontWeight: 600 }}>{c.icd10}</td>
                  <td style={{ ...TD(i), fontWeight: c.status === 'Active' ? 600 : 400, color: c.status === 'Resolved' ? COLORS.slateLight : COLORS.navy }}>{c.description}</td>
                  <td style={{ ...TD(i), textAlign: 'center' }}>
                    {c.hcc
                      ? <span style={{ padding: '2px 7px', borderRadius: 20, background: '#EFF6FF', color: '#1D4ED8', fontWeight: 700, fontSize: 11 }}>HCC {c.hcc}</span>
                      : <span style={{ color: COLORS.slateLight }}>—</span>}
                  </td>
                  <td style={TD(i)}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                      background: c.status === 'Active' ? COLORS.emeraldLight : c.status === 'Resolved' ? '#eef2f5' : '#fdf0cc',
                      color: c.status === 'Active' ? '#086e62' : c.status === 'Resolved' ? COLORS.slateLight : '#c08a20',
                    }}>{c.status}</span>
                  </td>
                  <td style={{ ...TD(i), color: COLORS.slateLight }}>{c.onset}</td>
                  <td style={{ ...TD(i), color: COLORS.slateLight }}>{c.lastUpdated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Medications */}
      <SectionCard title={`Current Medications (${medications.length})`} accent={COLORS.primary}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: COLORS.navy }}>
                {['Medication', 'Dose', 'Frequency', 'Prescriber', 'PDC%', 'Adherent', 'Barriers'].map(h => (
                  <th key={h} style={TH}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {medications.map((m, i) => (
                <tr key={m.name + i}>
                  <td style={{ ...TD(i), fontWeight: 600, color: COLORS.navy }}>{m.name}</td>
                  <td style={TD(i)}>{m.dose}</td>
                  <td style={TD(i)}>{m.frequency}</td>
                  <td style={{ ...TD(i), color: COLORS.slateLight }}>{m.prescriber}</td>
                  <td style={{ ...TD(i), fontWeight: 700 }}>
                    <span style={{
                      color: m.pdc < RISK_THRESHOLDS.PDC_CRITICAL ? COLORS.rose : m.pdc < RISK_THRESHOLDS.PDC_THRESHOLD ? COLORS.amber : COLORS.emerald
                    }}>{m.pdc}%</span>
                  </td>
                  <td style={{ ...TD(i), textAlign: 'center' }}>
                    <span style={{ fontSize: 14 }}>{m.adherent ? '✅' : '❌'}</span>
                  </td>
                  <td style={{ ...TD(i), color: m.barriers ? '#c08a20' : COLORS.slateLight, fontStyle: m.barriers ? 'normal' : 'italic', maxWidth: 180 }}>
                    {m.barriers ?? 'None reported'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Allergies */}
      <SectionCard title={`Allergies & Adverse Reactions (${allergies.length})`} accent={COLORS.rose}>
        {allergies.length === 0 ? (
          <p style={{ fontSize: 13, color: COLORS.slateLight, fontFamily: FONTS.body, margin: 0 }}>No known allergies on file (NKDA)</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: COLORS.navy }}>
                  {['Allergen', 'Reaction', 'Severity', 'Documented'].map(h => <th key={h} style={TH}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {allergies.map((a, i) => (
                  <tr key={a.allergen + i}>
                    <td style={{ ...TD(i), fontWeight: 600, color: COLORS.rose }}>{a.allergen}</td>
                    <td style={TD(i)}>{a.reaction}</td>
                    <td style={TD(i)}>
                      <span style={{
                        padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                        background: a.severity === 'Severe' ? COLORS.roseLight : a.severity === 'Moderate' ? '#fdf0cc' : '#d0f0ed',
                        color: a.severity === 'Severe' ? COLORS.rose : a.severity === 'Moderate' ? COLORS.amber : COLORS.emerald,
                      }}>{a.severity}</span>
                    </td>
                    <td style={{ ...TD(i), color: COLORS.slateLight }}>{a.documentedDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
