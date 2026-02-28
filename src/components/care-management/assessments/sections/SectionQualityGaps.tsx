import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';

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

function urgencyColor(days: number) {
  if (days < 0) return { bg: '#fee2e2', text: COLORS.rose };
  if (days <= 14) return { bg: '#fef3c7', text: COLORS.amber };
  return { bg: COLORS.emeraldLight, text: '#046C4E' };
}

export function SectionQualityGaps({ patient }: Props) {
  const gaps = patient.qualityGaps;
  const open    = gaps.filter(g => g.status === 'Open');
  const closing = gaps.filter(g => g.daysLeft >= 0 && g.daysLeft <= 30);
  const overdue = gaps.filter(g => g.daysLeft < 0);

  return (
    <div>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Open Gaps',        value: open.length,    color: COLORS.rose,   sub: 'Require action' },
          { label: 'Closing ≤30 Days', value: closing.length, color: COLORS.amber,  sub: 'Priority outreach' },
          { label: 'Overdue',          value: overdue.length, color: overdue.length > 0 ? COLORS.rose : COLORS.emerald, sub: 'Passed due date' },
        ].map(k => (
          <div key={k.label} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', fontFamily: FONTS.body, marginBottom: 6 }}>{k.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: k.color, fontFamily: FONTS.head }}>{k.value}</div>
            <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, marginTop: 3 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Gaps table */}
      <SectionCard title="Quality Measure Gaps" accent={COLORS.amber}>
        {gaps.length === 0 ? (
          <p style={{ fontSize: 13, color: COLORS.slateLight, fontFamily: FONTS.body, margin: 0 }}>No open quality gaps on record.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: COLORS.navy }}>
                  {['Measure', 'Program', 'Due Date', 'Days Until Due', 'Status', 'Required Action'].map(h => (
                    <th key={h} style={TH}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {gaps.sort((a, b) => a.daysLeft - b.daysLeft).map((g, i) => {
                  const uc = urgencyColor(g.daysLeft);
                  return (
                    <tr key={g.measure + i}>
                      <td style={{ ...TD(i), fontWeight: 600, color: COLORS.navy, maxWidth: 200 }}>{g.measure}</td>
                      <td style={TD(i)}>
                        <span style={{ padding: '2px 7px', borderRadius: 20, background: COLORS.blueLight, color: COLORS.primary, fontWeight: 700, fontSize: 11 }}>{g.program}</span>
                      </td>
                      <td style={{ ...TD(i), color: COLORS.slate }}>{g.dueDate}</td>
                      <td style={{ ...TD(i) }}>
                        <span style={{ padding: '2px 8px', borderRadius: 20, background: uc.bg, color: uc.text, fontWeight: 700, fontSize: 11 }}>
                          {g.daysLeft < 0 ? `${Math.abs(g.daysLeft)}d overdue` : `${g.daysLeft}d left`}
                        </span>
                      </td>
                      <td style={TD(i)}>
                        <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                          background: g.status === 'Closed' ? COLORS.emeraldLight : g.status === 'Pending' ? '#fef3c7' : COLORS.roseLight,
                          color: g.status === 'Closed' ? '#046C4E' : g.status === 'Pending' ? '#9B6F12' : COLORS.rose,
                        }}>{g.status}</span>
                      </td>
                      <td style={{ ...TD(i), color: '#9B6F12', fontStyle: 'italic', maxWidth: 200 }}>{g.action}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}
