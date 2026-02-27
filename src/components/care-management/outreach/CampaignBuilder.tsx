import { useState } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import CMModal, { modalBtnPrimary, modalBtnSecondary } from '../shared/CMModal';
import { CMTextInput, CMTextarea, CMSelect, CMMultiCheckbox, CMDateInput } from '../shared/CMFormField';
import { Target } from 'lucide-react';
import type { CMCampaign } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   CAMPAIGN BUILDER MODAL
   ═══════════════════════════════════════════════════════════════ */

interface Props {
  onSave: (campaign: CMCampaign) => void;
  onClose: () => void;
}

const CHANNEL_OPTIONS = ['Phone', 'SMS', 'Email', 'Mail'];
const SCHEDULE_OPTIONS = [
  { value: 'Daily', label: 'Daily' },
  { value: 'Weekly', label: 'Weekly' },
  { value: 'Bi-weekly', label: 'Bi-weekly' },
  { value: 'Monthly', label: 'Monthly' },
  { value: 'Within 48hrs', label: 'Within 48hrs' },
];

export default function CampaignBuilder({ onSave, onClose }: Props) {
  const [campaignName, setCampaignName] = useState('');
  const [criteria, setCriteria] = useState('');
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Static demo estimate
  const [estimatedMembers] = useState(() => Math.floor(Math.random() * 51) + 10);

  const isValid = campaignName.trim() !== '' && criteria.trim() !== ''
    && selectedChannels.length > 0 && selectedSchedule !== ''
    && startDate !== '' && endDate !== '';

  const handleSave = () => {
    if (!isValid) return;
    const campaign: CMCampaign = {
      id: `camp-new-${Date.now()}`,
      name: campaignName.trim(),
      targetCriteria: criteria.trim(),
      channels: selectedChannels,
      schedule: selectedSchedule,
      status: 'Active',
      memberCount: Math.floor(Math.random() * 50) + 10,
      responseRate: 0,
      startDate,
      endDate,
    };
    onSave(campaign);
  };

  return (
    <CMModal
      title="New Campaign"
      onClose={onClose}
      width={520}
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
            Create Campaign
          </button>
        </>
      }
    >
      <CMTextInput
        label="Campaign Name"
        value={campaignName}
        onChange={setCampaignName}
        placeholder="e.g., Q1 Diabetes Outreach"
      />

      <CMTextarea
        label="Target Criteria"
        value={criteria}
        onChange={setCriteria}
        placeholder="e.g., HbA1c > 8.0%, Risk: HIGH"
        rows={2}
      />

      <CMMultiCheckbox
        label="Channels"
        options={CHANNEL_OPTIONS}
        selected={selectedChannels}
        onChange={setSelectedChannels}
      />

      <CMSelect
        label="Schedule"
        value={selectedSchedule}
        onChange={setSelectedSchedule}
        options={SCHEDULE_OPTIONS}
      />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <CMDateInput
          label="Start Date"
          value={startDate}
          onChange={setStartDate}
        />
        <CMDateInput
          label="End Date"
          value={endDate}
          onChange={setEndDate}
        />
      </div>

      {/* Estimated members preview */}
      <div style={{
        marginTop: 8,
        padding: '12px 16px',
        borderRadius: 10,
        background: COLORS.bg,
        border: `1px solid ${COLORS.border}`,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}>
        <Target style={{ width: 16, height: 16, color: COLORS.blue }} />
        <div>
          <div style={{
            fontSize: 11, fontWeight: 700, color: COLORS.slateLight,
            textTransform: 'uppercase', letterSpacing: '0.3px', fontFamily: FONTS.body,
          }}>
            Estimated Members
          </div>
          <div style={{
            fontSize: 18, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head,
          }}>
            ~{estimatedMembers}
          </div>
        </div>
      </div>
    </CMModal>
  );
}
