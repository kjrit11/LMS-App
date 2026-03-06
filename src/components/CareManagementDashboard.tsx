import { useEffect, useRef } from 'react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import type { Patient } from '@/config/patientData';
import type { CMSection } from '@/types';
import type { Persona } from '@/types';
import MyWorkQueue from './care-management/MyWorkQueue';
import TeamQueue from './care-management/TeamQueue';
import CarePlans from './care-management/CarePlans';
import Assessments from './care-management/Assessments';
import AssessmentPlans from './care-management/AssessmentPlans';
import OutreachEngagement from './care-management/OutreachEngagement';
import Referrals from './care-management/Referrals';
import TransitionsOfCare from './care-management/TransitionsOfCare';
import Documentation from './care-management/Documentation';
import CCMBilling from './care-management/CCMBilling';

interface Props {
  activePage: string;
  activePersona: Persona;
  onSelectPatient: (p: Patient) => void;
  onNavigate: (page: string) => void;
}

export default function CareManagementDashboard({ activePage, activePersona, onSelectPatient }: Props) {
  const { state } = useCMData();
  const mainRef = useRef<HTMLElement>(null);

  // Scroll to top when switching CM sub-pages
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [activePage]);

  const handleSelectPatient = (memberId: string) => {
    const match = state.patients.find(d => d.patient.id === memberId);
    if (match) onSelectPatient(match.patient);
  };

  const drawerSelect = (
    activePage === 'cm-work-queue' ||
    activePage === 'cm-team-queue' ||
    activePage === 'cm-assessments' ||
    activePage === 'cm-outreach' ||
    activePage === 'cm-referrals' ||
    activePage === 'cm-transitions'
  ) ? handleSelectPatient : undefined;

  const renderSection = () => {
    switch (activePage as CMSection) {
      case 'cm-work-queue':
        return <MyWorkQueue onSelectPatient={drawerSelect} />;
      case 'cm-team-queue':
        return <TeamQueue onSelectPatient={drawerSelect} />;
      case 'cm-care-plans':
        return <CarePlans onSelectPatient={drawerSelect} activePersona={activePersona} />;
      case 'cm-assessments':
        return <Assessments onSelectPatient={drawerSelect} />;
      case 'cm-assessment-plans':
        return <AssessmentPlans activePersona={activePersona} />;
      case 'cm-outreach':
        return <OutreachEngagement onSelectPatient={drawerSelect} />;
      case 'cm-referrals':
        return <Referrals onSelectPatient={drawerSelect} />;
      case 'cm-transitions':
        return <TransitionsOfCare onSelectPatient={drawerSelect} />;
      case 'cm-documentation':
        return <Documentation onSelectPatient={drawerSelect} />;
      case 'cm-ccm-billing':
        return <CCMBilling onSelectPatient={drawerSelect || handleSelectPatient} />;
      default:
        return <MyWorkQueue onSelectPatient={drawerSelect || handleSelectPatient} />;
    }
  };

  return (
    <main ref={mainRef} style={{
      flex: 1, overflow: 'auto', background: COLORS.bg,
      fontFamily: FONTS.body, padding: '20px 24px',
    }}>
      {renderSection()}
    </main>
  );
}
