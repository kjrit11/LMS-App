import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { SDOH_ACUITY_COLORS } from '@/config/clinicalConstants';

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

const COMMUNITY_RESOURCES = [
  { type: 'Food Pantry', resource: 'Greater Boston Food Bank', phone: '(617) 427-5200', status: 'Referred' },
  { type: 'Transportation', resource: 'MassHealth Transportation', phone: '(800) 841-2900', status: 'Active' },
  { type: 'Utility Assistance', resource: 'Low Income Home Energy Assistance (LIHEAP)', phone: '(800) 632-8175', status: 'Pending' },
];

const TH: React.CSSProperties = { padding: '8px 12px', textAlign: 'left', color: COLORS.white, fontSize: 11, fontWeight: 700 };
const TD = (i: number): React.CSSProperties => ({ padding: '8px 12px', fontSize: 12, fontFamily: FONTS.body, background: i % 2 === 0 ? COLORS.white : '#F8F9FC' });

export function SectionSDoH({ patient }: Props) {
  const screening = patient.sdohScreening;
  const highAcuity = screening.filter(s => s.acuity === 'High' || s.acuity === 'Medium');

  return (
    <div>
      {/* High acuity alerts */}
      {highAcuity.map(s => (
        <div key={s.domain} style={{
          background: s.acuity === 'High' ? COLORS.roseLight : '#fdf0cc',
          border: `1px solid ${s.acuity === 'High' ? '#fca5a5' : '#f5d87a'}`,
          borderRadius: 8, padding: '10px 14px', marginBottom: 10,
          display: 'flex', gap: 10, alignItems: 'flex-start',
        }}>
          <span style={{ fontSize: 18 }}>{s.acuity === 'High' ? '🚨' : '⚠️'}</span>
          <div>
            <span style={{ fontSize: 13, fontWeight: 700, color: s.acuity === 'High' ? '#991b1b' : '#92400e', fontFamily: FONTS.head }}>
              {s.acuity} Acuity: {s.domain} ({s.zCode})
            </span>
            {s.notes && (
              <div style={{ fontSize: 12, color: s.acuity === 'High' ? '#7f1d1d' : '#78350f', fontFamily: FONTS.body, marginTop: 2 }}>
                {s.notes}
              </div>
            )}
          </div>
        </div>
      ))}

      {/* HRSN Domain Screening */}
      <SectionCard title="HRSN Domain Screening Results (CMS 5 Domains)" accent="#0891b2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {screening.map(s => {
            const ac = SDOH_ACUITY_COLORS[s.acuity];
            return (
              <div key={s.domain} style={{
                display: 'grid', gridTemplateColumns: '160px 1fr 100px 80px',
                alignItems: 'center', gap: 12,
                padding: '10px 14px', borderRadius: 8,
                border: `1px solid ${COLORS.border}`,
                background: s.acuity === 'High' ? '#fff5f5' : s.acuity === 'Medium' ? '#fef8e8' : COLORS.white,
              }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.body }}>{s.domain}</div>
                  <div style={{ fontSize: 10, color: COLORS.slateLight, fontFamily: 'monospace' }}>{s.zCode}</div>
                </div>
                <div style={{ fontSize: 12, color: COLORS.slate, fontFamily: FONTS.body }}>{s.question}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: s.response === 'Yes' ? COLORS.rose : COLORS.emerald, fontFamily: FONTS.body }}>
                  {s.response}
                </div>
                <span style={{ padding: '3px 10px', borderRadius: 20, background: ac.bg, color: ac.text, fontSize: 11, fontWeight: 700, fontFamily: FONTS.body, textAlign: 'center' }}>
                  {s.acuity}
                </span>
              </div>
            );
          })}
        </div>
        {screening.some(s => s.notes) && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 8, fontFamily: FONTS.body }}>Clinical Notes</div>
            {screening.filter(s => s.notes).map(s => (
              <div key={s.domain} style={{ fontSize: 12, color: COLORS.slate, fontFamily: FONTS.body, marginBottom: 4 }}>
                <span style={{ fontWeight: 600 }}>{s.domain}:</span> {s.notes}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* Community resources */}
      <SectionCard title="Community Resource Referrals" accent="#086e62">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: COLORS.navy }}>
                {['Need Type', 'Resource / Organization', 'Phone', 'Status'].map(h => <th key={h} style={TH}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {COMMUNITY_RESOURCES.map((r, i) => (
                <tr key={r.resource}>
                  <td style={{ ...TD(i), fontWeight: 600, color: COLORS.navy }}>{r.type}</td>
                  <td style={TD(i)}>{r.resource}</td>
                  <td style={{ ...TD(i), fontFamily: 'monospace' }}>{r.phone}</td>
                  <td style={TD(i)}>
                    <span style={{
                      padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                      background: r.status === 'Active' ? COLORS.emeraldLight : r.status === 'Referred' ? COLORS.blueLight : '#fdf0cc',
                      color: r.status === 'Active' ? '#086e62' : r.status === 'Referred' ? COLORS.primary : '#c08a20',
                    }}>{r.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button style={{ marginTop: 12, padding: '7px 14px', borderRadius: 8, border: `1.5px dashed ${COLORS.border}`, background: 'transparent', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: COLORS.primary, fontFamily: FONTS.body }}>
          + Add Community Resource Referral
        </button>
      </SectionCard>
    </div>
  );
}
