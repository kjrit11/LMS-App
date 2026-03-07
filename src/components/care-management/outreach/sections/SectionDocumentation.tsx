import { useState } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { OUTREACH_OUTCOMES, OUTREACH_CHANNELS } from '@/config/clinicalConstants';
import type { CallState } from '../OutreachDetail';
import AppSelect from '@/components/shared/AppSelect';

interface Props {
  patient: CMDemoPatient;
  callState: CallState;
  callDuration: number;
}

const today = new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
const now = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

function formatDuration(secs: number) {
  if (secs === 0) return '—';
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}m ${s}s`;
}

function FormField({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{
        display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slateLight,
        fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 6,
      }}>
        {label} {required && <span style={{ color: COLORS.rose }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '8px 10px', fontSize: 13, fontFamily: FONTS.body,
  border: `1px solid ${COLORS.border}`, borderRadius: 8, color: COLORS.navy,
  background: COLORS.white, boxSizing: 'border-box', outline: 'none',
};

export function SectionDocumentation({ patient, callState, callDuration }: Props) {
  const [outcome, setOutcome] = useState<string>(
    callState === 'ended' ? 'Reached — Engaged' : patient.outreachContext.lastOutcome ?? 'Left Voicemail'
  );
  const [channel, setChannel] = useState(patient.outreachContext.preferredChannel);
  const [contactDate, setContactDate] = useState(today);
  const [contactTime, setContactTime] = useState(now);
  const [duration] = useState(formatDuration(callDuration));
  const [memberResponseSummary, setMemberResponseSummary] = useState('');
  const [clinicalFindings, setClinicalFindings] = useState('');
  const [memberGoalUpdate, setMemberGoalUpdate] = useState('');
  const [closedLoop, setClosedLoop] = useState(callState === 'ended');
  const [consentForServices, setConsentForServices] = useState(false);
  const [interpreterUsed, setInterpreterUsed] = useState(patient.demographics.interpreterNeeded);
  const [saved, setSaved] = useState(false);

  const isReached = outcome.startsWith('Reached');

  const generateAutoNote = () => {
    const parts: string[] = [];
    parts.push(`${contactDate} ${contactTime} — Care coordinator outreach via ${channel}.`);
    if (isReached) {
      parts.push(`Member reached and engaged. Call duration: ${duration}.`);
      if (clinicalFindings) parts.push(`Clinical findings: ${clinicalFindings}`);
      if (memberResponseSummary) parts.push(`Member response: ${memberResponseSummary}`);
    } else {
      parts.push(`Contact attempt unsuccessful — ${outcome}.`);
    }
    if (interpreterUsed) parts.push(`${patient.demographics.language} interpreter utilized.`);
    if (consentForServices) parts.push('Member verbalized consent for care management services.');
    return parts.join(' ');
  };

  const [autoNote, setAutoNote] = useState(generateAutoNote);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      {/* Left column — contact log */}
      <div>
        <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 14, overflow: 'hidden' }}>
          <div style={{ borderLeft: `4px solid ${COLORS.primary}`, padding: '12px 16px', borderBottom: `1px solid ${COLORS.border}`, background: '#F8F9FC' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Contact Log Entry</span>
          </div>
          <div style={{ padding: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
              <FormField label="Date" required>
                <input type="text" value={contactDate} onChange={e => setContactDate(e.target.value)} style={inputStyle} />
              </FormField>
              <FormField label="Time">
                <input type="text" value={contactTime} onChange={e => setContactTime(e.target.value)} style={inputStyle} />
              </FormField>
            </div>

            <FormField label="Channel" required>
              <AppSelect
                value={channel}
                onChange={setChannel}
                options={OUTREACH_CHANNELS.map((option) => ({ value: option, label: option }))}
                selectStyle={{ ...inputStyle, cursor: 'pointer' }}
              />
            </FormField>

            <FormField label="Outcome" required>
              <AppSelect
                value={outcome}
                onChange={(value) => { setOutcome(value); setSaved(false); }}
                options={OUTREACH_OUTCOMES.map((option) => ({ value: option, label: option }))}
                selectStyle={{
                  ...inputStyle,
                  background: outcome.startsWith('Reached') ? '#e6f5f3' : '#fdf0cc',
                  color: outcome.startsWith('Reached') ? '#065f46' : '#92400e',
                  cursor: 'pointer', fontWeight: 600,
                }}
              />
            </FormField>

            {callDuration > 0 && (
              <FormField label="Call Duration">
                <input type="text" value={duration} readOnly style={{ ...inputStyle, background: '#F8F9FC', color: COLORS.slateLight }} />
              </FormField>
            )}

            {/* Checkboxes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              {[
                { label: 'Closed-loop contact (issue resolved)', state: closedLoop, setter: setClosedLoop },
                { label: 'Consent for CM services obtained', state: consentForServices, setter: setConsentForServices },
                { label: 'Interpreter utilized', state: interpreterUsed, setter: setInterpreterUsed },
              ].map(item => (
                <label key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={item.state}
                    onChange={e => { item.setter(e.target.checked); setSaved(false); }}
                    style={{ accentColor: COLORS.primary, cursor: 'pointer' }}
                  />
                  <span style={{ fontSize: 12, fontFamily: FONTS.body, color: COLORS.slate }}>{item.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right column — clinical notes */}
      <div>
        <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 14, overflow: 'hidden' }}>
          <div style={{ borderLeft: `4px solid ${COLORS.emerald}`, padding: '12px 16px', borderBottom: `1px solid ${COLORS.border}`, background: '#F8F9FC' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Clinical Notes</span>
          </div>
          <div style={{ padding: '16px' }}>
            {isReached && (
              <>
                <FormField label="Member Response Summary" required>
                  <textarea
                    value={memberResponseSummary}
                    onChange={e => { setMemberResponseSummary(e.target.value); setSaved(false); }}
                    rows={3}
                    placeholder="Describe member's responses, concerns, and engagement level during the call..."
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </FormField>

                <FormField label="Clinical Findings & Observations">
                  <textarea
                    value={clinicalFindings}
                    onChange={e => { setClinicalFindings(e.target.value); setSaved(false); }}
                    rows={3}
                    placeholder="Document any clinical findings, vital signs reported, symptoms, medication issues..."
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </FormField>

                <FormField label="Member Goal Update">
                  <textarea
                    value={memberGoalUpdate}
                    onChange={e => { setMemberGoalUpdate(e.target.value); setSaved(false); }}
                    rows={2}
                    placeholder="Any updates to member-stated goals or care plan goals..."
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </FormField>
              </>
            )}

            <FormField label="Auto-Generated Progress Note">
              <textarea
                value={autoNote}
                onChange={e => { setAutoNote(e.target.value); setSaved(false); }}
                rows={5}
                style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace', fontSize: 12 }}
              />
            </FormField>

            <button
              onClick={() => { setAutoNote(generateAutoNote()); setSaved(false); }}
              style={{
                padding: '6px 14px', borderRadius: 6, fontSize: 12, fontWeight: 600,
                fontFamily: FONTS.body, cursor: 'pointer', border: `1px solid ${COLORS.border}`,
                background: COLORS.white, color: COLORS.slate, marginBottom: 10,
              }}
            >
              ↺ Regenerate Note
            </button>
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={() => setSaved(true)}
          disabled={!outcome}
          style={{
            width: '100%', padding: '10px 20px', borderRadius: 10, fontSize: 14, fontWeight: 700,
            fontFamily: FONTS.body, cursor: 'pointer', border: 'none',
            background: saved ? COLORS.emerald : COLORS.navy,
            color: COLORS.white,
          }}
        >
          {saved ? '✓ Contact Logged' : 'Save Contact Documentation'}
        </button>
      </div>
    </div>
  );
}
