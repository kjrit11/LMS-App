import { useState } from 'react';
import { CheckCircle, Circle, AlertTriangle } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { TCC_CHECKLIST } from '@/config/clinicalConstants';

interface Props { patient: CMDemoPatient; }

const CHECKLIST_PRIORITY = [true, true, true, true, false, false, false, true, true, false, true]; // which items are high-priority

export function SectionTCCChecklist({ patient }: Props) {
  const isTCC = patient.outreachContext.outreachType === 'Post-Discharge TCC';
  const [checked, setChecked] = useState<Record<number, boolean>>(
    // Pre-check based on discharge scenario
    isTCC
      ? { 0: true, 1: false, 4: true }  // confirmed date, no med rec yet, discharge summary reviewed
      : {}
  );
  const [notes, setNotes] = useState<Record<number, string>>({});

  const completedCount = Object.values(checked).filter(Boolean).length;
  const totalCount = TCC_CHECKLIST.length;
  const allCriticalDone = TCC_CHECKLIST.every((_, i) => !CHECKLIST_PRIORITY[i] || checked[i]);
  const pct = Math.round((completedCount / totalCount) * 100);

  const toggle = (i: number) => setChecked(prev => ({ ...prev, [i]: !prev[i] }));

  return (
    <div>
      {/* Header warning if applicable */}
      {isTCC && patient.riskProfile.daysSinceDischarge !== undefined && patient.riskProfile.daysSinceDischarge <= 7 && (
        <div style={{
          background: '#fde0dc', border: `1px solid #fca5a5`, borderRadius: 8,
          padding: '12px 16px', marginBottom: 14,
          display: 'flex', alignItems: 'flex-start', gap: 10,
        }}>
          <AlertTriangle style={{ width: 18, height: 18, color: COLORS.rose, flexShrink: 0 }} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#991b1b', fontFamily: FONTS.head }}>
              High-Priority TCC — {patient.riskProfile.daysSinceDischarge} Days Post-Discharge
            </div>
            <div style={{ fontSize: 12, color: '#7f1d1d', fontFamily: FONTS.body }}>
              Discharge date: {patient.riskProfile.lastDischarge} · Readmit risk: {patient.riskProfile.readmitRisk}. Complete all critical checklist items during this call.
            </div>
          </div>
        </div>
      )}

      {/* Progress bar */}
      <div style={{
        background: COLORS.white, border: `1px solid ${COLORS.border}`,
        borderRadius: 10, padding: '14px 16px', marginBottom: 14,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
            Checklist Progress
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: pct === 100 ? COLORS.emerald : COLORS.navy, fontFamily: FONTS.head }}>
            {completedCount} / {totalCount} ({pct}%)
          </span>
        </div>
        <div style={{ height: 8, borderRadius: 4, background: '#eef2f5', overflow: 'hidden' }}>
          <div style={{
            width: `${pct}%`, height: '100%', borderRadius: 4, transition: 'width 0.3s',
            background: pct === 100 ? COLORS.emerald : pct >= 70 ? COLORS.primary : COLORS.amber,
          }} />
        </div>
        {allCriticalDone && completedCount < totalCount && (
          <div style={{ fontSize: 11, color: COLORS.emerald, fontWeight: 600, fontFamily: FONTS.body, marginTop: 6 }}>
            ✓ All critical items complete
          </div>
        )}
      </div>

      {/* Checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {TCC_CHECKLIST.map((item, i) => {
          const isChecked = !!checked[i];
          const isCritical = CHECKLIST_PRIORITY[i];

          return (
            <div
              key={i}
              style={{
                background: isChecked ? '#e6f5f3' : COLORS.white,
                border: `1px solid ${isChecked ? COLORS.emerald : isCritical ? '#fca5a5' : COLORS.border}`,
                borderRadius: 10, overflow: 'hidden',
                transition: 'all 0.15s',
              }}
            >
              <div
                onClick={() => toggle(i)}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 12,
                  padding: '12px 14px', cursor: 'pointer',
                }}
              >
                <div style={{ flexShrink: 0, marginTop: 1 }}>
                  {isChecked
                    ? <CheckCircle style={{ width: 20, height: 20, color: COLORS.emerald }} />
                    : <Circle style={{ width: 20, height: 20, color: isCritical ? '#fca5a5' : COLORS.border }} />
                  }
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <span style={{
                      fontSize: 12, fontFamily: FONTS.body, lineHeight: 1.5,
                      color: isChecked ? '#065f46' : COLORS.navy,
                      fontWeight: isChecked ? 600 : 500,
                      textDecoration: isChecked ? 'line-through' : 'none',
                    }}>
                      {item}
                    </span>
                    {isCritical && !isChecked && (
                      <span style={{ padding: '1px 6px', borderRadius: 10, fontSize: 11, fontWeight: 700, background: '#fde0dc', color: COLORS.rose, whiteSpace: 'nowrap' }}>
                        REQUIRED
                      </span>
                    )}
                  </div>
                  {/* Note field */}
                  {isChecked && (
                    <input
                      type="text"
                      placeholder="Add note (optional)..."
                      value={notes[i] ?? ''}
                      onChange={e => setNotes(prev => ({ ...prev, [i]: e.target.value }))}
                      onClick={e => e.stopPropagation()}
                      style={{
                        marginTop: 6, width: '100%', padding: '5px 8px', fontSize: 11,
                        fontFamily: FONTS.body, border: `1px solid ${COLORS.border}`,
                        borderRadius: 6, color: COLORS.slate, background: COLORS.white,
                        boxSizing: 'border-box', outline: 'none',
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Completion CTA */}
      <div style={{ marginTop: 14, padding: '14px 16px', background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10 }}>
        <div style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, marginBottom: 8 }}>
          <strong style={{ color: COLORS.navy }}>Note:</strong> Uncompleted items will be flagged for follow-up. All "Required" items must be addressed during this encounter or documented as deferred with reason.
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => TCC_CHECKLIST.forEach((_, i) => setChecked(prev => ({ ...prev, [i]: true })))}
            style={{
              padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
              fontFamily: FONTS.body, cursor: 'pointer', border: `1px solid ${COLORS.border}`,
              background: COLORS.white, color: COLORS.slate,
            }}
          >
            Mark All Complete
          </button>
          {completedCount === totalCount && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: COLORS.emerald, fontSize: 13, fontWeight: 700, fontFamily: FONTS.body }}>
              <CheckCircle style={{ width: 16, height: 16 }} />
              Checklist 100% Complete
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
