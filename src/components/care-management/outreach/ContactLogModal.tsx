import { useState } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import CMModal, { modalBtnPrimary, modalBtnSecondary } from '../shared/CMModal';
import { CMSelect, CMTextarea, CMCheckbox } from '../shared/CMFormField';
import type { CMOutreachRecord } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   CONTACT LOG MODAL
   ═══════════════════════════════════════════════════════════════ */

interface Props {
  patientName: string;
  onSave: (record: Omit<CMOutreachRecord, 'patientId'>) => void;
  onClose: () => void;
}

const CHANNEL_OPTIONS = [
  { value: 'Phone', label: 'Phone' },
  { value: 'SMS', label: 'SMS' },
  { value: 'Email', label: 'Email' },
  { value: 'Mail', label: 'Mail' },
];

const DIRECTION_OPTIONS = [
  { value: 'Outbound', label: 'Outbound' },
  { value: 'Inbound', label: 'Inbound' },
];

const OUTCOME_OPTIONS = [
  { value: 'Reached - Discussed', label: 'Reached - Discussed' },
  { value: 'Reached - Left Message', label: 'Reached - Left Message' },
  { value: 'Voicemail', label: 'Voicemail' },
  { value: 'No Answer', label: 'No Answer' },
  { value: 'Wrong Number', label: 'Wrong Number' },
  { value: 'Email Delivered', label: 'Email Delivered' },
  { value: 'Mail Sent', label: 'Mail Sent' },
];

export default function ContactLogModal({ patientName, onSave, onClose }: Props) {
  const [channel, setChannel] = useState('');
  const [direction, setDirection] = useState('');
  const [outcome, setOutcome] = useState('');
  const [summary, setSummary] = useState('');
  const [closedLoop, setClosedLoop] = useState(false);

  const isValid = channel !== '' && direction !== '' && outcome !== '';

  const handleSave = () => {
    if (!isValid) return;
    const record: Omit<CMOutreachRecord, 'patientId'> = {
      id: `out-new-${Date.now()}`,
      date: '02/27/2026',
      channel: channel as CMOutreachRecord['channel'],
      direction: direction as CMOutreachRecord['direction'],
      outcome,
      performedBy: 'Diana Reyes',
      summary: summary.trim(),
      closedLoop,
      followUpDate: '',
    };
    onSave(record);
  };

  return (
    <CMModal
      title={`Log Contact -- ${patientName}`}
      onClose={onClose}
      width={480}
      footer={
        <>
          <button onClick={onClose} style={modalBtnSecondary}>Cancel</button>
          <button
            onClick={handleSave}
            disabled={!isValid}
            style={{
              ...modalBtnPrimary,
              opacity: isValid ? 1 : 0.5,
              cursor: isValid ? 'pointer' : 'not-allowed',
            }}
          >
            Save Contact
          </button>
        </>
      }
    >
      <div style={{
        fontSize: 11, fontWeight: 600, color: COLORS.slateLight,
        marginBottom: 14, fontFamily: FONTS.body,
      }}>
        Recording contact for <span style={{ color: COLORS.navy, fontWeight: 700 }}>{patientName}</span>
      </div>

      <CMSelect label="Channel" value={channel} onChange={setChannel} options={CHANNEL_OPTIONS} />
      <CMSelect label="Direction" value={direction} onChange={setDirection} options={DIRECTION_OPTIONS} />
      <CMSelect label="Outcome" value={outcome} onChange={setOutcome} options={OUTCOME_OPTIONS} />

      <CMTextarea
        label="Summary"
        value={summary}
        onChange={setSummary}
        placeholder="Brief description of the contact..."
        rows={3}
      />

      <CMCheckbox
        label="Mark as closed loop"
        checked={closedLoop}
        onChange={setClosedLoop}
      />
    </CMModal>
  );
}
