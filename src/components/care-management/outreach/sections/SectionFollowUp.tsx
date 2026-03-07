import { useState } from 'react';
import { Calendar, CheckCircle, AlertCircle } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { getFullName } from '@/config/cmPatients';
import { OUTREACH_CHANNELS, OUTREACH_OUTCOMES } from '@/config/clinicalConstants';
import AppSelect from '@/components/shared/AppSelect';

interface Props {
  patient: CMDemoPatient;
  onComplete: () => void;
}

const today = new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
const in14 = new Date(Date.now() + 14 * 86400000).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
const in30 = new Date(Date.now() + 30 * 86400000).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });

const FOLLOW_UP_REASONS = [
  'Medication adherence monitoring',
  'Post-discharge check-in',
  'Care gap closure verification',
  'Specialist appointment follow-through',
  'SDoH resource connection check',
  'Behavioral health monitoring',
  'Urgent issue resolution',
  'Care plan goal review',
  'Lab/test result follow-up',
  'Member-requested callback',
];

const ESCALATION_LEVELS = [
  { value: 'none',       label: 'None',              color: COLORS.emerald },
  { value: 'supervisor', label: 'Supervisor Review',  color: COLORS.amber },
  { value: 'clinical',   label: 'Clinical Escalation', color: COLORS.rose },
  { value: 'crisis',     label: '🚨 Crisis Escalation', color: '#7f1d1d' },
];

export function SectionFollowUp({ patient, onComplete }: Props) {
  const [followUpDate, setFollowUpDate] = useState(in14);
  const [followUpChannel, setFollowUpChannel] = useState(patient.outreachContext.preferredChannel);
  const [followUpReasons, setFollowUpReasons] = useState<string[]>(
    patient.outreachContext.outreachType === 'Post-Discharge TCC'
      ? ['Post-discharge check-in', 'Medication adherence monitoring']
      : ['Care plan goal review']
  );
  const [escalation, setEscalation] = useState('none');
  const [escalationNote, setEscalationNote] = useState('');
  const [memberConsentConfirmed, setMemberConsentConfirmed] = useState(false);
  const [outreachSummary, setOutreachSummary] = useState('');
  const [finalOutcome, setFinalOutcome] = useState('Reached — Engaged');
  const [closeLoop, setCloseLoop] = useState(false);
  const [readyToClose, setReadyToClose] = useState(false);

  const toggleReason = (reason: string) => {
    setFollowUpReasons(prev =>
      prev.includes(reason) ? prev.filter(r => r !== reason) : [...prev, reason]
    );
  };

  const canClose = followUpDate && followUpReasons.length > 0 && finalOutcome;

  return (
    <div>
      {/* Closure summary header */}
      <div style={{
        background: 'linear-gradient(135deg, #151744 0%, #1E293B 100%)',
        borderRadius: 12, padding: '20px 24px', marginBottom: 16,
        display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
      }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.white, fontFamily: FONTS.head, marginBottom: 4 }}>
            Complete Outreach — {getFullName(patient)}
          </div>
          <div style={{ fontSize: 12, color: '#b8c4ce', fontFamily: FONTS.body }}>
            Schedule follow-up, document escalation if needed, and close this outreach encounter.
          </div>
        </div>
        {readyToClose && (
          <button
            onClick={onComplete}
            style={{
              padding: '10px 24px', borderRadius: 10, border: 'none', cursor: 'pointer',
              background: COLORS.emerald, color: COLORS.white, fontSize: 14, fontWeight: 700, fontFamily: FONTS.body,
            }}
          >
            Close Encounter ✓
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Left — Follow-up scheduling */}
        <div>
          {/* Follow-up scheduler */}
          <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 14, overflow: 'hidden' }}>
            <div style={{ borderLeft: `4px solid ${COLORS.primary}`, padding: '12px 16px', borderBottom: `1px solid ${COLORS.border}`, background: '#F8F9FC' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Schedule Follow-up Contact</span>
            </div>
            <div style={{ padding: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 6 }}>
                    Follow-up Date *
                  </label>
                  <input
                    type="text"
                    value={followUpDate}
                    onChange={e => setFollowUpDate(e.target.value)}
                    placeholder="MM/DD/YYYY"
                    style={{ width: '100%', padding: '8px 10px', fontSize: 13, fontFamily: 'monospace', border: `1px solid ${COLORS.border}`, borderRadius: 8, color: COLORS.navy, background: COLORS.white, boxSizing: 'border-box', outline: 'none' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 6 }}>
                    Channel
                  </label>
                  <AppSelect
                    value={followUpChannel}
                    onChange={setFollowUpChannel}
                    options={OUTREACH_CHANNELS.map((option) => ({ value: option, label: option }))}
                    selectStyle={{ width: '100%', padding: '8px 10px', fontSize: 13, fontFamily: FONTS.body, border: `1px solid ${COLORS.border}`, borderRadius: 8, color: COLORS.navy, background: COLORS.white, boxSizing: 'border-box', outline: 'none', cursor: 'pointer' }}
                  />
                </div>
              </div>

              {/* Quick date picks */}
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 6 }}>
                  Quick Select
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {[
                    { label: '7 days', date: new Date(Date.now() + 7 * 86400000).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) },
                    { label: '14 days', date: in14 },
                    { label: '30 days', date: in30 },
                    { label: '60 days', date: new Date(Date.now() + 60 * 86400000).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) },
                  ].map(opt => (
                    <button
                      key={opt.label}
                      onClick={() => setFollowUpDate(opt.date)}
                      style={{
                        padding: '4px 12px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                        fontFamily: FONTS.body, cursor: 'pointer',
                        border: `1px solid ${followUpDate === opt.date ? COLORS.primary : COLORS.border}`,
                        background: followUpDate === opt.date ? '#EFF6FF' : COLORS.white,
                        color: followUpDate === opt.date ? '#151744' : COLORS.slate,
                      }}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Follow-up reasons */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 8 }}>
                  Reason(s) for Follow-up *
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {FOLLOW_UP_REASONS.map(reason => {
                    const selected = followUpReasons.includes(reason);
                    return (
                      <label key={reason} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleReason(reason)}
                          style={{ accentColor: COLORS.primary, cursor: 'pointer' }}
                        />
                        <span style={{ fontSize: 12, fontFamily: FONTS.body, color: selected ? COLORS.navy : COLORS.slate, fontWeight: selected ? 600 : 400 }}>
                          {reason}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right — Closure & escalation */}
        <div>
          {/* Outreach outcome */}
          <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 14, overflow: 'hidden' }}>
            <div style={{ borderLeft: `4px solid ${COLORS.emerald}`, padding: '12px 16px', borderBottom: `1px solid ${COLORS.border}`, background: '#F8F9FC' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Encounter Closure</span>
            </div>
            <div style={{ padding: '16px' }}>
              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 6 }}>
                  Final Outreach Outcome *
                </label>
                <AppSelect
                  value={finalOutcome}
                  onChange={setFinalOutcome}
                  options={OUTREACH_OUTCOMES.map((option) => ({ value: option, label: option }))}
                  selectStyle={{
                    width: '100%', padding: '8px 10px', fontSize: 13, fontFamily: FONTS.body,
                    border: `1px solid ${COLORS.border}`, borderRadius: 8, color: COLORS.navy,
                    background: finalOutcome.startsWith('Reached') ? '#e6f5f3' : '#fdf0cc',
                    boxSizing: 'border-box', outline: 'none', cursor: 'pointer', fontWeight: 600,
                  }}
                />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 6 }}>
                  Outreach Summary Note
                </label>
                <textarea
                  value={outreachSummary}
                  onChange={e => setOutreachSummary(e.target.value)}
                  rows={3}
                  placeholder="Brief summary of today's outreach encounter..."
                  style={{ width: '100%', padding: '8px 10px', fontSize: 12, fontFamily: FONTS.body, border: `1px solid ${COLORS.border}`, borderRadius: 8, color: COLORS.navy, background: COLORS.white, boxSizing: 'border-box', outline: 'none', resize: 'vertical' }}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 14 }}>
                <input type="checkbox" checked={closeLoop} onChange={e => setCloseLoop(e.target.checked)} style={{ accentColor: COLORS.emerald, cursor: 'pointer' }} />
                <span style={{ fontSize: 12, fontFamily: FONTS.body, color: COLORS.slate }}>Mark as closed-loop contact (issue fully resolved)</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: 16 }}>
                <input type="checkbox" checked={memberConsentConfirmed} onChange={e => setMemberConsentConfirmed(e.target.checked)} style={{ accentColor: COLORS.emerald, cursor: 'pointer' }} />
                <span style={{ fontSize: 12, fontFamily: FONTS.body, color: COLORS.slate }}>Member consented to follow-up contact and care management participation</span>
              </label>

              {/* Escalation */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 8 }}>
                  Escalation Level
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {ESCALATION_LEVELS.map(level => (
                    <button
                      key={level.value}
                      onClick={() => setEscalation(level.value)}
                      style={{
                        padding: '5px 12px', borderRadius: 8, fontSize: 11, fontWeight: 600,
                        fontFamily: FONTS.body, cursor: 'pointer',
                        border: `1px solid ${escalation === level.value ? level.color : COLORS.border}`,
                        background: escalation === level.value ? level.color : COLORS.white,
                        color: escalation === level.value ? COLORS.white : COLORS.slate,
                      }}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
                {escalation !== 'none' && (
                  <textarea
                    value={escalationNote}
                    onChange={e => setEscalationNote(e.target.value)}
                    rows={2}
                    placeholder="Document escalation reason..."
                    style={{ marginTop: 8, width: '100%', padding: '8px 10px', fontSize: 12, fontFamily: FONTS.body, border: `1px solid ${COLORS.rose}`, borderRadius: 8, color: COLORS.navy, background: '#fff5f5', boxSizing: 'border-box', outline: 'none', resize: 'vertical' }}
                  />
                )}
              </div>

              {/* Ready to close button */}
              {!readyToClose ? (
                <button
                  onClick={() => setReadyToClose(true)}
                  disabled={!canClose}
                  style={{
                    width: '100%', padding: '10px 20px', borderRadius: 10, fontSize: 14, fontWeight: 700,
                    fontFamily: FONTS.body, cursor: canClose ? 'pointer' : 'not-allowed', border: 'none',
                    background: canClose ? COLORS.emerald : COLORS.border,
                    color: COLORS.white, opacity: canClose ? 1 : 0.6,
                  }}
                >
                  {canClose ? 'Mark Ready to Close ✓' : 'Fill required fields to close'}
                </button>
              ) : (
                <div style={{
                  padding: '14px 16px', borderRadius: 10, background: '#d0f0ed',
                  border: `1px solid ${COLORS.emerald}`,
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <CheckCircle style={{ width: 20, height: 20, color: COLORS.emerald }} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#065f46', fontFamily: FONTS.head }}>
                      Ready to Close
                    </div>
                    <div style={{ fontSize: 11, color: '#08776a', fontFamily: FONTS.body }}>
                      Click "Close Encounter" at the top of the page to finalize this outreach.
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
