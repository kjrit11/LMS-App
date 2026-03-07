import { useState, useMemo } from 'react';
import { BookOpen, ChevronDown, X } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { GOAL_LIBRARY } from '@/config/goalLibrary';
import AppSelect from '@/components/shared/AppSelect';
import type { CMGoal, GoalTemplate } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   GOAL EDITOR — inline create / edit for care plan goals
   ═══════════════════════════════════════════════════════════════ */

interface GoalEditorProps {
  goal?: CMGoal;                   // undefined = create mode
  patientConditions: string[];     // for filtering library
  onSave: (goal: CMGoal) => void;
  onCancel: () => void;
}

const CATEGORIES = [
  'Clinical', 'Self-Management', 'Education', 'Lifestyle',
  'Behavioral Health', 'SDOH', 'Preventive', 'Transitions', 'Rehabilitation',
];

const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'] as const;

export default function GoalEditor({ goal, patientConditions, onSave, onCancel }: GoalEditorProps) {
  const isEdit = !!goal;

  const [title, setTitle] = useState(goal?.title ?? '');
  const [category, setCategory] = useState(goal?.category ?? '');
  const [priority, setPriority] = useState<string>(goal?.priority ?? 'Medium');
  const [targetDate, setTargetDate] = useState(goal?.targetDate ?? '');
  const [baseline, setBaseline] = useState(goal?.baseline ?? '');
  const [current, setCurrent] = useState(goal?.current ?? '');
  const [progressPct, setProgressPct] = useState(goal?.progressPct ?? 0);
  const [showLibrary, setShowLibrary] = useState(false);

  /* ---------- Library filtering ---------- */
  const filteredLibrary: GoalTemplate[] = useMemo(() => {
    if (patientConditions.length === 0) return GOAL_LIBRARY;
    return GOAL_LIBRARY.filter(tpl => {
      if (tpl.conditions.length === 0) return true; // universal goals always show
      return tpl.conditions.some(c =>
        patientConditions.some(pc => pc.toLowerCase().includes(c.toLowerCase())),
      );
    });
  }, [patientConditions]);

  /* ---------- Apply a template ---------- */
  const applyTemplate = (tpl: GoalTemplate) => {
    setTitle(tpl.title);
    setCategory(tpl.category);
    setPriority(tpl.defaultPriority);
    setTargetDate(tpl.targetDescription);
    setShowLibrary(false);
  };

  /* ---------- Progress slider color ---------- */
  const progressColor = progressPct < 30 ? COLORS.rose : progressPct < 70 ? COLORS.amber : COLORS.emerald;

  /* ---------- Save handler ---------- */
  const handleSave = () => {
    if (!title.trim()) return;
    const saved: CMGoal = {
      id: goal?.id ?? `goal-new-${Date.now()}`,
      title: title.trim(),
      category: category || 'Clinical',
      status: progressPct >= 100 ? 'Met' : progressPct === 0 ? 'Not Started' : progressPct < 40 ? 'At Risk' : 'In Progress',
      priority: priority as CMGoal['priority'],
      targetDate,
      baseline,
      current,
      progressPct,
    };
    onSave(saved);
  };

  return (
    <div style={{
      background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.blue}`,
      boxShadow: `0 0 0 3px ${COLORS.blue}18`, padding: 16, fontFamily: FONTS.body,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
          {isEdit ? 'Edit Goal' : 'New Goal'}
        </span>
        <button onClick={onCancel} style={iconBtnStyle} aria-label="Cancel">
          <X style={{ width: 14, height: 14 }} />
        </button>
      </div>

      {/* From Library button */}
      <div style={{ marginBottom: 14 }}>
        <button
          onClick={() => setShowLibrary(!showLibrary)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '5px 12px', borderRadius: 6, border: `1px solid ${COLORS.blue}`,
            background: COLORS.white, color: COLORS.blue, fontSize: 11, fontWeight: 600,
            cursor: 'pointer', fontFamily: FONTS.body,
          }}
        >
          <BookOpen style={{ width: 12, height: 12 }} /> From Library
          <ChevronDown style={{ width: 10, height: 10, transform: showLibrary ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }} />
        </button>

        {showLibrary && (
          <div style={{
            marginTop: 8, maxHeight: 180, overflowY: 'auto', borderRadius: 8,
            border: `1px solid ${COLORS.border}`, background: '#eef2f5',
          }}>
            {filteredLibrary.map(tpl => (
              <button
                key={tpl.id}
                onClick={() => applyTemplate(tpl)}
                style={{
                  display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px',
                  border: 'none', borderBottom: `1px solid ${COLORS.borderLight}`,
                  background: 'transparent', cursor: 'pointer', fontFamily: FONTS.body,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = COLORS.blueLight)}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy }}>{tpl.title}</div>
                <div style={{ fontSize: 11, color: COLORS.slateLight }}>
                  {tpl.category} &middot; {tpl.defaultPriority} &middot; {tpl.targetDescription}
                </div>
              </button>
            ))}
            {filteredLibrary.length === 0 && (
              <div style={{ padding: 14, fontSize: 11, color: COLORS.slateLight, textAlign: 'center' }}>
                No matching templates for this patient's conditions.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Fields */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 0 }}>
        <Field label="Title">
          <input
            value={title} onChange={e => setTitle(e.target.value)} placeholder="Goal title..."
            style={inputStyle}
          />
        </Field>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Field label="Category">
            <AppSelect
              value={category}
              onChange={setCategory}
              options={[
                { value: '', label: 'Select...' },
                ...CATEGORIES.map((categoryOption) => ({ value: categoryOption, label: categoryOption })),
              ]}
              selectStyle={inputStyle}
            />
          </Field>
          <Field label="Priority">
            <AppSelect
              value={priority}
              onChange={setPriority}
              options={PRIORITIES.map((priorityOption) => ({ value: priorityOption, label: priorityOption }))}
              selectStyle={inputStyle}
            />
          </Field>
        </div>

        <Field label="Target Date">
          <input
            value={targetDate} onChange={e => setTargetDate(e.target.value)}
            placeholder="e.g. 06/01/2026 or Ongoing"
            style={inputStyle}
          />
        </Field>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Field label="Baseline Value">
            <input value={baseline} onChange={e => setBaseline(e.target.value)} placeholder="e.g. 8.2%" style={inputStyle} />
          </Field>
          <Field label="Current Value">
            <input value={current} onChange={e => setCurrent(e.target.value)} placeholder="e.g. 7.4%" style={inputStyle} />
          </Field>
        </div>

        {/* Progress slider */}
        <Field label={`Progress: ${progressPct}%`}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="range" min={0} max={100} value={progressPct}
              onChange={e => setProgressPct(Number(e.target.value))}
              style={{
                flex: 1, height: 6, WebkitAppearance: 'none', appearance: 'none',
                borderRadius: 3, outline: 'none', cursor: 'pointer',
                background: `linear-gradient(to right, ${progressColor} ${progressPct}%, #e2e8f0 ${progressPct}%)`,
                accentColor: progressColor,
              }}
            />
            <span style={{ fontSize: 12, fontWeight: 700, color: progressColor, minWidth: 36, textAlign: 'right' }}>
              {progressPct}%
            </span>
          </div>
        </Field>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'flex-end' }}>
        <button onClick={onCancel} style={cancelBtnStyle}>Cancel</button>
        <button onClick={handleSave} disabled={!title.trim()} style={{
          ...saveBtnStyle,
          opacity: title.trim() ? 1 : 0.5,
          cursor: title.trim() ? 'pointer' : 'not-allowed',
        }}>
          {isEdit ? 'Update Goal' : 'Add Goal'}
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SUB-COMPONENTS & STYLES
   ═══════════════════════════════════════════════════════════════ */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <span style={{
        display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slate,
        marginBottom: 4, fontFamily: FONTS.body, textTransform: 'uppercase',
        letterSpacing: '0.3px',
      }}>
        {label}
      </span>
      {children}
    </label>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '7px 10px', borderRadius: 8,
  border: `1px solid ${COLORS.border}`, fontSize: 12, fontFamily: FONTS.body,
  color: COLORS.navy, outline: 'none', boxSizing: 'border-box',
  background: COLORS.white,
};

const iconBtnStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  width: 28, height: 28, borderRadius: 6, border: `1px solid ${COLORS.border}`,
  background: COLORS.white, color: COLORS.slateLight, cursor: 'pointer',
};

const cancelBtnStyle: React.CSSProperties = {
  padding: '6px 16px', borderRadius: 6, border: `1px solid ${COLORS.border}`,
  background: COLORS.white, color: COLORS.slate, fontSize: 12, fontWeight: 600,
  cursor: 'pointer', fontFamily: FONTS.body,
};

const saveBtnStyle: React.CSSProperties = {
  padding: '6px 16px', borderRadius: 6, border: 'none',
  background: COLORS.blue, color: COLORS.white, fontSize: 12, fontWeight: 600,
  cursor: 'pointer', fontFamily: FONTS.body,
};
