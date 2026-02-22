import { useState, useCallback, useMemo } from 'react';
import {
  Target, Phone, MessageSquare, Home, AlertTriangle, Clock, CheckCircle2,
  Plus, Edit3, Trash2, X, ChevronDown, ChevronRight, Filter,
  Activity, Shield, User, Building2, Stethoscope,
  Mail, ArrowUpDown, Bell, ArrowLeft, Search, Users,
  ClipboardList, FileText, Megaphone,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { PATIENTS, type Patient } from '@/config/patientData';

/* ═══════════════════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════════════════ */
type CMSection = 'cm-timeline' | 'cm-care-plans' | 'cm-assessments' | 'cm-tasks' | 'cm-outreaches' | 'cm-goals';

interface TimelineEntry {
  id: string; date: string; time: string; type: string; performedBy: string; role: string;
  summary: string; duration: string; linkedGoal: string;
}
interface Assessment {
  id: string; name: string; type: string; status: string; date: string; score: string;
  administeredBy: string; notes: string;
}
interface Task {
  id: string; title: string; assignee: string; dueDate: string; status: string;
  priority: string; linkedGoal: string; notes: string;
}
interface Outreach {
  id: string; date: string; channel: string; direction: string; performedBy: string;
  outcome: string; summary: string; followUp: string;
}
interface Goal {
  id: string; title: string; category: string; status: string; priority: string;
  targetDate: string; baseline: string; current: string; notes: string;
}

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════════ */
const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  'Completed': { bg: '#d1fae5', text: '#046C4E', dot: '#046C4E' },
  'Met': { bg: '#d1fae5', text: '#046C4E', dot: '#046C4E' },
  'Active': { bg: '#d1fae5', text: '#046C4E', dot: '#046C4E' },
  'In Progress': { bg: '#fef3c7', text: '#9B6F12', dot: '#9B6F12' },
  'Open': { bg: '#fef3c7', text: '#9B6F12', dot: '#9B6F12' },
  'Pending': { bg: '#fef3c7', text: '#9B6F12', dot: '#9B6F12' },
  'Due': { bg: '#fef3c7', text: '#9B6F12', dot: '#9B6F12' },
  'Due Today': { bg: '#fef3c7', text: '#9B6F12', dot: '#9B6F12' },
  'Scheduled': { bg: '#ede9fe', text: '#6C2BD9', dot: '#6C2BD9' },
  'At Risk': { bg: '#fee2e2', text: '#C81E1E', dot: '#C81E1E' },
  'Overdue': { bg: '#fee2e2', text: '#C81E1E', dot: '#C81E1E' },
  'Not Started': { bg: '#f3f4f6', text: '#6B7280', dot: '#6B7280' },
  'Draft': { bg: '#f3f4f6', text: '#6B7280', dot: '#6B7280' },
  'Closed': { bg: '#f3f4f6', text: '#6B7280', dot: '#6B7280' },
};
const PRIORITY_COLORS: Record<string, { bg: string; text: string }> = {
  'High': { bg: '#fee2e2', text: '#C81E1E' },
  'Medium': { bg: '#fef3c7', text: '#9B6F12' },
  'Low': { bg: '#e0e7ff', text: '#4338ca' },
};
const TIMELINE_ICONS: Record<string, typeof Phone> = {
  'Phone Call': Phone, 'Office Visit': Stethoscope, 'Admission': Building2,
  'Discharge': Building2, 'Care Transition': Activity, 'Secure Message': MessageSquare,
  'Home Visit': Home, 'Alert': Bell, 'System Event': Shield,
};
const TIMELINE_COLORS: Record<string, string> = {
  'Phone Call': '#2563eb', 'Office Visit': '#059669', 'Admission': '#C81E1E',
  'Discharge': '#059669', 'Care Transition': '#d97706', 'Secure Message': '#7c3aed',
  'Home Visit': '#0891b2', 'Alert': '#C81E1E', 'System Event': '#64748b',
};
const RISK_COLORS: Record<string, { bg: string; text: string }> = {
  HIGH: { bg: '#fee2e2', text: '#C81E1E' },
  MEDIUM: { bg: '#fef3c7', text: '#9B6F12' },
  LOW: { bg: '#d1fae5', text: '#046C4E' },
};

/* ═══════════════════════════════════════════════════════════════
   SEEDED RANDOM + PATIENT POOL
   ═══════════════════════════════════════════════════════════════ */
function seededRandom(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
function pick<T>(a: T[], r: () => number): T { return a[Math.floor(r() * a.length)]; }

const ASSIGNED_PATIENTS = PATIENTS.slice(0, 83);

/* ═══════════════════════════════════════════════════════════════
   PER-PATIENT DATA GENERATORS
   ═══════════════════════════════════════════════════════════════ */
const STAFF = ['J. Rivera', 'D. Reyes', 'M. Santos', 'T. Nguyen', 'K. Johnson', 'L. Patel', 'S. Williams', 'A. Garcia'];
const ROLES = ['RN', 'RN', 'CHW', 'RN', 'LCSW', 'RN', 'PharmD', 'CHW'];

function generatePatientTimeline(p: Patient, idx: number): TimelineEntry[] {
  const r = seededRandom(idx * 2039 + 11);
  const types = Object.keys(TIMELINE_ICONS);
  const count = p.riskLevel === 'HIGH' ? 5 + Math.floor(r() * 5) : p.riskLevel === 'MEDIUM' ? 3 + Math.floor(r() * 4) : 2 + Math.floor(r() * 3);
  const conds = p.conditions.filter(c => c.status === 'Active').map(c => c.name);
  const entries: TimelineEntry[] = [];
  for (let i = 0; i < count; i++) {
    const dayOffset = Math.floor(r() * 60);
    const d = new Date(2026, 1, 14 - dayOffset);
    const dateStr = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
    const hr = 8 + Math.floor(r() * 9);
    const mn = Math.floor(r() * 4) * 15;
    const ap = hr >= 12 ? 'PM' : 'AM';
    const h12 = hr > 12 ? hr - 12 : hr;
    const type = pick(types, r);
    const staffIdx = Math.floor(r() * STAFF.length);
    const isSystem = type === 'Admission' || type === 'Discharge' || type === 'Care Transition' || type === 'System Event';
    const summaries: Record<string, string[]> = {
      'Phone Call': [`Monthly check-in. Discussed ${conds[0] || 'health'} management.`, `Outreach call – reviewed medication schedule and upcoming visits.`, `Follow-up regarding recent lab results. Patient reports compliance.`],
      'Office Visit': [`Routine follow-up for ${conds[0] || 'chronic conditions'}. Vitals stable.`, `PCP visit – reviewed care plan, adjusted medications.`],
      'Admission': [`ADT alert: Admitted to hospital. Dx: ${conds[0] || 'acute condition'}.`],
      'Discharge': [`ADT alert: Discharged. ${conds.length > 0 ? `Dx: ${conds[0]}.` : ''} Follow-up scheduled.`],
      'Care Transition': [`Care transition notification. Coordinating post-discharge follow-up.`],
      'Secure Message': [`Sent medication reminder via patient portal.`, `Patient portal message regarding upcoming appointment.`],
      'Home Visit': [`Home visit – SDOH assessment and environment review.`, `In-home assessment. Reviewed fall risk and safety modifications.`],
      'Alert': [`Risk score change detected. Review recommended.`],
      'System Event': [`Care plan auto-updated based on recent clinical data.`],
    };
    entries.push({
      id: `tl-${p.id}-${i}`,
      date: dateStr,
      time: `${h12}:${String(mn).padStart(2, '0')} ${ap}`,
      type,
      performedBy: isSystem ? 'System' : STAFF[staffIdx],
      role: isSystem ? '' : ROLES[staffIdx],
      summary: pick(summaries[type] || ['Activity logged.'], r),
      duration: (!isSystem && r() > 0.3) ? `${5 + Math.floor(r() * 40)} min` : '',
      linkedGoal: '',
    });
  }
  entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return entries;
}

function generatePatientAssessments(p: Patient, idx: number): Assessment[] {
  const r = seededRandom(idx * 3571 + 23);
  const pool: { name: string; type: string; scoreGen: () => string }[] = [
    { name: 'PHQ-9 Depression Screening', type: 'Behavioral Health', scoreGen: () => `Score: ${Math.floor(r() * 20)} (${r() < 0.5 ? 'Mild' : 'Moderate'})` },
    { name: 'SDOH Screening (AHC-HRSN)', type: 'SDOH', scoreGen: () => `Needs identified: ${pick(['Transportation', 'Financial strain', 'Food insecurity', 'Social isolation'], r)}` },
    { name: 'Fall Risk Assessment (Morse)', type: 'Functional', scoreGen: () => `Score: ${20 + Math.floor(r() * 60)} (${r() < 0.4 ? 'Low' : r() < 0.7 ? 'Moderate' : 'High'} Risk)` },
    { name: 'Diabetes Self-Management Assessment', type: 'Clinical', scoreGen: () => `Score: ${50 + Math.floor(r() * 50)}/100` },
    { name: 'Annual Wellness Visit Checklist', type: 'Clinical', scoreGen: () => '' },
    { name: 'Medication Adherence Assessment', type: 'Clinical', scoreGen: () => `PDC: ${60 + Math.floor(r() * 35)}%` },
    { name: 'HRA – Health Risk Assessment', type: 'Clinical', scoreGen: () => `Risk tier: ${p.riskLevel}` },
    { name: 'GAD-7 Anxiety Screening', type: 'Behavioral Health', scoreGen: () => `Score: ${Math.floor(r() * 15)} (${r() < 0.5 ? 'Mild' : 'Moderate'})` },
  ];
  const count = p.riskLevel === 'HIGH' ? 3 + Math.floor(r() * 3) : p.riskLevel === 'MEDIUM' ? 2 + Math.floor(r() * 3) : 1 + Math.floor(r() * 2);
  const selected = new Set<number>();
  while (selected.size < Math.min(count, pool.length)) selected.add(Math.floor(r() * pool.length));
  return Array.from(selected).map((pi, i) => {
    const a = pool[pi];
    const completed = r() > 0.4;
    const dayOff = Math.floor(r() * 90);
    const d = new Date(2026, 1, 14 - dayOff);
    const dateStr = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
    return {
      id: `as-${p.id}-${i}`,
      name: a.name, type: a.type,
      status: completed ? 'Completed' : (r() < 0.5 ? 'Due' : 'Overdue'),
      date: dateStr,
      score: completed ? a.scoreGen() : '',
      administeredBy: completed ? pick(STAFF, r) : '',
      notes: completed ? 'Assessment completed per care plan protocol.' : '',
    };
  });
}

function generatePatientTasks(p: Patient, idx: number): Task[] {
  const r = seededRandom(idx * 4723 + 37);
  const conds = p.conditions.filter(c => c.status === 'Active').map(c => c.name);
  const taskPool = [
    'Follow-up call', 'Medication reconciliation review', 'Schedule specialist follow-up',
    'Arrange transportation', 'Review lab results', 'Medication therapy management consult',
    'Update care plan', 'Coordinate referral', 'Send patient education materials',
    'Conduct home safety assessment', 'Schedule annual wellness visit', 'Check on symptom status',
  ];
  const assignees = ['Care Coordinator', 'PCP', 'Social Worker', 'Pharmacist', 'CHW', 'Specialist'];
  const count = p.riskLevel === 'HIGH' ? 4 + Math.floor(r() * 5) : p.riskLevel === 'MEDIUM' ? 3 + Math.floor(r() * 3) : 1 + Math.floor(r() * 3);
  return Array.from({ length: count }, (_, i) => {
    const dayOff = -5 + Math.floor(r() * 30);
    const d = new Date(2026, 1, 15 + dayOff);
    const dateStr = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
    const statuses = ['Due Today', 'Pending', 'In Progress', 'Completed', 'Overdue'];
    const priorities = ['High', 'Medium', 'Low'];
    const status = pick(statuses, r);
    return {
      id: `tk-${p.id}-${i}`,
      title: `${pick(taskPool, r)}${conds.length > 0 && r() > 0.5 ? ` (${conds[Math.floor(r() * conds.length)]})` : ''}`,
      assignee: pick(assignees, r),
      dueDate: dateStr,
      status,
      priority: pick(priorities, r),
      linkedGoal: '',
      notes: r() > 0.5 ? 'Per care plan protocol' : '',
    };
  });
}

function generatePatientOutreaches(p: Patient, idx: number): Outreach[] {
  const r = seededRandom(idx * 5881 + 43);
  const channels = ['Phone', 'Secure Message', 'Mail', 'Phone', 'Phone', 'SMS'];
  const outcomes = ['Reached – Completed', 'Voicemail Left', 'No Answer', 'Reached – Callback Needed', 'Letter Sent'];
  const count = p.riskLevel === 'HIGH' ? 4 + Math.floor(r() * 4) : p.riskLevel === 'MEDIUM' ? 2 + Math.floor(r() * 3) : 1 + Math.floor(r() * 2);
  return Array.from({ length: count }, (_, i) => {
    const dayOff = Math.floor(r() * 60);
    const d = new Date(2026, 1, 14 - dayOff);
    const dateStr = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}/${d.getFullYear()}`;
    const ch = pick(channels, r);
    const outcome = ch === 'Mail' ? 'Letter Sent' : pick(outcomes, r);
    const staffIdx = Math.floor(r() * STAFF.length);
    return {
      id: `or-${p.id}-${i}`,
      date: dateStr,
      channel: ch,
      direction: r() > 0.15 ? 'Outbound' : 'Inbound',
      performedBy: ch === 'Mail' ? 'System' : `${STAFF[staffIdx]}, ${ROLES[staffIdx]}`,
      outcome,
      summary: outcome.includes('Reached') ? 'Discussed care plan progress and upcoming tasks.' : outcome.includes('Voicemail') ? 'Left voicemail with callback number.' : outcome.includes('Letter') ? 'Mailed care materials / reminder.' : 'Attempted contact, no answer.',
      followUp: r() > 0.5 ? (() => { const fd = new Date(d.getTime() + (7 + Math.floor(r() * 14)) * 86400000); return `${String(fd.getMonth() + 1).padStart(2, '0')}/${String(fd.getDate()).padStart(2, '0')}/${fd.getFullYear()}`; })() : '',
    };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/* Goal generation (kept from prior version) */
const GOAL_TEMPLATES: Record<string, Omit<Goal, 'id'>[]> = {
  'Type 2 Diabetes': [
    { title: 'Reduce HbA1c to < 7.0%', category: 'Clinical', status: 'In Progress', priority: 'High', targetDate: '06/01/2026', baseline: '', current: '', notes: 'Dietary counseling, medication adjustment, DSME referral' },
    { title: 'Enroll in diabetes self-management education', category: 'Education', status: 'Not Started', priority: 'Medium', targetDate: '04/15/2026', baseline: '', current: '', notes: 'Referral to local DSME program' },
  ],
  'Essential Hypertension': [
    { title: 'Blood pressure consistently < 130/80', category: 'Clinical', status: 'In Progress', priority: 'High', targetDate: '05/01/2026', baseline: '', current: '', notes: 'Medication titration, daily home monitoring' },
  ],
  'Congestive Heart Failure': [
    { title: 'Reduce CHF exacerbation hospital readmissions', category: 'Clinical', status: 'In Progress', priority: 'High', targetDate: '08/01/2026', baseline: '', current: '', notes: 'Daily weight monitoring, sodium restriction, diuretic management' },
    { title: 'Daily weight and symptom self-monitoring', category: 'Self-Management', status: 'Not Started', priority: 'Medium', targetDate: '03/15/2026', baseline: '', current: '', notes: 'Establish daily log with patient' },
  ],
  'CKD Stage 3': [
    { title: 'Maintain eGFR stability > 45 mL/min', category: 'Clinical', status: 'In Progress', priority: 'High', targetDate: 'Ongoing', baseline: '', current: '', notes: 'Nephrology referral, renal diet' },
  ],
  'CKD Stage 4': [
    { title: 'Slow CKD progression', category: 'Clinical', status: 'In Progress', priority: 'High', targetDate: 'Ongoing', baseline: '', current: '', notes: 'Nephrology consult, medication adjustment' },
  ],
  'COPD': [
    { title: 'Reduce COPD exacerbation frequency', category: 'Clinical', status: 'In Progress', priority: 'High', targetDate: '07/01/2026', baseline: '', current: '', notes: 'Pulmonary rehab, inhaler technique review' },
  ],
  'Major Depressive Disorder': [
    { title: 'Reduce PHQ-9 score to < 5 (remission)', category: 'Behavioral Health', status: 'In Progress', priority: 'Medium', targetDate: '06/01/2026', baseline: '', current: '', notes: 'BHI follow-up, therapy referral' },
  ],
  'Obesity': [
    { title: 'Achieve 5% body weight reduction', category: 'Self-Management', status: 'Not Started', priority: 'Medium', targetDate: '09/01/2026', baseline: '', current: '', notes: 'Nutrition counseling, physical activity plan' },
  ],
};
const COMMON_GOALS: Omit<Goal, 'id'>[] = [
  { title: 'Medication adherence > 90%', category: 'Self-Management', status: 'In Progress', priority: 'High', targetDate: 'Ongoing', baseline: '', current: '', notes: 'Pill organizer, phone reminders, pharmacist MTM consult' },
  { title: 'Complete annual wellness visit', category: 'Preventive', status: 'Scheduled', priority: 'Medium', targetDate: '03/31/2026', baseline: '', current: '', notes: 'Schedule and ensure completion' },
];

function generatePatientGoals(p: Patient, idx: number): Goal[] {
  const r = seededRandom(idx * 1337 + 7);
  const goals: Goal[] = [];
  let gIdx = 0;
  const conds = p.conditions.filter(c => c.status === 'Active').map(c => c.name);
  for (const cond of conds) {
    const templateKey = Object.keys(GOAL_TEMPLATES).find(k => cond.includes(k));
    if (templateKey) {
      for (const tg of GOAL_TEMPLATES[templateKey]) {
        const statuses = ['In Progress', 'At Risk', 'Met', 'Not Started', 'Scheduled'];
        const status = r() < 0.35 ? 'In Progress' : r() < 0.5 ? 'At Risk' : r() < 0.7 ? tg.status : pick(statuses, r);
        goals.push({ ...tg, id: `pg-${p.id}-${gIdx++}`, status,
          baseline: tg.category === 'Clinical' && r() > 0.3 ? `${(5 + r() * 5).toFixed(1)}` : '',
          current: tg.category === 'Clinical' && r() > 0.3 ? `${(4 + r() * 4).toFixed(1)}` : '',
        });
      }
    }
  }
  for (const cg of COMMON_GOALS) {
    const status = r() < 0.3 ? 'In Progress' : r() < 0.5 ? 'At Risk' : r() < 0.7 ? 'Met' : cg.status;
    goals.push({ ...cg, id: `pg-${p.id}-${gIdx++}`, status });
  }
  return goals;
}

/* ═══════════════════════════════════════════════════════════════
   PRECOMPUTED PER-PATIENT DATA
   ═══════════════════════════════════════════════════════════════ */
interface PatientCMData {
  patient: Patient;
  timeline: TimelineEntry[];
  assessments: Assessment[];
  tasks: Task[];
  outreaches: Outreach[];
  goals: Goal[];
}

const ALL_PATIENT_CM_DATA: PatientCMData[] = ASSIGNED_PATIENTS.map((p, i) => ({
  patient: p,
  timeline: generatePatientTimeline(p, i),
  assessments: generatePatientAssessments(p, i),
  tasks: generatePatientTasks(p, i),
  outreaches: generatePatientOutreaches(p, i),
  goals: generatePatientGoals(p, i),
}));

/* ═══════════════════════════════════════════════════════════════
   SHARED UI COMPONENTS
   ═══════════════════════════════════════════════════════════════ */
function StatusBadge({ status }: { status: string }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS['Not Started'];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 10px', borderRadius: 20, background: c.bg, fontSize: 11, fontWeight: 600, color: c.text, fontFamily: FONTS.body, whiteSpace: 'nowrap' }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: c.dot }} />
      {status}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  const c = PRIORITY_COLORS[priority] || PRIORITY_COLORS['Medium'];
  return (
    <span style={{ display: 'inline-flex', padding: '2px 8px', borderRadius: 20, background: c.bg, fontSize: 11, fontWeight: 600, color: c.text, fontFamily: FONTS.body }}>
      {priority}
    </span>
  );
}

function SectionCard({ title, children, actions }: { title: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.border}`, marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 20px', borderBottom: `1px solid ${COLORS.borderLight}` }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>{title}</h3>
        {actions}
      </div>
      <div style={{ padding: '16px 20px' }}>{children}</div>
    </div>
  );
}

function Modal({ title, onClose, children, width = 520 }: { title: string; onClose: () => void; children: React.ReactNode; width?: number }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(15,26,46,0.4)', backdropFilter: 'blur(2px)' }} />
      <div style={{ position: 'relative', background: COLORS.white, borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', width, maxHeight: '85vh', overflow: 'auto', fontFamily: FONTS.body }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: `1px solid ${COLORS.border}` }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>{title}</h3>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 4 }}><X style={{ width: 18, height: 18, color: COLORS.slateLight }} /></button>
        </div>
        <div style={{ padding: '20px 24px' }}>{children}</div>
      </div>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.slate, marginBottom: 4, fontFamily: FONTS.body }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '8px 12px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
  fontSize: 13, fontFamily: FONTS.body, color: COLORS.slate, outline: 'none', boxSizing: 'border-box',
};
const selectStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer', background: COLORS.white };
const textareaStyle: React.CSSProperties = { ...inputStyle, minHeight: 80, resize: 'vertical' as const };
const btnPrimary: React.CSSProperties = {
  padding: '8px 20px', borderRadius: 8, border: 'none', background: '#1A56DB', color: '#fff',
  fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
};
const btnSecondary: React.CSSProperties = {
  padding: '8px 20px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.white,
  color: COLORS.slate, fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: FONTS.body,
};
const btnAdd: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 14px', borderRadius: 8,
  border: 'none', background: '#1A56DB', color: '#fff', fontSize: 12, fontWeight: 600,
  cursor: 'pointer', fontFamily: FONTS.body,
};
const btnIcon: React.CSSProperties = {
  border: 'none', background: 'none', cursor: 'pointer', padding: 4, borderRadius: 4,
  display: 'inline-flex', alignItems: 'center',
};

function ConfirmDialog({ message, onConfirm, onCancel }: { message: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Modal title="Confirm" onClose={onCancel} width={380}>
      <p style={{ fontSize: 13, color: COLORS.slate, marginBottom: 20, lineHeight: 1.5 }}>{message}</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
        <button onClick={onCancel} style={btnSecondary}>Cancel</button>
        <button onClick={onConfirm} style={{ ...btnPrimary, background: '#C81E1E' }}>Delete</button>
      </div>
    </Modal>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PATIENT HEADER BAR (for drill-down views)
   ═══════════════════════════════════════════════════════════════ */
function PatientHeader({ patient, onBack }: { patient: Patient; onBack: () => void }) {
  const rc = RISK_COLORS[patient.riskLevel] || RISK_COLORS.LOW;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20, background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: '14px 20px' }}>
      <button onClick={onBack} style={{ ...btnIcon, padding: 6, borderRadius: 8, background: '#f0f4fa' }}>
        <ArrowLeft style={{ width: 16, height: 16, color: COLORS.slate }} />
      </button>
      <div style={{ width: 36, height: 36, borderRadius: 18, background: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <User style={{ width: 18, height: 18, color: '#2563eb' }} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{patient.firstName} {patient.lastName}</div>
        <div style={{ fontSize: 11, color: COLORS.slateLight }}>{patient.age}{patient.gender === 'Female' ? 'F' : 'M'} · MRN {patient.mrn} · PCP: {patient.pcp}</div>
      </div>
      <span style={{ padding: '3px 10px', borderRadius: 20, background: rc.bg, color: rc.text, fontSize: 11, fontWeight: 700 }}>{patient.riskLevel} Risk</span>
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {patient.conditions.filter(c => c.status === 'Active').slice(0, 4).map(c => (
          <span key={c.name} style={{ padding: '2px 8px', borderRadius: 20, background: '#f1f5f9', color: COLORS.slate, fontSize: 10, fontWeight: 600, whiteSpace: 'nowrap' }}>{c.name}</span>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   REUSABLE PATIENT LIST TABLE
   ═══════════════════════════════════════════════════════════════ */
interface PatientListColumn { label: string; key: string; }

function PatientListView({ data, columns, kpis, onSelect }: {
  data: { patient: Patient; stats: Record<string, number | string> }[];
  columns: PatientListColumn[];
  kpis: { label: string; value: string; icon: typeof Phone; color: string }[];
  onSelect: (id: string) => void;
}) {
  const [searchText, setSearchText] = useState('');
  const [riskFilter, setRiskFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'risk' | 'name'>('risk');

  const filtered = useMemo(() => {
    let list = [...data];
    if (searchText) {
      const q = searchText.toLowerCase();
      list = list.filter(d => `${d.patient.firstName} ${d.patient.lastName}`.toLowerCase().includes(q) || d.patient.mrn.toLowerCase().includes(q));
    }
    if (riskFilter !== 'All') list = list.filter(d => d.patient.riskLevel === riskFilter);
    const riskOrder: Record<string, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
    list.sort((a, b) => sortBy === 'risk' ? riskOrder[b.patient.riskLevel] - riskOrder[a.patient.riskLevel] : `${a.patient.lastName}`.localeCompare(`${b.patient.lastName}`));
    return list;
  }, [data, searchText, riskFilter, sortBy]);

  return (
    <div>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${kpis.length}, 1fr)`, gap: 12, marginBottom: 20 }}>
        {kpis.map(k => {
          const Icon = k.icon;
          return (
            <div key={k.label} style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: k.color + '12', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon style={{ width: 18, height: 18, color: k.color }} />
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, lineHeight: 1 }}>{k.value}</div>
                <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, marginTop: 2 }}>{k.label}</div>
              </div>
            </div>
          );
        })}
      </div>
      {/* Filters */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, gap: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <Search style={{ position: 'absolute', left: 10, top: 8, width: 14, height: 14, color: COLORS.slateLight }} />
            <input value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="Search patients..." style={{ ...inputStyle, paddingLeft: 30, width: 220, fontSize: 12 }} />
          </div>
          <Filter style={{ width: 14, height: 14, color: COLORS.slateLight }} />
          <select value={riskFilter} onChange={e => setRiskFilter(e.target.value)} style={{ ...selectStyle, width: 'auto', padding: '4px 8px', fontSize: 11 }}>
            {['All', 'HIGH', 'MEDIUM', 'LOW'].map(o => <option key={o} value={o}>Risk: {o}</option>)}
          </select>
          <button onClick={() => setSortBy(s => s === 'risk' ? 'name' : 'risk')} style={{ ...btnSecondary, fontSize: 11, padding: '4px 10px', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ArrowUpDown style={{ width: 12, height: 12 }} /> Sort: {sortBy === 'risk' ? 'Risk Level' : 'Name'}
          </button>
        </div>
        <span style={{ fontSize: 12, color: COLORS.slateLight, fontWeight: 600 }}>{filtered.length} patient{filtered.length !== 1 ? 's' : ''}</span>
      </div>
      {/* Table */}
      <div style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: FONTS.body, fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              <th style={{ textAlign: 'left', padding: '10px 12px', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Patient</th>
              <th style={{ textAlign: 'left', padding: '10px 12px', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Risk</th>
              {columns.map(c => (
                <th key={c.key} style={{ textAlign: 'center', padding: '10px 12px', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{c.label}</th>
              ))}
              <th style={{ width: 30 }} />
            </tr>
          </thead>
          <tbody>
            {filtered.map(d => {
              const rc = RISK_COLORS[d.patient.riskLevel] || RISK_COLORS.LOW;
              return (
                <tr key={d.patient.id} onClick={() => onSelect(d.patient.id)}
                  style={{ borderBottom: `1px solid ${COLORS.borderLight}`, cursor: 'pointer', transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#f8fafc')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <td style={{ padding: '10px 12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 16, background: '#dbeafe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <User style={{ width: 15, height: 15, color: '#2563eb' }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: COLORS.navy }}>{d.patient.firstName} {d.patient.lastName}</div>
                        <div style={{ fontSize: 11, color: COLORS.slateLight }}>{d.patient.age}{d.patient.gender === 'Female' ? 'F' : 'M'} · {d.patient.conditions.filter(c => c.status === 'Active').slice(0, 2).map(c => c.name).join(', ')}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ padding: '2px 8px', borderRadius: 20, background: rc.bg, color: rc.text, fontSize: 11, fontWeight: 700 }}>{d.patient.riskLevel}</span>
                  </td>
                  {columns.map(c => (
                    <td key={c.key} style={{ padding: '10px 12px', textAlign: 'center', fontSize: 13, fontWeight: 600, color: COLORS.navy }}>{d.stats[c.key]}</td>
                  ))}
                  <td style={{ padding: '10px 12px' }}><ChevronRight style={{ width: 16, height: 16, color: COLORS.slateLight }} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DETAIL: TIMELINE
   ═══════════════════════════════════════════════════════════════ */
function TimelineDetail({ entries, goals, onAdd, onEdit }: {
  entries: TimelineEntry[]; goals: Goal[];
  onAdd: (e: TimelineEntry) => void; onEdit: (e: TimelineEntry) => void;
}) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<TimelineEntry | null>(null);
  const [filterType, setFilterType] = useState('All');
  const types = ['All', ...new Set(entries.map(e => e.type))];
  const filtered = filterType === 'All' ? entries : entries.filter(e => e.type === filterType);
  const blank: TimelineEntry = { id: `t${Date.now()}`, date: '', time: '', type: 'Phone Call', performedBy: '', role: '', summary: '', duration: '', linkedGoal: '' };
  const handleSave = (e: TimelineEntry) => { if (editing) onEdit(e); else onAdd(e); setShowModal(false); setEditing(null); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {types.map(t => (
            <button key={t} onClick={() => setFilterType(t)} style={{ padding: '4px 12px', borderRadius: 20, border: `1px solid ${filterType === t ? '#1A56DB' : COLORS.border}`, background: filterType === t ? '#1A56DB10' : COLORS.white, color: filterType === t ? '#1A56DB' : COLORS.slate, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body }}>{t}</button>
          ))}
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true); }} style={btnAdd}><Plus style={{ width: 13, height: 13 }} /> Log Activity</button>
      </div>
      <div style={{ position: 'relative', paddingLeft: 32 }}>
        <div style={{ position: 'absolute', left: 14, top: 0, bottom: 0, width: 2, background: COLORS.border }} />
        {filtered.map(entry => {
          const Icon = TIMELINE_ICONS[entry.type] || Activity;
          const color = TIMELINE_COLORS[entry.type] || COLORS.slate;
          return (
            <div key={entry.id} style={{ position: 'relative', marginBottom: 20, background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, padding: '14px 18px' }}>
              <div style={{ position: 'absolute', left: -25, top: 18, width: 24, height: 24, borderRadius: 12, background: color + '15', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `2px solid ${COLORS.white}` }}>
                <Icon style={{ width: 12, height: 12, color }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color, fontFamily: FONTS.body }}>{entry.type}</span>
                    <span style={{ fontSize: 11, color: COLORS.slateLight }}>·</span>
                    <span style={{ fontSize: 11, color: COLORS.slateLight }}>{entry.date} {entry.time}</span>
                    {entry.duration && <span style={{ fontSize: 11, color: COLORS.slateLight }}>· {entry.duration}</span>}
                  </div>
                  <p style={{ fontSize: 13, color: COLORS.slate, lineHeight: 1.5, margin: '4px 0 0', fontFamily: FONTS.body }}>{entry.summary}</p>
                  <div style={{ display: 'flex', gap: 12, marginTop: 6, fontSize: 11, color: COLORS.slateLight }}>
                    <span>{entry.performedBy}{entry.role ? `, ${entry.role}` : ''}</span>
                  </div>
                </div>
                <button onClick={() => { setEditing(entry); setShowModal(true); }} style={btnIcon}><Edit3 style={{ width: 14, height: 14, color: COLORS.slateLight }} /></button>
              </div>
            </div>
          );
        })}
      </div>
      {showModal && <TimelineModal initial={editing || blank} goals={goals} onSave={handleSave} onClose={() => { setShowModal(false); setEditing(null); }} />}
    </div>
  );
}

function TimelineModal({ initial, goals, onSave, onClose }: { initial: TimelineEntry; goals: Goal[]; onSave: (e: TimelineEntry) => void; onClose: () => void }) {
  const [form, setForm] = useState({ ...initial });
  const u = (k: keyof TimelineEntry, v: string) => setForm(f => ({ ...f, [k]: v }));
  return (
    <Modal title={initial.date ? 'Edit Activity' : 'Log Activity'} onClose={onClose}>
      <FormField label="Date"><input style={inputStyle} value={form.date} onChange={e => u('date', e.target.value)} placeholder="MM/DD/YYYY" /></FormField>
      <FormField label="Time"><input style={inputStyle} value={form.time} onChange={e => u('time', e.target.value)} placeholder="HH:MM AM/PM" /></FormField>
      <FormField label="Type"><select style={selectStyle} value={form.type} onChange={e => u('type', e.target.value)}>{Object.keys(TIMELINE_ICONS).map(t => <option key={t}>{t}</option>)}</select></FormField>
      <FormField label="Performed By"><input style={inputStyle} value={form.performedBy} onChange={e => u('performedBy', e.target.value)} /></FormField>
      <FormField label="Summary"><textarea style={textareaStyle} value={form.summary} onChange={e => u('summary', e.target.value)} /></FormField>
      <FormField label="Duration"><input style={inputStyle} value={form.duration} onChange={e => u('duration', e.target.value)} placeholder="e.g. 18 min" /></FormField>
      <FormField label="Linked Goal"><select style={selectStyle} value={form.linkedGoal} onChange={e => u('linkedGoal', e.target.value)}><option value="">None</option>{goals.map(g => <option key={g.id} value={g.title}>{g.title}</option>)}</select></FormField>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}><button onClick={onClose} style={btnSecondary}>Cancel</button><button onClick={() => onSave(form)} style={btnPrimary}>Save</button></div>
    </Modal>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DETAIL: CARE PLANS
   ═══════════════════════════════════════════════════════════════ */
function CarePlansDetail({ goals, tasks, patient }: { goals: Goal[]; tasks: Task[]; patient: Patient }) {
  const [expandedGoal, setExpandedGoal] = useState<string | null>(null);
  const openTasks = tasks.filter(t => t.status !== 'Completed').length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const barrierCount = patient.sdoh.filter(s => s.result === 'Positive').length || 1;
  const goalStatusCounts = useMemo(() => { const c: Record<string, number> = {}; goals.forEach(g => { c[g.status] = (c[g.status] || 0) + 1; }); return c; }, [goals]);

  return (
    <div>
      <SectionCard title="Chronic Disease Management Plan" actions={<StatusBadge status="Active" />}>
        <div style={{ display: 'flex', gap: 10, fontSize: 12, color: COLORS.slateLight }}>
          <span><strong>Coordinator:</strong> {pick(STAFF, seededRandom(patient.id.length * 7))}</span><span>·</span>
          <span><strong>PCP:</strong> {patient.pcp}</span>
        </div>
      </SectionCard>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
        {[
          { label: 'Goals', value: String(goals.length), sub: Object.entries(goalStatusCounts).map(([s, c]) => `${c} ${s}`).join(', '), color: '#1A56DB' },
          { label: 'Tasks', value: `${openTasks} Open`, sub: `${completedTasks} Completed`, color: '#d97706' },
          { label: 'Barriers', value: String(barrierCount), sub: patient.sdoh.filter(s => s.result === 'Positive').map(s => s.domain).slice(0, 3).join(', ') || 'None identified', color: '#C81E1E' },
          { label: 'Active Conditions', value: String(patient.conditions.filter(c => c.status === 'Active').length), sub: patient.conditions.filter(c => c.status === 'Active').slice(0, 2).map(c => c.name).join(', '), color: '#059669' },
        ].map(c => (
          <div key={c.label} style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, padding: '14px 16px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.3px', marginBottom: 4 }}>{c.label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head }}>{c.value}</div>
            <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 2 }}>{c.sub}</div>
          </div>
        ))}
      </div>
      <SectionCard title="Goals & Linked Tasks">
        {goals.map(g => {
          const linked = tasks.filter(t => t.linkedGoal === g.title);
          const isExp = expandedGoal === g.id;
          return (
            <div key={g.id} style={{ borderBottom: `1px solid ${COLORS.borderLight}`, paddingBottom: 12, marginBottom: 12 }}>
              <div onClick={() => setExpandedGoal(isExp ? null : g.id)} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                {isExp ? <ChevronDown style={{ width: 14, height: 14, color: COLORS.slateLight }} /> : <ChevronRight style={{ width: 14, height: 14, color: COLORS.slateLight }} />}
                <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.navy, flex: 1 }}>{g.title}</span>
                <StatusBadge status={g.status} /><PriorityBadge priority={g.priority} />
                <span style={{ fontSize: 11, color: COLORS.slateLight }}>{linked.length} task{linked.length !== 1 ? 's' : ''}</span>
              </div>
              {isExp && linked.length > 0 && <div style={{ marginLeft: 24, marginTop: 8 }}>{linked.map(t => (
                <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', fontSize: 12 }}>
                  <CheckCircle2 style={{ width: 14, height: 14, color: t.status === 'Completed' ? '#046C4E' : COLORS.slateLight }} />
                  <span style={{ flex: 1, color: COLORS.slate, textDecoration: t.status === 'Completed' ? 'line-through' : 'none' }}>{t.title}</span>
                  <StatusBadge status={t.status} />
                </div>
              ))}</div>}
              {isExp && linked.length === 0 && <div style={{ marginLeft: 24, marginTop: 8, fontSize: 12, color: COLORS.slateLight, fontStyle: 'italic' }}>No linked tasks</div>}
            </div>
          );
        })}
      </SectionCard>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DETAIL: ASSESSMENTS
   ═══════════════════════════════════════════════════════════════ */
function AssessmentsDetail({ assessments, onAdd, onEdit, onDelete }: {
  assessments: Assessment[]; onAdd: (a: Assessment) => void; onEdit: (a: Assessment) => void; onDelete: (id: string) => void;
}) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Assessment | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const blank: Assessment = { id: `a${Date.now()}`, name: '', type: 'Clinical', status: 'Due', date: '', score: '', administeredBy: '', notes: '' };
  const handleSave = (a: Assessment) => { if (editing) onEdit(a); else onAdd(a); setShowModal(false); setEditing(null); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}><button onClick={() => { setEditing(null); setShowModal(true); }} style={btnAdd}><Plus style={{ width: 13, height: 13 }} /> Add Assessment</button></div>
      <div style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: FONTS.body, fontSize: 13 }}>
          <thead><tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>{['Assessment', 'Type', 'Status', 'Date', 'Score / Result', 'Administered By', ''].map(h => <th key={h} style={{ textAlign: 'left', padding: '10px 14px', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>)}</tr></thead>
          <tbody>{assessments.map(a => (
            <><tr key={a.id} style={{ borderBottom: `1px solid ${COLORS.borderLight}`, cursor: a.status === 'Completed' ? 'pointer' : 'default' }} onClick={() => a.status === 'Completed' && setExpanded(expanded === a.id ? null : a.id)}>
              <td style={{ padding: '10px 14px', fontWeight: 600, color: COLORS.navy }}>{a.name}</td>
              <td style={{ padding: '10px 14px', color: COLORS.slate }}>{a.type}</td>
              <td style={{ padding: '10px 14px' }}><StatusBadge status={a.status} /></td>
              <td style={{ padding: '10px 14px', color: COLORS.slate }}>{a.date}</td>
              <td style={{ padding: '10px 14px', color: COLORS.slate, maxWidth: 200 }}>{a.score || '—'}</td>
              <td style={{ padding: '10px 14px', color: COLORS.slateLight }}>{a.administeredBy || '—'}</td>
              <td style={{ padding: '10px 14px', textAlign: 'right' }}>
                <button onClick={e => { e.stopPropagation(); setEditing(a); setShowModal(true); }} style={btnIcon}><Edit3 style={{ width: 14, height: 14, color: COLORS.slateLight }} /></button>
                <button onClick={e => { e.stopPropagation(); setConfirmDelete(a.id); }} style={btnIcon}><Trash2 style={{ width: 14, height: 14, color: COLORS.slateLight }} /></button>
              </td>
            </tr>
            {expanded === a.id && a.notes && <tr key={`${a.id}-n`}><td colSpan={7} style={{ padding: '8px 14px 12px 28px', background: '#f8fafc', fontSize: 12, color: COLORS.slate, borderBottom: `1px solid ${COLORS.borderLight}` }}><strong>Notes:</strong> {a.notes}</td></tr>}</>
          ))}</tbody>
        </table>
      </div>
      {showModal && <AssessmentModal initial={editing || blank} onSave={handleSave} onClose={() => { setShowModal(false); setEditing(null); }} />}
      {confirmDelete && <ConfirmDialog message="Delete this assessment?" onConfirm={() => { onDelete(confirmDelete); setConfirmDelete(null); }} onCancel={() => setConfirmDelete(null)} />}
    </div>
  );
}

function AssessmentModal({ initial, onSave, onClose }: { initial: Assessment; onSave: (a: Assessment) => void; onClose: () => void }) {
  const [form, setForm] = useState({ ...initial });
  const u = (k: keyof Assessment, v: string) => setForm(f => ({ ...f, [k]: v }));
  return (
    <Modal title={initial.name ? 'Edit Assessment' : 'Add Assessment'} onClose={onClose}>
      <FormField label="Assessment Name"><input style={inputStyle} value={form.name} onChange={e => u('name', e.target.value)} /></FormField>
      <FormField label="Type"><select style={selectStyle} value={form.type} onChange={e => u('type', e.target.value)}>{['Clinical', 'SDOH', 'Functional', 'Behavioral Health', 'Fall Risk'].map(t => <option key={t}>{t}</option>)}</select></FormField>
      <FormField label="Status"><select style={selectStyle} value={form.status} onChange={e => u('status', e.target.value)}>{['Completed', 'Due', 'Overdue'].map(s => <option key={s}>{s}</option>)}</select></FormField>
      <FormField label="Date"><input style={inputStyle} value={form.date} onChange={e => u('date', e.target.value)} placeholder="MM/DD/YYYY" /></FormField>
      <FormField label="Score / Result"><input style={inputStyle} value={form.score} onChange={e => u('score', e.target.value)} /></FormField>
      <FormField label="Administered By"><input style={inputStyle} value={form.administeredBy} onChange={e => u('administeredBy', e.target.value)} /></FormField>
      <FormField label="Notes"><textarea style={textareaStyle} value={form.notes} onChange={e => u('notes', e.target.value)} /></FormField>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}><button onClick={onClose} style={btnSecondary}>Cancel</button><button onClick={() => onSave(form)} style={btnPrimary}>Save</button></div>
    </Modal>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DETAIL: TASKS
   ═══════════════════════════════════════════════════════════════ */
function TasksDetail({ tasks, goals, onAdd, onEdit, onDelete, onComplete }: {
  tasks: Task[]; goals: Goal[]; onAdd: (t: Task) => void; onEdit: (t: Task) => void; onDelete: (id: string) => void; onComplete: (id: string) => void;
}) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority'>('dueDate');
  const statuses = ['All', ...new Set(tasks.map(t => t.status))];
  const filtered = useMemo(() => {
    let list = [...tasks];
    if (filterStatus !== 'All') list = list.filter(t => t.status === filterStatus);
    const pO: Record<string, number> = { High: 0, Medium: 1, Low: 2 };
    if (sortBy === 'priority') list.sort((a, b) => (pO[a.priority] ?? 9) - (pO[b.priority] ?? 9));
    else list.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    return list;
  }, [tasks, filterStatus, sortBy]);
  const blank: Task = { id: `tk${Date.now()}`, title: '', assignee: 'Care Coordinator', dueDate: '', status: 'Pending', priority: 'Medium', linkedGoal: '', notes: '' };
  const handleSave = (t: Task) => { if (editing) onEdit(t); else onAdd(t); setShowModal(false); setEditing(null); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <Filter style={{ width: 14, height: 14, color: COLORS.slateLight }} />
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ ...selectStyle, width: 'auto', padding: '4px 8px', fontSize: 11 }}>{statuses.map(s => <option key={s} value={s}>Status: {s}</option>)}</select>
          <button onClick={() => setSortBy(s => s === 'dueDate' ? 'priority' : 'dueDate')} style={{ ...btnSecondary, fontSize: 11, padding: '4px 10px', display: 'inline-flex', alignItems: 'center', gap: 4 }}><ArrowUpDown style={{ width: 12, height: 12 }} /> Sort: {sortBy === 'dueDate' ? 'Due Date' : 'Priority'}</button>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true); }} style={btnAdd}><Plus style={{ width: 13, height: 13 }} /> Add Task</button>
      </div>
      <div style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: FONTS.body, fontSize: 13 }}>
          <thead><tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>{['', 'Task', 'Assignee', 'Due', 'Status', 'Priority', ''].map(h => <th key={h} style={{ textAlign: 'left', padding: '10px 12px', fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>)}</tr></thead>
          <tbody>{filtered.map(t => (
            <tr key={t.id} style={{ borderBottom: `1px solid ${COLORS.borderLight}` }}>
              <td style={{ padding: '10px 8px 10px 14px', width: 30 }}><button onClick={() => onComplete(t.id)} style={{ ...btnIcon, opacity: t.status === 'Completed' ? 0.4 : 1 }}><CheckCircle2 style={{ width: 18, height: 18, color: t.status === 'Completed' ? '#046C4E' : COLORS.border }} /></button></td>
              <td style={{ padding: '10px 12px' }}><div style={{ fontWeight: 600, color: COLORS.navy, textDecoration: t.status === 'Completed' ? 'line-through' : 'none' }}>{t.title}</div>{t.notes && <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 2 }}>{t.notes}</div>}</td>
              <td style={{ padding: '10px 12px', color: COLORS.slate }}>{t.assignee}</td>
              <td style={{ padding: '10px 12px', color: COLORS.slate, whiteSpace: 'nowrap' }}>{t.dueDate}</td>
              <td style={{ padding: '10px 12px' }}><StatusBadge status={t.status} /></td>
              <td style={{ padding: '10px 12px' }}><PriorityBadge priority={t.priority} /></td>
              <td style={{ padding: '10px 12px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                <button onClick={() => { setEditing(t); setShowModal(true); }} style={btnIcon}><Edit3 style={{ width: 14, height: 14, color: COLORS.slateLight }} /></button>
                <button onClick={() => setConfirmDelete(t.id)} style={btnIcon}><Trash2 style={{ width: 14, height: 14, color: COLORS.slateLight }} /></button>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      {showModal && <TaskModal initial={editing || blank} goals={goals} onSave={handleSave} onClose={() => { setShowModal(false); setEditing(null); }} />}
      {confirmDelete && <ConfirmDialog message="Delete this task?" onConfirm={() => { onDelete(confirmDelete); setConfirmDelete(null); }} onCancel={() => setConfirmDelete(null)} />}
    </div>
  );
}

function TaskModal({ initial, goals, onSave, onClose }: { initial: Task; goals: Goal[]; onSave: (t: Task) => void; onClose: () => void }) {
  const [form, setForm] = useState({ ...initial });
  const u = (k: keyof Task, v: string) => setForm(f => ({ ...f, [k]: v }));
  return (
    <Modal title={initial.title ? 'Edit Task' : 'Add Task'} onClose={onClose}>
      <FormField label="Task Title"><input style={inputStyle} value={form.title} onChange={e => u('title', e.target.value)} /></FormField>
      <FormField label="Assignee"><select style={selectStyle} value={form.assignee} onChange={e => u('assignee', e.target.value)}>{['Care Coordinator', 'PCP', 'Specialist', 'Social Worker', 'Pharmacist', 'CHW'].map(a => <option key={a}>{a}</option>)}</select></FormField>
      <FormField label="Due Date"><input style={inputStyle} value={form.dueDate} onChange={e => u('dueDate', e.target.value)} placeholder="MM/DD/YYYY" /></FormField>
      <FormField label="Status"><select style={selectStyle} value={form.status} onChange={e => u('status', e.target.value)}>{['Due Today', 'Pending', 'In Progress', 'Completed', 'Overdue'].map(s => <option key={s}>{s}</option>)}</select></FormField>
      <FormField label="Priority"><select style={selectStyle} value={form.priority} onChange={e => u('priority', e.target.value)}>{['High', 'Medium', 'Low'].map(p => <option key={p}>{p}</option>)}</select></FormField>
      <FormField label="Linked Goal"><select style={selectStyle} value={form.linkedGoal} onChange={e => u('linkedGoal', e.target.value)}><option value="">None</option>{goals.map(g => <option key={g.id} value={g.title}>{g.title}</option>)}</select></FormField>
      <FormField label="Notes"><textarea style={textareaStyle} value={form.notes} onChange={e => u('notes', e.target.value)} /></FormField>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}><button onClick={onClose} style={btnSecondary}>Cancel</button><button onClick={() => onSave(form)} style={btnPrimary}>Save</button></div>
    </Modal>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DETAIL: OUTREACHES
   ═══════════════════════════════════════════════════════════════ */
function OutreachesDetail({ outreaches, onAdd, onEdit, onDelete }: {
  outreaches: Outreach[]; onAdd: (o: Outreach) => void; onEdit: (o: Outreach) => void; onDelete: (id: string) => void;
}) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Outreach | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [filterChannel, setFilterChannel] = useState('All');
  const channels = ['All', ...new Set(outreaches.map(o => o.channel))];
  const filtered = useMemo(() => { let list = [...outreaches]; if (filterChannel !== 'All') list = list.filter(o => o.channel === filterChannel); return list; }, [outreaches, filterChannel]);
  const blank: Outreach = { id: `o${Date.now()}`, date: '', channel: 'Phone', direction: 'Outbound', performedBy: '', outcome: 'Reached – Completed', summary: '', followUp: '' };
  const handleSave = (o: Outreach) => { if (editing) onEdit(o); else onAdd(o); setShowModal(false); setEditing(null); };
  const channelIcon = (ch: string) => {
    if (ch === 'Phone') return <Phone style={{ width: 13, height: 13, color: '#2563eb' }} />;
    if (ch === 'Secure Message') return <MessageSquare style={{ width: 13, height: 13, color: '#7c3aed' }} />;
    if (ch === 'Mail') return <Mail style={{ width: 13, height: 13, color: '#d97706' }} />;
    return <MessageSquare style={{ width: 13, height: 13, color: '#059669' }} />;
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, gap: 8, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Filter style={{ width: 14, height: 14, color: COLORS.slateLight }} />
          <select value={filterChannel} onChange={e => setFilterChannel(e.target.value)} style={{ ...selectStyle, width: 'auto', padding: '4px 8px', fontSize: 11 }}>{channels.map(c => <option key={c} value={c}>Channel: {c}</option>)}</select>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true); }} style={btnAdd}><Plus style={{ width: 13, height: 13 }} /> Log Outreach</button>
      </div>
      {filtered.map(o => (
        <div key={o.id} style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, padding: '14px 18px', marginBottom: 10, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, borderRadius: 10, background: '#f0f4fa', flexShrink: 0, marginTop: 2 }}>{channelIcon(o.channel)}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy }}>{o.channel}</span>
              <span style={{ fontSize: 11, color: COLORS.slateLight }}>· {o.direction} · {o.date}</span>
              <StatusBadge status={o.outcome.includes('Reached') ? 'Completed' : o.outcome.includes('Voicemail') ? 'Pending' : 'Completed'} />
            </div>
            <p style={{ fontSize: 13, color: COLORS.slate, margin: '2px 0 4px', lineHeight: 1.4 }}>{o.summary}</p>
            <div style={{ display: 'flex', gap: 14, fontSize: 11, color: COLORS.slateLight }}>
              <span>{o.performedBy}</span><span><strong>Outcome:</strong> {o.outcome}</span>
              {o.followUp && <span><strong>Follow-up:</strong> {o.followUp}</span>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 2 }}>
            <button onClick={() => { setEditing(o); setShowModal(true); }} style={btnIcon}><Edit3 style={{ width: 14, height: 14, color: COLORS.slateLight }} /></button>
            <button onClick={() => setConfirmDelete(o.id)} style={btnIcon}><Trash2 style={{ width: 14, height: 14, color: COLORS.slateLight }} /></button>
          </div>
        </div>
      ))}
      {showModal && <OutreachModal initial={editing || blank} onSave={handleSave} onClose={() => { setShowModal(false); setEditing(null); }} />}
      {confirmDelete && <ConfirmDialog message="Delete this outreach?" onConfirm={() => { onDelete(confirmDelete); setConfirmDelete(null); }} onCancel={() => setConfirmDelete(null)} />}
    </div>
  );
}

function OutreachModal({ initial, onSave, onClose }: { initial: Outreach; onSave: (o: Outreach) => void; onClose: () => void }) {
  const [form, setForm] = useState({ ...initial });
  const u = (k: keyof Outreach, v: string) => setForm(f => ({ ...f, [k]: v }));
  return (
    <Modal title={initial.date ? 'Edit Outreach' : 'Log Outreach'} onClose={onClose}>
      <FormField label="Date"><input style={inputStyle} value={form.date} onChange={e => u('date', e.target.value)} placeholder="MM/DD/YYYY" /></FormField>
      <FormField label="Channel"><select style={selectStyle} value={form.channel} onChange={e => u('channel', e.target.value)}>{['Phone', 'Secure Message', 'SMS', 'Mail', 'In-Person'].map(c => <option key={c}>{c}</option>)}</select></FormField>
      <FormField label="Direction"><select style={selectStyle} value={form.direction} onChange={e => u('direction', e.target.value)}>{['Outbound', 'Inbound'].map(d => <option key={d}>{d}</option>)}</select></FormField>
      <FormField label="Performed By"><input style={inputStyle} value={form.performedBy} onChange={e => u('performedBy', e.target.value)} /></FormField>
      <FormField label="Outcome"><select style={selectStyle} value={form.outcome} onChange={e => u('outcome', e.target.value)}>{['Reached – Completed', 'Reached – Callback Needed', 'Voicemail Left', 'No Answer', 'Refused', 'Letter Sent'].map(o => <option key={o}>{o}</option>)}</select></FormField>
      <FormField label="Summary / Notes"><textarea style={textareaStyle} value={form.summary} onChange={e => u('summary', e.target.value)} /></FormField>
      <FormField label="Follow-up Date"><input style={inputStyle} value={form.followUp} onChange={e => u('followUp', e.target.value)} placeholder="MM/DD/YYYY or leave blank" /></FormField>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}><button onClick={onClose} style={btnSecondary}>Cancel</button><button onClick={() => onSave(form)} style={btnPrimary}>Save</button></div>
    </Modal>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DETAIL: GOALS (card grid with progress)
   ═══════════════════════════════════════════════════════════════ */
function GoalsDetail({ goals, tasks, onAdd, onEdit, onDelete }: {
  goals: Goal[]; tasks: Task[]; onAdd: (g: Goal) => void; onEdit: (g: Goal) => void; onDelete: (id: string) => void;
}) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const blank: Goal = { id: `g${Date.now()}`, title: '', category: 'Clinical', status: 'Not Started', priority: 'Medium', targetDate: '', baseline: '', current: '', notes: '' };
  const handleSave = (g: Goal) => { if (editing) onEdit(g); else onAdd(g); setShowModal(false); setEditing(null); };
  const getProgress = (g: Goal): number | null => {
    if (!g.baseline || !g.current) return null;
    const bVal = parseFloat(g.baseline.replace(/[^0-9.]/g, '')), cVal = parseFloat(g.current.replace(/[^0-9.]/g, ''));
    if (isNaN(bVal) || isNaN(cVal) || bVal === 0) return null;
    return Math.round(Math.min(100, Math.max(0, ((bVal - cVal) / bVal) * 100 + 50)));
  };
  const CAT_COLORS: Record<string, string> = { 'Clinical': '#2563eb', 'Preventive': '#059669', 'Self-Management': '#d97706', 'Education': '#7c3aed', 'Behavioral Health': '#0891b2' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}><button onClick={() => { setEditing(null); setShowModal(true); }} style={btnAdd}><Plus style={{ width: 13, height: 13 }} /> Add Goal</button></div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        {goals.map(g => {
          const linked = tasks.filter(t => t.linkedGoal === g.title);
          const isExp = expanded === g.id;
          const progress = getProgress(g);
          const catColor = CAT_COLORS[g.category] || COLORS.slate;
          return (
            <div key={g.id} style={{ background: COLORS.white, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
              <div style={{ height: 3, background: catColor }} />
              <div style={{ padding: '16px 18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: catColor, background: catColor + '15', padding: '2px 8px', borderRadius: 20, textTransform: 'uppercase' }}>{g.category}</span>
                      <PriorityBadge priority={g.priority} />
                    </div>
                    <h4 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0, lineHeight: 1.3 }}>{g.title}</h4>
                  </div>
                  <StatusBadge status={g.status} />
                </div>
                <div style={{ fontSize: 11, color: COLORS.slateLight, marginBottom: 8 }}><Clock style={{ width: 11, height: 11, display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />Target: {g.targetDate}</div>
                {(g.baseline || g.current) && <div style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: COLORS.slateLight, marginBottom: 4 }}><span>Baseline: <strong style={{ color: COLORS.slate }}>{g.baseline}</strong></span><span>Current: <strong style={{ color: COLORS.navy }}>{g.current}</strong></span></div>
                  {progress !== null && <div style={{ height: 5, borderRadius: 3, background: '#e2e8f0' }}><div style={{ height: 5, borderRadius: 3, background: catColor, width: `${progress}%`, transition: 'width 0.5s ease' }} /></div>}
                </div>}
                {g.notes && <p style={{ fontSize: 12, color: COLORS.slate, lineHeight: 1.4, margin: '6px 0' }}>{g.notes}</p>}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTop: `1px solid ${COLORS.borderLight}` }}>
                  <button onClick={() => setExpanded(isExp ? null : g.id)} style={{ ...btnIcon, fontSize: 11, color: '#1A56DB', fontWeight: 600, fontFamily: FONTS.body, gap: 4, display: 'inline-flex', alignItems: 'center' }}>
                    {isExp ? <ChevronDown style={{ width: 12, height: 12 }} /> : <ChevronRight style={{ width: 12, height: 12 }} />}{linked.length} linked task{linked.length !== 1 ? 's' : ''}
                  </button>
                  <div style={{ display: 'flex', gap: 2 }}>
                    <button onClick={() => { setEditing(g); setShowModal(true); }} style={btnIcon}><Edit3 style={{ width: 14, height: 14, color: COLORS.slateLight }} /></button>
                    <button onClick={() => setConfirmDelete(g.id)} style={btnIcon}><Trash2 style={{ width: 14, height: 14, color: COLORS.slateLight }} /></button>
                  </div>
                </div>
                {isExp && <div style={{ marginTop: 8 }}>{linked.length > 0 ? linked.map(t => (
                  <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', fontSize: 12, color: COLORS.slate }}>
                    <CheckCircle2 style={{ width: 13, height: 13, color: t.status === 'Completed' ? '#046C4E' : COLORS.border, flexShrink: 0 }} />
                    <span style={{ flex: 1, textDecoration: t.status === 'Completed' ? 'line-through' : 'none' }}>{t.title}</span><StatusBadge status={t.status} />
                  </div>
                )) : <div style={{ fontSize: 12, color: COLORS.slateLight, fontStyle: 'italic', paddingTop: 4 }}>No tasks linked to this goal</div>}</div>}
              </div>
            </div>
          );
        })}
      </div>
      {showModal && <GoalModal initial={editing || blank} onSave={handleSave} onClose={() => { setShowModal(false); setEditing(null); }} />}
      {confirmDelete && <ConfirmDialog message="Delete this goal?" onConfirm={() => { onDelete(confirmDelete); setConfirmDelete(null); }} onCancel={() => setConfirmDelete(null)} />}
    </div>
  );
}

function GoalModal({ initial, onSave, onClose }: { initial: Goal; onSave: (g: Goal) => void; onClose: () => void }) {
  const [form, setForm] = useState({ ...initial });
  const u = (k: keyof Goal, v: string) => setForm(f => ({ ...f, [k]: v }));
  return (
    <Modal title={initial.title ? 'Edit Goal' : 'Add Goal'} onClose={onClose}>
      <FormField label="Goal Title"><input style={inputStyle} value={form.title} onChange={e => u('title', e.target.value)} /></FormField>
      <FormField label="Category"><select style={selectStyle} value={form.category} onChange={e => u('category', e.target.value)}>{['Clinical', 'Preventive', 'Self-Management', 'Education', 'Behavioral Health'].map(c => <option key={c}>{c}</option>)}</select></FormField>
      <FormField label="Status"><select style={selectStyle} value={form.status} onChange={e => u('status', e.target.value)}>{['Not Started', 'In Progress', 'At Risk', 'Met', 'Completed', 'Scheduled'].map(s => <option key={s}>{s}</option>)}</select></FormField>
      <FormField label="Priority"><select style={selectStyle} value={form.priority} onChange={e => u('priority', e.target.value)}>{['High', 'Medium', 'Low'].map(p => <option key={p}>{p}</option>)}</select></FormField>
      <FormField label="Target Date"><input style={inputStyle} value={form.targetDate} onChange={e => u('targetDate', e.target.value)} placeholder="MM/DD/YYYY or Ongoing" /></FormField>
      <FormField label="Baseline"><input style={inputStyle} value={form.baseline} onChange={e => u('baseline', e.target.value)} /></FormField>
      <FormField label="Current"><input style={inputStyle} value={form.current} onChange={e => u('current', e.target.value)} /></FormField>
      <FormField label="Notes"><textarea style={textareaStyle} value={form.notes} onChange={e => u('notes', e.target.value)} /></FormField>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}><button onClick={onClose} style={btnSecondary}>Cancel</button><button onClick={() => onSave(form)} style={btnPrimary}>Save</button></div>
    </Modal>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SECTION WRAPPERS — Patient List + Drill-down
   Each wraps a detail component with the patient list pattern.
   ═══════════════════════════════════════════════════════════════ */
function SectionWrapper({ section, renderDetail }: {
  section: CMSection;
  renderDetail: (data: PatientCMData, onBack: () => void) => React.ReactNode;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedData = selectedId ? ALL_PATIENT_CM_DATA.find(d => d.patient.id === selectedId) : null;
  if (selectedData) return <>{renderDetail(selectedData, () => setSelectedId(null))}</>;

  // Build per-section stats
  const listData = ALL_PATIENT_CM_DATA.map(d => {
    let stats: Record<string, number | string> = {};
    switch (section) {
      case 'cm-timeline': {
        const recent = d.timeline.filter(t => { const dd = new Date(t.date); return dd >= new Date(2026, 0, 1); }).length;
        stats = { activities: d.timeline.length, recent, calls: d.timeline.filter(t => t.type === 'Phone Call').length, visits: d.timeline.filter(t => t.type === 'Office Visit' || t.type === 'Home Visit').length };
        break;
      }
      case 'cm-care-plans': {
        const openT = d.tasks.filter(t => t.status !== 'Completed').length;
        stats = { goals: d.goals.length, openTasks: openT, completedTasks: d.tasks.filter(t => t.status === 'Completed').length, conditions: d.patient.conditions.filter(c => c.status === 'Active').length };
        break;
      }
      case 'cm-assessments': {
        stats = { total: d.assessments.length, completed: d.assessments.filter(a => a.status === 'Completed').length, due: d.assessments.filter(a => a.status === 'Due').length, overdue: d.assessments.filter(a => a.status === 'Overdue').length };
        break;
      }
      case 'cm-tasks': {
        stats = { total: d.tasks.length, open: d.tasks.filter(t => t.status !== 'Completed').length, high: d.tasks.filter(t => t.priority === 'High').length, completed: d.tasks.filter(t => t.status === 'Completed').length };
        break;
      }
      case 'cm-outreaches': {
        const reached = d.outreaches.filter(o => o.outcome.includes('Reached')).length;
        stats = { total: d.outreaches.length, reached, pending: d.outreaches.length - reached, phone: d.outreaches.filter(o => o.channel === 'Phone').length };
        break;
      }
      case 'cm-goals': {
        stats = { total: d.goals.length, inProgress: d.goals.filter(g => g.status === 'In Progress').length, atRisk: d.goals.filter(g => g.status === 'At Risk').length, met: d.goals.filter(g => g.status === 'Met' || g.status === 'Completed').length };
        break;
      }
    }
    return { patient: d.patient, stats };
  });

  // Section-specific columns & KPIs
  const configs: Record<string, { columns: PatientListColumn[]; kpis: { label: string; value: string; icon: typeof Phone; color: string }[] }> = {
    'cm-timeline': {
      columns: [{ label: 'Activities', key: 'activities' }, { label: 'Recent (2026)', key: 'recent' }, { label: 'Calls', key: 'calls' }, { label: 'Visits', key: 'visits' }],
      kpis: [
        { label: 'Patients', value: String(listData.length), icon: Users, color: '#1A56DB' },
        { label: 'Total Activities', value: String(listData.reduce((s, d) => s + (d.stats.activities as number), 0)), icon: Activity, color: '#334155' },
        { label: 'Phone Calls', value: String(listData.reduce((s, d) => s + (d.stats.calls as number), 0)), icon: Phone, color: '#2563eb' },
        { label: 'Visits', value: String(listData.reduce((s, d) => s + (d.stats.visits as number), 0)), icon: Stethoscope, color: '#059669' },
      ],
    },
    'cm-care-plans': {
      columns: [{ label: 'Goals', key: 'goals' }, { label: 'Open Tasks', key: 'openTasks' }, { label: 'Done Tasks', key: 'completedTasks' }, { label: 'Conditions', key: 'conditions' }],
      kpis: [
        { label: 'Patients', value: String(listData.length), icon: Users, color: '#1A56DB' },
        { label: 'Total Goals', value: String(listData.reduce((s, d) => s + (d.stats.goals as number), 0)), icon: Target, color: '#334155' },
        { label: 'Open Tasks', value: String(listData.reduce((s, d) => s + (d.stats.openTasks as number), 0)), icon: ClipboardList, color: '#d97706' },
        { label: 'Completed Tasks', value: String(listData.reduce((s, d) => s + (d.stats.completedTasks as number), 0)), icon: CheckCircle2, color: '#046C4E' },
      ],
    },
    'cm-assessments': {
      columns: [{ label: 'Total', key: 'total' }, { label: 'Completed', key: 'completed' }, { label: 'Due', key: 'due' }, { label: 'Overdue', key: 'overdue' }],
      kpis: [
        { label: 'Patients', value: String(listData.length), icon: Users, color: '#1A56DB' },
        { label: 'Total Assessments', value: String(listData.reduce((s, d) => s + (d.stats.total as number), 0)), icon: FileText, color: '#334155' },
        { label: 'Completed', value: String(listData.reduce((s, d) => s + (d.stats.completed as number), 0)), icon: CheckCircle2, color: '#046C4E' },
        { label: 'Overdue', value: String(listData.reduce((s, d) => s + (d.stats.overdue as number), 0)), icon: AlertTriangle, color: '#C81E1E' },
      ],
    },
    'cm-tasks': {
      columns: [{ label: 'Total', key: 'total' }, { label: 'Open', key: 'open' }, { label: 'High Priority', key: 'high' }, { label: 'Completed', key: 'completed' }],
      kpis: [
        { label: 'Patients', value: String(listData.length), icon: Users, color: '#1A56DB' },
        { label: 'Total Tasks', value: String(listData.reduce((s, d) => s + (d.stats.total as number), 0)), icon: ClipboardList, color: '#334155' },
        { label: 'Open', value: String(listData.reduce((s, d) => s + (d.stats.open as number), 0)), icon: Clock, color: '#9B6F12' },
        { label: 'High Priority', value: String(listData.reduce((s, d) => s + (d.stats.high as number), 0)), icon: AlertTriangle, color: '#C81E1E' },
      ],
    },
    'cm-outreaches': {
      columns: [{ label: 'Total', key: 'total' }, { label: 'Reached', key: 'reached' }, { label: 'Pending', key: 'pending' }, { label: 'Phone', key: 'phone' }],
      kpis: [
        { label: 'Patients', value: String(listData.length), icon: Users, color: '#1A56DB' },
        { label: 'Total Outreaches', value: String(listData.reduce((s, d) => s + (d.stats.total as number), 0)), icon: Megaphone, color: '#334155' },
        { label: 'Reached', value: String(listData.reduce((s, d) => s + (d.stats.reached as number), 0)), icon: CheckCircle2, color: '#046C4E' },
        { label: 'Pending', value: String(listData.reduce((s, d) => s + (d.stats.pending as number), 0)), icon: Clock, color: '#9B6F12' },
      ],
    },
    'cm-goals': {
      columns: [{ label: 'Goals', key: 'total' }, { label: 'In Progress', key: 'inProgress' }, { label: 'At Risk', key: 'atRisk' }, { label: 'Met', key: 'met' }],
      kpis: [
        { label: 'Patients', value: String(listData.length), icon: Users, color: '#1A56DB' },
        { label: 'Total Goals', value: String(listData.reduce((s, d) => s + (d.stats.total as number), 0)), icon: Target, color: '#334155' },
        { label: 'At Risk', value: String(listData.reduce((s, d) => s + (d.stats.atRisk as number), 0)), icon: AlertTriangle, color: '#C81E1E' },
        { label: 'Met / Completed', value: String(listData.reduce((s, d) => s + (d.stats.met as number), 0)), icon: CheckCircle2, color: '#046C4E' },
      ],
    },
  };

  const cfg = configs[section] || configs['cm-timeline'];

  return (
    <PatientListView
      data={listData}
      columns={cfg.columns}
      kpis={cfg.kpis}
      onSelect={id => setSelectedId(id)}
    />
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════ */
interface Props {
  activePage: string;
  onSelectPatient: (p: Patient) => void;
  onNavigate?: (page: string) => void;
}

export default function CareManagementDashboard({ activePage }: Props) {
  const section = activePage as CMSection;

  const renderSection = () => {
    switch (section) {
      case 'cm-timeline':
        return <SectionWrapper section={section} renderDetail={(data, onBack) => (
          <div><PatientHeader patient={data.patient} onBack={onBack} />
            <TimelineDetail entries={data.timeline} goals={data.goals} onAdd={() => {}} onEdit={() => {}} />
          </div>
        )} />;
      case 'cm-care-plans':
        return <SectionWrapper section={section} renderDetail={(data, onBack) => (
          <div><PatientHeader patient={data.patient} onBack={onBack} />
            <CarePlansDetail goals={data.goals} tasks={data.tasks} patient={data.patient} />
          </div>
        )} />;
      case 'cm-assessments':
        return <SectionWrapper section={section} renderDetail={(data, onBack) => (
          <div><PatientHeader patient={data.patient} onBack={onBack} />
            <AssessmentsDetail assessments={data.assessments} onAdd={() => {}} onEdit={() => {}} onDelete={() => {}} />
          </div>
        )} />;
      case 'cm-tasks':
        return <SectionWrapper section={section} renderDetail={(data, onBack) => (
          <div><PatientHeader patient={data.patient} onBack={onBack} />
            <TasksDetail tasks={data.tasks} goals={data.goals} onAdd={() => {}} onEdit={() => {}} onDelete={() => {}} onComplete={() => {}} />
          </div>
        )} />;
      case 'cm-outreaches':
        return <SectionWrapper section={section} renderDetail={(data, onBack) => (
          <div><PatientHeader patient={data.patient} onBack={onBack} />
            <OutreachesDetail outreaches={data.outreaches} onAdd={() => {}} onEdit={() => {}} onDelete={() => {}} />
          </div>
        )} />;
      case 'cm-goals':
        return <SectionWrapper section={section} renderDetail={(data, onBack) => (
          <div><PatientHeader patient={data.patient} onBack={onBack} />
            <GoalsDetail goals={data.goals} tasks={data.tasks} onAdd={() => {}} onEdit={() => {}} onDelete={() => {}} />
          </div>
        )} />;
      default:
        return <SectionWrapper section={'cm-timeline'} renderDetail={(data, onBack) => (
          <div><PatientHeader patient={data.patient} onBack={onBack} />
            <TimelineDetail entries={data.timeline} goals={data.goals} onAdd={() => {}} onEdit={() => {}} />
          </div>
        )} />;
    }
  };

  const SECTION_TITLES: Record<string, string> = {
    'cm-timeline': 'Timeline',
    'cm-care-plans': 'Care Plans',
    'cm-assessments': 'Assessments',
    'cm-tasks': 'Tasks',
    'cm-outreaches': 'Outreaches',
    'cm-goals': 'Goals',
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#f0f4fa' }}>
      {/* Section header */}
      <div style={{
        padding: '16px 28px', background: COLORS.white,
        borderBottom: `1px solid ${COLORS.border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.5px', fontFamily: FONTS.body }}>Care Management</span>
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
            {SECTION_TITLES[section] || 'Timeline'}
          </h2>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 28px 60px' }}>
        {renderSection()}
      </div>
    </div>
  );
}
