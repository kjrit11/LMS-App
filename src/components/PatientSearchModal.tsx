import { useState, useMemo, useRef, useEffect, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { Search, X, User } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { PATIENTS, type Patient } from '@/config/patientData';
import { formatRAF } from '@/lib/formatters';
import type { MarketId } from '@/types';

interface Props {
  onClose: () => void;
  onSelectPatient: (p: Patient) => void;
  marketId?: MarketId | null;
}

const RISK_COLORS = { HIGH: '#c94a3a', MEDIUM: '#d09020', LOW: '#08776a' };

export default function PatientSearchModal({ onClose, onSelectPatient, marketId = null }: Props) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [memberQuery, setMemberQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const backdropRef = useRef<HTMLDivElement>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    firstInputRef.current?.focus();
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const hasQuery = firstName.trim() || lastName.trim() || dob.trim() || memberQuery.trim();

  const results = useMemo(() => {
    if (!hasQuery) return [];
    let list = marketId ? PATIENTS.filter((patient) => patient.organizationId === marketId) : PATIENTS;
    const fn = firstName.trim().toLowerCase();
    const ln = lastName.trim().toLowerCase();
    const db = dob.trim();
    const mq = memberQuery.trim().toLowerCase();

    if (fn) list = list.filter(p => p.firstName.toLowerCase().includes(fn));
    if (ln) list = list.filter(p => p.lastName.toLowerCase().includes(ln));
    if (db) list = list.filter(p => p.dob.includes(db));
    if (mq) list = list.filter((p) => p.id.toLowerCase().includes(mq) || p.mrn.toLowerCase().includes(mq));

    return list.slice(0, 20);
  }, [firstName, lastName, dob, memberQuery, hasQuery, marketId]);

  useEffect(() => {
    setActiveIndex(0);
  }, [firstName, lastName, dob, memberQuery]);

  const handleSelect = (patient: Patient, source: string) => {
    console.info('[PatientSearchModal] select patient', {
      source,
      selectedPatientId: patient.id,
      selectedPatientName: `${patient.firstName} ${patient.lastName}`,
      target: 'patient-record',
    });
    onSelectPatient(patient);
  };

  const handleResultKeydown = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      return;
    }
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const selected = results[activeIndex] || results[0];
    if (selected) handleSelect(selected, 'keyboard-enter');
  };

  return (
    <div
      ref={backdropRef}
      onClick={(e) => { if (e.target === backdropRef.current) onClose(); }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '10vh',
        background: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        data-testid="patient-search-modal"
        style={{
          width: 560,
          maxHeight: '75vh',
          background: COLORS.white,
          borderRadius: 16,
          boxShadow: '0 25px 60px rgba(0,0,0,0.18)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'fadeSlideUp 0.2s ease both',
        }}
      >
        {/* Header */}
        <div style={{ padding: '20px 24px 16px', borderBottom: `1px solid ${COLORS.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: '#eef2f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Search style={{ width: 16, height: 16, color: COLORS.slate }} />
              </div>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
                Patient Search
              </h2>
            </div>
            <button
              onClick={onClose}
              style={{
                width: 30, height: 30, borderRadius: 8, border: `1px solid ${COLORS.border}`,
                background: COLORS.white, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#eef2f5'}
              onMouseLeave={e => e.currentTarget.style.background = COLORS.white}
            >
              <X style={{ width: 14, height: 14, color: '#7b8fa0' }} />
            </button>
          </div>

          {/* Search Fields */}
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4, display: 'block' }}>
                First Name
              </label>
              <input
                data-testid="patient-search-modal-first-name-input"
                ref={firstInputRef}
                value={firstName}
                onChange={e => setFirstName(e.target.value)}
                onKeyDown={handleResultKeydown}
                placeholder="e.g. John"
                style={{
                  width: '100%', padding: '9px 12px', borderRadius: 8, border: `1.5px solid ${COLORS.border}`,
                  fontSize: 13, fontFamily: FONTS.body, outline: 'none', background: '#eef2f5', boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = COLORS.slate}
                onBlur={e => e.target.style.borderColor = COLORS.border}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4, display: 'block' }}>
                Last Name
              </label>
              <input
                data-testid="patient-search-modal-last-name-input"
                value={lastName}
                onChange={e => setLastName(e.target.value)}
                onKeyDown={handleResultKeydown}
                placeholder="e.g. Smith"
                style={{
                  width: '100%', padding: '9px 12px', borderRadius: 8, border: `1.5px solid ${COLORS.border}`,
                  fontSize: 13, fontFamily: FONTS.body, outline: 'none', background: '#eef2f5', boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = COLORS.slate}
                onBlur={e => e.target.style.borderColor = COLORS.border}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4, display: 'block' }}>
                Date of Birth
              </label>
              <input
                data-testid="patient-search-modal-dob-input"
                value={dob}
                onChange={e => setDob(e.target.value)}
                onKeyDown={handleResultKeydown}
                placeholder="MM/DD/YYYY"
                style={{
                  width: '100%', padding: '9px 12px', borderRadius: 8, border: `1.5px solid ${COLORS.border}`,
                  fontSize: 13, fontFamily: FONTS.body, outline: 'none', background: '#eef2f5', boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = COLORS.slate}
                onBlur={e => e.target.style.borderColor = COLORS.border}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, fontFamily: FONTS.body, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4, display: 'block' }}>
                Member ID / MRN
              </label>
              <input
                data-testid="patient-search-modal-member-input"
                value={memberQuery}
                onChange={e => setMemberQuery(e.target.value)}
                onKeyDown={handleResultKeydown}
                placeholder="M7000123 or MRN123456"
                style={{
                  width: '100%', padding: '9px 12px', borderRadius: 8, border: `1.5px solid ${COLORS.border}`,
                  fontSize: 13, fontFamily: FONTS.body, outline: 'none', background: '#eef2f5', boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = COLORS.slate}
                onBlur={e => e.target.style.borderColor = COLORS.border}
              />
            </div>
          </div>
        </div>

        {/* Results */}
        <div style={{ flex: 1, overflowY: 'auto', padding: hasQuery ? '8px 12px 12px' : '24px 12px' }}>
          {!hasQuery && (
            <div style={{ textAlign: 'center', padding: '16px 0', color: COLORS.slateLight, fontSize: 13, fontFamily: FONTS.body }}>
              Enter a first name, last name, or date of birth to search
            </div>
          )}

          {hasQuery && results.length === 0 && (
            <div style={{ textAlign: 'center', padding: '24px 0', color: COLORS.slateLight, fontSize: 13, fontFamily: FONTS.body }}>
              No patients found matching your criteria.
            </div>
          )}

          {results.map(p => (
            <div
              key={p.id}
              data-testid={`patient-search-modal-result-${p.id}`}
              role="button"
              tabIndex={0}
              onClick={() => handleSelect(p, 'mouse-click')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelect(p, 'result-keyboard');
                }
              }}
              style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                borderRadius: 10, cursor: 'pointer', transition: 'background 0.1s',
                background: results[activeIndex]?.id === p.id ? '#eef2f5' : 'transparent',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#eef2f5'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#eef2f5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <User style={{ width: 15, height: 15, color: '#7b8fa0' }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 14, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.body }}>
                    {p.lastName}, {p.firstName}
                  </span>
                  <span style={{
                    display: 'inline-block', padding: '1px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                    background: RISK_COLORS[p.riskLevel] + '18', color: RISK_COLORS[p.riskLevel],
                  }}>
                    {p.riskLevel}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, marginTop: 2 }}>
                  DOB: {p.dob} &nbsp;·&nbsp; MRN: {p.mrn} &nbsp;·&nbsp; {p.pcp}
                </div>
              </div>
              <div style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, flexShrink: 0 }}>
                RAF {formatRAF(p.raf)}
              </div>
            </div>
          ))}

          {hasQuery && results.length === 20 && (
            <div style={{ textAlign: 'center', padding: '8px 0', fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>
              Showing first 20 results — refine your search for more specific matches
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
