import type { GoalTemplate } from '@/types';

export const GOAL_LIBRARY: GoalTemplate[] = [
  // Hypertension
  { id: 'gl-htn-1', title: 'Blood pressure consistently below 130/80 mmHg', category: 'Clinical', conditions: ['Hypertension'], defaultPriority: 'High', targetDescription: 'Within 3 months' },
  { id: 'gl-htn-2', title: 'Home blood pressure monitoring daily', category: 'Self-Management', conditions: ['Hypertension'], defaultPriority: 'Medium', targetDescription: 'Ongoing' },
  { id: 'gl-htn-3', title: 'DASH diet adherence > 80%', category: 'Lifestyle', conditions: ['Hypertension'], defaultPriority: 'Medium', targetDescription: 'Within 6 months' },

  // Diabetes
  { id: 'gl-dm-1', title: 'Reduce HbA1c to below 7.0%', category: 'Clinical', conditions: ['Diabetes'], defaultPriority: 'High', targetDescription: 'Within 6 months' },
  { id: 'gl-dm-2', title: 'Complete DSME (Diabetes Self-Management Education)', category: 'Education', conditions: ['Diabetes'], defaultPriority: 'Medium', targetDescription: 'Within 3 months' },
  { id: 'gl-dm-3', title: 'Daily blood glucose monitoring', category: 'Self-Management', conditions: ['Diabetes'], defaultPriority: 'High', targetDescription: 'Ongoing' },
  { id: 'gl-dm-4', title: 'Annual eye exam completed', category: 'Preventive', conditions: ['Diabetes'], defaultPriority: 'Medium', targetDescription: 'Within 12 months' },

  // Heart Failure
  { id: 'gl-hf-1', title: 'Daily weight monitoring with 3lb threshold alert', category: 'Self-Management', conditions: ['Heart Failure'], defaultPriority: 'High', targetDescription: 'Ongoing' },
  { id: 'gl-hf-2', title: 'Zero CHF-related readmissions', category: 'Clinical', conditions: ['Heart Failure'], defaultPriority: 'High', targetDescription: 'Within 12 months' },
  { id: 'gl-hf-3', title: 'Sodium intake below 2,000mg daily', category: 'Lifestyle', conditions: ['Heart Failure'], defaultPriority: 'Medium', targetDescription: 'Within 1 month' },

  // CKD
  { id: 'gl-ckd-1', title: 'Maintain eGFR above 45 mL/min', category: 'Clinical', conditions: ['CKD'], defaultPriority: 'High', targetDescription: 'Ongoing' },
  { id: 'gl-ckd-2', title: 'Complete renal diet counseling', category: 'Education', conditions: ['CKD'], defaultPriority: 'Medium', targetDescription: 'Within 2 months' },
  { id: 'gl-ckd-3', title: 'Review and remove nephrotoxic medications', category: 'Clinical', conditions: ['CKD'], defaultPriority: 'High', targetDescription: 'Within 1 month' },

  // COPD
  { id: 'gl-copd-1', title: 'Reduce exacerbation frequency below 2/year', category: 'Clinical', conditions: ['COPD'], defaultPriority: 'High', targetDescription: 'Within 12 months' },
  { id: 'gl-copd-2', title: 'Complete pulmonary rehabilitation program', category: 'Rehabilitation', conditions: ['COPD'], defaultPriority: 'Medium', targetDescription: 'Within 3 months' },
  { id: 'gl-copd-3', title: 'Correct inhaler technique demonstrated', category: 'Self-Management', conditions: ['COPD'], defaultPriority: 'Medium', targetDescription: 'Within 2 weeks' },

  // Behavioral Health
  { id: 'gl-bh-1', title: 'PHQ-9 score below 5 (remission)', category: 'Behavioral Health', conditions: ['Depression', 'Depressive Disorder'], defaultPriority: 'High', targetDescription: 'Within 6 months' },
  { id: 'gl-bh-2', title: 'GAD-7 score below 5 (minimal anxiety)', category: 'Behavioral Health', conditions: ['Anxiety'], defaultPriority: 'High', targetDescription: 'Within 6 months' },
  { id: 'gl-bh-3', title: 'Engage in therapy sessions (minimum bi-weekly)', category: 'Behavioral Health', conditions: ['Depression', 'Anxiety', 'Depressive Disorder'], defaultPriority: 'Medium', targetDescription: 'Ongoing' },

  // Transitions
  { id: 'gl-toc-1', title: 'PCP follow-up within 7 days of discharge', category: 'Transitions', conditions: [], defaultPriority: 'High', targetDescription: 'Within 7 days' },
  { id: 'gl-toc-2', title: 'Medication reconciliation within 48 hours', category: 'Transitions', conditions: [], defaultPriority: 'Critical', targetDescription: 'Within 48 hours' },

  // SDOH
  { id: 'gl-sdoh-1', title: 'Connect to community food assistance program', category: 'SDOH', conditions: [], defaultPriority: 'Medium', targetDescription: 'Within 2 weeks' },
  { id: 'gl-sdoh-2', title: 'Arrange reliable transportation for medical appointments', category: 'SDOH', conditions: [], defaultPriority: 'Medium', targetDescription: 'Within 1 month' },
  { id: 'gl-sdoh-3', title: 'Establish utility assistance or housing support', category: 'SDOH', conditions: [], defaultPriority: 'Medium', targetDescription: 'Within 1 month' },

  // General
  { id: 'gl-gen-1', title: 'Medication adherence above 90%', category: 'Self-Management', conditions: [], defaultPriority: 'High', targetDescription: 'Ongoing' },
  { id: 'gl-gen-2', title: 'Physical activity 150 minutes per week', category: 'Lifestyle', conditions: [], defaultPriority: 'Medium', targetDescription: 'Within 3 months' },
  { id: 'gl-gen-3', title: 'All preventive screenings current', category: 'Preventive', conditions: [], defaultPriority: 'Medium', targetDescription: 'Within 12 months' },
];
