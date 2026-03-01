import { User, Phone, Calendar, AlertTriangle } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { RiskBadge } from './CMStatusBadge';
import type { Patient } from '@/config/patientData';
import type { PatientCMData } from '@/config/careManagementData';

interface Props {
  patient: Patient;
  cmData?: PatientCMData;
  onBack: () => void;
}

export default function CMMemberContextHeader({ patient, cmData, onBack }: Props) {
  const activeConds = patient.conditions.filter(c => c.status === 'Active');
  const recentOutreach = cmData?.outreach?.[0];
  const openGaps = patient.careGaps?.filter(g => g.status === 'Open').length ?? 0;
  const activePlans = cmData?.carePlans?.filter(cp => cp.status === 'Active').length ?? 0;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16,
      background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`,
      padding: '12px 16px', flexWrap: 'wrap',
    }}>
      <button onClick={onBack} style={{
        border: 'none', background: '#f0f4fa', borderRadius: 6, padding: 6,
        cursor: 'pointer', display: 'flex', alignItems: 'center',
      }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2c3e50" strokeWidth="2">
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </button>

      <div style={{ width: 34, height: 34, borderRadius: 17, background: '#d4e8f5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <User style={{ width: 16, height: 16, color: '#045c8c' }} />
      </div>

      <div style={{ flex: 1, minWidth: 180 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
          {patient.firstName} {patient.lastName}
        </div>
        <div style={{ fontSize: 10, color: COLORS.slateLight }}>
          {patient.age}{patient.gender === 'Female' ? 'F' : 'M'} · MRN {patient.mrn} · PCP: {patient.pcp}
        </div>
      </div>

      <RiskBadge level={patient.riskLevel} />

      {/* Conditions */}
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {activeConds.slice(0, 3).map(c => (
          <span key={c.name} style={{
            padding: '2px 8px', borderRadius: 20, background: '#eef2f5',
            color: COLORS.slate, fontSize: 10, fontWeight: 600, whiteSpace: 'nowrap',
          }}>
            {c.name}
          </span>
        ))}
        {activeConds.length > 3 && (
          <span style={{ padding: '2px 6px', fontSize: 10, color: COLORS.slateLight, fontWeight: 600 }}>
            +{activeConds.length - 3}
          </span>
        )}
      </div>

      {/* Quick stats */}
      <div style={{ display: 'flex', gap: 12, flexShrink: 0 }}>
        {activePlans > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Calendar style={{ width: 11, height: 11, color: '#045c8c' }} />
            <span style={{ fontSize: 10, fontWeight: 600, color: COLORS.slate }}>{activePlans} plan{activePlans > 1 ? 's' : ''}</span>
          </div>
        )}
        {recentOutreach && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Phone style={{ width: 11, height: 11, color: '#0a8a7a' }} />
            <span style={{ fontSize: 10, fontWeight: 600, color: COLORS.slate }}>Last: {recentOutreach.date}</span>
          </div>
        )}
        {openGaps > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <AlertTriangle style={{ width: 11, height: 11, color: '#f0a530' }} />
            <span style={{ fontSize: 10, fontWeight: 600, color: '#f0a530' }}>{openGaps} gap{openGaps > 1 ? 's' : ''}</span>
          </div>
        )}
      </div>
    </div>
  );
}
