import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { OUTREACH_SECTIONS } from '@/config/clinicalConstants';
import type { CMDemoPatient } from '@/config/cmPatients';
import { getFullName } from '@/config/cmPatients';
import { CMPatientBanner } from '../shared/CMPatientBanner';
import { CMTopBarSectionNav } from '../shared/CMTopBarSectionNav';
import CMToastContainer from '../shared/CMToast';
import { useToast } from '@/context/ToastContext';

import { SectionActiveCall }      from './sections/SectionActiveCall';
import { SectionMemberSnapshot }  from './sections/SectionMemberSnapshot';
import { SectionTCCChecklist }    from './sections/SectionTCCChecklist';
import { SectionCallScript }      from './sections/SectionCallScript';
import { SectionDocumentation }   from './sections/SectionDocumentation';
import { SectionContactHistory }  from './sections/SectionContactHistory';
import { SectionCareGaps }        from './sections/SectionCareGaps';
import { SectionActionsReferrals }from './sections/SectionActionsReferrals';
import { SectionFollowUp }        from './sections/SectionFollowUp';

export type CallState = 'idle' | 'active' | 'hold' | 'ended';

interface OutreachDetailProps {
  patient: CMDemoPatient;
  onBack: () => void;
}

export function OutreachDetail({ patient, onBack }: OutreachDetailProps) {
  const [activeSection, setActiveSection] = useState(1);
  const [completedSections, setCompletedSections] = useState<Set<number>>(new Set([1]));
  const [callState, setCallState] = useState<CallState>('idle');
  const [callDuration, setCallDuration] = useState(0);
  const { addToast } = useToast();

  function showToast(message: string, type: 'success' | 'info' = 'success') {
    addToast(message, type);
  }

  function handleNavigate(id: number) {
    setCompletedSections(prev => new Set([...prev, activeSection]));
    setActiveSection(id);
  }

  function handleNext() {
    const next = activeSection + 1;
    if (next <= OUTREACH_SECTIONS.length) {
      setCompletedSections(prev => new Set([...prev, activeSection]));
      setActiveSection(next);
    }
  }

  function handlePrev() {
    if (activeSection > 1) setActiveSection(activeSection - 1);
  }

  function handleCompleteOutreach() {
    const allDone = completedSections.size >= OUTREACH_SECTIONS.length;
    if (!allDone) {
      showToast(`Complete all ${OUTREACH_SECTIONS.length} sections before closing`, 'info');
      return;
    }
    showToast('Outreach contact completed and documented', 'success');
    setTimeout(() => onBack(), 1500);
  }

  const accentColor = OUTREACH_SECTIONS.find(s => s.id === activeSection)?.accent ?? COLORS.navy;

  function renderSection() {
    switch (activeSection) {
      case 1: return <SectionActiveCall patient={patient} callState={callState} setCallState={setCallState} callDuration={callDuration} setCallDuration={setCallDuration} />;
      case 2: return <SectionMemberSnapshot patient={patient} />;
      case 3: return <SectionTCCChecklist patient={patient} />;
      case 4: return <SectionCallScript patient={patient} callState={callState} />;
      case 5: return <SectionDocumentation patient={patient} callState={callState} callDuration={callDuration} />;
      case 6: return <SectionContactHistory patient={patient} />;
      case 7: return <SectionCareGaps patient={patient} />;
      case 8: return <SectionActionsReferrals patient={patient} />;
      case 9: return <SectionFollowUp patient={patient} onComplete={handleCompleteOutreach} />;
      default: return null;
    }
  }

  return (
    <div style={{ padding: '0 0 40px 0' }}>
      {/* Back link */}
      <button
        onClick={onBack}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 13, fontWeight: 600, color: COLORS.primary,
          fontFamily: FONTS.body, marginBottom: 14, padding: 0,
        }}
        onMouseEnter={e => { e.currentTarget.style.color = COLORS.primaryDark; }}
        onMouseLeave={e => { e.currentTarget.style.color = COLORS.primary; }}
      >
        <ChevronLeft style={{ width: 16, height: 16 }} />
        Back to {getFullName(patient)}'s Outreach
      </button>

      {/* Live call indicator (when call active) */}
      {callState === 'active' && (
        <div style={{
          background: 'linear-gradient(135deg, #059669 0%, #08776a 100%)',
          borderRadius: 10, padding: '10px 16px', marginBottom: 12,
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <div style={{
            width: 10, height: 10, borderRadius: 5, background: '#86efac',
            animation: 'pulse 1.5s ease-in-out infinite',
            flexShrink: 0,
          }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.white, fontFamily: FONTS.head }}>
            🟢 LIVE CALL IN PROGRESS
          </span>
          <span style={{ fontSize: 12, color: '#86efac', fontFamily: 'monospace', marginLeft: 'auto' }}>
            {String(Math.floor(callDuration / 60)).padStart(2, '0')}:{String(callDuration % 60).padStart(2, '0')}
          </span>
        </div>
      )}
      {callState === 'hold' && (
        <div style={{
          background: '#fdf0cc', border: `1px solid ${COLORS.amber}`,
          borderRadius: 10, padding: '10px 16px', marginBottom: 12,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#92400e', fontFamily: FONTS.head }}>
            ⏸ CALL ON HOLD
          </span>
        </div>
      )}

      {/* Patient banner */}
      <CMPatientBanner
        patient={patient}
        assessmentType={patient.outreachContext.outreachType}
        assessmentId={`OTR-${patient.id}-001`}
        status="In Progress"
        onSubmit={handleCompleteOutreach}
        submitLabel="Complete Outreach"
        mode="outreach"
      />

      {/* Section navigator */}
      <CMTopBarSectionNav
        sections={OUTREACH_SECTIONS}
        activeSection={activeSection}
        completedSections={completedSections}
        onNavigate={handleNavigate}
        onPrev={handlePrev}
        onNext={handleNext}
        accentColor={accentColor}
      />

      {/* Section content */}
      <div key={activeSection}>
        {renderSection()}
      </div>

      {/* Bottom navigation */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        marginTop: 24, paddingTop: 16, borderTop: `1px solid ${COLORS.border}`,
      }}>
        <button
          onClick={handlePrev}
          disabled={activeSection <= 1}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600,
            fontFamily: FONTS.body, cursor: activeSection <= 1 ? 'not-allowed' : 'pointer',
            border: `1.5px solid ${COLORS.border}`, background: COLORS.white,
            color: activeSection <= 1 ? COLORS.slateLight : COLORS.slate,
            opacity: activeSection <= 1 ? 0.5 : 1,
          }}
        >
          <ChevronLeft style={{ width: 14, height: 14 }} />
          Previous
        </button>

        <span style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
          {completedSections.size} of {OUTREACH_SECTIONS.length} sections complete
        </span>

        {activeSection < OUTREACH_SECTIONS.length ? (
          <button
            onClick={handleNext}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              fontFamily: FONTS.body, cursor: 'pointer',
              border: 'none', background: accentColor, color: COLORS.white,
            }}
          >
            Next
            <ChevronLeft style={{ width: 14, height: 14, transform: 'rotate(180deg)' }} />
          </button>
        ) : (
          <button
            onClick={handleCompleteOutreach}
            style={{
              padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              fontFamily: FONTS.body, cursor: 'pointer',
              border: 'none', background: COLORS.emerald, color: COLORS.white,
            }}
          >
            Complete Outreach ✓
          </button>
        )}
      </div>

      <CMToastContainer />
    </div>
  );
}
