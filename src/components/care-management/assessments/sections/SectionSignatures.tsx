import { useState } from 'react';
import { CheckCircle, AlertCircle, Shield, FileCheck } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';
import { getFullName } from '@/config/cmPatients';

interface Props {
  patient: CMDemoPatient;
  assessmentId?: string;
}

function SectionCard({ title, accent = COLORS.navy, children }: { title: string; accent?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, marginBottom: 16, overflow: 'hidden' }}>
      <div style={{ borderLeft: `4px solid ${accent}`, padding: '12px 16px', borderBottom: `1px solid ${COLORS.border}`, background: '#F8F9FC' }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{title}</span>
      </div>
      <div style={{ padding: '16px' }}>{children}</div>
    </div>
  );
}

const today = new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });

const CONSENT_ITEMS = [
  'I have been informed about my care management program and the services available to me.',
  'I consent to participate in care coordination and case management activities.',
  'I authorize my care coordinator to contact my care team members on my behalf.',
  'I understand that my health information may be shared with my care team for coordination purposes.',
  'I have had the opportunity to ask questions and have them answered to my satisfaction.',
  'I understand that I may withdraw from care management at any time without affecting my health benefits.',
];

const COORDINATOR_ATTESTATIONS = [
  'Member (or authorized representative) was present for this assessment.',
  'Consent and rights were explained; member verbalized understanding.',
  'All sections of this assessment were reviewed with the member.',
  'Care plan goals were mutually established with member participation.',
  'Member received a copy of the care plan upon request.',
  'This assessment was conducted in compliance with applicable state and federal regulations.',
];

export function SectionSignatures({ patient, assessmentId }: Props) {
  const fullName = getFullName(patient);

  // Member consent state
  const [memberConsent, setMemberConsent] = useState<Record<number, boolean>>(
    Object.fromEntries(CONSENT_ITEMS.map((_, i) => [i, false]))
  );
  const [memberPrintName, setMemberPrintName] = useState(fullName);
  const [memberRelationship, setMemberRelationship] = useState('Self');
  const [memberDate, setMemberDate] = useState(today);
  const [memberSigned, setMemberSigned] = useState(false);

  // Coordinator attestation state
  const [coordAttestations, setCoordAttestations] = useState<Record<number, boolean>>(
    Object.fromEntries(COORDINATOR_ATTESTATIONS.map((_, i) => [i, false]))
  );
  const [coordName, setCoordName] = useState('');
  const [coordCredential, setCoordCredential] = useState('');
  const [coordDate, setCoordDate] = useState(today);
  const [coordSigned, setCoordSigned] = useState(false);

  const allMemberConsents = Object.values(memberConsent).every(Boolean);
  const allCoordAttestations = Object.values(coordAttestations).every(Boolean);
  const assessmentComplete = memberSigned && coordSigned;

  const toggleConsent = (i: number) => setMemberConsent(prev => ({ ...prev, [i]: !prev[i] }));
  const toggleAttestation = (i: number) => setCoordAttestations(prev => ({ ...prev, [i]: !prev[i] }));

  return (
    <div>
      {/* Assessment Completion Banner */}
      {assessmentComplete ? (
        <div style={{
          background: '#d0f0ed', border: `2px solid ${COLORS.emerald}`, borderRadius: 8,
          padding: '14px 16px', marginBottom: 16,
          display: 'flex', gap: 10, alignItems: 'flex-start',
        }}>
          <CheckCircle style={{ width: 22, height: 22, color: COLORS.emerald, flexShrink: 0, marginTop: 1 }} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#065f46', fontFamily: FONTS.head, marginBottom: 2 }}>
              Assessment Signatures Complete
            </div>
            <div style={{ fontSize: 12, color: '#08776a', fontFamily: FONTS.body }}>
              Both member consent and coordinator attestation have been recorded. This assessment is ready for supervisor review and submission.
            </div>
          </div>
        </div>
      ) : (
        <div style={{
          background: '#fdf0cc', border: `1px solid ${COLORS.amber}`, borderRadius: 8,
          padding: '14px 16px', marginBottom: 16,
          display: 'flex', gap: 10, alignItems: 'flex-start',
        }}>
          <AlertCircle style={{ width: 20, height: 20, color: COLORS.amber, flexShrink: 0, marginTop: 1 }} />
          <div style={{ fontSize: 12, color: '#92400e', fontFamily: FONTS.body }}>
            <strong>Signatures Required:</strong> Both member consent and care coordinator attestation must be completed before this assessment can be submitted for review.
          </div>
        </div>
      )}

      {/* Assessment Summary Header */}
      <SectionCard title="Assessment Summary" accent={COLORS.navy}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { label: 'Assessment ID', value: assessmentId ?? 'ASMT-DRAFT', mono: true },
            { label: 'Member Name', value: fullName, mono: false },
            { label: 'Member ID', value: patient.demographics.memberId, mono: true },
            { label: 'Date of Birth', value: patient.demographics.dob, mono: true },
            { label: 'Assessment Type', value: 'Comprehensive CM Assessment', mono: false },
            { label: 'Assessment Date', value: today, mono: true },
            { label: 'Plan / Payer', value: patient.demographics.planName, mono: false },
            { label: 'Risk Tier', value: patient.riskProfile.tier, mono: false },
          ].map(item => (
            <div key={item.label}>
              <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 3 }}>
                {item.label}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.navy, fontFamily: item.mono ? 'monospace' : FONTS.body }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Member Consent & Signature */}
      <SectionCard title="Member Consent & Signature" accent={COLORS.emerald}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 14 }}>
          <Shield style={{ width: 18, height: 18, color: COLORS.emerald, flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 12, color: COLORS.slate, fontFamily: FONTS.body, lineHeight: 1.6 }}>
            Please review and acknowledge each item below. By signing, the member (or authorized representative) confirms understanding of and consent to the care management program.
            {patient.demographics.interpreterNeeded && (
              <span style={{ display: 'inline-block', marginLeft: 8, padding: '1px 8px', borderRadius: 10, background: '#ede9fe', color: '#6C2BD9', fontSize: 10, fontWeight: 700 }}>
                INTERPRETER REQUIRED — {patient.demographics.language}
              </span>
            )}
          </div>
        </div>

        {/* Consent items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          {CONSENT_ITEMS.map((item, i) => {
            const checked = memberConsent[i];
            return (
              <label key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px',
                borderRadius: 8, border: `1px solid ${checked ? COLORS.emerald : COLORS.border}`,
                background: checked ? '#e6f5f3' : COLORS.white, cursor: 'pointer', transition: 'all 0.15s',
              }}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => { toggleConsent(i); setMemberSigned(false); }}
                  style={{ accentColor: COLORS.emerald, cursor: 'pointer', flexShrink: 0, marginTop: 2 }}
                />
                <span style={{ fontSize: 12, fontFamily: FONTS.body, color: checked ? '#065f46' : COLORS.slate, fontWeight: checked ? 600 : 400, lineHeight: 1.5 }}>
                  {item}
                </span>
              </label>
            );
          })}
        </div>

        {/* Signature fields */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
          {[
            { label: 'Print Name', value: memberPrintName, setter: setMemberPrintName },
            { label: 'Relationship to Member', value: memberRelationship, setter: setMemberRelationship },
            { label: 'Date', value: memberDate, setter: setMemberDate },
          ].map(f => (
            <div key={f.label}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>
                {f.label}
              </label>
              <input
                type="text"
                value={f.value}
                onChange={e => { f.setter(e.target.value); setMemberSigned(false); }}
                style={{
                  width: '100%', padding: '8px 10px', fontSize: 13, fontFamily: FONTS.body,
                  border: `1px solid ${COLORS.border}`, borderRadius: 6, color: COLORS.navy,
                  background: COLORS.white, boxSizing: 'border-box', outline: 'none',
                }}
              />
            </div>
          ))}
        </div>

        {/* Signature capture area */}
        <div style={{
          height: 64, borderRadius: 8, border: `1.5px dashed ${COLORS.border}`,
          background: '#F8F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 12, position: 'relative', overflow: 'hidden',
        }}>
          {memberSigned ? (
            <div style={{ fontFamily: 'Georgia, serif', fontSize: 22, color: COLORS.navy, fontStyle: 'italic' }}>
              {memberPrintName}
            </div>
          ) : (
            <span style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
              Signature area — click "Record Consent" to capture
            </span>
          )}
        </div>

        <button
          onClick={() => { if (allMemberConsents && memberPrintName) setMemberSigned(true); }}
          disabled={!allMemberConsents || !memberPrintName}
          style={{
            padding: '8px 20px', borderRadius: 8, fontSize: 13, fontWeight: 600,
            fontFamily: FONTS.body, border: 'none',
            cursor: allMemberConsents && memberPrintName ? 'pointer' : 'not-allowed',
            background: allMemberConsents && memberPrintName ? COLORS.emerald : COLORS.border,
            color: COLORS.white, opacity: allMemberConsents && memberPrintName ? 1 : 0.6,
          }}
        >
          {memberSigned
            ? '✓ Consent Recorded'
            : allMemberConsents
            ? 'Record Member Consent'
            : `${CONSENT_ITEMS.filter((_, i) => !memberConsent[i]).length} item(s) remaining`}
        </button>
      </SectionCard>

      {/* Care Coordinator Attestation */}
      <SectionCard title="Care Coordinator Attestation" accent={COLORS.primary}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 14 }}>
          <FileCheck style={{ width: 18, height: 18, color: COLORS.primary, flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: 12, color: COLORS.slate, fontFamily: FONTS.body, lineHeight: 1.6 }}>
            As the care coordinator of record, I attest that this assessment was conducted in accordance with program standards and all documentation is complete and accurate to the best of my knowledge.
          </div>
        </div>

        {/* Attestation checkboxes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          {COORDINATOR_ATTESTATIONS.map((item, i) => {
            const checked = coordAttestations[i];
            return (
              <label key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px',
                borderRadius: 8, border: `1px solid ${checked ? COLORS.primary : COLORS.border}`,
                background: checked ? '#eff6ff' : COLORS.white, cursor: 'pointer', transition: 'all 0.15s',
              }}>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => { toggleAttestation(i); setCoordSigned(false); }}
                  style={{ accentColor: COLORS.primary, cursor: 'pointer', flexShrink: 0, marginTop: 2 }}
                />
                <span style={{ fontSize: 12, fontFamily: FONTS.body, color: checked ? '#1e40af' : COLORS.slate, fontWeight: checked ? 600 : 400, lineHeight: 1.5 }}>
                  {item}
                </span>
              </label>
            );
          })}
        </div>

        {/* Coordinator fields */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12, marginBottom: 12 }}>
          {[
            { label: 'Coordinator Name', value: coordName, setter: setCoordName, placeholder: 'Full name' },
            { label: 'Credentials', value: coordCredential, setter: setCoordCredential, placeholder: 'e.g. RN, CCM, LSW' },
            { label: 'Date', value: coordDate, setter: setCoordDate, placeholder: 'MM/DD/YYYY' },
          ].map(f => (
            <div key={f.label}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>
                {f.label}
              </label>
              <input
                type="text"
                value={f.value}
                onChange={e => { f.setter(e.target.value); setCoordSigned(false); }}
                placeholder={f.placeholder}
                style={{
                  width: '100%', padding: '8px 10px', fontSize: 13, fontFamily: FONTS.body,
                  border: `1px solid ${COLORS.border}`, borderRadius: 6, color: COLORS.navy,
                  background: COLORS.white, boxSizing: 'border-box', outline: 'none',
                }}
              />
            </div>
          ))}
        </div>

        {/* Coordinator signature area */}
        <div style={{
          height: 64, borderRadius: 8, border: `1.5px dashed ${COLORS.border}`,
          background: '#F8F9FC', display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 12,
        }}>
          {coordSigned ? (
            <div style={{ fontFamily: 'Georgia, serif', fontSize: 22, color: COLORS.primary, fontStyle: 'italic' }}>
              {coordName}{coordCredential ? `, ${coordCredential}` : ''}
            </div>
          ) : (
            <span style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
              Coordinator signature — click "Record Attestation" to capture
            </span>
          )}
        </div>

        <button
          onClick={() => { if (allCoordAttestations && coordName) setCoordSigned(true); }}
          disabled={!allCoordAttestations || !coordName}
          style={{
            padding: '8px 20px', borderRadius: 8, fontSize: 13, fontWeight: 600,
            fontFamily: FONTS.body, border: 'none',
            cursor: allCoordAttestations && coordName ? 'pointer' : 'not-allowed',
            background: allCoordAttestations && coordName ? COLORS.primary : COLORS.border,
            color: COLORS.white, opacity: allCoordAttestations && coordName ? 1 : 0.6,
          }}
        >
          {coordSigned
            ? '✓ Attestation Recorded'
            : allCoordAttestations
            ? 'Record Coordinator Attestation'
            : `${COORDINATOR_ATTESTATIONS.filter((_, i) => !coordAttestations[i]).length} item(s) remaining`}
        </button>
      </SectionCard>

      {/* Legal / Compliance Notice */}
      <div style={{
        padding: '12px 16px', borderRadius: 8, background: '#F8F9FC',
        border: `1px solid ${COLORS.border}`, fontSize: 11, color: COLORS.slateLight,
        fontFamily: FONTS.body, lineHeight: 1.6,
      }}>
        <strong style={{ color: COLORS.slate }}>Privacy Notice:</strong> This assessment and all associated health information is protected under HIPAA, 45 CFR Parts 160 and 164. This document is confidential and intended solely for authorized care team members. Unauthorized disclosure is strictly prohibited.
        {assessmentId && (
          <span style={{ display: 'block', marginTop: 6, fontFamily: 'monospace', color: COLORS.slateLight }}>
            Document Reference: {assessmentId} · {today}
          </span>
        )}
      </div>
    </div>
  );
}
