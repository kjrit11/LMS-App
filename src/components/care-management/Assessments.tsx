import { useState, useMemo } from 'react';
import {
  ClipboardCheck, AlertTriangle, CheckCircle2, Zap,
  Calendar, Activity, FileText, ArrowLeft, PlayCircle,
  ClipboardList,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import { useToast } from '@/context/ToastContext';
import { ASSESSMENT_INSTRUMENTS, getScoringBand } from '@/config/assessmentInstruments';
import { StatusBadge } from './shared/CMStatusBadge';
import { CMPatientList, CMPatientHeader } from './shared/CMPatientList';
import type { PatientRow, PatientListColumn } from './shared/CMPatientList';
import KpiCard from '@/components/KpiCard';
import { ChartCard, RenderChart } from '@/components/ChartCard';
import { getAssessmentsCharts } from '@/config/cmChartData';
import AssessmentForm from './assessments/AssessmentForm';
import AssessmentScoreTimeline from './assessments/AssessmentScoreTimeline';
import type { AssessmentInstrument, AssessmentResponse, CMAssessment } from '@/types';
import { AssessmentDetail } from './assessments/AssessmentDetail';
import { CM_DEMO_PATIENTS } from '@/config/cmPatients';
import type { CMDemoPatient } from '@/config/cmPatients';
import AppSelect from '@/components/shared/AppSelect';

/* ═══════════════════════════════════════════════════════════════
   ASSESSMENTS — dashboard / drill / detail
   ═══════════════════════════════════════════════════════════════ */
export default function Assessments({
  onSelectPatient,
}: {
  onSelectPatient?: (memberId: string) => void;
}) {
  const { state, dispatch } = useCMData();
  const { addToast } = useToast();

  const [viewMode, setViewMode] = useState<'dashboard' | 'drill' | 'detail' | 'assessment-detail'>('dashboard');
  const [drillFilter, setDrillFilter] = useState<string | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [selectedCMPatient, setSelectedCMPatient] = useState<CMDemoPatient | null>(null);

  /* ---------- interactive assessment state ---------- */
  const [selectedInstrument, setSelectedInstrument] = useState<AssessmentInstrument | null>(null);
  const [showInstrumentPicker, setShowInstrumentPicker] = useState(false);

  /* ---------- KPI counts ---------- */
  const kpiCounts = useMemo(() => {
    const all = state.patients.flatMap(d => d.assessments);
    const totalDue = all.filter(a => a.status === 'Due').length;
    const overdue = all.filter(a => a.status === 'Overdue').length;
    const now = new Date(2026, 1, 26);
    const completedMonth = all.filter(a => {
      if (a.status !== 'Completed' || !a.completedDate) return false;
      const d = new Date(a.completedDate);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    const triggers = all.filter(a => a.workflowTrigger && a.workflowTrigger.length > 0).length;
    return { totalDue, overdue, completedMonth, triggers };
  }, [state.patients]);

  /* ---------- charts ---------- */
  const { chart1, chart2 } = useMemo(() => getAssessmentsCharts(), []);

  /* ---------- drill-view rows ---------- */
  const allRows: PatientRow[] = useMemo(() =>
    state.patients.map(d => {
      const total = d.assessments.length;
      const due = d.assessments.filter(a => a.status === 'Due').length;
      const overdue = d.assessments.filter(a => a.status === 'Overdue').length;
      const completed = d.assessments.filter(a => a.status === 'Completed').length;
      return {
        patient: d.patient,
        stats: { total, due, overdue, completed },
      };
    }),
  [state.patients]);

  const filteredRows = useMemo(() => {
    if (!drillFilter) return allRows;
    const now = new Date(2026, 1, 26);
    return allRows.filter(row => {
      const patientData = state.patients.find(d => d.patient.id === row.patient.id);
      if (!patientData) return false;
      switch (drillFilter) {
        case 'due':
          return patientData.assessments.some(a => a.status === 'Due');
        case 'overdue':
          return patientData.assessments.some(a => a.status === 'Overdue');
        case 'completed':
          return patientData.assessments.some(a => {
            if (a.status !== 'Completed' || !a.completedDate) return false;
            const d = new Date(a.completedDate);
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
          });
        case 'triggers':
          return patientData.assessments.some(a => a.workflowTrigger && a.workflowTrigger.length > 0);
        default:
          return true;
      }
    });
  }, [drillFilter, allRows, state.patients]);

  const drillColumns: PatientListColumn[] = [
    { label: 'Total', key: 'total' },
    { label: 'Due', key: 'due' },
    {
      label: 'Overdue', key: 'overdue',
      render: (v) => (
        <span style={{ color: Number(v) > 0 ? '#c43a2e' : COLORS.navy, fontWeight: 700 }}>{v}</span>
      ),
    },
    { label: 'Completed', key: 'completed' },
  ];

  const drillLabels: Record<string, string> = {
    due: 'Assessments Due',
    overdue: 'Overdue Assessments',
    completed: 'Completed This Month',
    triggers: 'Workflow Triggers',
  };

  const memberCounts = useMemo(() => ({
    due: allRows.filter(r => Number(r.stats.due) > 0).length,
    overdue: allRows.filter(r => Number(r.stats.overdue) > 0).length,
    completed: allRows.filter(row => {
      const patientData = state.patients.find(d => d.patient.id === row.patient.id);
      return Boolean(patientData?.assessments.some(a => {
        if (a.status !== 'Completed' || !a.completedDate) return false;
        const d = new Date(a.completedDate);
        return d.getMonth() === 1 && d.getFullYear() === 2026;
      }));
    }).length,
    triggers: allRows.filter(row => {
      const patientData = state.patients.find(d => d.patient.id === row.patient.id);
      return Boolean(patientData?.assessments.some(a => a.workflowTrigger && a.workflowTrigger.length > 0));
    }).length,
  }), [allRows, state.patients]);

  /* ---------- detail-view data ---------- */
  const detail = useMemo(() => {
    if (!selectedPatientId) return null;
    return state.patients.find(d => d.patient.id === selectedPatientId) ?? null;
  }, [selectedPatientId, state.patients]);

  /* ---------- assessment responses for detail patient ---------- */
  const patientResponses = useMemo(() => {
    if (!selectedPatientId) return [];
    return state.assessmentResponses[selectedPatientId] || [];
  }, [selectedPatientId, state.assessmentResponses]);

  const handleSelect = (id: string) => {
    setSelectedPatientId(id);
    setViewMode('detail');
    onSelectPatient?.(id);
  };

  /* ---------- instrument selection handler ---------- */
  const handleInstrumentSelect = (instrument: AssessmentInstrument) => {
    setSelectedInstrument(instrument);
    setShowInstrumentPicker(false);
  };

  /* ---------- assessment completion handler ---------- */
  const handleAssessmentComplete = (response: AssessmentResponse) => {
    if (!selectedPatientId) return;

    // Create a new CMAssessment record
    const band = getScoringBand(
      ASSESSMENT_INSTRUMENTS.find(i => i.id === response.instrumentId)!,
      response.totalScore,
    );
    const newAssessment: CMAssessment = {
      id: `asmnt-new-${Date.now()}`,
      memberId: selectedPatientId,
      name: response.instrumentName,
      type: ASSESSMENT_INSTRUMENTS.find(i => i.id === response.instrumentId)?.category || 'Clinical',
      status: 'Completed',
      dueDate: response.completedDate,
      completedDate: response.completedDate,
      score: String(response.totalScore),
      riskResult: band.severity === 'severe' || band.severity === 'high' || band.severity === 'very-high' || band.severity === 'poor' || band.severity === 'needs-intervention'
        ? 'HIGH'
        : band.severity === 'moderate' || band.severity === 'moderately-severe' || band.severity === 'fair' || band.severity === 'partial'
          ? 'MEDIUM'
          : 'LOW',
      administeredBy: response.administeredBy,
      workflowTrigger: '',
    };

    // Dispatch both actions
    dispatch({ type: 'ADD_ASSESSMENT', memberId: selectedPatientId, assessment: newAssessment });
    dispatch({ type: 'ADD_ASSESSMENT_RESPONSE', memberId: selectedPatientId, response });
    addToast('Assessment completed successfully');

    // Clear instrument selection
    setSelectedInstrument(null);
  };

  /* ═══════════════════════════════════════════════════════════════
     COMPREHENSIVE ASSESSMENT DETAIL VIEW (11-section CM assessment)
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'assessment-detail' && selectedCMPatient) {
    return (
      <AssessmentDetail
        patient={selectedCMPatient}
        memberId={selectedPatientId || undefined}
        assessmentType="Comprehensive CM Assessment"
        onBack={() => {
          setViewMode('detail');
          setSelectedCMPatient(null);
        }}
      />
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DETAIL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'detail' && detail) {
    /* ── Active Assessment Form ── */
    if (selectedInstrument) {
      return (
        <div style={{ fontFamily: FONTS.body }}>
          <CMPatientHeader
            patient={detail.patient}
            onBack={() => setSelectedInstrument(null)}
          />
          <AssessmentForm
            instrument={selectedInstrument}
            onComplete={handleAssessmentComplete}
            onCancel={() => setSelectedInstrument(null)}
          />
        </div>
      );
    }

    const sorted = [...detail.assessments].sort((a, b) => {
      const order: Record<string, number> = { Overdue: 0, Due: 1, 'In Progress': 2, Completed: 3 };
      return (order[a.status] ?? 4) - (order[b.status] ?? 4);
    });

    // Map existing patient index → CM_DEMO_PATIENTS (cycle through 7 demo patients)
    const patientIndex = allRows.findIndex(r => r.patient.id === selectedPatientId);
    const cmDemoPatient = CM_DEMO_PATIENTS[Math.max(0, patientIndex) % CM_DEMO_PATIENTS.length];

    return (
      <div style={{ fontFamily: FONTS.body }}>
        <CMPatientHeader patient={detail.patient} onBack={() => { setSelectedPatientId(null); setViewMode('drill'); }} />

        {/* Comprehensive CM Assessment CTA */}
        <div style={{
          background: 'linear-gradient(135deg, #151744 0%, #1E293B 100%)',
          borderRadius: 12, padding: '16px 20px', marginBottom: 16,
          display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
        }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.white, fontFamily: FONTS.head, marginBottom: 4 }}>
              Comprehensive CM Assessment
            </div>
            <div style={{ fontSize: 12, color: '#b8c4ce', fontFamily: FONTS.body }}>
              Complete an 11-section structured assessment: demographics, risk, conditions, quality gaps, utilization, SDoH, functional status, behavioral health, care plan, care team, and signatures.
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedCMPatient(cmDemoPatient);
              setViewMode('assessment-detail');
            }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '10px 20px', borderRadius: 10, border: 'none',
              background: COLORS.emerald, color: COLORS.white,
              fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: FONTS.body,
              flexShrink: 0, whiteSpace: 'nowrap',
            }}
          >
            <ClipboardList style={{ width: 16, height: 16 }} />
            Open Comprehensive Assessment
          </button>
        </div>

        {/* Administer Assessment button + picker */}
        <div style={{ marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Assessment</span>
          <div style={{ position: 'relative' }}>
            <AppSelect
              disabled
              value={sorted[0]?.name ?? ''}
              onChange={() => {}}
              options={sorted.map((assessment) => ({ value: assessment.name, label: assessment.name }))}
              selectStyle={{
                padding: '5px 28px 5px 10px', borderRadius: 6, border: `1px solid ${COLORS.border}`,
                fontSize: 12, fontFamily: FONTS.body, color: COLORS.slate, background: COLORS.white,
                cursor: 'default', opacity: 0.8, height: 30,
              }}
            />
          </div>

          <div style={{ flex: 1 }} />

          {/* Administer button */}
          <button
            onClick={() => setShowInstrumentPicker(!showInstrumentPicker)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px',
              borderRadius: 8, border: 'none', background: COLORS.blue, color: COLORS.white,
              fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: FONTS.body,
            }}
          >
            <PlayCircle style={{ width: 14, height: 14 }} /> Administer Assessment
          </button>
        </div>

        {/* Instrument picker dropdown */}
        {showInstrumentPicker && (
          <div style={{
            background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`,
            marginBottom: 14, overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
          }}>
            <div style={{
              padding: '10px 16px', borderBottom: `1px solid ${COLORS.borderLight}`,
              fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase',
              letterSpacing: '0.4px',
            }}>
              Select an Instrument
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 0 }}>
              {ASSESSMENT_INSTRUMENTS.map(inst => (
                <button
                  key={inst.id}
                  onClick={() => handleInstrumentSelect(inst)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 16px', border: 'none', borderBottom: `1px solid ${COLORS.borderLight}`,
                    borderRight: `1px solid ${COLORS.borderLight}`,
                    background: 'transparent', cursor: 'pointer', textAlign: 'left',
                    fontFamily: FONTS.body, transition: 'background 0.1s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#f0f4fa')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <ClipboardCheck style={{ width: 14, height: 14, color: COLORS.blue, flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy }}>{inst.shortName}</div>
                    <div style={{ fontSize: 11, color: COLORS.slateLight }}>{inst.category} &middot; {inst.questions.length} questions</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Assessment Score Timeline (responses history) */}
        {(patientResponses.length > 0 || detail.assessments.some(a => a.status === 'Completed')) && (
          <div style={{
            background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`,
            padding: 16, marginBottom: 14,
          }}>
            <AssessmentScoreTimeline
              responses={patientResponses}
              assessments={detail.assessments}
            />
          </div>
        )}

        {/* Assessment cards */}
        {sorted.map(a => (
          <div key={a.id} style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, marginBottom: 12, overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', borderBottom: `1px solid ${COLORS.borderLight}` }}>
              <FileText style={{ width: 14, height: 14, color: COLORS.blue, flexShrink: 0 }} />
              <span style={{ fontWeight: 700, fontSize: 13, color: COLORS.navy, fontFamily: FONTS.head }}>{a.name}</span>
              <TypeBadge type={a.type} />
              <StatusBadge status={a.status} />
              <div style={{ flex: 1 }} />
              <span style={{ fontSize: 11, color: COLORS.slateLight, display: 'flex', alignItems: 'center', gap: 3 }}>
                <Calendar style={{ width: 10, height: 10 }} />
                {a.status === 'Completed' ? `Completed ${a.completedDate}` : `Due ${a.dueDate}`}
              </span>
            </div>

            {/* Body */}
            <div style={{ padding: '10px 16px', display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              {/* Score display (if completed) */}
              {a.status === 'Completed' && a.score && (
                <div style={{ textAlign: 'center', minWidth: 80, padding: '8px 0' }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, lineHeight: 1 }}>{a.score}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', marginTop: 4 }}>Score</div>
                </div>
              )}

              {/* Details column */}
              <div style={{ flex: 1, minWidth: 200 }}>
                {/* Risk result */}
                {a.riskResult && (
                  <div style={{ fontSize: 11, marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, color: COLORS.slateLight }}>Risk Result: </span>
                    <span style={{ fontWeight: 700, color: a.riskResult === 'HIGH' ? '#c43a2e' : a.riskResult === 'MEDIUM' ? '#c08a20' : '#086e62' }}>{a.riskResult}</span>
                  </div>
                )}
                {a.administeredBy && (
                  <div style={{ fontSize: 11, color: COLORS.slateLight, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600 }}>Administered by:</span> {a.administeredBy}
                  </div>
                )}
              </div>
            </div>

            {/* Workflow trigger banner */}
            {a.workflowTrigger && (
              <div style={{
                margin: '0 16px 10px', padding: '8px 12px', borderRadius: 6,
                background: '#fdf0cc', border: '1px solid #f5d87a',
                display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <Zap style={{ width: 13, height: 13, color: COLORS.amber, flexShrink: 0 }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: '#92400e' }}>
                  Trigger: {a.workflowTrigger}
                </span>
              </div>
            )}

            {/* Mini timeline — past assessments of same name */}
            {(() => {
              const history = detail.assessments.filter(h => h.name === a.name && h.id !== a.id && h.status === 'Completed');
              if (history.length === 0) return null;
              return (
                <div style={{ padding: '8px 16px 12px', borderTop: `1px solid ${COLORS.borderLight}` }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Activity style={{ width: 10, height: 10 }} /> History
                  </div>
                  <div style={{ display: 'flex', gap: 0, alignItems: 'flex-start' }}>
                    {history.map((h, idx) => (
                      <div key={h.id} style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ width: 8, height: 8, borderRadius: 4, background: COLORS.emerald, margin: '0 auto 4px' }} />
                          <div style={{ fontSize: 11, fontWeight: 700, color: COLORS.navy }}>{h.score || '--'}</div>
                          <div style={{ fontSize: 11, color: COLORS.slateLight }}>{h.completedDate}</div>
                        </div>
                        {idx < history.length - 1 && (
                          <div style={{ width: 32, height: 1, background: COLORS.border, marginTop: -8, flexShrink: 0 }} />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        ))}
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DRILL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'drill' && drillFilter) {
    return (
      <div style={{ fontFamily: FONTS.body }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <button
            onClick={() => { setViewMode('dashboard'); setDrillFilter(null); }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 14px',
              borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.white,
              color: COLORS.navy, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
            }}
          >
            <ArrowLeft style={{ width: 14, height: 14 }} /> Back
          </button>
          <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
            Showing: {drillLabels[drillFilter] ?? drillFilter}
          </span>
          <span style={{ fontSize: 12, color: COLORS.slateLight }}>{filteredRows.length} patients</span>
        </div>
        <CMPatientList
          data={filteredRows}
          columns={drillColumns}
          kpis={[]}
          onSelect={handleSelect}
        />
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DASHBOARD VIEW
     ═══════════════════════════════════════════════════════════════ */
  return (
    <div style={{ fontFamily: FONTS.body }}>
      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 24 }}>
        <KpiCard
          label="Members Due"
          value={String(memberCounts.due)}
          prev="28"
          icon={ClipboardCheck}
          trend="down"
          suffix=""
          color={COLORS.amber}
          delay={0}
          onClick={() => { setDrillFilter('due'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Members Overdue"
          value={String(memberCounts.overdue)}
          prev="11"
          icon={AlertTriangle}
          trend="down"
          suffix=""
          color={COLORS.rose}
          delay={100}
          onClick={() => { setDrillFilter('overdue'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Members Completed This Month"
          value={String(memberCounts.completed)}
          prev="45"
          icon={CheckCircle2}
          trend="up"
          suffix=""
          color={COLORS.emerald}
          delay={200}
          onClick={() => { setDrillFilter('completed'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Members with Workflow Triggers"
          value={String(memberCounts.triggers)}
          prev="37"
          icon={Zap}
          trend="up"
          suffix=""
          color="#2563EB"
          delay={300}
          onClick={() => { setDrillFilter('triggers'); setViewMode('drill'); }}
        />
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        <ChartCard title={chart1.title} delay={300}>
          <RenderChart chart={chart1} />
        </ChartCard>
        <ChartCard title={chart2.title} delay={400}>
          <RenderChart chart={chart2} />
        </ChartCard>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════════ */
const TYPE_COLORS: Record<string, { bg: string; color: string }> = {
  'Behavioral Health': { bg: '#EFF6FF', color: '#1D4ED8' },
  'SDOH': { bg: '#fdf0cc', color: '#c08a20' },
  'Functional': { bg: '#EFF6FF', color: '#151744' },
  'Clinical': { bg: '#d0f0ed', color: '#086e62' },
  'Preventive': { bg: '#cffafe', color: '#0e7490' },
};

function TypeBadge({ type }: { type: string }) {
  const c = TYPE_COLORS[type] || { bg: '#eef2f5', color: '#7b8fa0' };
  return (
    <span style={{ display: 'inline-flex', padding: '2px 8px', borderRadius: 20, background: c.bg, fontSize: 11, fontWeight: 700, color: c.color, fontFamily: FONTS.body, whiteSpace: 'nowrap' }}>
      {type}
    </span>
  );
}
