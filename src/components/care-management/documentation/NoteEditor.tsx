import { useState, useMemo } from 'react';
import {
  ClipboardCheck, Repeat, Users, ArrowRightLeft,
  AlertTriangle, LogOut, Sparkles,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import CMModal, { modalBtnPrimary, modalBtnSecondary } from '../shared/CMModal';
import { CMSelect } from '../shared/CMFormField';
import { NOTE_TEMPLATES } from '@/config/noteTemplates';
import type { NoteTemplate } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   PROPS
   ═══════════════════════════════════════════════════════════════ */
interface NoteEditorProps {
  patientId: string;
  patientData: {
    conditions: string[];
    medications?: string[];
    riskLevel: string;
    pcp: string;
    recentVisits?: string[];
  };
  onSave: (note: {
    noteType: string;
    template: string;
    content: string;
    sections: Record<string, string>;
  }) => void;
  onClose: () => void;
}

/* ═══════════════════════════════════════════════════════════════
   TEMPLATE ICON MAPPING
   ═══════════════════════════════════════════════════════════════ */
const TEMPLATE_ICON_MAP: Record<string, typeof ClipboardCheck> = {
  'initial-assessment': ClipboardCheck,
  'follow-up': Repeat,
  'care-coordination': Users,
  'transition': ArrowRightLeft,
  'crisis': AlertTriangle,
  'discharge': LogOut,
};

/* ═══════════════════════════════════════════════════════════════
   NOTE TYPE FROM TEMPLATE ID
   ═══════════════════════════════════════════════════════════════ */
const TEMPLATE_NOTE_TYPE: Record<string, string> = {
  'initial-assessment': 'Assessment Summary',
  'follow-up': 'Progress Note',
  'care-coordination': 'Care Coordination Note',
  'transition': 'Progress Note',
  'crisis': 'Crisis Intervention',
  'discharge': 'CM Discharge',
};

/* ═══════════════════════════════════════════════════════════════
   STYLES
   ═══════════════════════════════════════════════════════════════ */
const sectionHeadingStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: 4,
};

const sectionLabelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  color: COLORS.slate,
  textTransform: 'uppercase',
  letterSpacing: '0.3px',
  fontFamily: FONTS.body,
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  padding: '7px 10px',
  borderRadius: 8,
  border: `1px solid ${COLORS.border}`,
  fontSize: 12,
  fontFamily: FONTS.body,
  color: COLORS.navy,
  outline: 'none',
  boxSizing: 'border-box',
  background: COLORS.white,
  resize: 'vertical',
  minHeight: 80,
  lineHeight: 1.6,
};

const autoPopulateBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 3,
  padding: '2px 8px',
  borderRadius: 6,
  border: `1px solid ${COLORS.border}`,
  background: COLORS.borderLight,
  color: COLORS.blue,
  fontSize: 10,
  fontWeight: 600,
  fontFamily: FONTS.body,
  cursor: 'pointer',
  transition: 'all 0.15s',
};

const authorFieldStyle: React.CSSProperties = {
  padding: '7px 10px',
  borderRadius: 8,
  border: `1px solid ${COLORS.border}`,
  fontSize: 12,
  fontFamily: FONTS.body,
  color: COLORS.slateLight,
  background: COLORS.borderLight,
  width: '100%',
  boxSizing: 'border-box',
};

/* ═══════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default function NoteEditor({ patientId, patientData, onSave, onClose }: NoteEditorProps) {
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [sectionValues, setSectionValues] = useState<Record<string, string>>({});

  /* Derive the selected template object */
  const selectedTemplate: NoteTemplate | null = useMemo(
    () => NOTE_TEMPLATES.find(t => t.id === selectedTemplateId) ?? null,
    [selectedTemplateId],
  );

  /* Template selector options */
  const templateOptions = useMemo(
    () => NOTE_TEMPLATES.map(t => ({ value: t.id, label: t.name })),
    [],
  );

  /* Reset section values when template changes */
  const handleTemplateChange = (id: string) => {
    setSelectedTemplateId(id);
    setSectionValues({});
  };

  /* Update a single section value */
  const updateSection = (heading: string, value: string) => {
    setSectionValues(prev => ({ ...prev, [heading]: value }));
  };

  /* Auto-populate logic */
  const autoPopulate = (field: string, heading: string) => {
    let text = '';
    switch (field) {
      case 'conditions':
        text = patientData.conditions.join(', ');
        break;
      case 'medications':
        text = patientData.medications
          ? patientData.medications.join(', ')
          : 'Metformin 500mg, Lisinopril 10mg, Atorvastatin 20mg (adherence: good)';
        break;
      case 'riskLevel':
        text = `Risk Level: ${patientData.riskLevel}. Multi-chronic complexity noted.`;
        break;
      case 'pcp':
        text = `PCP: ${patientData.pcp}. Coordinated with PCP office on referral and follow-up.`;
        break;
      case 'recentVisits':
        text = patientData.recentVisits && patientData.recentVisits.length > 0
          ? patientData.recentVisits.join(', ')
          : 'No recent facility visits documented.';
        break;
      default:
        break;
    }
    if (text) updateSection(heading, text);
  };

  /* Save handler */
  const handleSave = () => {
    if (!selectedTemplate) return;
    const contentParts = selectedTemplate.sections.map(s => {
      const val = sectionValues[s.heading] ?? '';
      return `[${s.heading}]\n${val}`;
    });
    onSave({
      noteType: TEMPLATE_NOTE_TYPE[selectedTemplate.id] ?? 'Progress Note',
      template: selectedTemplate.id,
      content: contentParts.join('\n\n'),
      sections: { ...sectionValues },
    });
  };

  /* Determine if save is possible */
  const canSave = selectedTemplate !== null &&
    selectedTemplate.sections.some(s => (sectionValues[s.heading] ?? '').trim().length > 0);

  /* Get icon for the selected template */
  const TemplateIcon = selectedTemplate ? (TEMPLATE_ICON_MAP[selectedTemplate.id] ?? ClipboardCheck) : null;

  /* ── Render ── */
  return (
    <CMModal
      title="Add Note"
      onClose={onClose}
      width={600}
      footer={
        <>
          <button style={modalBtnSecondary} onClick={onClose}>Cancel</button>
          <button
            style={{
              ...modalBtnPrimary,
              opacity: canSave ? 1 : 0.5,
              cursor: canSave ? 'pointer' : 'not-allowed',
            }}
            onClick={handleSave}
            disabled={!canSave}
          >
            Save Note
          </button>
        </>
      }
    >
      {/* Template selector */}
      <CMSelect
        label="Note Template"
        value={selectedTemplateId}
        onChange={handleTemplateChange}
        options={templateOptions}
      />

      {/* Selected template header */}
      {selectedTemplate && TemplateIcon && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
          background: COLORS.borderLight, borderRadius: 8, marginBottom: 16,
        }}>
          <TemplateIcon style={{ width: 14, height: 14, color: COLORS.blue }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
            {selectedTemplate.name}
          </span>
          <span style={{ fontSize: 11, color: COLORS.slateLight, marginLeft: 4 }}>
            {selectedTemplate.category}
          </span>
        </div>
      )}

      {/* Template sections */}
      {selectedTemplate && selectedTemplate.sections.map(section => (
        <div key={section.heading} style={{ marginBottom: 14 }}>
          <div style={sectionHeadingStyle}>
            <span style={sectionLabelStyle}>{section.heading}</span>
            {section.autoPopulateField && (
              <button
                style={autoPopulateBtnStyle}
                onClick={() => autoPopulate(section.autoPopulateField!, section.heading)}
                title="Auto-populate from patient data"
              >
                <Sparkles style={{ width: 10, height: 10 }} />
                Auto-populate
              </button>
            )}
          </div>
          <textarea
            value={sectionValues[section.heading] ?? ''}
            onChange={e => updateSection(section.heading, e.target.value)}
            placeholder={section.placeholder}
            rows={3}
            style={textareaStyle}
          />
        </div>
      ))}

      {/* Author field (read-only, hardcoded for demo) */}
      <div style={{ marginBottom: 4 }}>
        <span style={sectionLabelStyle}>Author</span>
        <div style={{ ...authorFieldStyle, marginTop: 4 }}>Diana Reyes, RN, CCM</div>
      </div>

      {/* Empty state */}
      {!selectedTemplate && (
        <div style={{
          padding: 32, textAlign: 'center', color: COLORS.slateLight,
          fontSize: 13, fontFamily: FONTS.body,
        }}>
          Select a template above to begin documenting.
        </div>
      )}
    </CMModal>
  );
}
