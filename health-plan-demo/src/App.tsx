import { useState } from 'react';
import LoginScreen from '@/components/LoginScreen';
import LandingPage from '@/components/LandingPage';
import Sidebar from '@/components/Sidebar';
import Dashboard from '@/components/Dashboard';
import PatientSearch from '@/components/PatientSearch';
import PatientRecord from '@/components/PatientRecord';
import type { Persona } from '@/types';
import type { Patient } from '@/config/patientData';

export default function App() {
  const [loggedInPersona, setLoggedInPersona] = useState<Persona | null>(null);
  const [activePersona, setActivePersona] = useState<Persona | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activePage, setActivePage] = useState('overview');
  const [showPatientSearch, setShowPatientSearch] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  const handleLogin = (persona: Persona) => {
    setLoggedInPersona(persona);
    setActivePersona(persona);
    setActivePage('overview');
  };

  const handleSelectPersona = (persona: Persona) => {
    setActivePersona(persona);
    setActivePage('overview');
  };

  const handleNavigate = (page: string) => {
    if (page === '__back__') {
      setActivePersona(null);
    } else if (page === '__logout__') {
      setLoggedInPersona(null);
      setActivePersona(null);
      setActivePage('overview');
      setShowPatientSearch(false);
      setSelectedPatient(null);
    } else if (page === '__patient_search__') {
      setShowPatientSearch(true);
      setSelectedPatient(null);
    } else {
      setActivePage(page);
      setShowPatientSearch(false);
      setSelectedPatient(null);
    }
  };

  /* -- Login screen -- */
  if (!loggedInPersona) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  /* -- Landing page -- */
  if (!activePersona) {
    return <LandingPage onSelectPersona={handleSelectPersona} />;
  }

  /* -- Patient Record -- */
  if (selectedPatient) {
    return (
      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
        <Sidebar
          persona={activePersona}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(c => !c)}
          activePage={activePage}
          onNavigate={handleNavigate}
        />
        <PatientRecord
          patient={selectedPatient}
          onBack={() => setSelectedPatient(null)}
        />
      </div>
    );
  }

  /* -- Patient Search -- */
  if (showPatientSearch) {
    return (
      <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
        <Sidebar
          persona={activePersona}
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(c => !c)}
          activePage={activePage}
          onNavigate={handleNavigate}
        />
        <PatientSearch
          onBack={() => setShowPatientSearch(false)}
          onSelectPatient={(p) => setSelectedPatient(p)}
        />
      </div>
    );
  }

  /* -- Dashboard view -- */
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar
        persona={activePersona}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(c => !c)}
        activePage={activePage}
        onNavigate={handleNavigate}
      />
      <Dashboard persona={activePersona} activePage={activePage} />
    </div>
  );
}
