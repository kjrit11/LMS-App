import { Check } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';

export interface StepItem {
  id: string;
  label: string;
  description?: string;
  completed: boolean;
  overdue?: boolean;
}

interface Props {
  steps: StepItem[];
  onToggle: (stepId: string) => void;
  title?: string;
}

export default function CMStepperChecklist({ steps, onToggle, title }: Props) {
  const completedCount = steps.filter(s => s.completed).length;
  const pct = steps.length > 0 ? Math.round((completedCount / steps.length) * 100) : 0;

  return (
    <div>
      {/* Progress header */}
      <div style={{ marginBottom: 16 }}>
        {title && (
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 8 }}>
            {title}
          </div>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, height: 6, borderRadius: 3, background: COLORS.border }}>
            <div style={{
              height: 6, borderRadius: 3, width: `${pct}%`,
              background: pct === 100 ? '#0a8a7a' : '#2563EB',
              transition: 'width 0.3s ease',
            }} />
          </div>
          <span style={{
            fontSize: 11, fontWeight: 700,
            color: pct === 100 ? '#0a8a7a' : COLORS.slate,
            whiteSpace: 'nowrap',
          }}>
            {completedCount}/{steps.length} ({pct}%)
          </span>
        </div>
      </div>

      {/* Steps */}
      <div style={{ position: 'relative', paddingLeft: 32 }}>
        {/* Vertical line */}
        <div style={{
          position: 'absolute', left: 13, top: 14, bottom: 14,
          width: 2, background: COLORS.border, borderRadius: 1,
        }} />

        {steps.map((step, i) => {
          const color = step.completed ? '#0a8a7a' : step.overdue ? '#e85d4a' : '#2563EB';
          const bg = step.completed ? '#d0f0ed' : step.overdue ? '#fde0dc' : '#EFF6FF';
          return (
            <div
              key={step.id}
              style={{
                position: 'relative', marginBottom: i < steps.length - 1 ? 12 : 0,
                display: 'flex', alignItems: 'flex-start', gap: 12,
              }}
            >
              {/* Circle/checkbox */}
              <button
                onClick={() => onToggle(step.id)}
                style={{
                  position: 'absolute', left: -32 + 3,
                  width: 22, height: 22, borderRadius: 11,
                  border: `2px solid ${color}`, background: step.completed ? color : bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', padding: 0, flexShrink: 0,
                  transition: 'all 0.15s ease',
                }}
              >
                {step.completed ? (
                  <Check style={{ width: 12, height: 12, color: '#fff' }} />
                ) : (
                  <span style={{ fontSize: 11, fontWeight: 800, color }}>{i + 1}</span>
                )}
              </button>

              {/* Content */}
              <div style={{ flex: 1, paddingTop: 1 }}>
                <div style={{
                  fontSize: 12, fontWeight: 600,
                  color: step.completed ? COLORS.slateLight : COLORS.navy,
                  textDecoration: step.completed ? 'line-through' : 'none',
                  fontFamily: FONTS.body,
                }}>
                  {step.label}
                </div>
                {step.description && (
                  <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 2 }}>
                    {step.description}
                  </div>
                )}
                {step.overdue && !step.completed && (
                  <span style={{
                    display: 'inline-block', marginTop: 3,
                    fontSize: 11, fontWeight: 700, color: '#e85d4a',
                    background: '#fde0dc', padding: '1px 6px', borderRadius: 10,
                  }}>
                    OVERDUE
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Completed banner */}
      {pct === 100 && (
        <div style={{
          marginTop: 16, padding: '10px 14px', borderRadius: 8,
          background: '#d0f0ed', border: '1px solid #a7f3d0',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <Check style={{ width: 16, height: 16, color: '#0a8a7a' }} />
          <span style={{ fontSize: 12, fontWeight: 700, color: '#086e62', fontFamily: FONTS.body }}>
            All steps completed!
          </span>
        </div>
      )}
    </div>
  );
}
