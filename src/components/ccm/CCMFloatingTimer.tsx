import { useState } from 'react';
import { Play, Pause, Square, Minimize2, Maximize2 } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCCMTimer } from '@/hooks/useCCMTimer';
import type { CCMActivityType } from '@/types';

const ACTIVITY_OPTIONS: CCMActivityType[] = [
  'Outreach',
  'Care Coordination',
  'Medication Review',
  'Care Plan Update',
  'Documentation',
];

function formatElapsed(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function CCMFloatingTimer() {
  const {
    activeSession,
    elapsedSeconds,
    showStopModal,
    pauseTimer,
    resumeTimer,
    stopTimer,
    changeActivity,
  } = useCCMTimer();

  const [minimized, setMinimized] = useState(false);

  if (!activeSession || showStopModal) return null;

  const isPaused = activeSession.paused;
  const accentColor = isPaused ? COLORS.amber : COLORS.blue;
  const firstName = activeSession.memberName.split(' ')[0];

  /* ── Minimized pill ── */
  if (minimized) {
    return (
      <div
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: COLORS.white,
          border: `1px solid ${COLORS.border}`,
          borderLeft: `4px solid ${accentColor}`,
          borderRadius: 24,
          height: 40,
          padding: '0 6px 0 14px',
          boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
          fontFamily: FONTS.body,
          fontSize: 13,
          color: COLORS.slate,
          cursor: 'pointer',
        }}
        onClick={() => setMinimized(false)}
      >
        <span style={{ fontWeight: 600 }}>{firstName}</span>
        <span
          style={{
            fontFamily: FONTS.head,
            fontVariantNumeric: 'tabular-nums',
            fontSize: 14,
            fontWeight: 600,
            color: accentColor,
          }}
        >
          {formatElapsed(elapsedSeconds)}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            stopTimer();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: 14,
            border: 'none',
            background: COLORS.roseLight,
            color: COLORS.rose,
            cursor: 'pointer',
            padding: 0,
          }}
          title="Stop timer"
        >
          <Square size={12} fill={COLORS.rose} />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setMinimized(false);
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: 14,
            border: 'none',
            background: COLORS.borderLight,
            color: COLORS.slateLight,
            cursor: 'pointer',
            padding: 0,
          }}
          title="Expand timer"
        >
          <Maximize2 size={12} />
        </button>
      </div>
    );
  }

  /* ── Expanded card ── */
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 1000,
        width: 280,
        background: COLORS.white,
        border: `1px solid ${COLORS.border}`,
        borderLeft: `4px solid ${accentColor}`,
        borderRadius: 12,
        boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
        padding: '16px 20px',
        fontFamily: FONTS.body,
      }}
    >
      {/* Top line: patient name + CCM badge */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              fontFamily: FONTS.head,
              fontWeight: 700,
              fontSize: 14,
              color: COLORS.navy,
            }}
          >
            {activeSession.memberName}
          </span>
          <span
            style={{
              display: 'inline-block',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 0.5,
              color: COLORS.blue,
              background: COLORS.blueLight,
              padding: '2px 7px',
              borderRadius: 10,
            }}
          >
            CCM
          </span>
        </div>
      </div>

      {/* Activity dropdown */}
      <div style={{ marginBottom: 12 }}>
        <label
          style={{
            display: 'block',
            fontSize: 11,
            fontWeight: 600,
            color: COLORS.slateLight,
            marginBottom: 4,
            fontFamily: FONTS.body,
          }}
        >
          Activity
        </label>
        <select
          value={activeSession.activityType}
          onChange={(e) => changeActivity(e.target.value as CCMActivityType)}
          style={{
            width: '100%',
            height: 32,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 6,
            padding: '0 10px',
            fontFamily: FONTS.body,
            fontSize: 13,
            color: COLORS.slate,
            background: COLORS.white,
            cursor: 'pointer',
            outline: 'none',
          }}
        >
          {ACTIVITY_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      {/* Timer display */}
      <div
        style={{
          textAlign: 'center',
          marginBottom: 14,
        }}
      >
        <span
          style={{
            fontFamily: FONTS.head,
            fontSize: 32,
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            color: isPaused ? COLORS.amber : COLORS.navy,
            letterSpacing: 1,
          }}
        >
          {formatElapsed(elapsedSeconds)}
        </span>
        {isPaused && (
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: COLORS.amber,
              marginTop: 2,
            }}
          >
            PAUSED
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          marginBottom: 8,
        }}
      >
        {/* Pause / Resume */}
        <button
          onClick={isPaused ? resumeTimer : pauseTimer}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            height: 36,
            borderRadius: 8,
            border: 'none',
            fontFamily: FONTS.body,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            background: isPaused ? COLORS.amberLight : COLORS.borderLight,
            color: isPaused ? COLORS.amber : COLORS.slate,
          }}
        >
          {isPaused ? <Play size={14} /> : <Pause size={14} />}
          {isPaused ? 'Resume' : 'Pause'}
        </button>

        {/* Stop */}
        <button
          onClick={stopTimer}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            height: 36,
            borderRadius: 8,
            border: 'none',
            fontFamily: FONTS.body,
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            background: COLORS.roseLight,
            color: COLORS.rose,
          }}
        >
          <Square size={14} fill={COLORS.rose} />
          Stop
        </button>
      </div>

      {/* Minimize button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={() => setMinimized(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 26,
            height: 26,
            borderRadius: 13,
            border: 'none',
            background: COLORS.borderLight,
            color: COLORS.slateLight,
            cursor: 'pointer',
            padding: 0,
          }}
          title="Minimize"
        >
          <Minimize2 size={12} />
        </button>
      </div>
    </div>
  );
}
