import { COLORS, FONTS } from '@/config/tokens';
import { TIER_COLORS } from '@/config/clinicalConstants';
import type { CMDemoPatient } from '@/config/cmPatients';
import { getInitials, getFullName } from '@/config/cmPatients';

interface CMPatientBannerProps {
  patient: CMDemoPatient;
  assessmentType?: string;
  assessmentId?: string;
  status?: string;
  onSaveDraft?: () => void;
  onSubmit?: () => void;
  /** 'assessment' | 'outreach' — determines which action buttons show */
  mode?: 'assessment' | 'outreach' | 'readonly';
  submitLabel?: string;
}

export function CMPatientBanner({
  patient,
  assessmentType,
  assessmentId,
  status = 'In Progress',
  onSaveDraft,
  onSubmit,
  mode = 'assessment',
  submitLabel,
}: CMPatientBannerProps) {
  const { demographics: d, riskProfile: r } = patient;
  const initials = getInitials(patient);
  const fullName = getFullName(patient);
  const tierCfg = TIER_COLORS[r.tier] ?? { bg: '#eef2f5', text: '#7b8fa0', label: r.tier };

  const statusColor = status === 'Completed'
    ? { bg: '#d0f0ed', text: '#086e62' }
    : status === 'Submitted'
      ? { bg: '#EFF6FF', text: '#151744' }
      : { bg: '#fdf0cc', text: '#c08a20' };

  return (
    <div style={{
      background: COLORS.white,
      border: `1px solid ${COLORS.border}`,
      borderRadius: 12,
      padding: '16px 20px',
      marginBottom: 16,
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      flexWrap: 'wrap',
    }}>
      {/* Avatar */}
      <div style={{
        width: 48, height: 48, borderRadius: 24,
        background: COLORS.navy, color: COLORS.white,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 16, fontWeight: 700, fontFamily: FONTS.head,
        flexShrink: 0,
      }}>
        {initials}
      </div>

      {/* Name + identity */}
      <div style={{ flex: 1, minWidth: 180 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
            {fullName}
          </span>
          <span style={{
            padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700,
            background: tierCfg.bg, color: tierCfg.text, fontFamily: FONTS.body,
          }}>
            {r.tier}
          </span>
          <span style={{
            padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700,
            background: statusColor.bg, color: statusColor.text, fontFamily: FONTS.body,
          }}>
            {status}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
            ID: <span style={{ fontFamily: 'monospace', color: COLORS.slate }}>{d.memberId}</span>
          </span>
          <span style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
            {d.age}y · {d.sex} · {d.language}
            {d.interpreterNeeded && (
              <span style={{ marginLeft: 6, padding: '1px 6px', borderRadius: 10, background: '#EFF6FF', color: '#1D4ED8', fontSize: 10, fontWeight: 700 }}>
                INTERPRETER
              </span>
            )}
          </span>
          <span style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
            DOB: {d.dob}
          </span>
        </div>
      </div>

      {/* Risk metrics */}
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', flexShrink: 0 }}>
        <RiskPill label="RAF" value={r.raf.toFixed(2)} color={r.raf >= 2.0 ? COLORS.rose : r.raf >= 1.5 ? COLORS.amber : COLORS.emerald} />
        <RiskPill label="LACE" value={String(r.lace)} color={r.lace >= 10 ? COLORS.rose : r.lace >= 5 ? COLORS.amber : COLORS.emerald} />
        <RiskPill label="CCI" value={String(r.charlson)} color={r.charlson >= 4 ? COLORS.rose : r.charlson >= 2 ? COLORS.amber : COLORS.emerald} />
      </div>

      {/* Assessment type / ID */}
      {(assessmentType || assessmentId) && (
        <div style={{ flexShrink: 0, textAlign: 'right', minWidth: 140 }}>
          {assessmentType && (
            <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.slate, fontFamily: FONTS.body }}>
              {assessmentType}
            </div>
          )}
          {assessmentId && (
            <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: 'monospace', marginTop: 2 }}>
              {assessmentId}
            </div>
          )}
        </div>
      )}

      {/* Action buttons */}
      {mode !== 'readonly' && (
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          {mode === 'assessment' && onSaveDraft && (
            <button
              onClick={onSaveDraft}
              style={{
                padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                fontFamily: FONTS.body, cursor: 'pointer',
                border: `1.5px solid ${COLORS.border}`,
                background: COLORS.white, color: COLORS.slate,
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = COLORS.primary; e.currentTarget.style.color = COLORS.primary; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.color = COLORS.slate; }}
            >
              Save Draft
            </button>
          )}
          {onSubmit && (
            <button
              onClick={onSubmit}
              style={{
                padding: '7px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                fontFamily: FONTS.body, cursor: 'pointer',
                border: 'none', background: COLORS.navy, color: COLORS.white,
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = COLORS.navyLight; }}
              onMouseLeave={e => { e.currentTarget.style.background = COLORS.navy; }}
            >
              {submitLabel ?? (mode === 'assessment' ? 'Submit Assessment' : 'Complete Outreach')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function RiskPill({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color, fontFamily: FONTS.head }}>
        {value}
      </div>
    </div>
  );
}
