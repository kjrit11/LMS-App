import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import type { Patient } from '@/config/patientData';
import type { CMAssessmentPlan, CMCarePlan, CMOutreachRecord } from '@/types';

type DrawerTab = 'summary' | 'care' | 'risk' | 'outreach' | 'timeline';

interface PatientCommandDrawerProps {
  open: boolean;
  patient: Patient | null;
  canOpenCarePlans: boolean;
  canOpenOutreach: boolean;
  canOpenWorkQueue: boolean;
  onClose: () => void;
  onStartOutreach: () => void;
  onCreateCarePlan: () => void;
  onAssignTask: () => void;
  onViewFullProfile: () => void;
}

interface TimelineItem {
  date: string;
  label: string;
  detail: string;
}

function parseDateSafe(value: string): number {
  const ts = Date.parse(value);
  if (!Number.isNaN(ts)) return ts;

  const mmddyyyy = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const match = value.match(mmddyyyy);
  if (match) {
    const [, mm, dd, yyyy] = match;
    return new Date(Number(yyyy), Number(mm) - 1, Number(dd)).getTime();
  }
  return 0;
}

function sectionCard(children: ReactNode) {
  return (
    <div
      style={{
        border: `1px solid ${COLORS.border}`,
        borderRadius: 10,
        background: COLORS.white,
        padding: 12,
      }}
    >
      {children}
    </div>
  );
}

export default function PatientCommandDrawer({
  open,
  patient,
  canOpenCarePlans,
  canOpenOutreach,
  canOpenWorkQueue,
  onClose,
  onStartOutreach,
  onCreateCarePlan,
  onAssignTask,
  onViewFullProfile,
}: PatientCommandDrawerProps) {
  const { state } = useCMData();
  const [activeTab, setActiveTab] = useState<DrawerTab>('summary');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !patient) return;
    setLoading(true);
    setError(null);
    setActiveTab('summary');
    const handle = window.setTimeout(() => {
      setLoading(false);
    }, 140);
    return () => window.clearTimeout(handle);
  }, [open, patient?.id]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const patientCm = useMemo(() => {
    if (!patient) return null;
    return state.patients.find((entry) => entry.patient.id === patient.id) ?? null;
  }, [patient, state.patients]);

  const carePlans: CMCarePlan[] = patientCm?.carePlans || [];
  const assessmentPlans: CMAssessmentPlan[] = patientCm?.assessmentPlans || [];
  const outreach: CMOutreachRecord[] = patientCm?.outreach || [];

  const timelineItems = useMemo<TimelineItem[]>(() => {
    if (!patientCm) return [];

    const entries: TimelineItem[] = [];

    for (const cp of patientCm.carePlans.slice(0, 12)) {
      entries.push({
        date: cp.lastUpdated || cp.createdDate,
        label: `Care Plan ${cp.status}`,
        detail: `${cp.templateName} · ${cp.condition}`,
      });
    }

    for (const ap of (patientCm.assessmentPlans || []).slice(0, 12)) {
      entries.push({
        date: ap.updatedDate || ap.createdDate,
        label: `Assessment Plan ${ap.status}`,
        detail: ap.assessmentType,
      });
    }

    for (const record of patientCm.outreach.slice(0, 16)) {
      entries.push({
        date: record.date,
        label: `Outreach ${record.channel}`,
        detail: `${record.outcome} · ${record.performedBy}`,
      });
    }

    for (const ref of patientCm.referrals.slice(0, 12)) {
      entries.push({
        date: ref.lastUpdated || ref.createdDate,
        label: `Referral ${ref.status}`,
        detail: `${ref.receivingProvider} · ${ref.reason}`,
      });
    }

    for (const tr of patientCm.transitions.slice(0, 12)) {
      entries.push({
        date: tr.dischargeDate || tr.admitDate,
        label: `Transition ${tr.status}`,
        detail: `${tr.transitionType} · ${tr.facility}`,
      });
    }

    return entries
      .sort((a, b) => parseDateSafe(b.date) - parseDateSafe(a.date))
      .slice(0, 25);
  }, [patientCm]);

  if (!open) return null;

  return (
    <>
      <div
        data-testid="patient-command-drawer-overlay"
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.34)',
          zIndex: 70,
        }}
      />

      <aside
        data-testid="patient-command-drawer"
        role="dialog"
        aria-label="Patient command drawer"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          height: '100dvh',
          width: 'min(460px, 92vw)',
          background: COLORS.white,
          borderLeft: `1px solid ${COLORS.border}`,
          boxShadow: '-14px 0 32px rgba(15, 23, 42, 0.18)',
          zIndex: 80,
          display: 'flex',
          flexDirection: 'column',
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.24s ease',
        }}
      >
        <div style={{ padding: '14px 16px 10px', borderBottom: `1px solid ${COLORS.border}` }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
            <div>
              <h2 style={{ margin: 0, fontFamily: FONTS.head, fontSize: 18, fontWeight: 700, color: COLORS.navy }}>
                {patient ? `${patient.firstName} ${patient.lastName}` : 'Patient'}
              </h2>
              <div style={{ marginTop: 4, fontSize: 12.5, color: COLORS.slateLight }}>
                {patient ? `${patient.dob} · ${patient.gender}` : 'No patient selected'}
              </div>
              {patient && (
                <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 11.5 }}>
                  <span style={{ background: '#eef2f5', color: COLORS.slate, padding: '2px 8px', borderRadius: 999 }}>Risk {patient.riskLevel}</span>
                  <span style={{ background: '#e9f2ff', color: COLORS.blue, padding: '2px 8px', borderRadius: 999 }}>RAF {patient.raf.toFixed(2)}</span>
                  <span style={{ background: '#edf7f5', color: COLORS.emerald, padding: '2px 8px', borderRadius: 999 }}>PCP {patient.pcp}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              aria-label="Close patient drawer"
              onClick={onClose}
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                border: `1px solid ${COLORS.border}`,
                background: COLORS.white,
                color: COLORS.slate,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 4, marginTop: 12, overflowX: 'auto' }}>
            {[
              { id: 'summary', label: 'Summary' },
              { id: 'care', label: 'Care' },
              { id: 'risk', label: 'Risk' },
              { id: 'outreach', label: 'Outreach' },
              { id: 'timeline', label: 'Timeline' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as DrawerTab)}
                  style={{
                    border: 'none',
                    background: active ? '#eef4ff' : 'transparent',
                    color: active ? COLORS.blue : COLORS.slate,
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: active ? 700 : 600,
                    padding: '6px 10px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'grid', gap: 10, background: COLORS.bg }}>
          {loading && sectionCard(<div style={{ fontSize: 13, color: COLORS.slateLight }}>Loading patient context...</div>)}
          {error && sectionCard(<div style={{ fontSize: 13, color: COLORS.rose }}>{error}</div>)}

          {!loading && !error && patient && activeTab === 'summary' && (
            <>
              {sectionCard(
                <div style={{ display: 'grid', gap: 6, fontSize: 12.5, color: COLORS.slate }}>
                  <div><strong>Member ID:</strong> {patient.id}</div>
                  <div><strong>DOB / Age:</strong> {patient.dob} ({patient.age})</div>
                  <div><strong>Payer:</strong> {patient.payer}</div>
                  <div><strong>Provider:</strong> {patient.pcp}</div>
                </div>,
              )}
              {sectionCard(
                <>
                  <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, marginBottom: 6 }}>Key Conditions</div>
                  <div style={{ fontSize: 12.5, color: COLORS.slate }}>{patient.conditions.slice(0, 6).map((c) => c.name).join(', ') || 'No active conditions'}</div>
                </>,
              )}
              {sectionCard(
                <>
                  <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, marginBottom: 6 }}>Open Care Gaps</div>
                  <div style={{ fontSize: 12.5, color: COLORS.slate }}>{patient.careGaps.filter((g) => g.status === 'Open').slice(0, 5).map((g) => g.measure).join(', ') || 'No open gaps'}</div>
                </>,
              )}
            </>
          )}

          {!loading && !error && patient && activeTab === 'care' && (
            <>
              {sectionCard(
                <>
                  <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, marginBottom: 6 }}>Active Care Plans</div>
                  <div style={{ display: 'grid', gap: 6 }}>
                    {carePlans.slice(0, 6).map((plan) => (
                      <div key={plan.id} style={{ fontSize: 12.5, color: COLORS.slate }}>
                        <strong>{plan.templateName}</strong> · {plan.status} · {plan.lastUpdated}
                      </div>
                    ))}
                    {carePlans.length === 0 && <div style={{ fontSize: 12.5, color: COLORS.slateLight }}>No care plans found.</div>}
                  </div>
                </>,
              )}
              {sectionCard(
                <>
                  <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, marginBottom: 6 }}>Assessment Plans</div>
                  <div style={{ display: 'grid', gap: 6 }}>
                    {assessmentPlans.slice(0, 6).map((plan) => (
                      <div key={plan.id} style={{ fontSize: 12.5, color: COLORS.slate }}>
                        <strong>{plan.assessmentType}</strong> · {plan.status} · Due {plan.dueDate}
                      </div>
                    ))}
                    {assessmentPlans.length === 0 && <div style={{ fontSize: 12.5, color: COLORS.slateLight }}>No assessment plans found.</div>}
                  </div>
                </>,
              )}
            </>
          )}

          {!loading && !error && patient && activeTab === 'risk' && (
            <>
              {sectionCard(
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, fontSize: 12.5, color: COLORS.slate }}>
                  <div><strong>RAF:</strong> {patient.raf.toFixed(2)}</div>
                  <div><strong>Risk Tier:</strong> {patient.riskLevel}</div>
                  <div><strong>Conditions:</strong> {patient.conditions.length}</div>
                  <div><strong>HCC Codes:</strong> {patient.hccCodes.length}</div>
                </div>,
              )}
              {sectionCard(
                <>
                  <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, marginBottom: 6 }}>Suspected / Chronic Conditions</div>
                  <div style={{ fontSize: 12.5, color: COLORS.slate }}>{patient.conditions.slice(0, 8).map((c) => c.name).join(', ') || 'No conditions recorded'}</div>
                </>,
              )}
            </>
          )}

          {!loading && !error && patient && activeTab === 'outreach' && (
            <>
              {sectionCard(
                <>
                  <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy, marginBottom: 6 }}>Recent Outreach</div>
                  <div style={{ display: 'grid', gap: 6 }}>
                    {outreach.slice(0, 8).map((item) => (
                      <div key={item.id} style={{ fontSize: 12.5, color: COLORS.slate }}>
                        <strong>{item.date}</strong> · {item.channel} · {item.outcome}
                      </div>
                    ))}
                    {outreach.length === 0 && <div style={{ fontSize: 12.5, color: COLORS.slateLight }}>No outreach activity found.</div>}
                  </div>
                </>,
              )}
              {sectionCard(
                <div style={{ display: 'grid', gap: 5, fontSize: 12.5, color: COLORS.slate }}>
                  <div><strong>Preferred channels:</strong> {patient.phone ? 'Phone, SMS' : 'Email'}</div>
                  <div><strong>Last visit:</strong> {patient.lastVisit}</div>
                </div>,
              )}
            </>
          )}

          {!loading && !error && patient && activeTab === 'timeline' && (
            sectionCard(
              <div style={{ display: 'grid', gap: 8 }}>
                {timelineItems.map((item, idx) => (
                  <div key={`${item.label}-${idx}`} style={{ paddingBottom: 8, borderBottom: `1px solid ${COLORS.borderLight}` }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy }}>{item.label}</div>
                    <div style={{ fontSize: 12, color: COLORS.slateLight }}>{item.date}</div>
                    <div style={{ fontSize: 12.5, color: COLORS.slate, marginTop: 2 }}>{item.detail}</div>
                  </div>
                ))}
                {timelineItems.length === 0 && <div style={{ fontSize: 12.5, color: COLORS.slateLight }}>No activity recorded.</div>}
              </div>,
            )
          )}
        </div>

        <div style={{ borderTop: `1px solid ${COLORS.border}`, padding: 12, background: COLORS.white }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              onClick={onStartOutreach}
              disabled={!canOpenOutreach}
              style={quickActionStyle(canOpenOutreach)}
            >
              Start Outreach
            </button>
            <button
              type="button"
              onClick={onCreateCarePlan}
              disabled={!canOpenCarePlans}
              style={quickActionStyle(canOpenCarePlans)}
            >
              Create Care Plan
            </button>
            <button
              type="button"
              onClick={onAssignTask}
              disabled={!canOpenWorkQueue}
              style={quickActionStyle(canOpenWorkQueue)}
            >
              Assign Task
            </button>
            <button
              type="button"
              onClick={onViewFullProfile}
              style={quickActionStyle(true, true)}
            >
              View Full Patient Profile
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function quickActionStyle(enabled: boolean, emphasized = false): CSSProperties {
  return {
    border: `1px solid ${emphasized ? COLORS.blue : COLORS.border}`,
    background: emphasized ? COLORS.blue : enabled ? COLORS.white : '#eef2f5',
    color: emphasized ? COLORS.white : enabled ? COLORS.slate : COLORS.slateLight,
    borderRadius: 8,
    fontSize: 12.5,
    fontWeight: 600,
    padding: '8px 10px',
    cursor: enabled ? 'pointer' : 'not-allowed',
    opacity: enabled ? 1 : 0.7,
  };
}
