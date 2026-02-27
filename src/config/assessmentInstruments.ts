import type { AssessmentInstrument } from '@/types';
import { CHART_COLORS } from './tokens';

/* ═══════════════════════════════════════════════════════════════
   ASSESSMENT INSTRUMENTS — 10 clinical instruments with questions,
   scoring bands, and recommended actions
   ═══════════════════════════════════════════════════════════════ */

const LIKERT_0_3 = [
  { value: 0, label: 'Not at all' },
  { value: 1, label: 'Several days' },
  { value: 2, label: 'More than half the days' },
  { value: 3, label: 'Nearly every day' },
];

export const ASSESSMENT_INSTRUMENTS: AssessmentInstrument[] = [
  /* ── 1. PHQ-9 (Depression) ── */
  {
    id: 'phq-9', name: 'Patient Health Questionnaire-9', shortName: 'PHQ-9',
    category: 'Behavioral Health', maxScore: 27,
    questions: [
      { id: 'phq1', text: 'Little interest or pleasure in doing things', options: LIKERT_0_3 },
      { id: 'phq2', text: 'Feeling down, depressed, or hopeless', options: LIKERT_0_3 },
      { id: 'phq3', text: 'Trouble falling or staying asleep, or sleeping too much', options: LIKERT_0_3 },
      { id: 'phq4', text: 'Feeling tired or having little energy', options: LIKERT_0_3 },
      { id: 'phq5', text: 'Poor appetite or overeating', options: LIKERT_0_3 },
      { id: 'phq6', text: 'Feeling bad about yourself — or that you are a failure or have let yourself or your family down', options: LIKERT_0_3 },
      { id: 'phq7', text: 'Trouble concentrating on things, such as reading the newspaper or watching television', options: LIKERT_0_3 },
      { id: 'phq8', text: 'Moving or speaking so slowly that other people could have noticed? Or so fidgety or restless that you have been moving a lot more than usual', options: LIKERT_0_3 },
      { id: 'phq9', text: 'Thoughts that you would be better off dead, or of hurting yourself', options: LIKERT_0_3 },
    ],
    scoringBands: [
      { min: 0, max: 4, label: 'None-Minimal', severity: 'none', color: CHART_COLORS.chart1 },
      { min: 5, max: 9, label: 'Mild', severity: 'mild', color: CHART_COLORS.chart3 },
      { min: 10, max: 14, label: 'Moderate', severity: 'moderate', color: CHART_COLORS.chart4 },
      { min: 15, max: 19, label: 'Moderately Severe', severity: 'moderately-severe', color: CHART_COLORS.chart5 },
      { min: 20, max: 27, label: 'Severe', severity: 'severe', color: CHART_COLORS.chart6 },
    ],
    recommendedActions: [
      { minScore: 10, action: 'Consider referral to behavioral health' },
      { minScore: 15, action: 'Auto-refer to Behavioral Health provider' },
      { minScore: 15, action: 'Schedule follow-up within 1 week' },
      { minScore: 20, action: 'Urgent psychiatric evaluation recommended' },
    ],
  },

  /* ── 2. GAD-7 (Anxiety) ── */
  {
    id: 'gad-7', name: 'Generalized Anxiety Disorder-7', shortName: 'GAD-7',
    category: 'Behavioral Health', maxScore: 21,
    questions: [
      { id: 'gad1', text: 'Feeling nervous, anxious, or on edge', options: LIKERT_0_3 },
      { id: 'gad2', text: 'Not being able to stop or control worrying', options: LIKERT_0_3 },
      { id: 'gad3', text: 'Worrying too much about different things', options: LIKERT_0_3 },
      { id: 'gad4', text: 'Trouble relaxing', options: LIKERT_0_3 },
      { id: 'gad5', text: 'Being so restless that it is hard to sit still', options: LIKERT_0_3 },
      { id: 'gad6', text: 'Becoming easily annoyed or irritable', options: LIKERT_0_3 },
      { id: 'gad7', text: 'Feeling afraid, as if something awful might happen', options: LIKERT_0_3 },
    ],
    scoringBands: [
      { min: 0, max: 4, label: 'Minimal Anxiety', severity: 'minimal', color: CHART_COLORS.chart1 },
      { min: 5, max: 9, label: 'Mild Anxiety', severity: 'mild', color: CHART_COLORS.chart3 },
      { min: 10, max: 14, label: 'Moderate Anxiety', severity: 'moderate', color: CHART_COLORS.chart4 },
      { min: 15, max: 21, label: 'Severe Anxiety', severity: 'severe', color: CHART_COLORS.chart6 },
    ],
    recommendedActions: [
      { minScore: 10, action: 'Consider referral to behavioral health' },
      { minScore: 15, action: 'Auto-refer to Behavioral Health provider' },
      { minScore: 15, action: 'Evaluate for comorbid depression (administer PHQ-9)' },
    ],
  },

  /* ── 3. HbA1c Risk Assessment ── */
  {
    id: 'hba1c-risk', name: 'HbA1c Risk Assessment', shortName: 'HbA1c Risk',
    category: 'Clinical', maxScore: 20,
    questions: [
      { id: 'hba1', text: 'Current HbA1c level', options: [{ value: 0, label: '< 7.0%' }, { value: 2, label: '7.0–8.0%' }, { value: 4, label: '> 8.0%' }] },
      { id: 'hba2', text: 'Medication adherence (self-reported)', options: [{ value: 0, label: 'Always takes as prescribed' }, { value: 2, label: 'Misses occasionally' }, { value: 4, label: 'Frequently misses doses' }] },
      { id: 'hba3', text: 'Hypoglycemic episodes in past 3 months', options: [{ value: 0, label: 'None' }, { value: 2, label: '1–2 episodes' }, { value: 4, label: '3+ episodes' }] },
      { id: 'hba4', text: 'Access to diabetes self-management education', options: [{ value: 0, label: 'Completed DSME' }, { value: 2, label: 'Enrolled but incomplete' }, { value: 4, label: 'No DSME access' }] },
      { id: 'hba5', text: 'Complicating comorbidities', options: [{ value: 0, label: 'None' }, { value: 2, label: '1–2 comorbidities' }, { value: 4, label: '3+ comorbidities' }] },
    ],
    scoringBands: [
      { min: 0, max: 6, label: 'Low Risk', severity: 'low', color: CHART_COLORS.chart1 },
      { min: 7, max: 12, label: 'Moderate Risk', severity: 'moderate', color: CHART_COLORS.chart4 },
      { min: 13, max: 20, label: 'High Risk', severity: 'high', color: CHART_COLORS.chart6 },
    ],
    recommendedActions: [
      { minScore: 7, action: 'Schedule endocrinology follow-up' },
      { minScore: 7, action: 'Refer to DSME program' },
      { minScore: 13, action: 'Consider GLP-1 agonist or insulin adjustment' },
      { minScore: 13, action: 'Weekly monitoring check-in calls' },
    ],
  },

  /* ── 4. Heart Failure Self-Management ── */
  {
    id: 'hf-self-mgmt', name: 'Heart Failure Self-Management Assessment', shortName: 'HF Self-Mgmt',
    category: 'Clinical', maxScore: 40,
    questions: [
      { id: 'hf1', text: 'I weigh myself daily', options: [{ value: 0, label: 'Never' }, { value: 1, label: 'Rarely' }, { value: 2, label: 'Sometimes' }, { value: 3, label: 'Often' }, { value: 4, label: 'Always' }] },
      { id: 'hf2', text: 'I limit my sodium intake', options: [{ value: 0, label: 'Never' }, { value: 1, label: 'Rarely' }, { value: 2, label: 'Sometimes' }, { value: 3, label: 'Often' }, { value: 4, label: 'Always' }] },
      { id: 'hf3', text: 'I take my medications as prescribed', options: [{ value: 0, label: 'Never' }, { value: 1, label: 'Rarely' }, { value: 2, label: 'Sometimes' }, { value: 3, label: 'Often' }, { value: 4, label: 'Always' }] },
      { id: 'hf4', text: 'I monitor my fluid intake', options: [{ value: 0, label: 'Never' }, { value: 1, label: 'Rarely' }, { value: 2, label: 'Sometimes' }, { value: 3, label: 'Often' }, { value: 4, label: 'Always' }] },
      { id: 'hf5', text: 'I know what to do if my symptoms worsen', options: [{ value: 0, label: 'Not at all' }, { value: 1, label: 'A little' }, { value: 2, label: 'Somewhat' }, { value: 3, label: 'Mostly' }, { value: 4, label: 'Completely' }] },
      { id: 'hf6', text: 'I keep all my follow-up appointments', options: [{ value: 0, label: 'Never' }, { value: 1, label: 'Rarely' }, { value: 2, label: 'Sometimes' }, { value: 3, label: 'Often' }, { value: 4, label: 'Always' }] },
      { id: 'hf7', text: 'I exercise as recommended', options: [{ value: 0, label: 'Never' }, { value: 1, label: 'Rarely' }, { value: 2, label: 'Sometimes' }, { value: 3, label: 'Often' }, { value: 4, label: 'Always' }] },
      { id: 'hf8', text: 'I can recognize warning signs of fluid overload', options: [{ value: 0, label: 'Not at all' }, { value: 1, label: 'A little' }, { value: 2, label: 'Somewhat' }, { value: 3, label: 'Mostly' }, { value: 4, label: 'Completely' }] },
      { id: 'hf9', text: 'I limit my alcohol intake', options: [{ value: 0, label: 'Never' }, { value: 1, label: 'Rarely' }, { value: 2, label: 'Sometimes' }, { value: 3, label: 'Often' }, { value: 4, label: 'Always' }] },
      { id: 'hf10', text: 'I have a support system to help manage my condition', options: [{ value: 0, label: 'None' }, { value: 1, label: 'Minimal' }, { value: 2, label: 'Some' }, { value: 3, label: 'Good' }, { value: 4, label: 'Excellent' }] },
    ],
    scoringBands: [
      { min: 0, max: 15, label: 'Poor Self-Management', severity: 'poor', color: CHART_COLORS.chart6 },
      { min: 16, max: 25, label: 'Fair Self-Management', severity: 'fair', color: CHART_COLORS.chart4 },
      { min: 26, max: 35, label: 'Good Self-Management', severity: 'good', color: CHART_COLORS.chart3 },
      { min: 36, max: 40, label: 'Excellent Self-Management', severity: 'excellent', color: CHART_COLORS.chart1 },
    ],
    recommendedActions: [
      { minScore: 0, action: 'Enroll in heart failure education program' },
      { minScore: 0, action: 'Set up remote patient monitoring' },
      { minScore: 16, action: 'Schedule cardiac rehab assessment' },
    ],
  },

  /* ── 5. Falls Risk (Morse Scale) ── */
  {
    id: 'falls-risk', name: 'Falls Risk Assessment (Morse Scale)', shortName: 'Falls Risk',
    category: 'Functional', maxScore: 125,
    questions: [
      { id: 'fr1', text: 'History of falling (within 3 months)', options: [{ value: 0, label: 'No' }, { value: 25, label: 'Yes' }] },
      { id: 'fr2', text: 'Secondary diagnosis (2+ medical diagnoses)', options: [{ value: 0, label: 'No' }, { value: 15, label: 'Yes' }] },
      { id: 'fr3', text: 'Ambulatory aid', options: [{ value: 0, label: 'None / Bed rest / Nurse assist' }, { value: 15, label: 'Crutches / Cane / Walker' }, { value: 30, label: 'Furniture' }] },
      { id: 'fr4', text: 'IV / Heparin lock', options: [{ value: 0, label: 'No' }, { value: 20, label: 'Yes' }] },
      { id: 'fr5', text: 'Gait', options: [{ value: 0, label: 'Normal / Bed rest / Immobile' }, { value: 10, label: 'Weak' }, { value: 20, label: 'Impaired' }] },
      { id: 'fr6', text: 'Mental status', options: [{ value: 0, label: 'Oriented to own ability' }, { value: 15, label: 'Overestimates or forgets limitations' }] },
    ],
    scoringBands: [
      { min: 0, max: 24, label: 'Low Risk', severity: 'low', color: CHART_COLORS.chart1 },
      { min: 25, max: 44, label: 'Moderate Risk', severity: 'moderate', color: CHART_COLORS.chart4 },
      { min: 45, max: 125, label: 'High Risk', severity: 'high', color: CHART_COLORS.chart6 },
    ],
    recommendedActions: [
      { minScore: 25, action: 'Implement fall prevention protocol' },
      { minScore: 45, action: 'Home safety assessment referral' },
      { minScore: 45, action: 'Physical therapy evaluation' },
      { minScore: 45, action: 'Medication review for fall-risk medications' },
    ],
  },

  /* ── 6. AHC-HRSN (Social Determinants) ── */
  {
    id: 'ahc-hrsn', name: 'Accountable Health Communities HRSN Screening', shortName: 'AHC-HRSN',
    category: 'SDOH', maxScore: 10,
    questions: [
      { id: 'sdoh1', text: 'Within the past 12 months, did you worry that your food would run out before you got money to buy more?', options: [{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }] },
      { id: 'sdoh2', text: 'Within the past 12 months, has lack of reliable transportation kept you from medical appointments or getting medications?', options: [{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }] },
      { id: 'sdoh3', text: 'Do you have trouble paying for housing (rent, mortgage, utilities)?', options: [{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }] },
      { id: 'sdoh4', text: 'Within the past 12 months, has the electric, gas, oil, or water company threatened to shut off services?', options: [{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }] },
      { id: 'sdoh5', text: 'Do you have difficulty affording your medications?', options: [{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }] },
      { id: 'sdoh6', text: 'How often do you feel isolated from others?', options: [{ value: 0, label: 'Never / Rarely' }, { value: 1, label: 'Sometimes / Often / Always' }] },
      { id: 'sdoh7', text: 'Do you feel physically or emotionally unsafe where you currently live?', options: [{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }] },
      { id: 'sdoh8', text: 'Are you currently employed or able to work?', options: [{ value: 0, label: 'Yes, employed or not seeking' }, { value: 1, label: 'Unemployed and seeking work' }] },
      { id: 'sdoh9', text: 'Do you have access to a working phone?', options: [{ value: 0, label: 'Yes' }, { value: 1, label: 'No' }] },
      { id: 'sdoh10', text: 'Do you need help with childcare or eldercare responsibilities?', options: [{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }] },
    ],
    scoringBands: [
      { min: 0, max: 0, label: 'No Needs Identified', severity: 'none', color: CHART_COLORS.chart1 },
      { min: 1, max: 2, label: '1–2 Needs', severity: 'low', color: CHART_COLORS.chart3 },
      { min: 3, max: 5, label: '3–5 Needs', severity: 'moderate', color: CHART_COLORS.chart4 },
      { min: 6, max: 10, label: '6+ Needs', severity: 'high', color: CHART_COLORS.chart6 },
    ],
    recommendedActions: [
      { minScore: 1, action: 'Create community resource referrals for identified needs' },
      { minScore: 3, action: 'Assign community health worker for navigation support' },
      { minScore: 6, action: 'Comprehensive social services evaluation' },
    ],
  },

  /* ── 7. Medication Reconciliation ── */
  {
    id: 'med-recon', name: 'Medication Reconciliation Checklist', shortName: 'Med Recon',
    category: 'Clinical', maxScore: 8,
    questions: [
      { id: 'mr1', text: 'Patient/caregiver can state all current medications', options: [{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }] },
      { id: 'mr2', text: 'Medication list matches pharmacy records', options: [{ value: 0, label: 'No / Discrepancies found' }, { value: 1, label: 'Yes, fully reconciled' }] },
      { id: 'mr3', text: 'All discontinued medications identified and removed', options: [{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }] },
      { id: 'mr4', text: 'No duplicate therapies identified', options: [{ value: 0, label: 'Duplicates found' }, { value: 1, label: 'No duplicates' }] },
      { id: 'mr5', text: 'No drug–drug interactions identified', options: [{ value: 0, label: 'Interactions found' }, { value: 1, label: 'No interactions' }] },
      { id: 'mr6', text: 'High-risk medications reviewed (anticoagulants, insulin, opioids)', options: [{ value: 0, label: 'Not reviewed' }, { value: 1, label: 'Reviewed' }] },
      { id: 'mr7', text: 'Patient understands dosing schedule', options: [{ value: 0, label: 'No' }, { value: 1, label: 'Yes' }] },
      { id: 'mr8', text: 'Medication access/affordability confirmed', options: [{ value: 0, label: 'Issues identified' }, { value: 1, label: 'No issues' }] },
    ],
    scoringBands: [
      { min: 0, max: 4, label: 'Needs Intervention', severity: 'needs-intervention', color: CHART_COLORS.chart6 },
      { min: 5, max: 6, label: 'Partially Reconciled', severity: 'partial', color: CHART_COLORS.chart4 },
      { min: 7, max: 8, label: 'Fully Reconciled', severity: 'complete', color: CHART_COLORS.chart1 },
    ],
    recommendedActions: [
      { minScore: 0, action: 'Schedule MTM (Medication Therapy Management) consult' },
      { minScore: 0, action: 'Update medication list in care plan' },
      { minScore: 5, action: 'Follow up on identified discrepancies' },
    ],
  },

  /* ── 8. HRA (Health Risk Assessment) ── */
  {
    id: 'hra', name: 'Health Risk Assessment', shortName: 'HRA',
    category: 'Clinical', maxScore: 48,
    questions: [
      { id: 'hra1', text: 'Overall self-rated health', options: [{ value: 0, label: 'Excellent' }, { value: 1, label: 'Very Good' }, { value: 2, label: 'Good' }, { value: 3, label: 'Fair' }, { value: 4, label: 'Poor' }] },
      { id: 'hra2', text: 'Number of chronic conditions', options: [{ value: 0, label: '0' }, { value: 1, label: '1' }, { value: 2, label: '2–3' }, { value: 3, label: '4–5' }, { value: 4, label: '6+' }] },
      { id: 'hra3', text: 'ED visits in past 12 months', options: [{ value: 0, label: '0' }, { value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3–4' }, { value: 4, label: '5+' }] },
      { id: 'hra4', text: 'Hospitalizations in past 12 months', options: [{ value: 0, label: '0' }, { value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3+' }, { value: 4, label: '4+' }] },
      { id: 'hra5', text: 'Physical activity level', options: [{ value: 0, label: '150+ min/week' }, { value: 1, label: '90–149 min/week' }, { value: 2, label: '30–89 min/week' }, { value: 3, label: '<30 min/week' }, { value: 4, label: 'Sedentary' }] },
      { id: 'hra6', text: 'Tobacco use', options: [{ value: 0, label: 'Never / Quit 5+ years' }, { value: 2, label: 'Former (quit < 5 years)' }, { value: 4, label: 'Current smoker' }] },
      { id: 'hra7', text: 'Alcohol use', options: [{ value: 0, label: 'None / Moderate' }, { value: 2, label: 'Heavy (8+ drinks/week)' }, { value: 4, label: 'Binge drinking' }] },
      { id: 'hra8', text: 'BMI classification', options: [{ value: 0, label: 'Normal (18.5–24.9)' }, { value: 1, label: 'Overweight (25–29.9)' }, { value: 2, label: 'Obese I (30–34.9)' }, { value: 3, label: 'Obese II (35–39.9)' }, { value: 4, label: 'Obese III (40+)' }] },
      { id: 'hra9', text: 'Functional limitations (ADLs)', options: [{ value: 0, label: 'No limitations' }, { value: 1, label: '1 ADL limitation' }, { value: 2, label: '2–3 ADL limitations' }, { value: 3, label: '4–5 ADL limitations' }, { value: 4, label: 'Dependent in most ADLs' }] },
      { id: 'hra10', text: 'Cognitive concerns', options: [{ value: 0, label: 'No concerns' }, { value: 2, label: 'Mild concerns' }, { value: 4, label: 'Moderate/Severe concerns' }] },
      { id: 'hra11', text: 'Pain level (average)', options: [{ value: 0, label: '0–2 (None/Mild)' }, { value: 1, label: '3–4 (Moderate)' }, { value: 2, label: '5–6 (Moderate-Severe)' }, { value: 3, label: '7–8 (Severe)' }, { value: 4, label: '9–10 (Extreme)' }] },
      { id: 'hra12', text: 'Caregiver support available', options: [{ value: 0, label: 'Strong support' }, { value: 2, label: 'Limited support' }, { value: 4, label: 'No support / Lives alone' }] },
    ],
    scoringBands: [
      { min: 0, max: 12, label: 'Low Risk', severity: 'low', color: CHART_COLORS.chart1 },
      { min: 13, max: 24, label: 'Moderate Risk', severity: 'moderate', color: CHART_COLORS.chart4 },
      { min: 25, max: 36, label: 'High Risk', severity: 'high', color: CHART_COLORS.chart5 },
      { min: 37, max: 48, label: 'Very High Risk', severity: 'very-high', color: CHART_COLORS.chart6 },
    ],
    recommendedActions: [
      { minScore: 13, action: 'Enroll in care management program' },
      { minScore: 25, action: 'Comprehensive care plan development' },
      { minScore: 25, action: 'Multidisciplinary team review' },
      { minScore: 37, action: 'Intensive case management assignment' },
    ],
  },

  /* ── 9. Coleman CTM-3 (Transitions of Care) ── */
  {
    id: 'ctm-3', name: 'Coleman Care Transitions Measure (CTM-3)', shortName: 'CTM-3',
    category: 'Transitions', maxScore: 12,
    questions: [
      { id: 'ctm1', text: 'The hospital staff took my preferences and those of my family or caregiver into account in deciding what my health care needs would be when I left the hospital', options: [{ value: 1, label: 'Strongly Disagree' }, { value: 2, label: 'Disagree' }, { value: 3, label: 'Agree' }, { value: 4, label: 'Strongly Agree' }] },
      { id: 'ctm2', text: 'When I left the hospital, I had a good understanding of the things I was responsible for in managing my health', options: [{ value: 1, label: 'Strongly Disagree' }, { value: 2, label: 'Disagree' }, { value: 3, label: 'Agree' }, { value: 4, label: 'Strongly Agree' }] },
      { id: 'ctm3', text: 'When I left the hospital, I clearly understood the purpose for taking each of my medications', options: [{ value: 1, label: 'Strongly Disagree' }, { value: 2, label: 'Disagree' }, { value: 3, label: 'Agree' }, { value: 4, label: 'Strongly Agree' }] },
    ],
    scoringBands: [
      { min: 3, max: 5, label: 'Poor Transition', severity: 'poor', color: CHART_COLORS.chart6 },
      { min: 6, max: 8, label: 'Fair Transition', severity: 'fair', color: CHART_COLORS.chart4 },
      { min: 9, max: 10, label: 'Good Transition', severity: 'good', color: CHART_COLORS.chart3 },
      { min: 11, max: 12, label: 'Excellent Transition', severity: 'excellent', color: CHART_COLORS.chart1 },
    ],
    recommendedActions: [
      { minScore: 3, action: 'Intensify post-discharge follow-up plan' },
      { minScore: 3, action: 'Schedule medication reconciliation within 48 hours' },
      { minScore: 6, action: 'Ensure PCP follow-up within 7 days' },
    ],
  },

  /* ── 10. PROMIS Global Health ── */
  {
    id: 'promis-gh', name: 'PROMIS Global Health-10', shortName: 'PROMIS GH',
    category: 'Quality of Life', maxScore: 50,
    questions: [
      { id: 'pg1', text: 'In general, would you say your health is...', options: [{ value: 5, label: 'Excellent' }, { value: 4, label: 'Very Good' }, { value: 3, label: 'Good' }, { value: 2, label: 'Fair' }, { value: 1, label: 'Poor' }] },
      { id: 'pg2', text: 'In general, would you say your quality of life is...', options: [{ value: 5, label: 'Excellent' }, { value: 4, label: 'Very Good' }, { value: 3, label: 'Good' }, { value: 2, label: 'Fair' }, { value: 1, label: 'Poor' }] },
      { id: 'pg3', text: 'In general, how would you rate your physical health?', options: [{ value: 5, label: 'Excellent' }, { value: 4, label: 'Very Good' }, { value: 3, label: 'Good' }, { value: 2, label: 'Fair' }, { value: 1, label: 'Poor' }] },
      { id: 'pg4', text: 'In general, how would you rate your mental health, including mood and ability to think?', options: [{ value: 5, label: 'Excellent' }, { value: 4, label: 'Very Good' }, { value: 3, label: 'Good' }, { value: 2, label: 'Fair' }, { value: 1, label: 'Poor' }] },
      { id: 'pg5', text: 'In general, how would you rate your satisfaction with your social activities and relationships?', options: [{ value: 5, label: 'Excellent' }, { value: 4, label: 'Very Good' }, { value: 3, label: 'Good' }, { value: 2, label: 'Fair' }, { value: 1, label: 'Poor' }] },
      { id: 'pg6', text: 'To what extent are you able to carry out your everyday physical activities?', options: [{ value: 5, label: 'Completely' }, { value: 4, label: 'Mostly' }, { value: 3, label: 'Moderately' }, { value: 2, label: 'A Little' }, { value: 1, label: 'Not at All' }] },
      { id: 'pg7', text: 'How often have you been bothered by emotional problems such as feeling anxious, depressed, or irritable?', options: [{ value: 5, label: 'Never' }, { value: 4, label: 'Rarely' }, { value: 3, label: 'Sometimes' }, { value: 2, label: 'Often' }, { value: 1, label: 'Always' }] },
      { id: 'pg8', text: 'How would you rate your fatigue on average?', options: [{ value: 5, label: 'None' }, { value: 4, label: 'Mild' }, { value: 3, label: 'Moderate' }, { value: 2, label: 'Severe' }, { value: 1, label: 'Very Severe' }] },
      { id: 'pg9', text: 'How would you rate your pain on average?', options: [{ value: 5, label: 'No Pain (0)' }, { value: 4, label: 'Mild (1–3)' }, { value: 3, label: 'Moderate (4–6)' }, { value: 2, label: 'Severe (7–8)' }, { value: 1, label: 'Very Severe (9–10)' }] },
      { id: 'pg10', text: 'In general, please rate how well you carry out your usual social activities and roles', options: [{ value: 5, label: 'Excellent' }, { value: 4, label: 'Very Good' }, { value: 3, label: 'Good' }, { value: 2, label: 'Fair' }, { value: 1, label: 'Poor' }] },
    ],
    scoringBands: [
      { min: 10, max: 20, label: 'Poor Global Health', severity: 'poor', color: CHART_COLORS.chart6 },
      { min: 21, max: 30, label: 'Fair Global Health', severity: 'fair', color: CHART_COLORS.chart4 },
      { min: 31, max: 40, label: 'Good Global Health', severity: 'good', color: CHART_COLORS.chart3 },
      { min: 41, max: 50, label: 'Very Good/Excellent Global Health', severity: 'excellent', color: CHART_COLORS.chart1 },
    ],
    recommendedActions: [
      { minScore: 10, action: 'Comprehensive care plan review' },
      { minScore: 10, action: 'Evaluate for depression and anxiety' },
      { minScore: 21, action: 'Address domains with lowest scores' },
    ],
  },
];

/** Lookup an instrument by ID */
export function getInstrument(id: string): AssessmentInstrument | undefined {
  return ASSESSMENT_INSTRUMENTS.find(i => i.id === id);
}

/** Get scoring band for a given score */
export function getScoringBand(instrument: AssessmentInstrument, score: number) {
  return instrument.scoringBands.find(b => score >= b.min && score <= b.max) ?? instrument.scoringBands[instrument.scoringBands.length - 1];
}

/** Get applicable recommended actions for a given score */
export function getRecommendedActions(instrument: AssessmentInstrument, score: number): string[] {
  return instrument.recommendedActions.filter(a => score >= a.minScore).map(a => a.action);
}
