import { useState, useEffect, useMemo, useCallback } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Save, ChevronRight } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { getScoringBand, getRecommendedActions } from '@/config/assessmentInstruments';
import type { AssessmentInstrument, AssessmentResponse } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   ASSESSMENT FORM — interactive clinical assessment administration
   ═══════════════════════════════════════════════════════════════ */

interface Props {
  instrument: AssessmentInstrument;
  onComplete: (response: AssessmentResponse) => void;
  onCancel: () => void;
}

export default function AssessmentForm({ instrument, onComplete, onCancel }: Props) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showAutoSaved, setShowAutoSaved] = useState(false);

  /* ---------- auto-save flash ---------- */
  useEffect(() => {
    if (Object.keys(answers).length === 0) return;
    setShowAutoSaved(true);
    const timer = setTimeout(() => setShowAutoSaved(false), 2000);
    return () => clearTimeout(timer);
  }, [answers]);

  /* ---------- score computation ---------- */
  const totalScore = useMemo(
    () => Object.values(answers).reduce((sum, v) => sum + v, 0),
    [answers],
  );

  const currentBand = useMemo(
    () => getScoringBand(instrument, totalScore),
    [instrument, totalScore],
  );

  /* ---------- conditional visibility ---------- */
  const isQuestionVisible = useCallback(
    (q: typeof instrument.questions[number]): boolean => {
      if (!q.conditionalOn) return true;
      const depAnswer = answers[q.conditionalOn.questionId];
      return depAnswer !== undefined && depAnswer >= q.conditionalOn.minValue;
    },
    [answers],
  );

  const visibleQuestions = useMemo(
    () => instrument.questions.filter(isQuestionVisible),
    [instrument.questions, isQuestionVisible],
  );

  const answeredCount = useMemo(
    () => visibleQuestions.filter(q => answers[q.id] !== undefined).length,
    [visibleQuestions, answers],
  );

  const allAnswered = answeredCount === visibleQuestions.length;

  /* ---------- recommended actions ---------- */
  const actions = useMemo(
    () => getRecommendedActions(instrument, totalScore),
    [instrument, totalScore],
  );

  /* ---------- handlers ---------- */
  const handleAnswer = (questionId: string, value: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleComplete = () => {
    const response: AssessmentResponse = {
      instrumentId: instrument.id,
      instrumentName: instrument.name,
      answers,
      totalScore,
      severity: currentBand.severity,
      completedDate: new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }),
      administeredBy: 'Sarah Chen, RN',
    };
    onComplete(response);
  };

  /* ---------- progress percentage ---------- */
  const progressPct = visibleQuestions.length > 0
    ? Math.round((answeredCount / visibleQuestions.length) * 100)
    : 0;

  return (
    <div style={{ fontFamily: FONTS.body }}>
      {/* ── Header / Score Bar ── */}
      <div style={{
        background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`,
        padding: '16px 20px', marginBottom: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{instrument.shortName}</div>
            <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 2 }}>{instrument.name}</div>
          </div>

          {/* Running score */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: currentBand.color, fontFamily: FONTS.head, lineHeight: 1 }}>
                {totalScore}
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', marginTop: 3 }}>
                / {instrument.maxScore}
              </div>
            </div>

            {/* Severity badge */}
            <div style={{
              padding: '4px 12px', borderRadius: 20,
              background: currentBand.color + '18', color: currentBand.color,
              fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap',
            }}>
              {currentBand.label}
            </div>

            {/* Auto-saved indicator */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 4,
              opacity: showAutoSaved ? 1 : 0,
              transition: 'opacity 0.3s ease',
            }}>
              <Save style={{ width: 11, height: 11, color: COLORS.emerald }} />
              <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.emerald }}>Auto-saved</span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight }}>
              {answeredCount} of {visibleQuestions.length} questions answered
            </span>
            <span style={{ fontSize: 11, fontWeight: 700, color: progressPct === 100 ? COLORS.emerald : COLORS.slate }}>
              {progressPct}%
            </span>
          </div>
          <div style={{ height: 4, borderRadius: 2, background: COLORS.borderLight }}>
            <div style={{
              height: 4, borderRadius: 2, background: progressPct === 100 ? COLORS.emerald : COLORS.blue,
              width: `${progressPct}%`, transition: 'width 0.3s ease',
            }} />
          </div>
        </div>
      </div>

      {/* ── Questions ── */}
      {visibleQuestions.map((q, idx) => {
        const selected = answers[q.id];
        return (
          <div key={q.id} style={{
            background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`,
            marginBottom: 10, overflow: 'hidden',
            borderLeft: selected !== undefined ? `3px solid ${COLORS.emerald}` : `3px solid transparent`,
          }}>
            {/* Question header */}
            <div style={{ padding: '12px 16px', borderBottom: `1px solid ${COLORS.borderLight}` }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  width: 22, height: 22, borderRadius: 11, flexShrink: 0,
                  background: selected !== undefined ? COLORS.emerald + '15' : COLORS.borderLight,
                  fontSize: 11, fontWeight: 700,
                  color: selected !== undefined ? COLORS.emerald : COLORS.slateLight,
                }}>
                  {idx + 1}
                </span>
                <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy, lineHeight: 1.5 }}>
                  {q.text}
                </span>
              </div>
            </div>

            {/* Options */}
            <div style={{ padding: '10px 16px 12px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {q.options.map(opt => {
                const isSelected = selected === opt.value;
                return (
                  <label
                    key={`${q.id}-${opt.value}`}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '6px 12px', borderRadius: 8, cursor: 'pointer',
                      border: isSelected ? `2px solid ${COLORS.blue}` : `1px solid ${COLORS.border}`,
                      background: isSelected ? COLORS.blueLight : COLORS.white,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      checked={isSelected}
                      onChange={() => handleAnswer(q.id, opt.value)}
                      style={{ display: 'none' }}
                    />
                    <span style={{
                      width: 14, height: 14, borderRadius: 7, flexShrink: 0,
                      border: isSelected ? `4px solid ${COLORS.blue}` : `2px solid ${COLORS.border}`,
                      background: COLORS.white,
                    }} />
                    <span style={{
                      fontSize: 11, fontWeight: isSelected ? 700 : 500,
                      color: isSelected ? COLORS.blue : COLORS.slate,
                    }}>
                      {opt.label}
                    </span>
                    <span style={{
                      fontSize: 11, fontWeight: 700, color: COLORS.slateLight,
                      marginLeft: 2,
                    }}>
                      ({opt.value})
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* ── Completion Section ── */}
      {allAnswered && (
        <div style={{
          background: COLORS.white, borderRadius: 10, border: `2px solid ${currentBand.color}`,
          padding: 20, marginTop: 16,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <CheckCircle2 style={{ width: 20, height: 20, color: COLORS.emerald }} />
            <span style={{ fontSize: 14, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>
              Assessment Complete
            </span>
          </div>

          {/* Final score */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 16, padding: 14, borderRadius: 8,
            background: currentBand.color + '10', marginBottom: 14,
          }}>
            <div style={{ textAlign: 'center', minWidth: 60 }}>
              <div style={{ fontSize: 32, fontWeight: 800, color: currentBand.color, fontFamily: FONTS.head, lineHeight: 1 }}>
                {totalScore}
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', marginTop: 3 }}>
                / {instrument.maxScore}
              </div>
            </div>
            <div>
              <div style={{
                display: 'inline-flex', padding: '3px 12px', borderRadius: 20,
                background: currentBand.color + '20', color: currentBand.color,
                fontSize: 12, fontWeight: 700, marginBottom: 4,
              }}>
                {currentBand.label}
              </div>
              <div style={{ fontSize: 11, color: COLORS.slateLight }}>
                Severity: {currentBand.severity}
              </div>
            </div>
          </div>

          {/* Recommended actions */}
          {actions.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                <AlertTriangle style={{ width: 12, height: 12, color: COLORS.amber }} /> Recommended Actions
              </div>
              {actions.map((action, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
                  background: '#fdf0cc', borderRadius: 6, marginBottom: 4,
                  border: '1px solid #f5d87a',
                }}>
                  <ChevronRight style={{ width: 12, height: 12, color: '#92400e', flexShrink: 0 }} />
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#92400e' }}>{action}</span>
                </div>
              ))}
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={handleComplete}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 20px',
                borderRadius: 8, border: 'none', background: COLORS.emerald, color: COLORS.white,
                fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: FONTS.body,
              }}
            >
              <CheckCircle2 style={{ width: 14, height: 14 }} /> Complete Assessment
            </button>
            <button
              onClick={onCancel}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6, padding: '8px 20px',
                borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.white,
                color: COLORS.slate, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
              }}
            >
              <XCircle style={{ width: 14, height: 14 }} /> Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Cancel (when not yet complete) ── */}
      {!allAnswered && (
        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
          <button
            onClick={onCancel}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 16px',
              borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.white,
              color: COLORS.slate, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
            }}
          >
            <XCircle style={{ width: 13, height: 13 }} /> Cancel
          </button>
        </div>
      )}
    </div>
  );
}
