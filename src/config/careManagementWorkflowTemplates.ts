import type { CMCarePlan, CMAssessmentPlan } from '@/types';

type CarePlanStatus = 'draft' | 'active' | 'on hold' | 'completed' | 'closed';
type CarePlanPriority = 'Critical' | 'High' | 'Medium' | 'Low';

type CarePlanSectionId =
  | 'member-context'
  | 'problem-need'
  | 'goals'
  | 'interventions'
  | 'barriers'
  | 'preferences'
  | 'review'
  | 'progress'
  | 'outreach-linkage';

type AssessmentSectionId =
  | 'assessment-details'
  | 'timing'
  | 'ownership'
  | 'outreach-linkage'
  | 'follow-up'
  | 'notes';

export interface CarePlanTemplateContext {
  carePlanType: string;
  priorityLevel: CarePlanPriority;
  programFocusArea?: string;
  hasRelatedAssessment: boolean;
  hasRelatedOutreach: boolean;
  riskLevel?: string;
  hasOverdueGaps?: boolean;
  severityLevel?: 'low' | 'moderate' | 'high' | 'critical';
}

export interface CarePlanTemplateDefinition {
  id: string;
  name: string;
  description: string;
  sections: CarePlanSectionId[];
  defaultGoalStatement: string;
  defaultInterventionsSummary: string;
  defaultBarriersPrompt: string;
  defaultPreferencesPrompt: string;
  defaultOwner: string;
  defaultReviewCadenceDays: number;
  goalLibrary: string[];
  interventionLibrary: string[];
  requires: Array<keyof Pick<CMCarePlan, 'responsibleOwner' | 'nextReviewDate' | 'barriers' | 'memberPreferences'>>;
}

export interface CarePlanTemplateResult {
  template: CarePlanTemplateDefinition;
  visibleSections: CarePlanSectionId[];
  requiredFields: Array<keyof Pick<CMCarePlan, 'responsibleOwner' | 'nextReviewDate' | 'barriers' | 'memberPreferences'>>;
  suggestedEscalation?: string;
}

const CARE_PLAN_TEMPLATES: CarePlanTemplateDefinition[] = [
  {
    id: 'care-diabetes-management',
    name: 'Diabetes Management Care Plan',
    description: 'Diabetes care gap closure and glycemic control workflow.',
    sections: ['member-context', 'problem-need', 'goals', 'interventions', 'barriers', 'preferences', 'review', 'progress', 'outreach-linkage'],
    defaultGoalStatement: 'Improve A1c control and close priority diabetes preventive gaps within the next 90 days.',
    defaultInterventionsSummary: 'Care manager outreach, medication education, PCP follow-up, and nutrition referral with adherence monitoring.',
    defaultBarriersPrompt: 'Document barriers to glucose monitoring, medication adherence, and preventive screening completion.',
    defaultPreferencesPrompt: 'Capture member preference for coaching modality, outreach channel, and education format.',
    defaultOwner: 'D. Reyes',
    defaultReviewCadenceDays: 30,
    goalLibrary: [
      'Improve A1c control',
      'Complete retinal exam',
      'Complete nephropathy screening',
      'Improve medication adherence',
    ],
    interventionLibrary: [
      'Care manager outreach',
      'Medication education',
      'PCP follow-up scheduling',
      'Nutrition referral',
    ],
    requires: ['responsibleOwner'],
  },
  {
    id: 'care-post-discharge',
    name: 'Post-Discharge Care Plan',
    description: 'Transitional workflow for recently discharged members.',
    sections: ['member-context', 'problem-need', 'goals', 'interventions', 'review', 'progress', 'outreach-linkage'],
    defaultGoalStatement: 'Complete transition milestones and reduce 30-day readmission risk.',
    defaultInterventionsSummary: '48-hour outreach, medication reconciliation, PCP scheduling, and discharge education reinforcement.',
    defaultBarriersPrompt: 'Identify post-discharge barriers including transportation, understanding of discharge instructions, and medication access.',
    defaultPreferencesPrompt: 'Capture preferred follow-up timing and caregiver involvement.',
    defaultOwner: 'Transitions RN',
    defaultReviewCadenceDays: 7,
    goalLibrary: [
      'Complete follow-up appointment',
      'Medication reconciliation',
      'Reduce readmission risk',
    ],
    interventionLibrary: [
      '48-hour outreach',
      'PCP appointment scheduling',
      'Discharge education review',
    ],
    requires: ['responsibleOwner', 'nextReviewDate'],
  },
  {
    id: 'care-behavioral-support',
    name: 'Behavioral Health Support Care Plan',
    description: 'Behavioral health support and engagement workflow.',
    sections: ['member-context', 'problem-need', 'goals', 'interventions', 'barriers', 'preferences', 'review', 'progress', 'outreach-linkage'],
    defaultGoalStatement: 'Stabilize symptoms, improve treatment adherence, and complete follow-up screenings.',
    defaultInterventionsSummary: 'Behavioral health outreach, referral coordination, and appointment adherence support.',
    defaultBarriersPrompt: 'Document access, stigma, and engagement barriers for behavioral health services.',
    defaultPreferencesPrompt: 'Capture member communication and support preferences for behavioral health follow-up.',
    defaultOwner: 'Behavioral Health CM',
    defaultReviewCadenceDays: 14,
    goalLibrary: [
      'Connect to behavioral health provider',
      'Improve treatment adherence',
      'Complete follow-up screening',
    ],
    interventionLibrary: [
      'Behavioral health outreach',
      'Referral coordination',
      'Appointment follow-up',
    ],
    requires: ['responsibleOwner'],
  },
  {
    id: 'care-sdoh-intervention',
    name: 'SDOH Intervention Care Plan',
    description: 'Social determinant intervention coordination workflow.',
    sections: ['member-context', 'problem-need', 'goals', 'interventions', 'barriers', 'preferences', 'review', 'progress', 'outreach-linkage'],
    defaultGoalStatement: 'Address priority social barriers affecting member outcomes and care plan completion.',
    defaultInterventionsSummary: 'Community resource referrals, transportation support, and social services coordination.',
    defaultBarriersPrompt: 'Document barriers related to housing, transportation, and food insecurity.',
    defaultPreferencesPrompt: 'Capture preferred community resource channels and communication preferences.',
    defaultOwner: 'Social Care Navigator',
    defaultReviewCadenceDays: 21,
    goalLibrary: [
      'Address housing needs',
      'Address transportation needs',
      'Address food insecurity',
    ],
    interventionLibrary: [
      'Community resource referral',
      'Transportation assistance',
      'Social services coordination',
    ],
    requires: ['responsibleOwner', 'barriers'],
  },
  {
    id: 'care-med-adherence',
    name: 'Medication Adherence Care Plan',
    description: 'Medication adherence and refill management workflow.',
    sections: ['member-context', 'problem-need', 'goals', 'interventions', 'barriers', 'preferences', 'review', 'progress', 'outreach-linkage'],
    defaultGoalStatement: 'Improve medication adherence and eliminate refill gaps over the next cycle.',
    defaultInterventionsSummary: 'Pharmacy outreach, medication education, refill reminders, and reconciliation follow-up.',
    defaultBarriersPrompt: 'Document affordability, side effects, complexity, and adherence barriers.',
    defaultPreferencesPrompt: 'Capture refill reminder preference and pharmacy communication options.',
    defaultOwner: 'Pharmacy Liaison',
    defaultReviewCadenceDays: 30,
    goalLibrary: [
      'Improve medication adherence',
      'Eliminate refill gaps',
    ],
    interventionLibrary: [
      'Pharmacy outreach',
      'Medication education',
      'Refill reminders',
    ],
    requires: ['responsibleOwner'],
  },
];

export interface AssessmentPlanTemplateContext {
  assessmentType: string;
  frequency: string;
  followUpRequired: boolean;
  hasRelatedOutreach: boolean;
  hasRelatedCampaign: boolean;
  selectedCondition?: string;
  isPostHospitalization?: boolean;
  positiveScreening?: boolean;
}

export interface CareTemplateRecommendationContext {
  conditions: string[];
  riskLevel?: string;
  recentlyDischarged?: boolean;
  overdueHra?: boolean;
  positiveBhScreening?: boolean;
  medicationAdherenceConcern?: boolean;
}

export interface AssessmentTemplateRecommendationContext {
  conditions: string[];
  riskLevel?: string;
  recentlyDischarged?: boolean;
  overdueHra?: boolean;
  positiveBhScreening?: boolean;
}

export interface AssessmentPlanTemplateDefinition {
  id: string;
  name: string;
  description: string;
  sections: AssessmentSectionId[];
  defaultTriggerReason: string;
  defaultNotes: string;
  suggestedDueInDays: number;
  suggestedFrequency: string;
  requireFollowUpFields: boolean;
  supportsConditions?: string[];
  followUpPattern: string;
}

export interface AssessmentPlanTemplateResult {
  template: AssessmentPlanTemplateDefinition;
  visibleSections: AssessmentSectionId[];
  suggestedAction?: string;
}

const ASSESSMENT_PLAN_TEMPLATES: AssessmentPlanTemplateDefinition[] = [
  {
    id: 'assessment-annual-hra',
    name: 'Annual Health Risk Assessment (HRA)',
    description: 'Annual comprehensive health risk assessment workflow.',
    sections: ['assessment-details', 'timing', 'ownership', 'outreach-linkage', 'follow-up', 'notes'],
    defaultTriggerReason: 'Annual HRA due per care management policy and risk review cadence.',
    defaultNotes: 'Include medical history, medication review, behavioral health, SDOH, and preventive care status.',
    suggestedDueInDays: 30,
    suggestedFrequency: 'Annual',
    requireFollowUpFields: true,
    followUpPattern: 'Outreach within 14 days and close-loop documentation.',
  },
  {
    id: 'assessment-high-risk-reassessment',
    name: 'High-Risk Member Reassessment',
    description: '30/90-day reassessment for high-risk members.',
    sections: ['assessment-details', 'timing', 'ownership', 'follow-up', 'notes'],
    defaultTriggerReason: 'High-risk member reassessment based on recent utilization and care plan milestones.',
    defaultNotes: 'Reassess clinical risk, care plan progress, and utilization trends.',
    suggestedDueInDays: 30,
    suggestedFrequency: 'Every 30 days',
    requireFollowUpFields: true,
    followUpPattern: 'Care manager follow-up at 7 and 30 days.',
  },
  {
    id: 'assessment-chronic-condition',
    name: 'Chronic Condition Assessment',
    description: 'Condition-specific reassessment workflow.',
    sections: ['assessment-details', 'timing', 'ownership', 'outreach-linkage', 'follow-up', 'notes'],
    defaultTriggerReason: 'Condition-specific reassessment cadence.',
    defaultNotes: 'Render condition sections dynamically for diabetes, CHF, COPD, or CKD.',
    suggestedDueInDays: 45,
    suggestedFrequency: 'Quarterly',
    requireFollowUpFields: true,
    supportsConditions: ['diabetes', 'chf', 'copd', 'ckd'],
    followUpPattern: 'Follow-up based on condition severity and care gap status.',
  },
  {
    id: 'assessment-bh-screening',
    name: 'Behavioral Health Screening Assessment',
    description: 'BH screening workflow for depression/anxiety/substance use.',
    sections: ['assessment-details', 'timing', 'ownership', 'follow-up', 'notes'],
    defaultTriggerReason: 'Behavioral health screening due based on care management protocol.',
    defaultNotes: 'Include depression, anxiety, and substance use screening documentation.',
    suggestedDueInDays: 14,
    suggestedFrequency: 'Monthly',
    requireFollowUpFields: true,
    followUpPattern: 'Escalate positive screens and schedule BH follow-up.',
  },
  {
    id: 'assessment-transitional-care',
    name: 'Transitional Care Assessment',
    description: 'Post-hospitalization transitional assessment workflow.',
    sections: ['assessment-details', 'timing', 'ownership', 'outreach-linkage', 'follow-up', 'notes'],
    defaultTriggerReason: 'Post-hospital transition assessment required.',
    defaultNotes: 'Capture discharge status, med reconciliation, and follow-up scheduling readiness.',
    suggestedDueInDays: 7,
    suggestedFrequency: 'One-time (post discharge)',
    requireFollowUpFields: true,
    followUpPattern: '48-hour outreach and 7-day PCP follow-up verification.',
  },
];

export const ALL_CARE_PLAN_TEMPLATES = CARE_PLAN_TEMPLATES;
export const ALL_ASSESSMENT_PLAN_TEMPLATES = ASSESSMENT_PLAN_TEMPLATES;

function findCarePlanTemplate(carePlanType: string): CarePlanTemplateDefinition {
  const normalized = carePlanType.toLowerCase();
  if (normalized.includes('diabetes')) return CARE_PLAN_TEMPLATES[0];
  if (normalized.includes('post') || normalized.includes('discharge') || normalized.includes('transition')) return CARE_PLAN_TEMPLATES[1];
  if (normalized.includes('behavioral') || normalized.includes('depression') || normalized.includes('anxiety')) return CARE_PLAN_TEMPLATES[2];
  if (normalized.includes('sdoh') || normalized.includes('social')) return CARE_PLAN_TEMPLATES[3];
  if (normalized.includes('medication') || normalized.includes('adherence') || normalized.includes('pharmacy')) return CARE_PLAN_TEMPLATES[4];
  return CARE_PLAN_TEMPLATES[0];
}

function findAssessmentPlanTemplate(assessmentType: string): AssessmentPlanTemplateDefinition {
  const normalized = assessmentType.toLowerCase();
  if (normalized.includes('annual') || normalized.includes('hra')) return ASSESSMENT_PLAN_TEMPLATES[0];
  if (normalized.includes('high-risk') || normalized.includes('reassessment')) return ASSESSMENT_PLAN_TEMPLATES[1];
  if (normalized.includes('chronic') || normalized.includes('diabetes') || normalized.includes('chf') || normalized.includes('copd') || normalized.includes('ckd')) return ASSESSMENT_PLAN_TEMPLATES[2];
  if (normalized.includes('behavioral') || normalized.includes('depression') || normalized.includes('anxiety') || normalized.includes('substance')) return ASSESSMENT_PLAN_TEMPLATES[3];
  if (normalized.includes('transition') || normalized.includes('post') || normalized.includes('discharge')) return ASSESSMENT_PLAN_TEMPLATES[4];
  return ASSESSMENT_PLAN_TEMPLATES[0];
}

export function recommendCarePlanTemplates(ctx: CareTemplateRecommendationContext): CarePlanTemplateDefinition[] {
  const rec = new Set<CarePlanTemplateDefinition>();
  const normalized = ctx.conditions.map((c) => c.toLowerCase());

  if (normalized.some((c) => c.includes('diabetes') || c.includes('e11'))) {
    rec.add(CARE_PLAN_TEMPLATES[0]);
  }
  if (ctx.recentlyDischarged) {
    rec.add(CARE_PLAN_TEMPLATES[1]);
  }
  if (ctx.positiveBhScreening || normalized.some((c) => c.includes('depress') || c.includes('anxiety') || c.includes('behavior'))) {
    rec.add(CARE_PLAN_TEMPLATES[2]);
  }
  if (normalized.some((c) => c.includes('housing') || c.includes('transport') || c.includes('food') || c.includes('sdoh'))) {
    rec.add(CARE_PLAN_TEMPLATES[3]);
  }
  if (ctx.medicationAdherenceConcern) {
    rec.add(CARE_PLAN_TEMPLATES[4]);
  }
  if ((ctx.riskLevel || '').toLowerCase() === 'high' && rec.size === 0) {
    rec.add(CARE_PLAN_TEMPLATES[0]);
    rec.add(CARE_PLAN_TEMPLATES[4]);
  }
  return rec.size > 0 ? [...rec] : [CARE_PLAN_TEMPLATES[0]];
}

export function recommendAssessmentPlanTemplates(ctx: AssessmentTemplateRecommendationContext): AssessmentPlanTemplateDefinition[] {
  const rec = new Set<AssessmentPlanTemplateDefinition>();
  const normalized = ctx.conditions.map((c) => c.toLowerCase());

  if (ctx.overdueHra) {
    rec.add(ASSESSMENT_PLAN_TEMPLATES[0]);
  }
  if ((ctx.riskLevel || '').toLowerCase() === 'high') {
    rec.add(ASSESSMENT_PLAN_TEMPLATES[1]);
  }
  if (normalized.some((c) => c.includes('diabetes') || c.includes('chf') || c.includes('copd') || c.includes('ckd'))) {
    rec.add(ASSESSMENT_PLAN_TEMPLATES[2]);
  }
  if (ctx.positiveBhScreening || normalized.some((c) => c.includes('depress') || c.includes('anxiety') || c.includes('behavior'))) {
    rec.add(ASSESSMENT_PLAN_TEMPLATES[3]);
  }
  if (ctx.recentlyDischarged) {
    rec.add(ASSESSMENT_PLAN_TEMPLATES[4]);
  }

  return rec.size > 0 ? [...rec] : [ASSESSMENT_PLAN_TEMPLATES[0]];
}

export function getCarePlanTemplate(ctx: CarePlanTemplateContext): CarePlanTemplateResult {
  const template = findCarePlanTemplate(ctx.carePlanType || 'diabetes');
  const required = new Set(template.requires);
  const visible = new Set(template.sections);

  if (ctx.priorityLevel === 'Critical' || ctx.priorityLevel === 'High' || /high/i.test(ctx.riskLevel || '')) {
    required.add('responsibleOwner');
    required.add('nextReviewDate');
    required.add('barriers');
    required.add('memberPreferences');
    visible.add('barriers');
    visible.add('preferences');
  }
  if (ctx.hasRelatedOutreach) visible.add('outreach-linkage');
  if (ctx.hasRelatedAssessment) visible.add('review');
  if (ctx.programFocusArea && /ccm|complex/i.test(ctx.programFocusArea)) required.add('nextReviewDate');

  const suggestedEscalation = (template.id === 'care-behavioral-support' && (ctx.severityLevel === 'high' || ctx.severityLevel === 'critical'))
    ? 'High behavioral health severity detected: escalate to BH care manager and document escalation outcome.'
    : undefined;

  return {
    template,
    requiredFields: [...required],
    visibleSections: [...visible],
    suggestedEscalation,
  };
}

export function getAssessmentPlanTemplate(ctx: AssessmentPlanTemplateContext): AssessmentPlanTemplateResult {
  const template = findAssessmentPlanTemplate(ctx.assessmentType || 'annual hra');
  const visible = new Set(template.sections);

  if (ctx.followUpRequired || template.requireFollowUpFields) visible.add('follow-up');
  if (ctx.hasRelatedCampaign || ctx.hasRelatedOutreach) visible.add('outreach-linkage');

  let suggestedAction: string | undefined;
  if (template.id === 'assessment-annual-hra' && !ctx.hasRelatedCampaign) {
    suggestedAction = 'HRA is overdue: link to outreach campaign for completion acceleration.';
  }
  if (template.id === 'assessment-bh-screening' && ctx.positiveScreening) {
    suggestedAction = 'Positive behavioral screening: create Behavioral Health Support Care Plan.';
  }
  if (template.id === 'assessment-transitional-care' && !ctx.isPostHospitalization) {
    suggestedAction = 'Transitional assessment selected: confirm post-hospitalization context and follow-up plan.';
  }

  return {
    template,
    visibleSections: [...visible],
    suggestedAction,
  };
}

export function getSuggestedNextReviewDate(effectiveDate: string, cadenceDays: number): string {
  const baseDate = effectiveDate ? new Date(effectiveDate) : new Date();
  const next = new Date(baseDate.getTime() + cadenceDays * 86400000);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
}

export function getSuggestedDueDate(suggestedDueInDays: number): string {
  const due = new Date(Date.now() + suggestedDueInDays * 86400000);
  return `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, '0')}-${String(due.getDate()).padStart(2, '0')}`;
}

export function mapWorkflowStatusToCardStatus(status: CarePlanStatus): CMCarePlan['status'] {
  if (status === 'draft') return 'Draft';
  if (status === 'completed' || status === 'closed') return 'Completed';
  return 'Active';
}

export function buildStatusHistory(
  priorHistory: Array<{ status: string; changedAt: string; changedBy: string }> | undefined,
  nextStatus: string,
  actor: string,
  timestamp: string,
): Array<{ status: string; changedAt: string; changedBy: string }> {
  const history = priorHistory ? [...priorHistory] : [];
  const last = history[history.length - 1];
  if (!last || last.status !== nextStatus) {
    history.push({ status: nextStatus, changedAt: timestamp, changedBy: actor });
  }
  return history;
}

export function toAssessmentPlanSuggestedFrequency(templateName: string): string {
  const template = findAssessmentPlanTemplate(templateName);
  return template.suggestedFrequency;
}

export function defaultCarePlanWorkflowPayload(template: CarePlanTemplateDefinition): Record<string, string | boolean | number> {
  return {
    templateId: template.id,
    templateName: template.name,
    defaultReviewCadenceDays: template.defaultReviewCadenceDays,
    goalLibraryCount: template.goalLibrary.length,
    interventionLibraryCount: template.interventionLibrary.length,
  };
}

export function defaultAssessmentPlanWorkflowPayload(template: AssessmentPlanTemplateDefinition): Record<string, string | boolean | number> {
  return {
    templateId: template.id,
    templateName: template.name,
    suggestedDueInDays: template.suggestedDueInDays,
    suggestedFrequency: template.suggestedFrequency,
  };
}

export type WorkflowEntityType =
  | 'care_plan_template'
  | 'assessment_plan_template'
  | 'template_section'
  | 'template_field'
  | 'template_goal'
  | 'template_intervention'
  | 'care_plan_instance'
  | 'assessment_plan_instance'
  | 'plan_field_value'
  | 'plan_goal_instance'
  | 'plan_intervention_instance'
  | 'plan_history'
  | 'status_history';

export interface WorkflowEntityDoc {
  id: string;
  entityType: WorkflowEntityType;
  module: 'care' | 'assessment';
  memberId: string;
  templateId?: string;
  planId?: string;
  [key: string]: unknown;
}

const CARE_SECTION_FIELDS: Record<CarePlanSectionId, string[]> = {
  'member-context': ['memberId', 'relatedAssessmentId', 'relatedOutreachId', 'programFocusArea'],
  'problem-need': ['problemNeed'],
  goals: ['goalStatement'],
  interventions: ['interventionsSummary'],
  barriers: ['barriers'],
  preferences: ['memberPreferences'],
  review: ['effectiveDate', 'nextReviewDate', 'targetCompletionDate'],
  progress: ['outcomeProgressNotes', 'workflowStatus'],
  'outreach-linkage': ['relatedOutreachId'],
};

const ASSESSMENT_SECTION_FIELDS: Record<AssessmentSectionId, string[]> = {
  'assessment-details': ['assessmentType', 'triggerReason', 'notes'],
  timing: ['dueDate', 'completionDate', 'frequency'],
  ownership: ['assignedUser', 'followUpOwner'],
  'outreach-linkage': ['relatedCampaignId', 'relatedOutreachId', 'relatedAssessmentId'],
  'follow-up': ['followUpRequired', 'followUpInstructions'],
  notes: ['notes'],
};

export function buildCareTemplateEntityDocs(): WorkflowEntityDoc[] {
  const docs: WorkflowEntityDoc[] = [];
  CARE_PLAN_TEMPLATES.forEach((template) => {
    docs.push({
      id: template.id,
      entityType: 'care_plan_template',
      module: 'care',
      memberId: 'TEMPLATE_LIBRARY',
      templateId: template.id,
      name: template.name,
      description: template.description,
      defaultReviewCadenceDays: template.defaultReviewCadenceDays,
      requires: [...template.requires],
    });
    template.sections.forEach((sectionId, sectionIndex) => {
      docs.push({
        id: `${template.id}::section::${sectionId}`,
        entityType: 'template_section',
        module: 'care',
        memberId: 'TEMPLATE_LIBRARY',
        templateId: template.id,
        sectionId,
        sectionOrder: sectionIndex,
      });
      const fields = CARE_SECTION_FIELDS[sectionId] || [];
      fields.forEach((fieldName, fieldIndex) => {
        docs.push({
          id: `${template.id}::field::${sectionId}::${fieldName}`,
          entityType: 'template_field',
          module: 'care',
          memberId: 'TEMPLATE_LIBRARY',
          templateId: template.id,
          sectionId,
          fieldName,
          fieldOrder: fieldIndex,
          required: template.requires.includes(fieldName as 'responsibleOwner' | 'nextReviewDate' | 'barriers' | 'memberPreferences'),
        });
      });
    });
    template.goalLibrary.forEach((goal, index) => {
      docs.push({
        id: `${template.id}::goal::${index}`,
        entityType: 'template_goal',
        module: 'care',
        memberId: 'TEMPLATE_LIBRARY',
        templateId: template.id,
        goal,
        goalOrder: index,
      });
    });
    template.interventionLibrary.forEach((intervention, index) => {
      docs.push({
        id: `${template.id}::intervention::${index}`,
        entityType: 'template_intervention',
        module: 'care',
        memberId: 'TEMPLATE_LIBRARY',
        templateId: template.id,
        intervention,
        interventionOrder: index,
      });
    });
  });
  return docs;
}

export function buildAssessmentTemplateEntityDocs(): WorkflowEntityDoc[] {
  const docs: WorkflowEntityDoc[] = [];
  ASSESSMENT_PLAN_TEMPLATES.forEach((template) => {
    docs.push({
      id: template.id,
      entityType: 'assessment_plan_template',
      module: 'assessment',
      memberId: 'TEMPLATE_LIBRARY',
      templateId: template.id,
      name: template.name,
      description: template.description,
      suggestedFrequency: template.suggestedFrequency,
      suggestedDueInDays: template.suggestedDueInDays,
      requireFollowUpFields: template.requireFollowUpFields,
    });
    template.sections.forEach((sectionId, sectionIndex) => {
      docs.push({
        id: `${template.id}::section::${sectionId}`,
        entityType: 'template_section',
        module: 'assessment',
        memberId: 'TEMPLATE_LIBRARY',
        templateId: template.id,
        sectionId,
        sectionOrder: sectionIndex,
      });
      const fields = ASSESSMENT_SECTION_FIELDS[sectionId] || [];
      fields.forEach((fieldName, fieldIndex) => {
        docs.push({
          id: `${template.id}::field::${sectionId}::${fieldName}`,
          entityType: 'template_field',
          module: 'assessment',
          memberId: 'TEMPLATE_LIBRARY',
          templateId: template.id,
          sectionId,
          fieldName,
          fieldOrder: fieldIndex,
        });
      });
    });
    docs.push({
      id: `${template.id}::intervention::0`,
      entityType: 'template_intervention',
      module: 'assessment',
      memberId: 'TEMPLATE_LIBRARY',
      templateId: template.id,
      intervention: template.followUpPattern,
      interventionOrder: 0,
    });
  });
  return docs;
}

export function buildCarePlanInstanceEntityDocs(plan: CMCarePlan): WorkflowEntityDoc[] {
  const docs: WorkflowEntityDoc[] = [];
  docs.push({
    id: plan.id,
    entityType: 'care_plan_instance',
    module: 'care',
    memberId: plan.memberId,
    planId: plan.id,
    templateId: plan.templateId,
    status: plan.workflowStatus || plan.status,
    title: plan.carePlanTitle || plan.templateName,
  });
  const fieldMap: Record<string, unknown> = {
    carePlanTitle: plan.carePlanTitle,
    carePlanType: plan.carePlanType,
    priorityLevel: plan.priorityLevel,
    workflowStatus: plan.workflowStatus,
    effectiveDate: plan.effectiveDate,
    targetCompletionDate: plan.targetCompletionDate,
    responsibleOwner: plan.responsibleOwner,
    problemNeed: plan.problemNeed,
    goalStatement: plan.goalStatement,
    interventionsSummary: plan.interventionsSummary,
    barriers: plan.barriers,
    memberPreferences: plan.memberPreferences,
    nextReviewDate: plan.nextReviewDate,
    outcomeProgressNotes: plan.outcomeProgressNotes,
    relatedAssessmentId: plan.relatedAssessmentId,
    relatedOutreachId: plan.relatedOutreachId,
    programFocusArea: plan.programFocusArea,
  };
  Object.entries(fieldMap).forEach(([fieldName, value]) => {
    docs.push({
      id: `${plan.id}::field::${fieldName}`,
      entityType: 'plan_field_value',
      module: 'care',
      memberId: plan.memberId,
      planId: plan.id,
      templateId: plan.templateId,
      fieldName,
      fieldValue: value ?? '',
    });
  });
  const goalItems = (plan.recommendedGoals && plan.recommendedGoals.length > 0)
    ? plan.recommendedGoals
    : (plan.goalStatement ? [plan.goalStatement] : []);
  goalItems.forEach((goal, index) => {
    docs.push({
      id: `${plan.id}::goal::${index}`,
      entityType: 'plan_goal_instance',
      module: 'care',
      memberId: plan.memberId,
      planId: plan.id,
      templateId: plan.templateId,
      goal,
      goalOrder: index,
    });
  });
  const interventions = (plan.recommendedInterventions && plan.recommendedInterventions.length > 0)
    ? plan.recommendedInterventions
    : (plan.interventionsSummary ? [plan.interventionsSummary] : []);
  interventions.forEach((intervention, index) => {
    docs.push({
      id: `${plan.id}::intervention::${index}`,
      entityType: 'plan_intervention_instance',
      module: 'care',
      memberId: plan.memberId,
      planId: plan.id,
      templateId: plan.templateId,
      intervention,
      interventionOrder: index,
    });
  });
  (plan.statusHistory || []).forEach((historyItem, index) => {
    docs.push({
      id: `${plan.id}::status-history::${index}`,
      entityType: 'status_history',
      module: 'care',
      memberId: plan.memberId,
      planId: plan.id,
      templateId: plan.templateId,
      status: historyItem.status,
      changedAt: historyItem.changedAt,
      changedBy: historyItem.changedBy,
    });
    docs.push({
      id: `${plan.id}::history::${index}`,
      entityType: 'plan_history',
      module: 'care',
      memberId: plan.memberId,
      planId: plan.id,
      templateId: plan.templateId,
      eventType: 'status-change',
      eventAt: historyItem.changedAt,
      actor: historyItem.changedBy,
      detail: historyItem.status,
    });
  });
  return docs;
}

export function buildAssessmentPlanInstanceEntityDocs(plan: CMAssessmentPlan): WorkflowEntityDoc[] {
  const docs: WorkflowEntityDoc[] = [];
  docs.push({
    id: plan.id,
    entityType: 'assessment_plan_instance',
    module: 'assessment',
    memberId: plan.memberId,
    planId: plan.id,
    templateId: plan.templateId,
    status: plan.status,
    title: plan.assessmentType,
  });
  const fieldMap: Record<string, unknown> = {
    assessmentType: plan.assessmentType,
    dueDate: plan.dueDate,
    assignedUser: plan.assignedUser,
    frequency: plan.frequency,
    triggerReason: plan.triggerReason,
    notes: plan.notes,
    completionDate: plan.completionDate,
    followUpRequired: plan.followUpRequired,
    followUpOwner: plan.followUpOwner,
    followUpInstructions: plan.followUpInstructions,
    relatedAssessmentId: plan.relatedAssessmentId,
    relatedCampaignId: plan.relatedCampaignId,
    relatedOutreachId: plan.relatedOutreachId,
  };
  Object.entries(fieldMap).forEach(([fieldName, value]) => {
    docs.push({
      id: `${plan.id}::field::${fieldName}`,
      entityType: 'plan_field_value',
      module: 'assessment',
      memberId: plan.memberId,
      planId: plan.id,
      templateId: plan.templateId,
      fieldName,
      fieldValue: value ?? '',
    });
  });
  docs.push({
    id: `${plan.id}::goal::0`,
    entityType: 'plan_goal_instance',
    module: 'assessment',
    memberId: plan.memberId,
    planId: plan.id,
    templateId: plan.templateId,
    goal: plan.triggerReason,
    goalOrder: 0,
  });
  if (plan.followUpInstructions) {
    docs.push({
      id: `${plan.id}::intervention::0`,
      entityType: 'plan_intervention_instance',
      module: 'assessment',
      memberId: plan.memberId,
      planId: plan.id,
      templateId: plan.templateId,
      intervention: plan.followUpInstructions,
      interventionOrder: 0,
    });
  }
  (plan.statusHistory || []).forEach((historyItem, index) => {
    docs.push({
      id: `${plan.id}::status-history::${index}`,
      entityType: 'status_history',
      module: 'assessment',
      memberId: plan.memberId,
      planId: plan.id,
      templateId: plan.templateId,
      status: historyItem.status,
      changedAt: historyItem.changedAt,
      changedBy: historyItem.changedBy,
    });
    docs.push({
      id: `${plan.id}::history::${index}`,
      entityType: 'plan_history',
      module: 'assessment',
      memberId: plan.memberId,
      planId: plan.id,
      templateId: plan.templateId,
      eventType: 'status-change',
      eventAt: historyItem.changedAt,
      actor: historyItem.changedBy,
      detail: historyItem.status,
    });
  });
  return docs;
}

export function mergeAssessmentPlanFromApi(doc: Record<string, unknown>): CMAssessmentPlan {
  const data = ((doc.data as Record<string, unknown>) || {}) as Partial<CMAssessmentPlan>;
  const combined = { ...data, ...(doc as Partial<CMAssessmentPlan>) };
  return combined as CMAssessmentPlan;
}
