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

const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  'ED Visit':     { bg: COLORS.roseLight,    text: COLORS.rose },
  'Inpatient':    { bg: '#fdf0cc',            text: '#c08a20' },
  'Observation':  { bg: '#fdf0cc',            text: '#c08a20' },
  'Specialist':   { bg: COLORS.blueLight,     text: COLORS.primary },
  'PCP':          { bg: COLORS.emeraldLight,  text: '#086e62' },
  'Urgent Care':  { bg: '#ede9fe',            text: '#6C2BD9' },
};

export function SectionUtilization({ patient }: Props) {
  const events = patient.utilizationEvents;
  const edVisits  = events.filter(e => e.type === 'ED Visit').length;
  const ipAdmits  = events.filter(e => e.type === 'Inpatient').length;
  const totalLos  = events.filter(e => e.los).reduce((s, e) => s + (e.los ?? 0), 0);

  return (
    <div>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'ED Visits (12mo)',    value: String(edVisits),  color: edVisits > 1 ? COLORS.rose : edVisits === 1 ? COLORS.amber : COLORS.emerald },
          { label: 'IP Admissions (12mo)',value: String(ipAdmits),  color: ipAdmits > 2 ? COLORS.rose : ipAdmits >= 1 ? COLORS.amber : COLORS.emerald },
          { label: 'Total LOS (days)',    value: String(totalLos),  color: totalLos > 10 ? COLORS.rose : COLORS.slate },
          { label: 'Total Events',        value: String(events.length), color: COLORS.primary },
        ].map(k => (
          <div key={k.label} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', fontFamily: FONTS.body, marginBottom: 6 }}>{k.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: k.color, fontFamily: FONTS.head }}>{k.value}</div>
          </div>
        ))}
      </div>

      <SectionCard title="Utilization Events" accent={COLORS.primary}>
        {events.length === 0 ? (
          <p style={{ fontSize: 13, color: COLORS.slateLight, fontFamily: FONTS.body, margin: 0 }}>No utilization events recorded in the past 12 months.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: COLORS.navy }}>
                  {['Date', 'Type', 'Facility', 'Primary Dx', 'DRG', 'LOS', 'Disposition'].map(h => (
                    <th key={h} style={TH}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {events.map((e, i) => {
                  const tc = TYPE_COLORS[e.type] ?? { bg: '#eef2f5', text: COLORS.slate };
                  return (
                    <tr key={e.date + i}>
                      <td style={{ ...TD(i), fontFamily: 'monospace', color: COLORS.slate }}>{e.date}</td>
                      <td style={TD(i)}>
                        <span style={{ padding: '2px 8px', borderRadius: 20, background: tc.bg, color: tc.text, fontWeight: 700, fontSize: 11 }}>{e.type}</span>
                      </td>
                      <td style={{ ...TD(i), color: COLORS.navy, fontWeight: 500 }}>{e.facility}</td>
                      <td style={{ ...TD(i), color: COLORS.slate, maxWidth: 180 }}>{e.primaryDx}</td>
                      <td style={{ ...TD(i), color: COLORS.slateLight, maxWidth: 140 }}>{e.drg ?? '—'}</td>
                      <td style={{ ...TD(i), textAlign: 'center', fontWeight: e.los ? 600 : 400, color: e.los ? COLORS.navy : COLORS.slateLight }}>{e.los ? `${e.los}d` : '—'}</td>
                      <td style={{ ...TD(i), color: COLORS.slate }}>{e.disposition}</td>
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
