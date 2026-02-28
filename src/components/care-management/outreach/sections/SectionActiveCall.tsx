import { useEffect, useRef } from 'react';
import { Phone, PhoneOff, Pause, Play, Volume2, Mic, MicOff, Users } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { getFullName } from '@/config/cmPatients';
import type { CallState } from '../OutreachDetail';

interface Props {
  patient: CMDemoPatient;
  callState: CallState;
  setCallState: (s: CallState) => void;
  callDuration: number;
  setCallDuration: (n: number) => void;
}

const CHANNEL_ICON: Record<string, string> = {
  Phone: '📞', SMS: '💬', Video: '📹', 'In-Person': '🏥', Portal: '🖥️', Mail: '✉️',
};

function formatDuration(secs: number) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function SectionActiveCall({ patient, callState, setCallState, callDuration, setCallDuration }: Props) {
  const ctx = patient.outreachContext;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (callState === 'active') {
      timerRef.current = setInterval(() => {
        setCallDuration(callDuration + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [callState, callDuration, setCallDuration]);

  const handleStartCall = () => setCallState('active');
  const handleHold = () => setCallState('hold');
  const handleResume = () => setCallState('active');
  const handleEnd = () => { setCallState('ended'); };

  const statusColor = callState === 'active' ? COLORS.emerald
    : callState === 'hold' ? COLORS.amber
    : callState === 'ended' ? COLORS.rose
    : COLORS.slateLight;

  const statusLabel = callState === 'active' ? 'Call Active'
    : callState === 'hold' ? 'On Hold'
    : callState === 'ended' ? 'Call Ended'
    : 'Ready to Call';

  return (
    <div>
      {/* Main call panel */}
      <div style={{
        background: callState === 'active'
          ? 'linear-gradient(135deg, #065f46 0%, #047857 50%, #059669 100%)'
          : callState === 'hold'
          ? 'linear-gradient(135deg, #92400e 0%, #b45309 100%)'
          : callState === 'ended'
          ? 'linear-gradient(135deg, #991b1b 0%, #b91c1c 100%)'
          : 'linear-gradient(135deg, #151744 0%, #2A315A 100%)',
        borderRadius: 16, padding: '32px 24px', marginBottom: 16,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24,
      }}>
        {/* Patient avatar */}
        <div style={{
          width: 80, height: 80, borderRadius: 40,
          background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, fontWeight: 700, color: COLORS.white, fontFamily: FONTS.head,
          border: `2px solid rgba(255,255,255,0.3)`,
        }}>
          {getFullName(patient).split(' ').filter(w => /^[A-Z]/.test(w)).map(w => w[0]).slice(0, 2).join('')}
        </div>

        {/* Name + status */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.white, fontFamily: FONTS.head, marginBottom: 4 }}>
            {getFullName(patient)}
          </div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', fontFamily: FONTS.body, marginBottom: 8 }}>
            {patient.demographics.phone}
            {patient.demographics.interpreterNeeded && (
              <span style={{ marginLeft: 10, padding: '2px 8px', borderRadius: 10, background: 'rgba(255,255,255,0.2)', fontSize: 10, fontWeight: 700 }}>
                🌐 INTERPRETER NEEDED
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
            <div style={{
              width: 8, height: 8, borderRadius: 4, background: statusColor,
              boxShadow: callState === 'active' ? `0 0 0 4px rgba(16,185,129,0.3)` : 'none',
            }} />
            <span style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.9)', fontFamily: FONTS.body }}>
              {statusLabel}
            </span>
            {callState !== 'idle' && (
              <span style={{ fontSize: 16, fontWeight: 800, color: COLORS.white, fontFamily: 'monospace', marginLeft: 8 }}>
                {formatDuration(callDuration)}
              </span>
            )}
          </div>
        </div>

        {/* Call controls */}
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          {callState === 'idle' && (
            <button
              onClick={handleStartCall}
              style={{
                width: 64, height: 64, borderRadius: 32, border: 'none', cursor: 'pointer',
                background: COLORS.emerald, color: COLORS.white,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 24px rgba(16,185,129,0.4)',
                transition: 'transform 0.15s, box-shadow 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.08)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; }}
              title="Start call"
            >
              <Phone style={{ width: 28, height: 28 }} />
            </button>
          )}

          {callState === 'active' && (
            <>
              <button
                onClick={handleHold}
                title="Hold"
                style={{
                  width: 48, height: 48, borderRadius: 24, border: 'none', cursor: 'pointer',
                  background: 'rgba(255,255,255,0.15)', color: COLORS.white,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Pause style={{ width: 20, height: 20 }} />
              </button>
              <button
                onClick={handleEnd}
                title="End call"
                style={{
                  width: 64, height: 64, borderRadius: 32, border: 'none', cursor: 'pointer',
                  background: COLORS.rose, color: COLORS.white,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 24px rgba(239,68,68,0.4)',
                }}
              >
                <PhoneOff style={{ width: 28, height: 28 }} />
              </button>
              <button
                title="Mute"
                style={{
                  width: 48, height: 48, borderRadius: 24, border: 'none', cursor: 'pointer',
                  background: 'rgba(255,255,255,0.15)', color: COLORS.white,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Mic style={{ width: 20, height: 20 }} />
              </button>
            </>
          )}

          {callState === 'hold' && (
            <>
              <button
                onClick={handleResume}
                title="Resume"
                style={{
                  width: 56, height: 56, borderRadius: 28, border: 'none', cursor: 'pointer',
                  background: COLORS.emerald, color: COLORS.white,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Play style={{ width: 24, height: 24 }} />
              </button>
              <button
                onClick={handleEnd}
                title="End call"
                style={{
                  width: 56, height: 56, borderRadius: 28, border: 'none', cursor: 'pointer',
                  background: COLORS.rose, color: COLORS.white,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <PhoneOff style={{ width: 24, height: 24 }} />
              </button>
            </>
          )}

          {callState === 'ended' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'rgba(255,255,255,0.9)', fontFamily: FONTS.head }}>
                Call Ended
              </div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', fontFamily: FONTS.body }}>
                Duration: {formatDuration(callDuration)} · Proceed to Documentation →
              </div>
            </div>
          )}
        </div>

        {/* Quick actions row (when active) */}
        {callState === 'active' && (
          <div style={{ display: 'flex', gap: 12 }}>
            {[
              { icon: Volume2, label: 'Speaker' },
              { icon: MicOff, label: 'Mute' },
              { icon: Users, label: 'Conference' },
            ].map(({ icon: Icon, label }) => (
              <button
                key={label}
                title={label}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                  background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 10, padding: '8px 16px', cursor: 'pointer', color: COLORS.white,
                }}
              >
                <Icon style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: 10, fontFamily: FONTS.body }}>{label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Outreach context cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
        {[
          { label: 'Outreach Type',       value: ctx.outreachType },
          { label: 'Preferred Channel',   value: `${CHANNEL_ICON[ctx.preferredChannel] ?? ''} ${ctx.preferredChannel}` },
          { label: 'Urgency Score',       value: String(ctx.urgencyScore), highlight: ctx.urgencyScore >= 80 },
          { label: 'Attempts (this cycle)', value: `${ctx.attempts} of ${ctx.maxAttempts}` },
          { label: 'Due Date',            value: ctx.dueDate, mono: true },
          { label: 'Last Attempt',        value: ctx.lastAttempt ?? 'First attempt', mono: true },
          { label: 'Last Outcome',        value: ctx.lastOutcome ?? '—' },
          { label: 'Language',            value: patient.demographics.language + (patient.demographics.interpreterNeeded ? ' (Interpreter)' : '') },
        ].map(item => (
          <div key={item.label} style={{
            background: COLORS.white, border: `1px solid ${COLORS.border}`,
            borderRadius: 10, padding: '12px 14px',
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>
              {item.label}
            </div>
            <div style={{
              fontSize: 13, fontWeight: 600,
              color: item.highlight ? COLORS.rose : COLORS.navy,
              fontFamily: item.mono ? 'monospace' : FONTS.body,
            }}>
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {/* Phone numbers quick-dial */}
      <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 16px', marginTop: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 10 }}>
          Quick Dial Numbers
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {[
            { label: 'Primary', number: patient.demographics.phone },
            ...(patient.demographics.altPhone ? [{ label: 'Alternate', number: patient.demographics.altPhone }] : []),
            { label: 'Emergency Contact', number: patient.demographics.emergencyPhone },
          ].map(ph => (
            <button
              key={ph.label}
              onClick={handleStartCall}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '7px 14px', borderRadius: 8,
                border: `1px solid ${COLORS.border}`, background: COLORS.white,
                color: COLORS.primary, fontSize: 12, fontWeight: 600,
                cursor: 'pointer', fontFamily: 'monospace',
              }}
            >
              <Phone style={{ width: 13, height: 13 }} />
              <span style={{ fontSize: 10, color: COLORS.slateLight, fontFamily: FONTS.body }}>{ph.label}:</span>
              {ph.number}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
