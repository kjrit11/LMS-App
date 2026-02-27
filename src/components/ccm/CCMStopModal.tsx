import { useState } from 'react';
import { X } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCCMTimer } from '@/hooks/useCCMTimer';
import type { CCMActivityType, CCMModality } from '@/types';

const ACTIVITY_OPTIONS: CCMActivityType[] = [
  'Outreach',
  'Care Coordination',
  'Medication Review',
  'Care Plan Update',
  'Documentation',
];

const MODALITY_OPTIONS: CCMModality[] = [
  'Phone',
  'SMS',
  'Portal',
  'Chart Review',
  'Provider Coordination',
];

const MIN_NOTE_LENGTH = 10;

export default function CCMStopModal() {
  const {
    activeSession,
    elapsedSeconds,
    showStopModal,
    saveEntry,
    discardTimer,
    cancelStop,
  } = useCCMTimer();

  const [activityType, setActivityType] = useState<CCMActivityType>(
    activeSession?.activityType ?? 'Outreach'
  );
  const [modality, setModality] = useState<CCMModality>('Phone');
  const [note, setNote] = useState('');

  // Keep local activity type in sync when modal opens with a different session
  // (handled by re-mounting; parent should key on session if needed)

  if (!showStopModal || !activeSession) return null;

  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  const durationText = `${minutes} min ${seconds} sec`;

  const canSave = note.length >= MIN_NOTE_LENGTH;

  const handleDiscard = () => {
    if (window.confirm('Discard this session without saving? This cannot be undone.')) {
      discardTimer();
    }
  };

  const handleSave = () => {
    if (!canSave) return;
    saveEntry(activityType, modality, note);
  };

  /* ── Shared field styles ── */
  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontFamily: FONTS.body,
    fontSize: 13,
    fontWeight: 600,
    color: COLORS.slate,
    marginBottom: 4,
  };

  const selectStyle: React.CSSProperties = {
    width: '100%',
    height: 38,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 8,
    padding: '0 12px',
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.slate,
    background: COLORS.white,
    outline: 'none',
    cursor: 'pointer',
  };

  const textareaStyle: React.CSSProperties = {
    width: '100%',
    border: `1px solid ${COLORS.border}`,
    borderRadius: 8,
    padding: '10px 12px',
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.slate,
    background: COLORS.white,
    outline: 'none',
    resize: 'vertical' as const,
    boxSizing: 'border-box' as const,
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 480,
          background: COLORS.white,
          borderRadius: 12,
          padding: 24,
          boxShadow: '0 12px 40px rgba(0,0,0,0.2)',
          fontFamily: FONTS.body,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 20,
          }}
        >
          <h2
            style={{
              fontFamily: FONTS.head,
              fontSize: 18,
              fontWeight: 700,
              color: COLORS.navy,
              margin: 0,
            }}
          >
            Log CCM Session
          </h2>
          <button
            onClick={cancelStop}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              borderRadius: 8,
              border: 'none',
              background: COLORS.borderLight,
              color: COLORS.slateLight,
              cursor: 'pointer',
              padding: 0,
            }}
            title="Cancel and return to timer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Info line */}
        <div
          style={{
            background: COLORS.bg,
            borderRadius: 8,
            padding: '10px 14px',
            marginBottom: 20,
            fontSize: 13,
            color: COLORS.slate,
            lineHeight: 1.6,
          }}
        >
          <div>
            <span style={{ fontWeight: 600 }}>Patient:</span>{' '}
            {activeSession.memberName} (MRN: {activeSession.mrn})
          </div>
          <div>
            <span style={{ fontWeight: 600 }}>Duration:</span> {durationText}
          </div>
        </div>

        {/* Activity Type */}
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Activity Type</label>
          <select
            value={activityType}
            onChange={(e) => setActivityType(e.target.value as CCMActivityType)}
            style={selectStyle}
          >
            {ACTIVITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Modality */}
        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Modality</label>
          <select
            value={modality}
            onChange={(e) => setModality(e.target.value as CCMModality)}
            style={selectStyle}
          >
            {MODALITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Note */}
        <div style={{ marginBottom: 20 }}>
          <label style={labelStyle}>Note</label>
          <textarea
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Describe the activity performed..."
            style={textareaStyle}
          />
          <div
            style={{
              fontSize: 11,
              color: note.length >= MIN_NOTE_LENGTH ? COLORS.emerald : COLORS.slateLight,
              marginTop: 4,
              fontWeight: 500,
            }}
          >
            {note.length}/{MIN_NOTE_LENGTH} minimum characters
          </div>
        </div>

        {/* Buttons */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button
            onClick={handleDiscard}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              height: 38,
              padding: '0 16px',
              borderRadius: 8,
              border: `1px solid ${COLORS.rose}`,
              background: 'transparent',
              fontFamily: FONTS.body,
              fontSize: 13,
              fontWeight: 600,
              color: COLORS.rose,
              cursor: 'pointer',
            }}
          >
            Discard
          </button>
          <button
            onClick={handleSave}
            disabled={!canSave}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              height: 38,
              padding: '0 20px',
              borderRadius: 8,
              border: 'none',
              background: canSave ? COLORS.blue : COLORS.border,
              fontFamily: FONTS.body,
              fontSize: 13,
              fontWeight: 600,
              color: canSave ? COLORS.white : COLORS.slateLight,
              cursor: canSave ? 'pointer' : 'not-allowed',
              opacity: canSave ? 1 : 0.7,
            }}
          >
            Save Entry
          </button>
        </div>
      </div>
    </div>
  );
}
