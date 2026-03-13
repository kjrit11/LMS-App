import type { ComponentType } from 'react';

/* ═══════════════════════════════════════════════════════════════
   MARKET TYPES
   ═══════════════════════════════════════════════════════════════ */
export type MarketId =
  | 'medicaid'
  | 'medicare'
  | 'payer-all'
  | 'acos'
  | 'health-system'
  | 'vancouver-health-authority';

/* ═══════════════════════════════════════════════════════════════
   PERSONA TYPES
   ═══════════════════════════════════════════════════════════════ */
export interface Persona {
  id: string;
  title: string;
  name: string;
  description: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
  navSections: string[];
  /** Nav sub-item IDs visible to this persona (e.g. chronic-disease, cohorts, cm-timeline) */
  navSubItems: string[];
  /** Quality program IDs visible to this persona (empty array = all visible) */
  qualityPrograms: string[];
}

export interface PersonaTheme {
  accent: string;
  accentLight: string;
  gradient: string;
}

/* ═══════════════════════════════════════════════════════════════
   USER / AUTH TYPES
   ═══════════════════════════════════════════════════════════════ */
export type UserRole = 'admin' | 'care_coordinator' | 'manager' | 'demo_user';

/** User profile as returned by the API (no password) */
export interface AppUser {
  id: string;
  email: string;
  firstName?: string;
  displayName: string;
  role: UserRole;
  personaId: string | null;
  createdAt?: string;
  isActive?: boolean;
}

/* ═══════════════════════════════════════════════════════════════
   NAVIGATION TYPES
   ═══════════════════════════════════════════════════════════════ */
export interface NavSubItem {
  id: string;
  label: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
  active?: boolean; // defaults to true — inactive sub-items are hidden from sidebar
}

export interface NavSection {
  id: string;
  sectionKey?: string;
  displayName?: string;
  label: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
  subs?: NavSubItem[];
  isQuality?: boolean;
  navOrder?: number;
  /** Canonical market visibility metadata for global nav filtering */
  allowedMarkets?: MarketId[];
  /** Optional section-level persona guard (in addition to persona.navSections) */
  allowedPersonas?: string[];
  /** Legacy alias, kept for backward compatibility */
  marketVisibility?: MarketId[];
}

export interface QualityProgram {
  id: string;
  label: string;
}

export interface QualityGroup {
  id: string;
  label: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
  programs: QualityProgram[];
}

/* ═══════════════════════════════════════════════════════════════
   DASHBOARD TYPES
   ═══════════════════════════════════════════════════════════════ */
export interface KpiData {
  label: string;
  value: string;
  prev: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
  trend: 'up' | 'down';
  suffix: string;
  color: string;
  drillKey?: string;
}

export interface ChartLine {
  key: string;
  color: string;
  name?: string;
}

export interface ChartArea {
  key: string;
  color: string;
  name: string;
}

export interface ChartBar {
  key: string;
  color: string;
  name: string;
}

export interface ChartConfig {
  title: string;
  type: 'line' | 'area' | 'bar' | 'radar';
  data: Record<string, unknown>[];
  lines?: ChartLine[];
  areas?: ChartArea[];
  bars?: ChartBar[];
  drillKey?: string;
}

export interface TableConfig {
  title: string;
  headers: string[];
  rows: string[][];
  drillKey?: string;
  rowDrillKeys?: string[];
  /** Column indices that should render filter dropdowns (populated from unique values) */
  filterableColumns?: number[];
}

export interface ProgressItem {
  label: string;
  value: number;
  target: number;
  color: string;
  suffix?: string;
}

export interface AlertItem {
  type: 'positive' | 'negative' | 'warning' | 'info';
  title: string;
  message: string;
}

export interface ActivityItem {
  time: string;
  label: string;
  detail: string;
  icon: ComponentType<{ style?: React.CSSProperties; className?: string }>;
  color: string;
}

export interface DonutSegment {
  name: string;
  value: number;
  color: string;
}

export interface DonutConfig {
  title: string;
  segments: DonutSegment[];
  centerLabel?: string;
  centerValue?: string;
}

export interface DashboardData {
  greeting: string;
  subtitle: string;
  kpis: KpiData[];
  charts: ChartConfig[];
  table: TableConfig;
  /** Optional — progress bars shown below KPIs */
  progressItems?: ProgressItem[];
  /** Optional — alert banners shown at top of content */
  alerts?: AlertItem[];
  /** Optional — activity feed panel */
  activities?: ActivityItem[];
  /** Optional — donut/ring charts in a row below the main charts */
  donuts?: DonutConfig[];
}

/* ═══════════════════════════════════════════════════════════════
   DRILL-THROUGH TYPES
   ═══════════════════════════════════════════════════════════════ */
export interface DrillInsight {
  type: 'positive' | 'negative' | 'neutral' | 'warning';
  text: string;
}

export interface DrillSummaryCard {
  label: string;
  value: string;
  subtext?: string;
}

export interface DrillChart {
  title: string;
  type: 'line' | 'area' | 'bar' | 'radar';
  data: Record<string, unknown>[];
  lines?: ChartLine[];
  areas?: ChartArea[];
  bars?: ChartBar[];
}

export interface PatientFilter {
  /** Filter patients by condition name (substring match on patient conditions) */
  conditions?: string[];
  /** Filter patients by risk level */
  riskLevels?: ('HIGH' | 'MEDIUM' | 'LOW')[];
  /** Filter patients by program enrollment */
  programs?: string[];
  /** Filter patients by care gap measure code (e.g. 'BCS', 'CBP', 'CDC-A1c') */
  careGapMeasures?: string[];
  /** Filter patients by care gap status */
  careGapStatus?: ('Open' | 'Closed' | 'Pending')[];
  /** Label shown above the patient list */
  label: string;
}

export interface DrillDetail {
  title: string;
  subtitle: string;
  color: string;
  metricId?: string;
  destinationRoute?: string;
  queryContext?: DrillQueryContext;
  summaryCards: DrillSummaryCard[];
  breakdownTable: {
    headers: string[];
    rows: Record<string, string | number>[];
  };
  chart?: DrillChart;
  insights: DrillInsight[];
  /** Optional: when set, shows a filtered patient list that can drill to patient records */
  patientFilter?: PatientFilter;
  /** Optional: per-row patient filters — clicking a breakdown row narrows the patient list.
   *  Index aligns with breakdownTable.rows. */
  rowFilters?: PatientFilter[];
}

export interface DrillContext {
  type: 'kpi' | 'chart' | 'table-row';
  key: string;
}

export interface DrillQueryContext {
  sourceType: 'kpi' | 'chart' | 'donut' | 'table-row';
  metricId: string;
  filters: Record<string, string | number | boolean>;
  timeframe: string;
}

/* ═══════════════════════════════════════════════════════════════
   CARE MANAGEMENT TYPES
   ═══════════════════════════════════════════════════════════════ */
export type CMSection = 'cm-work-queue' | 'cm-team-queue' | 'cm-care-plans' | 'cm-assessments' | 'cm-assessment-plans' | 'cm-outreach' | 'cm-referrals' | 'cm-transitions' | 'cm-documentation' | 'cm-ccm-billing';

export type WorkQueueItemSource = 'assessment' | 'outreach' | 'care-plan' | 'referral' | 'transition';
export type SLAStatus = 'on-track' | 'at-risk' | 'breached';
export type CMPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface WorkQueueItem {
  id: string;
  memberId: string;
  patientName: string;
  mrn: string;
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  source: WorkQueueItemSource;
  title: string;
  description: string;
  priority: CMPriority;
  priorityScore: number;
  dueDate: string;
  slaHoursRemaining: number;
  slaStatus: SLAStatus;
  escalated: boolean;
  assignee: string;
  assigneeRole: string;
}

export interface CMCarePlan {
  id: string;
  memberId: string;
  templateName: string;
  condition: string;
  status: 'Active' | 'Draft' | 'Completed' | 'Archived';
  createdDate: string;
  lastUpdated: string;
  goals: CMGoal[];
  tasks: CMTask[];
  aiInterventions: AIIntervention[];
  relatedAssessmentId?: string;
  relatedOutreachId?: string;
  programFocusArea?: string;
  carePlanTitle?: string;
  carePlanType?: string;
  priorityLevel?: 'Critical' | 'High' | 'Medium' | 'Low';
  workflowStatus?: 'draft' | 'active' | 'on hold' | 'completed' | 'closed';
  effectiveDate?: string;
  targetCompletionDate?: string;
  responsibleOwner?: string;
  problemNeed?: string;
  goalStatement?: string;
  interventionsSummary?: string;
  barriers?: string;
  memberPreferences?: string;
  nextReviewDate?: string;
  outcomeProgressNotes?: string;
  createdBy?: string;
  lastUpdatedBy?: string;
  templateId?: string;
  templateSections?: string[];
  recommendedGoals?: string[];
  recommendedInterventions?: string[];
  workflowFieldValues?: Record<string, string | boolean | number>;
  statusHistory?: Array<{ status: string; changedAt: string; changedBy: string }>;
}

export interface CMGoal {
  id: string;
  title: string;
  category: string;
  status: 'In Progress' | 'Met' | 'At Risk' | 'Not Started';
  priority: CMPriority;
  targetDate: string;
  baseline: string;
  current: string;
  progressPct: number;
}

export interface CMTask {
  id: string;
  title: string;
  status: 'Due Today' | 'Pending' | 'In Progress' | 'Completed' | 'Overdue';
  priority: CMPriority;
  dueDate: string;
  assignee: string;
  linkedGoalId: string;
  autoGenerated: boolean;
}

export interface AIIntervention {
  id: string;
  suggestion: string;
  rationale: string;
  confidence: number;
  source: string;
}

export interface CMAssessment {
  id: string;
  memberId: string;
  name: string;
  type: string;
  status: 'Due' | 'Overdue' | 'Completed' | 'In Progress';
  dueDate: string;
  completedDate: string;
  score: string;
  riskResult: string;
  administeredBy: string;
  workflowTrigger: string;
}

export interface CMAssessmentPlan {
  id: string;
  memberId: string;
  assessmentType: string;
  relatedCampaignId?: string;
  relatedOutreachId?: string;
  dueDate: string;
  assignedUser: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Overdue' | 'Cancelled';
  frequency: string;
  triggerReason: string;
  notes: string;
  completionDate?: string;
  followUpRequired: boolean;
  followUpOwner?: string;
  followUpInstructions?: string;
  relatedAssessmentId?: string;
  createdBy: string;
  createdDate: string;
  updatedBy: string;
  updatedDate: string;
  templateId?: string;
  templateName?: string;
  templateSections?: string[];
  workflowFieldValues?: Record<string, string | boolean | number>;
  statusHistory?: Array<{ status: string; changedAt: string; changedBy: string }>;
}

export interface CMOutreachRecord {
  id: string;
  memberId: string;
  date: string;
  channel: 'Phone' | 'SMS' | 'Email' | 'Mail';
  direction: 'Outbound' | 'Inbound';
  performedBy: string;
  outcome: string;
  summary: string;
  followUpDate: string;
  closedLoop: boolean;
}

export interface CMEngagementScore {
  memberId: string;
  score: number;
  responseRate: number;
  appointmentAdherence: number;
  lastContactDate: string;
  totalAttempts: number;
  successfulContacts: number;
}

export interface CMReferral {
  id: string;
  memberId: string;
  referralType: 'Specialist' | 'Behavioral Health' | 'Community Resource' | 'DME';
  referringProvider: string;
  receivingProvider: string;
  reason: string;
  urgency: CMPriority;
  status: 'Pending' | 'Sent' | 'Accepted' | 'Completed' | 'Rejected';
  createdDate: string;
  lastUpdated: string;
  linkedCarePlanId: string;
  linkedAssessmentTrigger: string;
}

export interface CMTransition {
  id: string;
  memberId: string;
  transitionType: 'Inpatient → Home' | 'SNF → Home' | 'ED → Outpatient' | 'Inpatient → SNF' | 'Home → Inpatient';
  facility: string;
  admitDate: string;
  dischargeDate: string;
  daysSinceDischarge: number;
  readmissionRisk: 'High' | 'Medium' | 'Low';
  followUpChecklist: { item: string; completed: boolean }[];
  status: 'Active' | 'Completed' | 'Overdue';
}

export interface CMDocumentationNote {
  id: string;
  memberId: string;
  noteType: 'Progress Note' | 'Phone Note' | 'Care Coordination Note' | 'Assessment Summary' | 'Crisis Intervention' | 'CM Discharge';
  date: string;
  author: string;
  authorRole: string;
  content: string;
  linkedEntityType: string;
  linkedEntityId: string;
}

/* ═══════════════════════════════════════════════════════════════
   CCM TIMER TYPES
   ═══════════════════════════════════════════════════════════════ */

export type CCMActivityType = 'Outreach' | 'Care Coordination' | 'Medication Review' | 'Care Plan Update' | 'Documentation';
export type CCMModality = 'Phone' | 'SMS' | 'Portal' | 'Chart Review' | 'Provider Coordination';
export type CCMBillableStatus = 'Not Started' | 'In Progress' | 'Eligible' | 'Eligible 60+';

export interface CCMTimeEntry {
  id: string;
  memberId: string;
  memberName: string;
  userId: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  activityType: CCMActivityType;
  modality: CCMModality;
  note: string;
  month: string;
  program: 'CCM';
}

export interface CCMMonthlyRollup {
  memberId: string;
  memberName: string;
  month: string;
  totalMinutes: number;
  billableStatus: CCMBillableStatus;
  entryCount: number;
  lastActivityDate: string;
  careManager: string;
  documentationComplete: boolean;
}

export interface CCMActiveSession {
  memberId: string;
  memberName: string;
  mrn: string;
  program: 'CCM';
  activityType: CCMActivityType;
  startedAt: number;
  pausedAt: number | null;
  accumulatedMs: number;
  paused: boolean;
}

/* ═══════════════════════════════════════════════════════════════
   AI MODEL INVENTORY TYPES
   ═══════════════════════════════════════════════════════════════ */

/** Classification: "platform" = infrastructure-level AI, "usecase" = business-specific endpoints */
export type AIModelCategory = 'platform' | 'usecase';

export interface AIModel {
  id: string;
  name: string;
  type: string; // e.g. "ML Classification", "RAG Pipeline", "LLM", "Agent", etc.
  category: AIModelCategory;
  tier: number; // 0=Core, 1=Ingestion, 2=Quality/Transform, 3=Activation (platform only)
  status: 'active' | 'development' | 'mvp' | 'planned';
  description: string;
}

export interface AIModelTier {
  tier: number;
  label: string;
  models: AIModel[];
}

/* ═══════════════════════════════════════════════════════════════
   PATIENT COHORT TYPES
   ═══════════════════════════════════════════════════════════════ */

export interface CohortTrendPoint {
  month: string;
  members: number;
}

export interface CohortRiskSegment {
  level: string;
  count: number;
  color: string;
}

export interface CohortCareGap {
  measure: string;
  openCount: number;
  rate: number;
}

export interface CohortDefinition {
  id: string;
  name: string;
  description: string;
  payer: 'Medicare' | 'Medicaid' | 'Commercial';
  color: string;
  memberCount: number;
  hedisRate: number;
  hedisTarget: number;
  gapClosure: number;
  pmpm: number;
  trendData: CohortTrendPoint[];
  riskDistribution: CohortRiskSegment[];
  topCareGaps: CohortCareGap[];
}

export interface CohortAlert {
  id: string;
  cohortId: string;
  cohortName: string;
  type: 'adt' | 'gap-deadline' | 'risk-escalation' | 'pdc';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  detail: string;
  timestamp: string;
  patientName?: string;
  mrn?: string;
}

/* ═══════════════════════════════════════════════════════════════
   DYNAMIC COHORT TYPES
   ═══════════════════════════════════════════════════════════════ */

export interface DynamicCohortCriteria {
  ageMin?: number;
  ageMax?: number;
  genders?: ('Male' | 'Female')[];
  riskLevels?: ('HIGH' | 'MEDIUM' | 'LOW')[];
  conditions?: string[];
  rafMin?: number;
  rafMax?: number;
  payers?: string[];
  programs?: string[];
  careGapMeasures?: string[];
  careGapStatuses?: ('Open' | 'Closed' | 'Pending')[];
}

export interface DynamicCohort {
  id: string;
  name: string;
  description: string;
  color: string;
  criteria: DynamicCohortCriteria;
  createdAt: string;
}

/* ═══════════════════════════════════════════════════════════════
   CHRONIC DISEASE MANAGEMENT TYPES
   ═══════════════════════════════════════════════════════════════ */

export interface ChronicDiseaseTrendPoint {
  month: string;
  rate: number;
}

export interface DiseaseSeveritySegment {
  level: string;
  count: number;
  color: string;
}

export interface DiseaseIntervention {
  name: string;
  enrolled: number;
  adherenceRate: number;
}

export type DiseaseCategory = 'Cardiovascular' | 'Respiratory' | 'Renal' | 'Metabolic' | 'Behavioral';

export interface ChronicDiseaseProgram {
  id: string;
  name: string;
  description: string;
  category: DiseaseCategory;
  color: string;
  memberCount: number;
  controlRate: number;
  controlTarget: number;
  readmitRate: number;
  pmpm: number;
  enrolledPct: number;
  trendData: ChronicDiseaseTrendPoint[];
  severityDistribution: DiseaseSeveritySegment[];
  topInterventions: DiseaseIntervention[];
}

/* ═══════════════════════════════════════════════════════════════
   CARE MANAGEMENT INTERACTIVE TYPES
   ═══════════════════════════════════════════════════════════════ */

export interface AssessmentQuestion {
  id: string;
  text: string;
  options: { value: number; label: string }[];
  /** Show this question only when the referenced question has a score >= minValue */
  conditionalOn?: { questionId: string; minValue: number };
}

export interface AssessmentInstrument {
  id: string;
  name: string;
  shortName: string;
  category: string;
  questions: AssessmentQuestion[];
  scoringBands: { min: number; max: number; label: string; severity: string; color: string }[];
  maxScore: number;
  recommendedActions: { minScore: number; action: string }[];
}

export interface AssessmentResponse {
  instrumentId: string;
  instrumentName: string;
  answers: Record<string, number>;
  totalScore: number;
  severity: string;
  completedDate: string;
  administeredBy: string;
}

export interface GoalTemplate {
  id: string;
  title: string;
  category: string;
  conditions: string[];
  defaultPriority: CMPriority;
  targetDescription: string;
}

export interface CarePlanVersion {
  versionId: string;
  timestamp: string;
  changedBy: string;
  changeType: 'Goal Added' | 'Goal Updated' | 'Task Added' | 'Task Completed' | 'Plan Reviewed' | 'Status Changed';
  summary: string;
}

export interface CMCampaign {
  id: string;
  name: string;
  targetCriteria: string;
  channels: string[];
  schedule: string;
  status: 'Draft' | 'Active' | 'Paused' | 'Completed';
  memberCount: number;
  responseRate: number;
  startDate: string;
  endDate: string;
}

export interface NoteTemplateSection {
  heading: string;
  placeholder: string;
  autoPopulateField?: 'conditions' | 'medications' | 'riskLevel' | 'pcp' | 'recentVisits';
}

export interface NoteTemplate {
  id: string;
  name: string;
  category: string;
  icon: string;
  sections: NoteTemplateSection[];
}

export type ReferralKanbanStatus = 'Submitted' | 'Pending Auth' | 'Scheduled' | 'Completed' | 'Closed';

export interface CMAlert {
  id: string;
  type: 'adt' | 'risk-change' | 'care-gap' | 'documentation-due';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  detail: string;
  timestamp: string;
  memberId: string;
  patientName: string;
  dismissed: boolean;
}

export interface CCMBillingCode {
  code: string;
  description: string;
  minMinutes: number;
  reimbursement: number;
  isComplex: boolean;
}

export interface ScheduleItem {
  id: string;
  time: string;
  memberId: string;
  patientName: string;
  taskType: string;
  duration: number;
  completed: boolean;
}

export interface ChronicDiseaseAlert {
  id: string;
  diseaseId: string;
  diseaseName: string;
  type: 'readmission' | 'control-drop' | 'intervention-gap' | 'med-adherence';
  severity: 'critical' | 'warning' | 'info';
  title: string;
  detail: string;
  timestamp: string;
  patientName?: string;
  mrn?: string;
}

/* ═══════════════════════════════════════════════════════════════
   ASSESSMENT FORM TYPES
   ═══════════════════════════════════════════════════════════════ */

export type AssessmentFormStatus = 'Draft' | 'In Progress' | 'Under Review' | 'Complete' | 'Locked';
export type SectionCompletionStatus = 'not-started' | 'in-progress' | 'complete';

export interface SectionFormData {
  responses: Record<string, unknown>;
  completionStatus: SectionCompletionStatus;
  lastUpdated: string | null;
  validationErrors: string[];
}

export interface AssessmentFormData {
  assessmentId: string;
  templateId: string;
  memberId: string;
  status: AssessmentFormStatus;
  sections: Record<string, SectionFormData>;
  createdAt: string;
  updatedAt: string;
  lockedAt?: string;
  returnComments?: string;
}

export interface AssessmentTemplateSectionDef {
  key: string;
  name: string;
  description: string;
  required: boolean;
}

export interface AssessmentTemplate {
  id: string;
  name: string;
  description: string;
  sectionCount: number;
  guideline: string;
  lobBadges: string[];
  sections: AssessmentTemplateSectionDef[];
}
