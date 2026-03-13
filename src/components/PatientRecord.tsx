import { useState, useRef, useEffect, useCallback } from 'react';
import {
  ArrowLeft, FileDown, Printer, User, MapPin, Phone, Mail,
  AlertTriangle, Heart, Pill, Syringe, FlaskConical, Activity,
  CircleDot, ShieldAlert, TriangleAlert as Gap, Star, Home,
  CalendarDays, Building2, FileText, Users, ClipboardList,
  ChevronDown, ChevronRight, Timer, Play, Pause, Square,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { formatRAF } from '@/lib/formatters';
import { useCCMTimer } from '@/hooks/useCCMTimer';
import type { Patient } from '@/config/patientData';
import type { CCMBillableStatus } from '@/types';

interface Props { patient: Patient; onBack: () => void; }

/* ─── Right-nav section definitions ─── */
const NAV_SECTIONS = [
  { id: 'overview', label: 'OVERVIEW', items: [{ id: 'summary', label: 'Summary', icon: User }] },
  { id: 'clinical', label: 'CLINICAL', items: [
    { id: 'allergies', label: 'Allergies', icon: AlertTriangle },
    { id: 'problems', label: 'Problem List', icon: Heart },
    { id: 'medications', label: 'Medications', icon: Pill },
    { id: 'immunizations', label: 'Immunizations', icon: Syringe },
    { id: 'labs', label: 'Labs', icon: FlaskConical },
    { id: 'vitals', label: 'Vitals', icon: Activity },
  ]},
  { id: 'risk-quality', label: 'RISK & QUALITY', items: [
    { id: 'risk-summary', label: 'Risk Summary', icon: CircleDot },
    { id: 'hcc-raf', label: 'HCC / RAF', icon: ShieldAlert },
    { id: 'care-gaps', label: 'Care Gaps', icon: Gap },
    { id: 'quality-measures', label: 'Quality Measures', icon: Star },
  ]},
  { id: 'sdoh', label: 'SDOH', items: [{ id: 'social-determinants', label: 'Social Determinants', icon: Home }] },
  { id: 'utilization', label: 'UTILIZATION', items: [
    { id: 'encounters', label: 'Encounters', icon: CalendarDays },
    { id: 'ed-ip', label: 'ED / IP', icon: Building2 },
  ]},
  { id: 'claims', label: 'CLAIMS', items: [
    { id: 'claims-summary', label: 'Claims Summary', icon: FileText },
    { id: 'claim-lines', label: 'Claim Lines', icon: FileText },
  ]},
  { id: 'care-coord', label: 'CARE COORDINATION', items: [
    { id: 'care-team', label: 'Active Care Team', icon: Users },
    { id: 'assessments', label: 'Assessments', icon: ClipboardList },
  ]},
  { id: 'ccm-nav', label: 'CCM', items: [
    { id: 'ccm', label: 'CCM', icon: Timer },
  ]},
];

/* ═══════════════════════════════════════════════════════════════
   CLINICAL COLOR SYSTEM
   Follows healthcare industry conventions:
   ─ Red (#c94a3a)    → Critical / Severe / Immediate action
   ─ Orange (#ea580c) → Elevated / Warning / High abnormal
   ─ Amber (#d09020)  → Caution / Moderate / Approaching threshold
   ─ Green (#08776a)  → Normal / Within range / Complete / Met
   ─ Blue (#2563eb)   → Documented / Informational / Active Dx
   ─ Slate (#7b8fa0)  → Inactive / Historical / Excluded / N/A
   ─ Teal (#0d9488)   → Resolved / Managed / Stable
   ═══════════════════════════════════════════════════════════════ */

const CLR = {
  critical:  '#c94a3a',  // critical labs, severe allergy, life-threatening
  high:      '#ea580c',  // elevated labs, high risk, open gaps needing action
  warning:   '#d09020',  // moderate, approaching threshold, due soon
  normal:    '#08776a',  // within range, met, completed, closed
  info:      '#2563eb',  // documented fact, active condition, confirmed HCC
  muted:     '#7b8fa0',  // inactive, historical, excluded, N/A
  resolved:  '#0d9488',  // resolved conditions, managed
  lightMuted:'#7b8fa0',  // very low emphasis
};

// Risk stratification — standard clinical traffic light
const RISK_COLORS = { HIGH: CLR.critical, MEDIUM: CLR.warning, LOW: CLR.normal };

// Allergy severity — anaphylaxis protocol colors
const SEV_COLORS = { Severe: CLR.critical, Moderate: CLR.warning, Mild: CLR.normal };

// Comprehensive status map — every badge value gets a clinically appropriate color
const STATUS_COLORS: Record<string, string> = {
  // Condition status
  Active:        CLR.info,      // Active Dx = documented clinical fact, not inherently good/bad
  Resolved:      CLR.resolved,  // Resolved = managed/stable
  Inactive:      CLR.muted,     // No longer relevant

  // Immunization status
  Completed:     CLR.normal,    // Vaccination complete
  Due:           CLR.warning,   // Due for immunization — needs scheduling
  Overdue:       CLR.critical,  // Missed immunization — clinical risk

  // Lab flags — CLIA-standard color coding
  Normal:        CLR.normal,    // Within reference range
  High:          CLR.high,      // Above reference range
  Low:           CLR.info,      // Below reference range (informational, not always bad)
  Critical:      CLR.critical,  // Panic value — immediate intervention

  // Vital signs
  Abnormal:      CLR.high,      // Outside clinical parameters

  // Care gaps — HEDIS/Stars urgency
  Open:          CLR.critical,  // Open gap = missed measure, hurts star rating
  Closed:        CLR.normal,    // Gap closed = measure met
  Pending:       CLR.warning,   // In progress / awaiting result

  // Quality measures
  Met:           CLR.normal,    // Numerator compliant
  'Not Met':     CLR.critical,  // Failed measure
  Excluded:      CLR.muted,     // Denominator exclusion

  // SDOH screening
  Positive:      CLR.high,      // Positive screen = identified social need requiring intervention
  Negative:      CLR.normal,    // No identified need
  'Not Screened': CLR.warning,  // Screening gap — needs to be completed

  // HCC/RAF status
  Confirmed:     CLR.info,      // Documented and validated — revenue-bearing
  Suspected:     CLR.warning,   // Needs clinical validation — potential recapture
  Historical:    CLR.muted,     // Prior year, may need re-assessment

  // Claims
  Paid:          CLR.normal,    // Adjudicated and paid
  Denied:        CLR.critical,  // Denied — revenue leakage
  // Note: 'Pending' already mapped above

  // ED/IP visit types
  ED:            CLR.critical,  // Emergency = high acuity
  Inpatient:     CLR.high,      // Admission = significant utilization
  Observation:   CLR.warning,   // Obs stay = borderline

  // Programs — informational
  BHI:           '#2563EB',     // Behavioral health — purple
  PCM:           '#0891b2',     // Principal care — teal
  CCM:           '#2563eb',     // Chronic care — blue
  TCM:           '#ea580c',     // Transitional care — orange (post-discharge urgency)
  RPM:           '#059669',     // Remote monitoring — green
  AWV:           '#3B82F6',     // Annual wellness — violet
};

// Program-specific badge colors
const PROGRAM_COLORS: Record<string, { bg: string; fg: string }> = {
  BHI: { bg: '#EFF6FF', fg: '#2563EB' },
  PCM: { bg: '#cffafe', fg: '#0891b2' },
  CCM: { bg: '#dbeafe', fg: '#2563eb' },
  TCM: { bg: '#fff7ed', fg: '#ea580c' },
  RPM: { bg: '#d0f0ed', fg: '#059669' },
  AWV: { bg: '#EFF6FF', fg: '#3B82F6' },
};

/* ─── CCM formatting helpers ─── */
function fmtMinSec(totalMin: number): string {
  const m = Math.floor(totalMin);
  const s = Math.round((totalMin - m) * 60);
  return `${m}m ${s < 10 ? '0' : ''}${s}s`;
}

const CCM_STATUS_COLORS: Record<CCMBillableStatus, string> = {
  'Not Started': '#7b8fa0',
  'In Progress': '#d09020',
  'Eligible': '#059669',
  'Eligible 60+': '#2563eb',
};

function Badge({ text, color }: { text: string; color: string }) {
  // Critical items get a bolder background for clinical emphasis
  const isCritical = color === CLR.critical;
  return (
    <span style={{
      display: 'inline-block', padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
      background: isCritical ? color + '20' : color + '15',
      color,
      border: isCritical ? `1px solid ${color}30` : 'none',
    }}>
      {text}
    </span>
  );
}

function ProgramBadge({ code }: { code: string }) {
  const colors = PROGRAM_COLORS[code] || { bg: '#eef2f5', fg: '#7b8fa0' };
  return (
    <span style={{ padding: '2px 7px', borderRadius: 4, fontSize: 11, fontWeight: 700, background: colors.bg, color: colors.fg }}>
      {code}
    </span>
  );
}

function SectionCard({ id, title, icon: Icon, count, countColor, children }: { id: string; title: string; icon: React.ComponentType<{style?:React.CSSProperties}>; count?: number; countColor?: string; children: React.ReactNode }) {
  const cc = countColor || CLR.info;
  return (
    <div id={id} style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.border}`, marginBottom: 20, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 20px', borderBottom: `1px solid ${COLORS.borderLight}` }}>
        <Icon style={{ width: 18, height: 18, color: COLORS.slateLight }} />
        <h3 style={{ fontSize: 15, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>{title}</h3>
        {count !== undefined && <span style={{ fontSize: 12, fontWeight: 700, color: cc, background: cc + '15', borderRadius: 12, padding: '1px 8px' }}>{count}</span>}
      </div>
      <div style={{ padding: '0' }}>{children}</div>
    </div>
  );
}

function TH({ children, w }: { children: React.ReactNode; w?: string }) {
  return <th style={{ padding: '8px 14px', textAlign: 'left', fontWeight: 700, color: COLORS.slateLight, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap', width: w }}>{children}</th>;
}

function TD({ children, bold, color }: { children: React.ReactNode; bold?: boolean; color?: string }) {
  return <td style={{ padding: '10px 14px', fontSize: 13, fontWeight: bold ? 600 : 400, color: color || COLORS.slate, whiteSpace: 'nowrap' }}>{children}</td>;
}

export default function PatientRecord({ patient: p, onBack }: Props) {
  const [activeSection, setActiveSection] = useState('summary');
  const [collapsedNav, setCollapsedNav] = useState<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement>(null);
  const { activeSession, elapsedSeconds, entries, rollups, startTimer, pauseTimer, resumeTimer, stopTimer } = useCCMTimer();

  /* ── CCM derived data ── */
  const ccmRollup = rollups.find(r => r.memberId === p.id);
  const totalMinutes = ccmRollup?.totalMinutes ?? 0;
  const billableStatus: CCMBillableStatus = ccmRollup?.billableStatus ?? 'Not Started';
  const patientEntries = entries
    .filter(e => e.memberId === p.id)
    .sort((a, b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime())
    .slice(0, 5);
  const timerActiveForThisPatient = activeSession?.memberId === p.id;
  const timerActiveForOther = activeSession !== null && !timerActiveForThisPatient;

  const scrollTo = useCallback((id: string) => {
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el && scrollRef.current) {
      const top = el.offsetTop - scrollRef.current.offsetTop - 16;
      scrollRef.current.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  // Track active section on scroll
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const handler = () => {
      const allIds = NAV_SECTIONS.flatMap(s => s.items.map(i => i.id));
      let current = allIds[0];
      for (const id of allIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop - container.offsetTop - container.scrollTop;
          if (top <= 80) current = id;
        }
      }
      setActiveSection(current);
    };
    container.addEventListener('scroll', handler, { passive: true });
    return () => container.removeEventListener('scroll', handler);
  }, []);

  const toggleNavSection = (id: string) => {
    setCollapsedNav(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const activeConds = p.conditions.filter(c => c.status === 'Active').length;

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', height: '100%', overflow: 'hidden', background: COLORS.bg }}>
      {/* ── Main content ── */}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Top bar */}
        <div style={{ padding: '12px 28px', background: COLORS.white, borderBottom: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <button onClick={onBack} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: COLORS.slate, fontSize: 13, fontWeight: 500, fontFamily: FONTS.body, padding: 0 }}>
            <ArrowLeft style={{ width: 15, height: 15 }} /> Back
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 14px', borderRadius: 7, border: `1px solid ${COLORS.border}`, background: COLORS.white, cursor: 'pointer', fontSize: 12, fontWeight: 500, color: COLORS.slate, fontFamily: FONTS.body }}>
              <FileDown style={{ width: 13, height: 13 }} /> Export PDF
            </button>
            <button style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 14px', borderRadius: 7, border: `1px solid ${COLORS.border}`, background: COLORS.white, cursor: 'pointer', fontSize: 12, fontWeight: 500, color: COLORS.slate, fontFamily: FONTS.body }}>
              <Printer style={{ width: 13, height: 13 }} /> Print
            </button>
          </div>
        </div>

        {/* Patient identity bar */}
        <div style={{ padding: '18px 28px', background: COLORS.white, borderBottom: `1px solid ${COLORS.border}`, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#eef2f5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <User style={{ width: 22, height: 22, color: '#7b8fa0' }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
                  <span data-testid="patient-record-name">
                  {p.lastName}, {p.firstName}
                  </span>
                </h2>
                <span style={{ fontSize: 13, color: COLORS.slateLight }}>{p.dob} ({p.age}y) • {p.gender}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 4, fontSize: 12, color: COLORS.slateLight }}>
                <span>MRN: {p.mrn}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Phone style={{ width: 11, height: 11 }} /> {p.phone}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Mail style={{ width: 11, height: 11 }} /> {p.email}</span>
              </div>
            </div>
            {/* Risk / RAF / Programs / Payer */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600, marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Risk</div>
                <Badge text={p.riskLevel} color={RISK_COLORS[p.riskLevel]} />
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600, marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>RAF</div>
                <span style={{ fontSize: 16, fontWeight: 800, color: COLORS.navy }}>{formatRAF(p.raf)}</span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600, marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Programs</div>
                <div style={{ display: 'flex', gap: 3 }}>
                  {p.programs.map(pr => <ProgramBadge key={pr} code={pr} />)}
                  {p.programs.length === 0 && <span style={{ fontSize: 11, color: '#b8c4ce' }}>—</span>}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600, marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Payer</div>
                <span data-testid="patient-record-payer" style={{ fontSize: 12, fontWeight: 500, color: COLORS.navy }}>{p.payer}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div ref={scrollRef} style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '20px 28px 60px' }}>
          {/* ── Summary ── */}
          <div id="summary" style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.border}`, marginBottom: 20, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 20px', borderBottom: `1px solid ${COLORS.borderLight}` }}>
              <User style={{ width: 18, height: 18, color: COLORS.slateLight }} />
              <h3 style={{ fontSize: 15, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>Summary</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderBottom: `1px solid ${COLORS.borderLight}` }}>
              {[
                { label: 'PCP', value: p.pcp },
                { label: 'Last Visit', value: p.lastVisit },
                { label: 'Conditions', value: String(activeConds) },
                { label: 'Medications', value: String(p.medications.length) },
              ].map(item => (
                <div key={item.label} style={{ padding: '16px 20px', borderRight: `1px solid ${COLORS.borderLight}` }}>
                  <div style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy }}>{item.value}</div>
                </div>
              ))}
            </div>
            <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin style={{ width: 13, height: 13, color: COLORS.slateLight }} />
              <span style={{ fontSize: 13, color: COLORS.slateLight }}>{p.address}</span>
            </div>
          </div>

          {/* ── Allergies ── */}
          <SectionCard id="allergies" title="Allergies" icon={AlertTriangle} count={p.allergies.length} countColor={p.allergies.length > 0 ? CLR.high : CLR.muted}>
            {p.allergies.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Allergen</TH><TH>Severity</TH><TH>Reaction</TH></tr></thead>
                <tbody>{p.allergies.map((a, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                    <TD bold>{a.allergen}</TD>
                    <TD><Badge text={a.severity} color={SEV_COLORS[a.severity]} /></TD>
                    <TD>{a.reaction}</TD>
                  </tr>
                ))}</tbody>
              </table>
            ) : <div style={{ padding: 20, textAlign: 'center', color: COLORS.slateLight, fontSize: 13 }}>No known allergies (NKA)</div>}
          </SectionCard>

          {/* ── Problem List ── */}
          <SectionCard id="problems" title="Problem List" icon={Heart} count={activeConds} countColor={CLR.info}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Condition</TH><TH w="100px">Status</TH><TH w="80px">Onset</TH></tr></thead>
              <tbody>{p.conditions.map((c, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD bold>{c.name}</TD>
                  <TD><Badge text={c.status} color={STATUS_COLORS[c.status] || '#7b8fa0'} /></TD>
                  <TD>{c.onset}</TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── Medications ── */}
          <SectionCard id="medications" title="Medications" icon={Pill} count={p.medications.length} countColor={p.medications.length > 10 ? CLR.warning : CLR.info}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Medication</TH><TH>Dose</TH><TH>Frequency</TH><TH>Prescriber</TH><TH>Start</TH></tr></thead>
              <tbody>{p.medications.map((m, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD bold>{m.name}</TD><TD>{m.dose}</TD><TD>{m.frequency}</TD><TD>{m.prescriber}</TD><TD>{m.start}</TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── Immunizations ── */}
          <SectionCard id="immunizations" title="Immunizations" icon={Syringe} count={p.immunizations.length} countColor={p.immunizations.some(i => i.status === 'Overdue') ? CLR.warning : CLR.normal}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Vaccine</TH><TH>Date</TH><TH>Site</TH><TH>Status</TH></tr></thead>
              <tbody>{p.immunizations.map((im, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD bold>{im.vaccine}</TD><TD>{im.date}</TD><TD>{im.site}</TD>
                  <TD><Badge text={im.status} color={STATUS_COLORS[im.status] || '#7b8fa0'} /></TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── Labs ── */}
          <SectionCard id="labs" title="Labs" icon={FlaskConical} count={p.labs.length} countColor={p.labs.some(l => l.flag === 'Critical') ? CLR.critical : CLR.info}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Test</TH><TH>Value</TH><TH>Unit</TH><TH>Reference</TH><TH>Flag</TH><TH>Date</TH></tr></thead>
              <tbody>{p.labs.map((l, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD bold>{l.test}</TD>
                  <TD bold color={l.flag === 'Critical' ? CLR.critical : l.flag === 'High' ? CLR.high : l.flag === 'Low' ? CLR.info : COLORS.navy}>{l.value}</TD>
                  <TD>{l.unit}</TD><TD>{l.range}</TD>
                  <TD><Badge text={l.flag} color={STATUS_COLORS[l.flag] || '#7b8fa0'} /></TD>
                  <TD>{l.date}</TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── Vitals ── */}
          <SectionCard id="vitals" title="Vitals" icon={Activity}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Vital</TH><TH>Value</TH><TH>Unit</TH><TH>Date</TH><TH>Flag</TH></tr></thead>
              <tbody>{p.vitals.map((v, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD bold>{v.type}</TD>
                  <TD bold color={v.flag === 'Abnormal' ? CLR.high : COLORS.navy}>{v.value}</TD>
                  <TD>{v.unit}</TD><TD>{v.date}</TD>
                  <TD><Badge text={v.flag} color={STATUS_COLORS[v.flag] || '#7b8fa0'} /></TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── Risk Summary ── */}
          <div id="risk-summary" style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.border}`, marginBottom: 20, padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <CircleDot style={{ width: 18, height: 18, color: COLORS.slateLight }} />
              <h3 style={{ fontSize: 15, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>Risk Summary</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              {[
                { label: 'Risk Level', value: p.riskLevel, color: RISK_COLORS[p.riskLevel] },
                { label: 'RAF Score', value: formatRAF(p.raf), color: p.raf > 2.0 ? CLR.critical : p.raf > 1.2 ? CLR.warning : CLR.info },
                { label: 'HCC Codes', value: String(p.hccCodes.length), color: p.hccCodes.length > 0 ? CLR.info : CLR.muted },
                { label: 'Open Gaps', value: String(p.careGaps.filter(g => g.status === 'Open').length), color: p.careGaps.filter(g => g.status === 'Open').length > 2 ? CLR.critical : p.careGaps.filter(g => g.status === 'Open').length > 0 ? CLR.warning : CLR.normal },
              ].map(item => (
                <div key={item.label} style={{ padding: 16, borderRadius: 10, background: item.color + '08', border: `1px solid ${item.color}15` }}>
                  <div style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>{item.label}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: item.color, fontFamily: FONTS.head }}>{item.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── HCC / RAF ── */}
          <SectionCard id="hcc-raf" title="HCC / RAF Codes" icon={ShieldAlert} count={p.hccCodes.length} countColor={p.hccCodes.some(h => h.status === 'Suspected') ? CLR.warning : CLR.info}>
            {p.hccCodes.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>HCC Code</TH><TH>Description</TH><TH>RAF Weight</TH><TH>Status</TH><TH>Source</TH></tr></thead>
                <tbody>{p.hccCodes.map((h, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                    <TD bold>{h.code}</TD><TD>{h.description}</TD>
                    <TD bold color={COLORS.navy}>{h.raf.toFixed(3)}</TD>
                    <TD><Badge text={h.status} color={STATUS_COLORS[h.status] || '#7b8fa0'} /></TD>
                    <TD>{h.source}</TD>
                  </tr>
                ))}</tbody>
              </table>
            ) : <div style={{ padding: 20, textAlign: 'center', color: COLORS.slateLight, fontSize: 13 }}>No HCC codes on file</div>}
          </SectionCard>

          {/* ── Care Gaps ── */}
          <SectionCard id="care-gaps" title="Care Gaps" icon={Gap} count={p.careGaps.filter(g => g.status === 'Open').length} countColor={CLR.critical}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Measure</TH><TH>Description</TH><TH>Due Date</TH><TH>Priority</TH><TH>Status</TH></tr></thead>
              <tbody>{p.careGaps.map((g, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD bold>{g.measure}</TD><TD>{g.description}</TD><TD>{g.dueDate}</TD>
                  <TD><Badge text={g.priority} color={g.priority === 'High' ? CLR.critical : g.priority === 'Medium' ? CLR.warning : CLR.normal} /></TD>
                  <TD><Badge text={g.status} color={STATUS_COLORS[g.status] || '#7b8fa0'} /></TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── Quality Measures ── */}
          <SectionCard id="quality-measures" title="Quality Measures" icon={Star} count={p.qualityMeasures.length} countColor={CLR.info}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Measure</TH><TH>Description</TH><TH>Status</TH><TH>Due Date</TH></tr></thead>
              <tbody>{p.qualityMeasures.map((q, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD bold>{q.measure}</TD><TD>{q.description}</TD>
                  <TD><Badge text={q.status} color={STATUS_COLORS[q.status] || '#7b8fa0'} /></TD>
                  <TD>{q.dueDate}</TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── SDOH ── */}
          <SectionCard id="social-determinants" title="Social Determinants of Health" icon={Home} count={p.sdoh.filter(s => s.result === 'Positive').length} countColor={p.sdoh.some(s => s.result === 'Positive') ? CLR.high : CLR.normal}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Domain</TH><TH>Screening Result</TH><TH>Date</TH><TH>Intervention</TH></tr></thead>
              <tbody>{p.sdoh.map((s, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD bold>{s.domain}</TD>
                  <TD><Badge text={s.result} color={STATUS_COLORS[s.result] || '#7b8fa0'} /></TD>
                  <TD>{s.date || '—'}</TD>
                  <TD>{s.intervention || '—'}</TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── Encounters ── */}
          <SectionCard id="encounters" title="Encounters" icon={CalendarDays} count={p.encounters.length} countColor={CLR.info}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Date</TH><TH>Type</TH><TH>Provider</TH><TH>Facility</TH><TH>Diagnosis</TH></tr></thead>
              <tbody>{p.encounters.map((e, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD bold>{e.date}</TD><TD>{e.type}</TD><TD>{e.provider}</TD><TD>{e.facility}</TD><TD>{e.diagnosis}</TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── ED / IP ── */}
          <SectionCard id="ed-ip" title="ED / IP Visits" icon={Building2} count={p.edIpVisits.length} countColor={p.edIpVisits.length > 0 ? CLR.critical : CLR.normal}>
            {p.edIpVisits.length > 0 ? (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Date</TH><TH>Type</TH><TH>Facility</TH><TH>Admit Dx</TH><TH>LOS</TH><TH>Readmit</TH></tr></thead>
                <tbody>{p.edIpVisits.map((v, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                    <TD bold>{v.date}</TD>
                    <TD><Badge text={v.type} color={v.type === 'ED' ? CLR.critical : v.type === 'Inpatient' ? CLR.high : CLR.warning} /></TD>
                    <TD>{v.facility}</TD><TD>{v.admitDx}</TD><TD>{v.los || '—'} days</TD>
                    <TD>{v.readmit ? <Badge text="Yes" color={CLR.critical} /> : <span style={{color: CLR.muted}}>No</span>}</TD>
                  </tr>
                ))}</tbody>
              </table>
            ) : <div style={{ padding: 20, textAlign: 'center', color: COLORS.slateLight, fontSize: 13 }}>No ED/IP visits in past 12 months</div>}
          </SectionCard>

          {/* ── Claims Summary ── */}
          <SectionCard id="claims-summary" title="Claims Summary" icon={FileText}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Period</TH><TH>Total Claims</TH><TH>Total Paid</TH><TH>Inpatient</TH><TH>Outpatient</TH><TH>Pharmacy</TH><TH>Professional</TH></tr></thead>
              <tbody>{p.claimsSummary.map((c, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD bold>{c.period}</TD><TD>{c.totalClaims}</TD><TD bold color={COLORS.navy}>{c.totalPaid}</TD>
                  <TD>{c.inpatient}</TD><TD>{c.outpatient}</TD><TD>{c.pharmacy}</TD><TD>{c.professional}</TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── Claim Lines ── */}
          <SectionCard id="claim-lines" title="Claim Lines" icon={FileText} count={p.claimLines.length} countColor={CLR.info}>
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ position: 'sticky', top: 0, background: COLORS.white }}><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Claim ID</TH><TH>DOS</TH><TH>Type</TH><TH>Provider</TH><TH>CPT</TH><TH>Billed</TH><TH>Paid</TH><TH>Status</TH></tr></thead>
                <tbody>{p.claimLines.map((c, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                    <TD bold>{c.claimId}</TD><TD>{c.dos}</TD><TD>{c.type}</TD><TD>{c.provider}</TD>
                    <TD>{c.cpt}</TD><TD>{c.billed}</TD><TD bold>{c.paid}</TD>
                    <TD><Badge text={c.status} color={STATUS_COLORS[c.status] || '#7b8fa0'} /></TD>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </SectionCard>

          {/* ── Care Team ── */}
          <SectionCard id="care-team" title="Active Care Team" icon={Users} count={p.careTeam.length} countColor={CLR.resolved}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Role</TH><TH>Name</TH><TH>Phone</TH><TH>Facility</TH><TH>Since</TH></tr></thead>
              <tbody>{p.careTeam.map((t, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD><Badge text={t.role} color={t.role === 'PCP' ? CLR.info : t.role === 'Care Manager' ? CLR.resolved : t.role === 'BH Specialist' ? '#2563EB' : t.role === 'Specialist' ? CLR.high : t.role === 'RPM Coordinator' ? CLR.normal : CLR.info} /></TD>
                  <TD bold>{t.name}</TD><TD>{t.phone}</TD><TD>{t.facility}</TD><TD>{t.since}</TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── Assessments ── */}
          <SectionCard id="assessments" title="Assessments" icon={ClipboardList} count={p.assessments.length} countColor={CLR.info}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}><TH>Assessment</TH><TH>Date</TH><TH>Score</TH><TH>Risk Level</TH><TH>Next Due</TH></tr></thead>
              <tbody>{p.assessments.map((a, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  <TD bold>{a.type}</TD><TD>{a.date}</TD><TD bold>{a.score}</TD>
                  <TD><Badge text={a.risk} color={a.risk === 'HIGH' || a.risk === 'High' || a.risk === 'At-Risk' ? CLR.critical : a.risk === 'MEDIUM' || a.risk === 'Moderate' ? CLR.warning : CLR.normal} /></TD>
                  <TD>{a.nextDue}</TD>
                </tr>
              ))}</tbody>
            </table>
          </SectionCard>

          {/* ── CCM This Month ── */}
          <SectionCard id="ccm" title="CCM This Month" icon={Timer} count={patientEntries.length} countColor={CLR.info}>
            <div style={{ padding: '16px 20px' }}>
              {/* Summary stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
                <div style={{ padding: 12, borderRadius: 8, background: '#eef2f5', border: `1px solid ${COLORS.borderLight}` }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Tracked Time</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{fmtMinSec(totalMinutes)}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 8, background: '#eef2f5', border: `1px solid ${COLORS.borderLight}` }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Remaining to 20 min</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: totalMinutes >= 20 ? CLR.normal : CLR.warning, fontFamily: FONTS.head }}>{fmtMinSec(Math.max(0, 20 - totalMinutes))}</div>
                </div>
                <div style={{ padding: 12, borderRadius: 8, background: '#eef2f5', border: `1px solid ${COLORS.borderLight}` }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Status</div>
                  <Badge text={billableStatus} color={CCM_STATUS_COLORS[billableStatus]} />
                </div>
                <div style={{ padding: 12, borderRadius: 8, background: '#eef2f5', border: `1px solid ${COLORS.borderLight}` }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>Entry Count</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{ccmRollup?.entryCount ?? 0}</div>
                </div>
              </div>

              {/* Progress bar */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Progress to 20 min target</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: totalMinutes >= 20 ? CLR.normal : CLR.info }}>
                    {totalMinutes.toFixed(1)} / 20.0 min ({Math.min(100, Math.round((totalMinutes / 20) * 100))}%)
                  </span>
                </div>
                <div style={{ height: 8, borderRadius: 4, background: '#e2e8f0', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 4,
                    width: `${Math.min(100, (totalMinutes / 20) * 100)}%`,
                    background: totalMinutes >= 20 ? CLR.normal : CLR.info,
                    transition: 'width 0.3s ease',
                  }} />
                </div>
              </div>

              {/* Timer controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, padding: '12px 16px', borderRadius: 8, background: '#eef2f5', border: `1px solid ${COLORS.borderLight}` }}>
                {!activeSession && (
                  <button
                    onClick={() => startTimer(p.id, `${p.lastName}, ${p.firstName}`, p.mrn, 'Care Coordination')}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6, padding: '8px 18px', borderRadius: 7,
                      background: CLR.info, color: '#fff', border: 'none', cursor: 'pointer',
                      fontSize: 13, fontWeight: 600, fontFamily: FONTS.body,
                    }}
                  >
                    <Play style={{ width: 14, height: 14 }} /> Start Timer
                  </button>
                )}
                {timerActiveForThisPatient && (
                  <>
                    <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'monospace', color: COLORS.navy, minWidth: 70 }}>
                      {(() => {
                        const hrs = Math.floor(elapsedSeconds / 3600);
                        const mins = Math.floor((elapsedSeconds % 3600) / 60);
                        const secs = elapsedSeconds % 60;
                        const pad = (n: number) => String(n).padStart(2, '0');
                        return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
                      })()}
                    </div>
                    {activeSession?.paused ? (
                      <button
                        onClick={resumeTimer}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 6, padding: '8px 18px', borderRadius: 7,
                          background: CLR.info, color: '#fff', border: 'none', cursor: 'pointer',
                          fontSize: 13, fontWeight: 600, fontFamily: FONTS.body,
                        }}
                      >
                        <Play style={{ width: 14, height: 14 }} /> Resume
                      </button>
                    ) : (
                      <button
                        onClick={pauseTimer}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 7,
                          background: CLR.warning, color: '#fff', border: 'none', cursor: 'pointer',
                          fontSize: 13, fontWeight: 600, fontFamily: FONTS.body,
                        }}
                      >
                        <Pause style={{ width: 14, height: 14 }} /> Pause
                      </button>
                    )}
                    <button
                      onClick={stopTimer}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', borderRadius: 7,
                        background: CLR.critical, color: '#fff', border: 'none', cursor: 'pointer',
                        fontSize: 13, fontWeight: 600, fontFamily: FONTS.body,
                      }}
                    >
                      <Square style={{ width: 14, height: 14 }} /> Stop
                    </button>
                  </>
                )}
                {timerActiveForOther && (
                  <span style={{ fontSize: 13, color: COLORS.slateLight, fontStyle: 'italic' }}>
                    Timer active for {activeSession?.memberName}
                  </span>
                )}
              </div>

              {/* Recent sessions table */}
              {patientEntries.length > 0 ? (
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Recent Sessions</div>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                        <th style={{ padding: '6px 8px', textAlign: 'left', fontWeight: 700, color: COLORS.slateLight, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date</th>
                        <th style={{ padding: '6px 8px', textAlign: 'left', fontWeight: 700, color: COLORS.slateLight, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Activity</th>
                        <th style={{ padding: '6px 8px', textAlign: 'left', fontWeight: 700, color: COLORS.slateLight, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Modality</th>
                        <th style={{ padding: '6px 8px', textAlign: 'left', fontWeight: 700, color: COLORS.slateLight, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Duration</th>
                        <th style={{ padding: '6px 8px', textAlign: 'left', fontWeight: 700, color: COLORS.slateLight, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patientEntries.map(entry => (
                        <tr key={entry.id} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
                          <td style={{ padding: '6px 8px', fontSize: 12, color: COLORS.slate, whiteSpace: 'nowrap' }}>{new Date(entry.endTime).toLocaleDateString()}</td>
                          <td style={{ padding: '6px 8px', fontSize: 12, color: COLORS.slate }}>{entry.activityType}</td>
                          <td style={{ padding: '6px 8px', fontSize: 12, color: COLORS.slate }}>{entry.modality}</td>
                          <td style={{ padding: '6px 8px', fontSize: 12, fontWeight: 600, color: COLORS.navy }}>{fmtMinSec(entry.durationMinutes)}</td>
                          <td style={{ padding: '6px 8px', fontSize: 12, color: COLORS.slateLight, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{entry.note || '\u2014'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div style={{ textAlign: 'center', color: COLORS.slateLight, fontSize: 13, padding: '8px 0' }}>No CCM sessions recorded this month</div>
              )}
            </div>
          </SectionCard>
        </div>
      </div>

      {/* ── Right Navigation ── */}
      <aside style={{ width: 200, background: COLORS.white, borderLeft: `1px solid ${COLORS.border}`, overflowY: 'auto', flexShrink: 0, padding: '16px 0' }}>
        <div style={{ padding: '0 14px 10px', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, letterSpacing: '1px', textTransform: 'uppercase' }}>
          Navigate To
        </div>
        {NAV_SECTIONS.map(section => {
          const isCollapsed = collapsedNav.has(section.id);
          return (
            <div key={section.id} style={{ marginBottom: 2 }}>
              <button
                onClick={() => toggleNavSection(section.id)}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  width: '100%', padding: '6px 14px', border: 'none', background: 'none',
                  cursor: 'pointer', fontSize: 11, fontWeight: 700, color: COLORS.slateLight,
                  letterSpacing: '0.8px', textTransform: 'uppercase', fontFamily: FONTS.body,
                  textAlign: 'left',
                }}
              >
                {section.label}
                {section.items.length > 1 && (isCollapsed
                  ? <ChevronRight style={{ width: 10, height: 10, color: '#b8c4ce' }} />
                  : <ChevronDown style={{ width: 10, height: 10, color: '#b8c4ce' }} />
                )}
              </button>
              {!isCollapsed && section.items.map(item => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => scrollTo(item.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      width: '100%', padding: '7px 14px 7px 20px', border: 'none',
                      background: isActive ? '#eef2f5' : 'transparent',
                      cursor: 'pointer', fontSize: 13, fontWeight: isActive ? 600 : 400,
                      color: isActive ? COLORS.navy : COLORS.slate,
                      fontFamily: FONTS.body, textAlign: 'left',
                      borderLeft: isActive ? `2px solid ${COLORS.slate}` : '2px solid transparent',
                      transition: 'all 0.1s',
                    }}
                    onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = '#eef2f5'; }}
                    onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                  >
                    <Icon style={{ width: 14, height: 14, opacity: isActive ? 1 : 0.5, flexShrink: 0 }} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          );
        })}
      </aside>
    </div>
  );
}
