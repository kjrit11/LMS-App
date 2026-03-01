import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { Phone, MessageSquare, Video, Mail, MapPin, Monitor, Clock } from 'lucide-react';

interface Props { patient: CMDemoPatient; }

/* ── Synthetic contact history generated from patient context ── */
interface ContactRecord {
  date: string;
  time: string;
  channel: string;
  outcome: string;
  coordinator: string;
  duration?: string;
  notes: string;
}

const CHANNEL_ICON: Record<string, React.FC<{ style?: React.CSSProperties }>> = {
  Phone: Phone, SMS: MessageSquare, Video: Video, Mail: Mail, 'In-Person': MapPin, Portal: Monitor,
};

const OUTCOME_COLORS: Record<string, { bg: string; text: string }> = {
  'Reached — Engaged':  { bg: '#d0f0ed', text: '#065f46' },
  'Reached — Refused':  { bg: '#fde0dc', text: '#991b1b' },
  'Left Voicemail':     { bg: '#fdf0cc', text: '#c08a20' },
  'No Answer':          { bg: '#eef2f5', text: '#7b8fa0' },
  'Wrong Number':       { bg: '#fde0dc', text: '#991b1b' },
  'Opted Out':          { bg: '#fde0dc', text: '#991b1b' },
};

function buildHistory(patient: CMDemoPatient): ContactRecord[] {
  const history: ContactRecord[] = [];
  const ctx = patient.outreachContext;

  // Current cycle attempts
  if (ctx.lastAttempt) {
    history.push({
      date: ctx.lastAttempt,
      time: '10:15 AM',
      channel: ctx.preferredChannel,
      outcome: ctx.lastOutcome ?? 'No Answer',
      coordinator: 'J. Rivera, RN',
      duration: ctx.lastOutcome?.startsWith('Reached') ? '8m 24s' : undefined,
      notes: ctx.lastOutcome?.startsWith('Reached') ? 'Member engaged, discussed medications and upcoming appointments.' : 'No answer. Left voicemail with callback number.',
    });
  }

  // Synthetic prior contacts based on conditions
  const baseDate = new Date(2026, 0, 15);
  history.push({
    date: baseDate.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }),
    time: '2:30 PM',
    channel: 'Phone',
    outcome: 'Reached — Engaged',
    coordinator: 'J. Rivera, RN',
    duration: '14m 52s',
    notes: `Care management enrollment call. Reviewed care goals and introduced CM program. Member expressed interest. Discussed medications — ${patient.medications.filter(m => !m.adherent).slice(0, 1).map(m => m.name).join(', ') || 'adherence reviewed'}.`,
  });

  if (patient.utilizationEvents.some(e => e.type === 'ED Visit')) {
    const edDate = new Date(2025, 11, 10);
    history.push({
      date: edDate.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }),
      time: '9:45 AM',
      channel: 'Phone',
      outcome: 'Reached — Engaged',
      coordinator: 'M. Johnson, CCM',
      duration: '22m 10s',
      notes: 'Post-ED follow-up call. Reviewed discharge instructions. Scheduled PCP appointment. Addressed medication barriers. Connected with social work for transportation assistance.',
    });
  }

  history.push({
    date: new Date(2025, 10, 5).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }),
    time: '11:00 AM',
    channel: 'Phone',
    outcome: 'Left Voicemail',
    coordinator: 'J. Rivera, RN',
    notes: 'Quarterly outreach call — no answer. Left detailed voicemail with care coordinator direct line.',
  });

  history.push({
    date: new Date(2025, 8, 20).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }),
    time: '3:15 PM',
    channel: 'Phone',
    outcome: 'Reached — Engaged',
    coordinator: 'M. Johnson, CCM',
    duration: '11m 05s',
    notes: 'Care plan review. Member reports improvement in ${patient.conditions[0]?.description ?? "primary condition"} management. Updated care goals. Reinforced adherence.',
  });

  return history.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function SectionContactHistory({ patient }: Props) {
  const history = buildHistory(patient);
  const ctx = patient.outreachContext;

  const reachedCount = history.filter(h => h.outcome.startsWith('Reached')).length;
  const totalAttempts = history.length;
  const reachRate = totalAttempts > 0 ? Math.round((reachedCount / totalAttempts) * 100) : 0;

  return (
    <div>
      {/* Summary KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Total Contacts', value: totalAttempts, color: COLORS.primary },
          { label: 'Reached', value: reachedCount, color: COLORS.emerald },
          { label: 'Reach Rate', value: `${reachRate}%`, color: reachRate >= 60 ? COLORS.emerald : reachRate >= 40 ? COLORS.amber : COLORS.rose },
          { label: 'Current Cycle', value: `${ctx.attempts}/${ctx.maxAttempts}`, color: COLORS.amber },
        ].map(kpi => (
          <div key={kpi.label} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>{kpi.label}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: kpi.color, fontFamily: FONTS.head }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Contact history list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {history.map((record, i) => {
          const oc = OUTCOME_COLORS[record.outcome] ?? { bg: '#eef2f5', text: '#7b8fa0' };
          const ChanIcon = CHANNEL_ICON[record.channel] ?? Phone;

          return (
            <div key={i} style={{
              background: COLORS.white, border: `1px solid ${COLORS.border}`,
              borderLeft: `4px solid ${record.outcome.startsWith('Reached') ? COLORS.emerald : record.outcome === 'Left Voicemail' ? COLORS.amber : COLORS.slateLight}`,
              borderRadius: 10, padding: '14px 16px',
            }}>
              {/* Row 1: date, channel, outcome, duration */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontFamily: 'monospace', fontWeight: 700, color: COLORS.navy }}>{record.date}</span>
                <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>{record.time}</span>

                <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '2px 10px', borderRadius: 20, background: '#eef2f5' }}>
                  <ChanIcon style={{ width: 12, height: 12, color: COLORS.slateLight }} />
                  <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.slate, fontFamily: FONTS.body }}>{record.channel}</span>
                </div>

                <span style={{ padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: oc.bg, color: oc.text }}>
                  {record.outcome}
                </span>

                {record.duration && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: COLORS.slateLight, fontFamily: 'monospace' }}>
                    <Clock style={{ width: 12, height: 12 }} /> {record.duration}
                  </span>
                )}

                <span style={{ marginLeft: 'auto', fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>
                  {record.coordinator}
                </span>
              </div>

              {/* Row 2: notes */}
              <div style={{ fontSize: 12, color: COLORS.slate, fontFamily: FONTS.body, lineHeight: 1.6, paddingLeft: 4 }}>
                {record.notes}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
