import type { CMCarePlan, CMAssessmentPlan } from '@/types';

type CarePlanStatus = 'draft' | 'active' | 'on hold' | 'completed' | 'closed';
type CarePlanPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface CarePlanTemplateContext {
  carePlanType: string;
  priorityLevel: CarePlanPriority;
  programFocusArea?: string;
  hasRelatedAssessment: boolean;
  hasRelatedOutreach: boolean;
}

export interface CarePlanTemplateResult {
  defaultGoalStatement: string;
  defaultInterventionsSummary: string;
  defaultBarriersPrompt: string;
  defaultPreferencesPrompt: string;
  defaultOwner: string;
  defaultReviewCadenceDays: number;
  visibleSections: Array<'member-context' | 'problem-need' | 'goals' | 'interventions' | 'barriers' | 'preferences' | 'review' | 'progress' | 'outreach-linkage'>;
  requiredFields: Array<keyof Pick<CMCarePlan, 'responsibleOwner' | 'nextReviewDate' | 'barriers' | 'memberPreferences'>>;
}

interface CarePlanTemplate {
  key: string;
  match: (ctx: CarePlanTemplateContext) => boolean;
  result: CarePlanTemplateResult;
}

const CARE_PLAN_TEMPLATES: CarePlanTemplate[] = [
  {
    key: 'diabetes',
    match: (ctx) => /diabetes/i.test(ctx.carePlanType),
    result: {
      defaultGoalStatement: 'Reduce HbA1c and improve medication adherence over the next 90 days.',
      defaultInterventionsSummary: 'Medication reconciliation, diabetic education, nutrition coaching, and PCP/endocrinology coordination.',
      defaultBarriersPrompt: 'Assess medication affordability, transportation, and engagement barriers to diabetes self-management.',
      defaultPreferencesPrompt: 'Capture preferred outreach channel and coaching format for diabetes support.',
      defaultOwner: 'D. Reyes',
      defaultReviewCadenceDays: 30,
      visibleSections: ['member-context', 'problem-need', 'goals', 'interventions', 'barriers', 'preferences', 'review', 'progress', 'outreach-linkage'],
      requiredFields: ['responsibleOwner'],
    },
  },
  {
    key: 'behavioral',
    match: (ctx) => /behavioral|depression|anxiety/i.test(ctx.carePlanType),
    result: {
      defaultGoalStatement: 'Stabilize behavioral health symptoms and improve follow-up adherence.',
      defaultInterventionsSummary: 'Behavioral health referral tracking, adherence outreach, and care team coordination.',
      defaultBarriersPrompt: 'Document stigma, access, and social barriers affecting behavioral health follow-through.',
      defaultPreferencesPrompt: 'Capture member preferences for behavioral health communication and support.',
      defaultOwner: 'K. Johnson',
      defaultReviewCadenceDays: 14,
      visibleSections: ['member-context', 'problem-need', 'goals', 'interventions', 'barriers', 'preferences', 'review', 'progress', 'outreach-linkage'],
      requiredFields: ['responsibleOwner'],
    },
  },
  {
    key: 'default',
    match: () => true,
    result: {
      defaultGoalStatement: 'Improve member outcomes and close priority care gaps.',
      defaultInterventionsSummary: 'Coordinate multidisciplinary interventions, outreach, and follow-up care.',
      defaultBarriersPrompt: 'Identify clinical, social, and engagement barriers impacting plan progress.',
      defaultPreferencesPrompt: 'Record member goals and communication preferences for care planning.',
      defaultOwner: 'Care Team',
      defaultReviewCadenceDays: 30,
      visibleSections: ['member-context', 'problem-need', 'goals', 'interventions', 'review', 'progress', 'outreach-linkage'],
      requiredFields: ['responsibleOwner'],
    },
  },
];

export interface AssessmentPlanTemplateContext {
  assessmentType: string;
  frequency: string;
  followUpRequired: boolean;
  hasRelatedOutreach: boolean;
  hasRelatedCampaign: boolean;
}

export interface AssessmentPlanTemplateResult {
  defaultTriggerReason: string;
  defaultNotes: string;
  suggestedDueInDays: number;
  suggestedFrequency: string;
  visibleSections: Array<'assessment-details' | 'timing' | 'ownership' | 'outreach-linkage' | 'follow-up' | 'notes'>;
  requireFollowUpFields: boolean;
}

interface AssessmentPlanTemplate {
  key: string;
  match: (ctx: AssessmentPlanTemplateContext) => boolean;
  result: AssessmentPlanTemplateResult;
}

const ASSESSMENT_PLAN_TEMPLATES: AssessmentPlanTemplate[] = [
  {
    key: 'hra',
    match: (ctx) => /health risk assessment|hra/i.test(ctx.assessmentType),
    result: {
      defaultTriggerReason: 'Annual HRA cycle and risk stratification follow-up.',
      defaultNotes: 'Prepare pre-assessment outreach and close-loop follow-up within 14 days of completion.',
      suggestedDueInDays: 30,
      suggestedFrequency: 'Quarterly',
      visibleSections: ['assessment-details', 'timing', 'ownership', 'outreach-linkage', 'follow-up', 'notes'],
      requireFollowUpFields: true,
    },
  },
  {
    key: 'phq9',
    match: (ctx) => /phq-9|depression|behavioral/i.test(ctx.assessmentType),
    result: {
      defaultTriggerReason: 'Behavioral health reassessment cadence based on prior score and care manager review.',
      defaultNotes: 'Coordinate behavioral health follow-up and document symptom trajectory.',
      suggestedDueInDays: 14,
      suggestedFrequency: 'Monthly',
      visibleSections: ['assessment-details', 'timing', 'ownership', 'follow-up', 'notes'],
      requireFollowUpFields: true,
    },
  },
  {
    key: 'default',
    match: () => true,
    result: {
      defaultTriggerReason: 'Routine care management reassessment workflow.',
      defaultNotes: 'Align assessment plan with member risk profile and active care plan milestones.',
      suggestedDueInDays: 21,
      suggestedFrequency: 'Monthly',
      visibleSections: ['assessment-details', 'timing', 'ownership', 'outreach-linkage', 'notes'],
      requireFollowUpFields: false,
    },
  },
];

export function getCarePlanTemplate(ctx: CarePlanTemplateContext): CarePlanTemplateResult {
  const base = CARE_PLAN_TEMPLATES.find((t) => t.match(ctx))?.result || CARE_PLAN_TEMPLATES[CARE_PLAN_TEMPLATES.length - 1].result;
  const required = new Set(base.requiredFields);
  const visible = new Set(base.visibleSections);

  if (ctx.priorityLevel === 'Critical' || ctx.priorityLevel === 'High') {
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

  return {
    ...base,
    requiredFields: [...required],
    visibleSections: [...visible],
  };
}

export function getAssessmentPlanTemplate(ctx: AssessmentPlanTemplateContext): AssessmentPlanTemplateResult {
  const base = ASSESSMENT_PLAN_TEMPLATES.find((t) => t.match(ctx))?.result || ASSESSMENT_PLAN_TEMPLATES[ASSESSMENT_PLAN_TEMPLATES.length - 1].result;
  const visible = new Set(base.visibleSections);

  if (ctx.followUpRequired || base.requireFollowUpFields) visible.add('follow-up');
  if (ctx.hasRelatedCampaign || ctx.hasRelatedOutreach) visible.add('outreach-linkage');

  return {
    ...base,
    visibleSections: [...visible],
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

