import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient } from '@/config/cmPatients';

interface Props { patient: CMDemoPatient; }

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

function FieldGrid({ children }: { children: React.ReactNode }) {
  return <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '12px 24px' }}>{children}</div>;
}

function Field({ label, value, mono }: { label: string; value?: string; mono?: boolean }) {
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontSize: 13, color: COLORS.navy, fontFamily: mono ? 'monospace' : FONTS.body, fontWeight: 500 }}>
        {value || <span style={{ color: COLORS.slateLight, fontStyle: 'italic' }}>Not on file</span>}
      </div>
    </div>
  );
}

export function SectionDemographics({ patient }: Props) {
  const d = patient.demographics;

  return (
    <div>
      <SectionCard title="Member Identification" accent={COLORS.navy}>
        <FieldGrid>
          <Field label="Full Name" value={`${d.firstName} ${d.lastName}`} />
          <Field label="Member ID" value={d.memberId} mono />
          <Field label="Date of Birth" value={d.dob} />
          <Field label="Age" value={`${d.age} years`} />
          <Field label="Sex" value={d.sex} />
          <Field label="Primary Language" value={d.language} />
          <Field label="Interpreter Needed" value={d.interpreterNeeded ? 'Yes' : 'No'} />
          <Field label="Payer" value={d.payer} />
          <Field label="Plan" value={d.planName} />
          <Field label="Member Since" value={d.memberSince} />
        </FieldGrid>
      </SectionCard>

      <SectionCard title="Contact Information" accent={COLORS.primary}>
        <FieldGrid>
          <Field label="Primary Phone" value={d.phone} />
          <Field label="Alternate Phone" value={d.altPhone} />
          <Field label="Email" value={d.email} />
          <Field label="Street Address" value={d.address} />
          <Field label="City" value={d.city} />
          <Field label="State" value={d.state} />
          <Field label="ZIP Code" value={d.zip} />
          <Field label="County" value={d.county} />
        </FieldGrid>
      </SectionCard>

      <SectionCard title="Insurance &amp; Enrollment" accent="#0891b2">
        <FieldGrid>
          <Field label="Payer" value={d.payer} />
          <Field label="Plan Name" value={d.planName} />
          <Field label="Enrollment Date" value={d.memberSince} />
          <Field label="Primary Care Provider" value={d.pcp} />
          <Field label="PCP Organization" value={d.pcpOrg} />
          <Field label="PCP Phone" value={d.pcpPhone} />
        </FieldGrid>
      </SectionCard>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <SectionCard title="Emergency Contact" accent="#c08a20">
          <FieldGrid>
            <Field label="Name" value={d.emergencyContact} />
            <Field label="Phone" value={d.emergencyPhone} />
            <Field label="Relationship" value={d.emergencyRelationship} />
          </FieldGrid>
        </SectionCard>

        <SectionCard title="Legal &amp; Advance Directives" accent="#7c3aed">
          <FieldGrid>
            <Field label="Advance Directive on File" value={d.advanceDirective ? 'Yes ✓' : 'No'} />
            <Field label="Medical POA" value={d.medicalPowerOfAttorney} />
          </FieldGrid>
        </SectionCard>
      </div>
    </div>
  );
}
