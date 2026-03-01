import { useState } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import CMModal, { modalBtnPrimary, modalBtnSecondary } from '../shared/CMModal';
import { CMTextInput, CMTextarea, CMSelect, CMCheckbox } from '../shared/CMFormField';
import type { CMReferral } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   REFERRAL FORM — modal to create a new referral
   ═══════════════════════════════════════════════════════════════ */
interface Props {
  onSave: (referral: CMReferral) => void;
  onClose: () => void;
}

const REFERRAL_TYPE_OPTIONS = [
  { value: 'Specialist', label: 'Specialist' },
  { value: 'Behavioral Health', label: 'Behavioral Health' },
  { value: 'Community Resource', label: 'Community Resource' },
  { value: 'DME', label: 'DME' },
];

const URGENCY_OPTIONS = [
  { value: 'Low', label: 'Routine' },
  { value: 'Medium', label: 'Medium' },
  { value: 'High', label: 'Urgent' },
  { value: 'Critical', label: 'Emergent' },
];

export default function ReferralForm({ onSave, onClose }: Props) {
  const [referralType, setReferralType] = useState<string>('');
  const [referringProvider, setReferringProvider] = useState('Diana Reyes, RN, CCM');
  const [receivingProvider, setReceivingProvider] = useState('');
  const [reason, setReason] = useState('');
  const [urgency, setUrgency] = useState<string>('');
  const [authRequired, setAuthRequired] = useState(false);

  const canSave = referralType && receivingProvider.trim() && reason.trim() && urgency;

  const handleSave = () => {
    if (!canSave) return;

    const referral: CMReferral = {
      id: `ref-new-${Date.now()}`,
      patientId: '',
      referralType: referralType as CMReferral['referralType'],
      referringProvider,
      receivingProvider: receivingProvider.trim(),
      reason: reason.trim(),
      urgency: urgency as CMReferral['urgency'],
      status: 'Pending',
      createdDate: '02/27/2026',
      lastUpdated: '02/27/2026',
      linkedCarePlanId: '',
      linkedAssessmentTrigger: '',
    };

    onSave(referral);
  };

  return (
    <CMModal
      title="New Referral"
      onClose={onClose}
      width={520}
      footer={
        <>
          <button onClick={onClose} style={modalBtnSecondary}>Cancel</button>
          <button
            onClick={handleSave}
            disabled={!canSave}
            style={{
              ...modalBtnPrimary,
              opacity: canSave ? 1 : 0.5,
              cursor: canSave ? 'pointer' : 'not-allowed',
            }}
          >
            Create Referral
          </button>
        </>
      }
    >
      <div style={{ fontFamily: FONTS.body }}>
        {/* Referral Type */}
        <CMSelect
          label="Referral Type"
          value={referralType}
          onChange={setReferralType}
          options={REFERRAL_TYPE_OPTIONS}
        />

        {/* Referring Provider */}
        <CMTextInput
          label="Referring Provider"
          value={referringProvider}
          onChange={setReferringProvider}
          placeholder="Enter referring provider name"
        />

        {/* Receiving Provider */}
        <CMTextInput
          label="Receiving Provider"
          value={receivingProvider}
          onChange={setReceivingProvider}
          placeholder="Enter receiving provider or facility"
        />

        {/* Reason */}
        <CMTextarea
          label="Reason"
          value={reason}
          onChange={setReason}
          placeholder="Describe the reason for this referral..."
          rows={3}
        />

        {/* Urgency */}
        <CMSelect
          label="Urgency"
          value={urgency}
          onChange={setUrgency}
          options={URGENCY_OPTIONS}
        />

        {/* Auth Required */}
        <div style={{
          marginTop: 8, padding: '10px 12px', borderRadius: 8,
          background: COLORS.bg, border: `1px solid ${COLORS.borderLight}`,
        }}>
          <CMCheckbox
            label="Prior Authorization Required"
            checked={authRequired}
            onChange={setAuthRequired}
          />
          {authRequired && (
            <div style={{
              marginTop: 4, marginLeft: 24, fontSize: 11,
              color: COLORS.amber, fontWeight: 600,
            }}>
              Auth request will be generated upon submission
            </div>
          )}
        </div>

        {/* Preview summary */}
        {canSave && (
          <div style={{
            marginTop: 16, padding: 12, borderRadius: 8,
            background: '#e6f5f3', border: '1px solid #a3e8e0',
          }}>
            <div style={{
              fontSize: 10, fontWeight: 700, color: '#166534',
              textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 6,
            }}>
              Referral Preview
            </div>
            <div style={{ fontSize: 12, color: COLORS.navy, lineHeight: 1.6 }}>
              <strong>{referralType}</strong> referral to{' '}
              <strong>{receivingProvider}</strong>
              <br />
              Urgency: <strong>{URGENCY_OPTIONS.find(o => o.value === urgency)?.label}</strong>
              {authRequired && (
                <span style={{ color: COLORS.amber, fontWeight: 600 }}> &mdash; Auth Required</span>
              )}
            </div>
          </div>
        )}
      </div>
    </CMModal>
  );
}
