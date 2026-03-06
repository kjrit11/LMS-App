import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { ASSESSMENT_SECTIONS } from '@/config/clinicalConstants';
import type { CMDemoPatient } from '@/config/cmPatients';
import { getFullName } from '@/config/cmPatients';
import { CMPatientBanner } from '../shared/CMPatientBanner';
import { CMTopBarSectionNav } from '../shared/CMTopBarSectionNav';
import CMToastContainer from '../shared/CMToast';
import { useToast } from '@/context/ToastContext';

import { SectionDemographics }     from './sections/SectionDemographics';
import { SectionRiskStrat }        from './sections/SectionRiskStrat';
import { SectionConditions }       from './sections/SectionConditions';
import { SectionQualityGaps }      from './sections/SectionQualityGaps';
import { SectionUtilization }      from './sections/SectionUtilization';
import { SectionSDoH }             from './sections/SectionSDoH';
import { SectionFunctional }       from './sections/SectionFunctional';
import { SectionBehavioralHealth } from './sections/SectionBehavioralHealth';
import { SectionCarePlan }         from './sections/SectionCarePlan';
import { SectionCareTeam }         from './sections/SectionCareTeam';
import { SectionSignatures }       from './sections/SectionSignatures';

interface AssessmentDetailProps {
  patient: CMDemoPatient;
  memberId?: string;
  assessmentType?: string;
  assessmentId?: string;
  onBack: () => void;
}

export function AssessmentDetail({
  patient,
  memberId,
  assessmentType = 'Comprehensive CM Assessment',
  assessmentId,
  onBack,
}: AssessmentDetailProps) {
  const [activeSection, setActiveSection] = useState(1);
  const [completedSections, setCompletedSections] = useState<Set<number>>(new Set([1]));
  const { addToast } = useToast();

  const genId = assessmentId ?? `ASMT-${patient.id}-001`;

  function showToast(message: string, type: 'success' | 'info' = 'success') {
    addToast(message, type);
  }

  function handleNavigate(id: number) {
    setCompletedSections(prev => new Set([...prev, activeSection]));
    setActiveSection(id);
  }

  function handleNext() {
    const next = activeSection + 1;
    if (next <= ASSESSMENT_SECTIONS.length) {
      setCompletedSections(prev => new Set([...prev, activeSection]));
      setActiveSection(next);
    }
  }

  function handlePrev() {
    if (activeSection > 1) setActiveSection(activeSection - 1);
  }

  function handleSaveDraft() {
    showToast('Draft saved successfully', 'success');
  }

  function handleSubmit() {
    const allDone = completedSections.size >= ASSESSMENT_SECTIONS.length;
    if (!allDone) {
      showToast(`Complete all ${ASSESSMENT_SECTIONS.length} sections before submitting`, 'info');
      return;
    }
    showToast('Assessment submitted for review', 'success');
  }

  const accentColor = ASSESSMENT_SECTIONS.find(s => s.id === activeSection)?.accent ?? COLORS.navy;

  function renderSection() {
    switch (activeSection) {
      case 1:  return <SectionDemographics patient={patient} />;
      case 2:  return <SectionRiskStrat patient={patient} />;
      case 3:  return <SectionConditions patient={patient} />;
      case 4:  return <SectionQualityGaps patient={patient} />;
      case 5:  return <SectionUtilization patient={patient} />;
      case 6:  return <SectionSDoH patient={patient} />;
      case 7:  return <SectionFunctional patient={patient} />;
      case 8:  return <SectionBehavioralHealth patient={patient} />;
      case 9:  return <SectionCarePlan patient={patient} memberId={memberId} />;
      case 10: return <SectionCareTeam patient={patient} />;
      case 11: return <SectionSignatures patient={patient} assessmentId={genId} />;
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
        Back to {getFullName(patient)}'s Assessments
      </button>

      {/* Patient banner */}
      <CMPatientBanner
        patient={patient}
        assessmentType={assessmentType}
        assessmentId={genId}
        status="In Progress"
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        mode="assessment"
      />

      {/* Section navigator */}
      <CMTopBarSectionNav
        sections={ASSESSMENT_SECTIONS}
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

      {/* Bottom nav */}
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
          Previous Section
        </button>

        <span style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
          {completedSections.size} of {ASSESSMENT_SECTIONS.length} sections complete
        </span>

        {activeSection < ASSESSMENT_SECTIONS.length ? (
          <button
            onClick={handleNext}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              fontFamily: FONTS.body, cursor: 'pointer',
              border: 'none', background: accentColor, color: COLORS.white,
              transition: 'opacity 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.opacity = '0.9'; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
          >
            Next Section
            <ChevronLeft style={{ width: 14, height: 14, transform: 'rotate(180deg)' }} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            style={{
              padding: '9px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              fontFamily: FONTS.body, cursor: 'pointer',
              border: 'none', background: COLORS.emerald, color: COLORS.white,
            }}
          >
            Submit Assessment ✓
          </button>
        )}
      </div>

      <CMToastContainer />
    </div>
  );
}
