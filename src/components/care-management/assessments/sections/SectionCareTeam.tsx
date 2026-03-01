import { useState } from 'react';
import { Phone, Plus, Mail, Building2, Clock } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import type { CMDemoPatient, CMCareTeamMember } from '@/config/cmPatients';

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

const ROLE_ACCENT: Record<string, { bg: string; text: string }> = {
  'PCP':                { bg: '#d4e8f5', text: '#032d4a' },
  'Cardiologist':       { bg: '#fde0dc', text: '#c43a2e' },
  'Care Coordinator':   { bg: '#d0f0ed', text: '#086e62' },
  'Psychiatrist':       { bg: '#ede9fe', text: '#6C2BD9' },
  'Nephrologist':       { bg: '#cffafe', text: '#0e7490' },
  'Pharmacist':         { bg: '#fdf0cc', text: '#c08a20' },
  'Pulmonologist':      { bg: '#e0f2fe', text: '#0369a1' },
  'Endocrinologist':    { bg: '#fce7f3', text: '#9d174d' },
  'Social Worker':      { bg: '#ecfdf5', text: '#065f46' },
  'Oncologist':         { bg: '#fde0dc', text: '#c43a2e' },
  'Hematologist':       { bg: '#ede9fe', text: '#4C1D95' },
  'Hospitalist':        { bg: '#eef2f5', text: '#2c3e50' },
  'Default':            { bg: '#eef2f5', text: '#7b8fa0' },
};

function getRoleColors(role: string) {
  return ROLE_ACCENT[role] ?? ROLE_ACCENT['Default'];
}

function RoleAvatar({ role, name }: { role: string; name: string }) {
  const colors = getRoleColors(role);
  const initials = name
    .split(' ')
    .filter(w => w.match(/^[A-Z]/))
    .slice(0, 2)
    .map(w => w[0])
    .join('');
  return (
    <div style={{
      width: 38, height: 38, borderRadius: 19, flexShrink: 0,
      background: colors.bg, color: colors.text,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 12, fontWeight: 700, fontFamily: FONTS.head,
    }}>
      {initials || role[0]}
    </div>
  );
}

export function SectionCareTeam({ patient }: Props) {
  const [careTeam, setCareTeam] = useState<CMCareTeamMember[]>(patient.careTeam);
  const [showAdd, setShowAdd] = useState(false);
  const [newMember, setNewMember] = useState<Partial<CMCareTeamMember>>({
    role: '', name: '', organization: '', phone: '', specialty: '', lastContact: '',
  });

  const handleAdd = () => {
    if (!newMember.role || !newMember.name) return;
    setCareTeam(prev => [...prev, {
      role: newMember.role!,
      name: newMember.name!,
      organization: newMember.organization ?? '',
      phone: newMember.phone ?? '',
      specialty: newMember.specialty,
      lastContact: newMember.lastContact ?? new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }),
    }]);
    setNewMember({ role: '', name: '', organization: '', phone: '', specialty: '', lastContact: '' });
    setShowAdd(false);
  };

  const handleRemove = (idx: number) => {
    setCareTeam(prev => prev.filter((_, i) => i !== idx));
  };

  return (
    <div>
      {/* Summary KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { label: 'Care Team Members', value: careTeam.length, color: COLORS.primary },
          { label: 'Unique Organizations', value: new Set(careTeam.map(m => m.organization)).size, color: COLORS.navy },
          { label: 'Contacted This Month', value: careTeam.filter(m => m.lastContact?.includes('2026')).length, color: COLORS.emerald },
        ].map(kpi => (
          <div key={kpi.label} style={{ background: COLORS.white, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>{kpi.label}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: kpi.color, fontFamily: FONTS.head }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Care Team Cards */}
      <SectionCard title="Care Team Members" accent={COLORS.primary}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {careTeam.map((member, idx) => {
            const rc = getRoleColors(member.role);
            return (
              <div
                key={idx}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 14,
                  padding: '14px 16px', borderRadius: 10,
                  border: `1px solid ${COLORS.border}`, background: COLORS.white,
                  position: 'relative',
                }}
              >
                <RoleAvatar role={member.role} name={member.name} />

                <div style={{ flex: 1 }}>
                  {/* Name + role */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
                      {member.name}
                    </span>
                    <span style={{
                      padding: '1px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                      background: rc.bg, color: rc.text, fontFamily: FONTS.body,
                    }}>
                      {member.role}
                    </span>
                    {member.specialty && (
                      <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>
                        · {member.specialty}
                      </span>
                    )}
                  </div>

                  {/* Details row */}
                  <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: COLORS.slate, fontFamily: FONTS.body }}>
                      <Building2 style={{ width: 12, height: 12, color: COLORS.slateLight }} />
                      {member.organization}
                    </span>
                    {member.phone && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: COLORS.primary, fontFamily: 'monospace' }}>
                        <Phone style={{ width: 12, height: 12, color: COLORS.primary }} />
                        {member.phone}
                      </span>
                    )}
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
                      <Clock style={{ width: 12, height: 12 }} />
                      Last contact: <span style={{ fontFamily: 'monospace', color: COLORS.slate, marginLeft: 3 }}>{member.lastContact}</span>
                    </span>
                  </div>
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button
                    title={`Call ${member.name}`}
                    style={{
                      width: 30, height: 30, borderRadius: 8, border: `1px solid ${COLORS.border}`,
                      background: COLORS.white, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <Phone style={{ width: 14, height: 14, color: COLORS.primary }} />
                  </button>
                  <button
                    title="Send message"
                    style={{
                      width: 30, height: 30, borderRadius: 8, border: `1px solid ${COLORS.border}`,
                      background: COLORS.white, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <Mail style={{ width: 14, height: 14, color: COLORS.slateLight }} />
                  </button>
                  <button
                    onClick={() => handleRemove(idx)}
                    title="Remove from care team"
                    style={{
                      width: 30, height: 30, borderRadius: 8, border: `1px solid ${COLORS.border}`,
                      background: COLORS.white, display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', fontSize: 14, color: COLORS.rose,
                    }}
                  >
                    ×
                  </button>
                </div>
              </div>
            );
          })}

          {/* Add member toggle */}
          {!showAdd ? (
            <button
              onClick={() => setShowAdd(true)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
                borderRadius: 10, border: `1.5px dashed ${COLORS.border}`,
                background: 'transparent', color: COLORS.primary, fontSize: 13,
                fontWeight: 600, fontFamily: FONTS.body, cursor: 'pointer', width: '100%',
              }}
            >
              <Plus style={{ width: 16, height: 16 }} />
              Add Care Team Member
            </button>
          ) : (
            <div style={{ padding: '14px 16px', borderRadius: 10, border: `1px solid ${COLORS.primary}`, background: '#F8F9FC' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 12 }}>
                Add New Care Team Member
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
                {[
                  { key: 'role', label: 'Role *', placeholder: 'e.g. Cardiologist' },
                  { key: 'name', label: 'Name *', placeholder: 'e.g. Dr. Jane Smith, MD' },
                  { key: 'organization', label: 'Organization', placeholder: 'Hospital / Practice' },
                  { key: 'phone', label: 'Phone', placeholder: '(555) 000-0000' },
                  { key: 'specialty', label: 'Specialty', placeholder: 'e.g. Heart Failure' },
                  { key: 'lastContact', label: 'Last Contact Date', placeholder: 'MM/DD/YYYY' },
                ].map(f => (
                  <div key={f.key}>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>
                      {f.label}
                    </label>
                    <input
                      type="text"
                      value={(newMember as Record<string, string>)[f.key] ?? ''}
                      onChange={e => setNewMember(prev => ({ ...prev, [f.key]: e.target.value }))}
                      placeholder={f.placeholder}
                      style={{
                        width: '100%', padding: '7px 10px', fontSize: 12, fontFamily: FONTS.body,
                        border: `1px solid ${COLORS.border}`, borderRadius: 6, color: COLORS.navy,
                        background: COLORS.white, boxSizing: 'border-box', outline: 'none',
                      }}
                    />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button
                  onClick={handleAdd}
                  disabled={!newMember.role || !newMember.name}
                  style={{
                    padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                    fontFamily: FONTS.body, cursor: newMember.role && newMember.name ? 'pointer' : 'not-allowed',
                    border: 'none', background: newMember.role && newMember.name ? COLORS.navy : COLORS.border,
                    color: COLORS.white,
                  }}
                >
                  Add Member
                </button>
                <button
                  onClick={() => setShowAdd(false)}
                  style={{
                    padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                    fontFamily: FONTS.body, cursor: 'pointer',
                    border: `1px solid ${COLORS.border}`, background: COLORS.white, color: COLORS.slate,
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </SectionCard>

      {/* Coordination Note */}
      <SectionCard title="Care Coordination Notes" accent={COLORS.navy}>
        <div style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, marginBottom: 8 }}>
          Document care team communications and coordination activities.
        </div>
        <textarea
          rows={3}
          defaultValue={`Coordinated with ${patient.careTeam[0]?.name ?? 'PCP'} on ${patient.riskProfile.lastDischarge ? `post-discharge plan following ${patient.riskProfile.lastDischarge} admission` : 'ongoing management'}. Care team huddle scheduled.`}
          style={{
            width: '100%', padding: '10px 12px', fontSize: 12, fontFamily: FONTS.body,
            border: `1px solid ${COLORS.border}`, borderRadius: 8, resize: 'vertical',
            color: COLORS.navy, background: COLORS.white, boxSizing: 'border-box', outline: 'none',
          }}
        />
      </SectionCard>
    </div>
  );
}
