/* ═══════════════════════════════════════════════════════════════
   CM DEMO PATIENTS
   7 fully-documented patients for Assessment & Outreach detail views
   ═══════════════════════════════════════════════════════════════ */

export interface CMDemographics {
  memberId: string;
  firstName: string;
  lastName: string;
  dob: string;
  age: number;
  sex: 'Male' | 'Female' | 'Non-binary';
  language: string;
  interpreterNeeded: boolean;
  phone: string;
  altPhone?: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  county: string;
  payer: string;
  planName: string;
  memberSince: string;
  pcp: string;
  pcpPhone: string;
  pcpOrg: string;
  emergencyContact: string;
  emergencyPhone: string;
  emergencyRelationship: string;
  medicalPowerOfAttorney?: string;
  advanceDirective: boolean;
}

export interface CMCondition {
  icd10: string;
  description: string;
  hcc?: number;
  status: 'Active' | 'Resolved' | 'Inactive' | 'Historical';
  onset: string;
  lastUpdated: string;
}

export interface CMMedication {
  name: string;
  dose: string;
  frequency: string;
  prescriber: string;
  pdc: number;
  adherent: boolean;
  lastFilled: string;
  barriers?: string;
}

export interface CMQualityGap {
  measure: string;
  program: string;
  dueDate: string;
  daysLeft: number;
  action: string;
  status: 'Open' | 'Pending' | 'Closed';
}

export interface CMUtilizationEvent {
  date: string;
  type: 'ED Visit' | 'Inpatient' | 'Observation' | 'Specialist' | 'PCP' | 'Urgent Care';
  facility: string;
  drg?: string;
  los?: number;
  disposition: string;
  primaryDx: string;
}

export interface CMSDoHScreening {
  domain: string;
  zCode: string;
  question: string;
  response: 'Yes' | 'No' | 'Prefer not to answer' | 'Not screened';
  acuity: 'High' | 'Medium' | 'Low' | 'None';
  notes?: string;
}

export interface CMBHScores {
  phq9Score: number;
  phq9Date: string;
  phq9Severity: string;
  gad7Score: number;
  gad7Date: string;
  gad7Severity: string;
  auditC: number;
  auditCDate: string;
  auditCSeverity: string;
  morseScore: number;
  morseFallRisk: string;
  painScore: number;
  painDate: string;
  substanceUse: string;
}

export interface CMRiskProfile {
  raf: number;
  lace: number;
  charlson: number;
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  lastDischarge?: string;
  daysSinceDischarge?: number;
  readmitRisk: 'High' | 'Moderate' | 'Low';
  lastEdVisit?: string;
}

export interface CMCareTeamMember {
  role: string;
  name: string;
  organization: string;
  phone: string;
  specialty?: string;
  lastContact: string;
}

export interface CMAllergy {
  allergen: string;
  reaction: string;
  severity: 'Mild' | 'Moderate' | 'Severe';
  documentedDate: string;
}

export interface CMOutreachContext {
  outreachType: string;
  urgencyScore: number;
  attempts: number;
  maxAttempts: number;
  preferredChannel: string;
  dueDate: string;
  lastAttempt?: string;
  lastOutcome?: string;
}

export interface CMDemoPatient {
  id: string;
  demographics: CMDemographics;
  riskProfile: CMRiskProfile;
  conditions: CMCondition[];
  medications: CMMedication[];
  allergies: CMAllergy[];
  qualityGaps: CMQualityGap[];
  utilizationEvents: CMUtilizationEvent[];
  sdohScreening: CMSDoHScreening[];
  bhScores: CMBHScores;
  careTeam: CMCareTeamMember[];
  outreachContext: CMOutreachContext;
  adlStatus: Record<string, string>;
  safetyAnswers: Record<number, boolean | null>;
  healthLiteracy: Record<number, boolean>;
  cmEligibilityTriggers: string[];
  memberStatedGoals: string;
  barriersSelected: string[];
}

/* ═══════════════════════════════════════════════════════════════
   PATIENT 1 — Maria Elena Torres
   T2DM, HTN, CKD Stage 3, CHF — Tier 1, post-discharge
   ═══════════════════════════════════════════════════════════════ */
const mariaTorres: CMDemoPatient = {
  id: 'CM-001',
  demographics: {
    memberId: 'MA-10047823',
    firstName: 'Maria Elena',
    lastName: 'Torres',
    dob: '03/14/1958',
    age: 67,
    sex: 'Female',
    language: 'Spanish',
    interpreterNeeded: true,
    phone: '(617) 555-0142',
    email: 'mtorres@email.com',
    address: '247 Elm Street, Apt 4B',
    city: 'Boston',
    state: 'MA',
    zip: '02118',
    county: 'Suffolk',
    payer: 'MassHealth',
    planName: 'Teton Health Plan - Medicaid MCO',
    memberSince: '01/01/2019',
    pcp: 'Dr. James Okafor, MD',
    pcpPhone: '(617) 555-0200',
    pcpOrg: 'Boston Community Health Center',
    emergencyContact: 'Carmen Torres (Daughter)',
    emergencyPhone: '(617) 555-0188',
    emergencyRelationship: 'Daughter',
    advanceDirective: true,
    medicalPowerOfAttorney: 'Carmen Torres',
  },
  riskProfile: {
    raf: 2.84,
    lace: 12,
    charlson: 6,
    tier: 'Tier 1',
    lastDischarge: '02/21/2026',
    daysSinceDischarge: 7,
    readmitRisk: 'High',
    lastEdVisit: '02/14/2026',
  },
  conditions: [
    { icd10: 'E11.9',  description: 'Type 2 Diabetes Mellitus',        hcc: 19,  status: 'Active',    onset: '01/2008', lastUpdated: '01/15/2026' },
    { icd10: 'I10',    description: 'Essential Hypertension',           hcc: undefined, status: 'Active', onset: '03/2010', lastUpdated: '01/15/2026' },
    { icd10: 'N18.3',  description: 'Chronic Kidney Disease, Stage 3',  hcc: 137, status: 'Active',    onset: '06/2018', lastUpdated: '12/20/2025' },
    { icd10: 'I50.9',  description: 'Congestive Heart Failure, Unspec', hcc: 85,  status: 'Active',    onset: '09/2022', lastUpdated: '02/21/2026' },
    { icd10: 'E78.5',  description: 'Hyperlipidemia',                   hcc: undefined, status: 'Active', onset: '05/2011', lastUpdated: '01/15/2026' },
    { icd10: 'M79.3',  description: 'Panniculitis',                     hcc: undefined, status: 'Resolved', onset: '07/2020', lastUpdated: '10/01/2020' },
    { icd10: 'F32.1',  description: 'Major Depressive Disorder, Mod',   hcc: 59,  status: 'Active',    onset: '03/2019', lastUpdated: '11/10/2025' },
  ],
  medications: [
    { name: 'Metformin 1000mg',  dose: '1000mg',  frequency: 'Twice daily', prescriber: 'Dr. Okafor',  pdc: 72, adherent: false, lastFilled: '01/15/2026', barriers: 'GI side effects reported' },
    { name: 'Lisinopril 10mg',   dose: '10mg',    frequency: 'Once daily',  prescriber: 'Dr. Okafor',  pdc: 88, adherent: true,  lastFilled: '02/01/2026' },
    { name: 'Carvedilol 6.25mg', dose: '6.25mg',  frequency: 'Twice daily', prescriber: 'Dr. Park',    pdc: 91, adherent: true,  lastFilled: '02/01/2026' },
    { name: 'Furosemide 40mg',   dose: '40mg',    frequency: 'Once daily',  prescriber: 'Dr. Park',    pdc: 65, adherent: false, lastFilled: '01/10/2026', barriers: 'Cost concern, skipping doses' },
    { name: 'Atorvastatin 40mg', dose: '40mg',    frequency: 'Once daily',  prescriber: 'Dr. Okafor',  pdc: 84, adherent: true,  lastFilled: '01/28/2026' },
    { name: 'Sertraline 50mg',   dose: '50mg',    frequency: 'Once daily',  prescriber: 'Dr. Molina',  pdc: 78, adherent: false, lastFilled: '01/20/2026', barriers: 'Forgets evening dose' },
  ],
  allergies: [
    { allergen: 'Penicillin',   reaction: 'Rash, Hives',       severity: 'Moderate', documentedDate: '03/2010' },
    { allergen: 'Sulfa drugs',  reaction: 'Anaphylaxis (hx)', severity: 'Severe',   documentedDate: '08/2015' },
  ],
  qualityGaps: [
    { measure: 'HbA1c Control (<8%)',           program: 'HEDIS',  dueDate: '04/30/2026', daysLeft: 61,  action: 'Order HbA1c lab', status: 'Open' },
    { measure: 'Eye Exam (Diabetic)',            program: 'HEDIS',  dueDate: '12/31/2026', daysLeft: 306, action: 'Referral to ophthalmology', status: 'Open' },
    { measure: 'Nephropathy Monitoring',         program: 'HEDIS',  dueDate: '03/31/2026', daysLeft: 31,  action: 'Order urine microalbumin', status: 'Pending' },
    { measure: 'Medication Adherence (Diabetes)',program: 'Stars',  dueDate: '03/15/2026', daysLeft: 15,  action: 'Outreach re: Metformin barriers', status: 'Open' },
    { measure: 'Annual Wellness Visit',          program: 'Stars',  dueDate: '12/31/2026', daysLeft: 306, action: 'Schedule AWV with Dr. Okafor', status: 'Open' },
    { measure: 'Depression Screening (PHQ-9)',   program: 'HEDIS',  dueDate: '03/01/2026', daysLeft: 1,   action: 'Complete PHQ-9 assessment today', status: 'Open' },
  ],
  utilizationEvents: [
    { date: '02/21/2026', type: 'Inpatient',  facility: 'Boston Medical Center',    drg: '293 — Heart Failure w/o MCC', los: 4, disposition: 'Discharged to Home',   primaryDx: 'CHF exacerbation' },
    { date: '02/14/2026', type: 'ED Visit',   facility: 'Boston Medical Center',    disposition: 'Admitted',          primaryDx: 'Acute CHF, fluid overload' },
    { date: '11/10/2025', type: 'Specialist', facility: 'BMC Cardiology',           disposition: 'Follow-up planned', primaryDx: 'Chronic systolic CHF' },
    { date: '10/22/2025', type: 'PCP',        facility: 'Boston Community HC',      disposition: 'Routine follow-up',  primaryDx: 'Diabetes, Hypertension management' },
    { date: '08/15/2025', type: 'Inpatient',  facility: 'Boston Medical Center',    drg: '293 — Heart Failure', los: 3, disposition: 'Discharged to Home', primaryDx: 'CHF exacerbation' },
  ],
  sdohScreening: [
    { domain: 'Food Security',        zCode: 'Z59.41', question: 'In the past 12 months, did you worry your food would run out?', response: 'Yes', acuity: 'High',   notes: 'Relies on food pantry, fixed income' },
    { domain: 'Housing Instability',  zCode: 'Z59.0',  question: 'Do you have stable housing?',                                  response: 'Yes', acuity: 'Low' },
    { domain: 'Transportation',       zCode: 'Z59.82', question: 'Do you have difficulty getting to medical appointments?',       response: 'Yes', acuity: 'Medium', notes: 'No car, relies on adult daughter' },
    { domain: 'Utilities',            zCode: 'Z59.1',  question: 'In the past 12 months did you have difficulty paying utilities?',response: 'No',  acuity: 'None' },
    { domain: 'Interpersonal Safety', zCode: 'Z69.11', question: 'Do you feel safe at home and in your community?',              response: 'Yes', acuity: 'None' },
  ],
  bhScores: {
    phq9Score: 12, phq9Date: '11/10/2025', phq9Severity: 'Moderate',
    gad7Score: 7,  gad7Date: '11/10/2025', gad7Severity: 'Mild',
    auditC: 1, auditCDate: '11/10/2025', auditCSeverity: 'Low Risk',
    morseScore: 35, morseFallRisk: 'Low-Moderate',
    painScore: 4, painDate: '02/21/2026',
    substanceUse: 'Denied',
  },
  careTeam: [
    { role: 'PCP',                name: 'Dr. James Okafor, MD',    organization: 'Boston Community HC',   phone: '(617) 555-0200', lastContact: '10/22/2025' },
    { role: 'Cardiologist',       name: 'Dr. Soo-Jin Park, MD',    organization: 'BMC Cardiology',        phone: '(617) 555-0312', specialty: 'Heart Failure', lastContact: '11/10/2025' },
    { role: 'Care Coordinator',   name: 'J. Rivera, RN',           organization: 'CareInMotion CM',   phone: '(617) 555-0400', lastContact: '02/22/2026' },
    { role: 'Psychiatrist',       name: 'Dr. Ana Molina, MD',      organization: 'BMC Behavioral Health', phone: '(617) 555-0511', specialty: 'Geriatric Psychiatry', lastContact: '09/15/2025' },
    { role: 'Nephrologist',       name: 'Dr. Kevin Chang, MD',     organization: 'BMC Nephrology',        phone: '(617) 555-0622', specialty: 'CKD', lastContact: '06/01/2025' },
    { role: 'Pharmacist',         name: 'S. Williams, PharmD',     organization: 'CareInMotion CM',   phone: '(617) 555-0400', lastContact: '01/20/2026' },
  ],
  outreachContext: {
    outreachType: 'Post-Discharge TCC',
    urgencyScore: 88,
    attempts: 1,
    maxAttempts: 3,
    preferredChannel: 'Phone',
    dueDate: '02/28/2026',
    lastAttempt: '02/22/2026',
    lastOutcome: 'Left Voicemail',
  },
  adlStatus: {
    'Bathing': 'Assisted', 'Dressing': 'Independent', 'Toileting': 'Independent',
    'Transferring': 'Assisted', 'Feeding': 'Independent',
    'Medication Management': 'Assisted', 'Meal Preparation': 'Assisted',
  },
  safetyAnswers: { 0: false, 1: false, 2: true, 3: false, 4: false },
  healthLiteracy: { 0: true, 1: false, 2: false, 3: true, 4: false },
  cmEligibilityTriggers: [
    'Multiple chronic conditions (2+)', 'High-risk HCC RAF ≥ 2.0',
    'Recent inpatient admission', 'ED visit within 30 days',
    'Non-adherent to medications (PDC < 80%)', 'Mental health or substance use diagnosis',
    'Complex social needs (SDoH acuity)',
  ],
  memberStatedGoals: 'I want to feel better and not have to go to the hospital so much. I want to be able to take care of myself at home and see my grandchildren.',
  barriersSelected: ['Transportation', 'Cost of medications', 'Language / Communication barrier', 'Caregiver burden'],
};

/* ═══════════════════════════════════════════════════════════════
   PATIENT 2 — Robert J. Washington
   COPD, CHF, T2DM — Tier 1, rising risk
   ═══════════════════════════════════════════════════════════════ */
const robertWashington: CMDemoPatient = {
  id: 'CM-002',
  demographics: {
    memberId: 'MC-20091847',
    firstName: 'Robert J.',
    lastName: 'Washington',
    dob: '07/22/1952',
    age: 73,
    sex: 'Male',
    language: 'English',
    interpreterNeeded: false,
    phone: '(312) 555-0277',
    address: '1842 S. Michigan Ave',
    city: 'Chicago',
    state: 'IL',
    zip: '60616',
    county: 'Cook',
    payer: 'Medicare',
    planName: 'Tri-City Health Plan - Medicare Advantage',
    memberSince: '01/01/2016',
    pcp: 'Dr. Patricia Lewis, MD',
    pcpPhone: '(312) 555-0190',
    pcpOrg: 'Southside Family Medicine',
    emergencyContact: 'Dorothy Washington (Wife)',
    emergencyPhone: '(312) 555-0278',
    emergencyRelationship: 'Spouse',
    advanceDirective: true,
  },
  riskProfile: { raf: 3.12, lace: 14, charlson: 8, tier: 'Tier 1', lastDischarge: '02/18/2026', daysSinceDischarge: 10, readmitRisk: 'High', lastEdVisit: '02/18/2026' },
  conditions: [
    { icd10: 'J44.1',  description: 'COPD with Acute Exacerbation',     hcc: 111, status: 'Active',    onset: '2012', lastUpdated: '02/18/2026' },
    { icd10: 'I50.22', description: 'Chronic Systolic Heart Failure',   hcc: 86,  status: 'Active',    onset: '2018', lastUpdated: '02/18/2026' },
    { icd10: 'E11.65', description: 'Type 2 DM with Hyperglycemia',     hcc: 18,  status: 'Active',    onset: '2009', lastUpdated: '01/20/2026' },
    { icd10: 'N18.4',  description: 'Chronic Kidney Disease, Stage 4',  hcc: 136, status: 'Active',    onset: '2020', lastUpdated: '12/15/2025' },
    { icd10: 'I48.0',  description: 'Paroxysmal Atrial Fibrillation',   hcc: 96,  status: 'Active',    onset: '2021', lastUpdated: '02/18/2026' },
  ],
  medications: [
    { name: 'Tiotropium inhaler', dose: '18mcg', frequency: 'Once daily', prescriber: 'Dr. Lewis', pdc: 68, adherent: false, lastFilled: '01/05/2026', barriers: 'Cost — $85 copay' },
    { name: 'Apixaban 5mg', dose: '5mg', frequency: 'Twice daily', prescriber: 'Dr. Lewis', pdc: 92, adherent: true, lastFilled: '02/05/2026' },
    { name: 'Sacubitril/Valsartan 49/51mg', dose: '49/51mg', frequency: 'Twice daily', prescriber: 'Dr. Carter', pdc: 85, adherent: true, lastFilled: '02/01/2026' },
    { name: 'Insulin Glargine 20u', dose: '20 units', frequency: 'Once daily at bedtime', prescriber: 'Dr. Lewis', pdc: 76, adherent: false, lastFilled: '01/28/2026', barriers: 'Self-injection anxiety' },
  ],
  allergies: [
    { allergen: 'ACE Inhibitors', reaction: 'Angioedema', severity: 'Severe', documentedDate: '2019' },
  ],
  qualityGaps: [
    { measure: 'COPD Follow-up (7-day)',       program: 'HEDIS', dueDate: '02/25/2026', daysLeft: -3, action: 'Schedule urgent PCP follow-up', status: 'Open' },
    { measure: 'HbA1c Control',                program: 'Stars', dueDate: '03/31/2026', daysLeft: 31, action: 'Order HbA1c lab', status: 'Open' },
    { measure: 'LVEF Assessment',              program: 'HEDIS', dueDate: '04/15/2026', daysLeft: 46, action: 'Confirm echocardiogram ordered', status: 'Pending' },
    { measure: 'Medication Adherence (RASA)',  program: 'Stars', dueDate: '03/15/2026', daysLeft: 15, action: 'Outreach re: Entresto cost', status: 'Open' },
  ],
  utilizationEvents: [
    { date: '02/18/2026', type: 'Inpatient', facility: 'Rush University Medical Center', drg: '190 — COPD', los: 5, disposition: 'Discharged to Home', primaryDx: 'COPD exacerbation, CHF' },
    { date: '01/03/2026', type: 'ED Visit',  facility: 'Rush University Medical Center', disposition: 'Admitted', primaryDx: 'Dyspnea, COPD exacerbation' },
    { date: '10/15/2025', type: 'Inpatient', facility: 'Rush University Medical Center', drg: '293 — CHF', los: 4, disposition: 'Discharged to Home w/ Home Health', primaryDx: 'Acute CHF' },
  ],
  sdohScreening: [
    { domain: 'Food Security',        zCode: 'Z59.41', question: 'Adequate food access?',         response: 'Yes', acuity: 'None' },
    { domain: 'Housing Instability',  zCode: 'Z59.0',  question: 'Stable housing?',               response: 'Yes', acuity: 'None' },
    { domain: 'Transportation',       zCode: 'Z59.82', question: 'Transportation to appointments?',response: 'Yes', acuity: 'None' },
    { domain: 'Utilities',            zCode: 'Z59.1',  question: 'Difficulty paying utilities?',   response: 'No',  acuity: 'None' },
    { domain: 'Interpersonal Safety', zCode: 'Z69.11', question: 'Feel safe at home?',             response: 'Yes', acuity: 'None' },
  ],
  bhScores: {
    phq9Score: 6, phq9Date: '12/10/2025', phq9Severity: 'Mild',
    gad7Score: 4, gad7Date: '12/10/2025', gad7Severity: 'Minimal',
    auditC: 2, auditCDate: '12/10/2025', auditCSeverity: 'Low Risk',
    morseScore: 55, morseFallRisk: 'High',
    painScore: 5, painDate: '02/18/2026',
    substanceUse: 'Remote tobacco use, quit 2010',
  },
  careTeam: [
    { role: 'PCP',              name: 'Dr. Patricia Lewis, MD',  organization: 'Southside Family Medicine',   phone: '(312) 555-0190', lastContact: '02/18/2026' },
    { role: 'Pulmonologist',    name: 'Dr. Marcus Reid, MD',     organization: 'Rush Pulmonary',              phone: '(312) 555-0301', lastContact: '11/01/2025' },
    { role: 'Cardiologist',     name: 'Dr. Ellen Carter, MD',    organization: 'Rush Cardiology',             phone: '(312) 555-0402', lastContact: '02/18/2026' },
    { role: 'Care Coordinator', name: 'D. Reyes, RN',           organization: 'CareInMotion CM',         phone: '(312) 555-0500', lastContact: '02/20/2026' },
  ],
  outreachContext: {
    outreachType: 'Post-Discharge TCC',
    urgencyScore: 92,
    attempts: 0,
    maxAttempts: 3,
    preferredChannel: 'Phone',
    dueDate: '02/28/2026',
  },
  adlStatus: { 'Bathing': 'Assisted', 'Dressing': 'Assisted', 'Toileting': 'Independent', 'Transferring': 'Assisted', 'Feeding': 'Independent', 'Medication Management': 'Assisted', 'Meal Preparation': 'Assisted' },
  safetyAnswers: { 0: false, 1: false, 2: true, 3: false, 4: false },
  healthLiteracy: { 0: true, 1: true, 2: false, 3: true, 4: false },
  cmEligibilityTriggers: ['Multiple chronic conditions (2+)', 'High-risk HCC RAF ≥ 2.0', 'Recent inpatient admission', 'ED visit within 30 days', 'Non-adherent to medications (PDC < 80%)'],
  memberStatedGoals: 'I want to breathe better. I don\'t want to end up in the hospital again. My wife is getting worn out from taking care of me.',
  barriersSelected: ['Cost of medications', 'Limited mobility', 'Caregiver burden'],
};

/* ═══════════════════════════════════════════════════════════════
   PATIENT 3 — Priya Anand Patel
   T2DM, CAD, Depression — Tier 2, care gaps
   ═══════════════════════════════════════════════════════════════ */
const priyaPatel: CMDemoPatient = {
  id: 'CM-003',
  demographics: {
    memberId: 'MA-30128491',
    firstName: 'Priya Anand',
    lastName: 'Patel',
    dob: '09/01/1966',
    age: 59,
    sex: 'Female',
    language: 'Gujarati',
    interpreterNeeded: true,
    phone: '(617) 555-0399',
    address: '88 Oak Park Drive',
    city: 'Waltham',
    state: 'MA',
    zip: '02452',
    county: 'Middlesex',
    payer: 'MassHealth',
    planName: 'Teton Health Plan - Medicaid SCO',
    memberSince: '03/01/2020',
    pcp: 'Dr. Nalini Shah, MD',
    pcpPhone: '(781) 555-0250',
    pcpOrg: 'Newton-Wellesley Medical Group',
    emergencyContact: 'Rajiv Patel (Husband)',
    emergencyPhone: '(617) 555-0401',
    emergencyRelationship: 'Spouse',
    advanceDirective: false,
  },
  riskProfile: { raf: 1.68, lace: 7, charlson: 4, tier: 'Tier 2', readmitRisk: 'Moderate', lastEdVisit: '09/20/2025' },
  conditions: [
    { icd10: 'E11.9',  description: 'Type 2 Diabetes Mellitus',  hcc: 19,  status: 'Active', onset: '2014', lastUpdated: '01/10/2026' },
    { icd10: 'I25.10', description: 'Coronary Artery Disease',   hcc: 88,  status: 'Active', onset: '2019', lastUpdated: '11/15/2025' },
    { icd10: 'F32.9',  description: 'Major Depressive Disorder', hcc: 59,  status: 'Active', onset: '2017', lastUpdated: '10/01/2025' },
    { icd10: 'E78.5',  description: 'Hyperlipidemia',           hcc: undefined, status: 'Active', onset: '2015', lastUpdated: '01/10/2026' },
    { icd10: 'I10',    description: 'Essential Hypertension',   hcc: undefined, status: 'Active', onset: '2016', lastUpdated: '01/10/2026' },
  ],
  medications: [
    { name: 'Metformin 500mg',   dose: '500mg',  frequency: 'Twice daily', prescriber: 'Dr. Shah',   pdc: 65, adherent: false, lastFilled: '12/20/2025', barriers: 'Forgets doses, no routine established' },
    { name: 'Empagliflozin 10mg',dose: '10mg',   frequency: 'Once daily',  prescriber: 'Dr. Shah',   pdc: 58, adherent: false, lastFilled: '12/05/2025', barriers: 'Cost concern, $45 copay' },
    { name: 'Atorvastatin 20mg', dose: '20mg',   frequency: 'Once daily',  prescriber: 'Dr. Shah',   pdc: 91, adherent: true,  lastFilled: '01/15/2026' },
    { name: 'Escitalopram 10mg', dose: '10mg',   frequency: 'Once daily',  prescriber: 'Dr. Kumar',  pdc: 72, adherent: false, lastFilled: '01/01/2026', barriers: 'Stigma, did not feel she needed it' },
  ],
  allergies: [],
  qualityGaps: [
    { measure: 'HbA1c Testing',                 program: 'HEDIS', dueDate: '03/15/2026', daysLeft: 15, action: 'Order HbA1c + glucose panel', status: 'Open' },
    { measure: 'Depression Follow-up (12-week)',program: 'HEDIS', dueDate: '03/01/2026', daysLeft: 1,  action: 'Schedule psychiatry follow-up urgently', status: 'Open' },
    { measure: 'Colorectal Cancer Screening',   program: 'HEDIS', dueDate: '12/31/2026', daysLeft: 306, action: 'Order FIT or colonoscopy', status: 'Open' },
    { measure: 'Cervical Cancer Screening',     program: 'HEDIS', dueDate: '06/30/2026', daysLeft: 122, action: 'Pap smear due', status: 'Open' },
  ],
  utilizationEvents: [
    { date: '09/20/2025', type: 'ED Visit',   facility: 'Newton-Wellesley Hospital', disposition: 'Discharged', primaryDx: 'Chest pain — ruled out ACS' },
    { date: '07/12/2025', type: 'Specialist', facility: 'NWH Cardiology',           disposition: 'Stable, follow-up 6 months', primaryDx: 'CAD management' },
    { date: '05/01/2025', type: 'PCP',        facility: 'Newton-Wellesley MG',      disposition: 'Routine follow-up', primaryDx: 'Diabetes management' },
  ],
  sdohScreening: [
    { domain: 'Food Security',        zCode: 'Z59.41', question: 'Adequate food access?',         response: 'Yes', acuity: 'None' },
    { domain: 'Housing Instability',  zCode: 'Z59.0',  question: 'Stable housing?',               response: 'Yes', acuity: 'None' },
    { domain: 'Transportation',       zCode: 'Z59.82', question: 'Transportation to appointments?',response: 'No',  acuity: 'Medium', notes: 'Husband drives, limited availability' },
    { domain: 'Utilities',            zCode: 'Z59.1',  question: 'Difficulty paying utilities?',   response: 'No',  acuity: 'None' },
    { domain: 'Interpersonal Safety', zCode: 'Z69.11', question: 'Feel safe at home?',             response: 'Yes', acuity: 'None' },
  ],
  bhScores: {
    phq9Score: 14, phq9Date: '10/01/2025', phq9Severity: 'Moderate',
    gad7Score: 9,  gad7Date: '10/01/2025', gad7Severity: 'Mild',
    auditC: 0, auditCDate: '10/01/2025', auditCSeverity: 'Low Risk',
    morseScore: 15, morseFallRisk: 'Low',
    painScore: 2, painDate: '10/01/2025',
    substanceUse: 'Denied',
  },
  careTeam: [
    { role: 'PCP',              name: 'Dr. Nalini Shah, MD',   organization: 'Newton-Wellesley MG',   phone: '(781) 555-0250', lastContact: '01/10/2026' },
    { role: 'Cardiologist',     name: 'Dr. Arun Mehta, MD',   organization: 'NWH Cardiology',        phone: '(781) 555-0380', lastContact: '07/12/2025' },
    { role: 'Psychiatrist',     name: 'Dr. Ramesh Kumar, MD', organization: 'Mass General Psychiatry',phone: '(617) 555-0490', lastContact: '10/01/2025' },
    { role: 'Care Coordinator', name: 'L. Patel, RN',         organization: 'CareInMotion CM',   phone: '(781) 555-0500', lastContact: '01/15/2026' },
  ],
  outreachContext: {
    outreachType: 'Care Gap Closure',
    urgencyScore: 62,
    attempts: 2,
    maxAttempts: 4,
    preferredChannel: 'Phone',
    dueDate: '03/15/2026',
    lastAttempt: '02/10/2026',
    lastOutcome: 'Left Voicemail',
  },
  adlStatus: { 'Bathing': 'Independent', 'Dressing': 'Independent', 'Toileting': 'Independent', 'Transferring': 'Independent', 'Feeding': 'Independent', 'Medication Management': 'Assisted', 'Meal Preparation': 'Independent' },
  safetyAnswers: { 0: false, 1: false, 2: true, 3: false, 4: false },
  healthLiteracy: { 0: true, 1: true, 2: false, 3: true, 4: true },
  cmEligibilityTriggers: ['Multiple chronic conditions (2+)', 'Mental health or substance use diagnosis', 'Non-adherent to medications (PDC < 80%)', 'Active care gap closing within 30 days'],
  memberStatedGoals: 'I want to manage my sugar better and feel more energetic. I worry about my heart. I would like to feel less sad.',
  barriersSelected: ['Language / Communication barrier', 'Health literacy', 'Stigma around mental health', 'Cost of medications'],
};

/* ═══════════════════════════════════════════════════════════════
   PATIENT 4 — James Earl Cooper
   ESRD, T2DM, Bipolar — Tier 1, BH crisis risk
   ═══════════════════════════════════════════════════════════════ */
const jamesCooper: CMDemoPatient = {
  id: 'CM-004',
  demographics: {
    memberId: 'MC-40073621',
    firstName: 'James Earl',
    lastName: 'Cooper',
    dob: '04/18/1961',
    age: 64,
    sex: 'Male',
    language: 'English',
    interpreterNeeded: false,
    phone: '(404) 555-0184',
    address: '512 Peachtree Blvd NE',
    city: 'Atlanta',
    state: 'GA',
    zip: '30308',
    county: 'Fulton',
    payer: 'Medicare',
    planName: 'Tri-City Health Plan - Medicare D-SNP',
    memberSince: '01/01/2020',
    pcp: 'Dr. Marcus Johnson, MD',
    pcpPhone: '(404) 555-0290',
    pcpOrg: 'Hoback Health System',
    emergencyContact: 'Brenda Cooper (Sister)',
    emergencyPhone: '(404) 555-0185',
    emergencyRelationship: 'Sibling',
    advanceDirective: false,
  },
  riskProfile: { raf: 4.21, lace: 13, charlson: 9, tier: 'Tier 1', lastDischarge: '02/15/2026', daysSinceDischarge: 13, readmitRisk: 'High' },
  conditions: [
    { icd10: 'N18.6',  description: 'End Stage Renal Disease (ESRD)',     hcc: 134, status: 'Active', onset: '2021', lastUpdated: '02/01/2026' },
    { icd10: 'E11.22', description: 'T2DM with Diabetic CKD',             hcc: 18,  status: 'Active', onset: '2005', lastUpdated: '02/01/2026' },
    { icd10: 'F31.9',  description: 'Bipolar Disorder, Unspecified',      hcc: 58,  status: 'Active', onset: '2008', lastUpdated: '01/20/2026' },
    { icd10: 'I12.9',  description: 'Hypertensive CKD, Stage 1-4',        hcc: 137, status: 'Active', onset: '2015', lastUpdated: '02/01/2026' },
    { icd10: 'I50.9',  description: 'Heart Failure, Unspecified',          hcc: 85,  status: 'Active', onset: '2023', lastUpdated: '02/15/2026' },
  ],
  medications: [
    { name: 'Lithium 300mg',       dose: '300mg',  frequency: 'Three times daily', prescriber: 'Dr. Barnes',  pdc: 61, adherent: false, lastFilled: '01/10/2026', barriers: 'Complex schedule, misses midday dose' },
    { name: 'Erythropoietin 4000u',dose: '4000u',  frequency: 'Three times weekly', prescriber: 'Dr. Singh',  pdc: 94, adherent: true,  lastFilled: '02/10/2026' },
    { name: 'Sevelamer 800mg',     dose: '800mg',  frequency: 'Three times daily with meals', prescriber: 'Dr. Singh', pdc: 72, adherent: false, lastFilled: '01/25/2026', barriers: 'Pill burden' },
    { name: 'Amlodipine 10mg',     dose: '10mg',   frequency: 'Once daily', prescriber: 'Dr. Johnson', pdc: 88, adherent: true, lastFilled: '02/02/2026' },
  ],
  allergies: [
    { allergen: 'Penicillin', reaction: 'Rash', severity: 'Mild', documentedDate: '2000' },
  ],
  qualityGaps: [
    { measure: 'Dialysis Adequacy (Kt/V ≥1.2)',  program: 'MSSP',  dueDate: '03/31/2026', daysLeft: 31, action: 'Confirm Kt/V labs from dialysis center', status: 'Open' },
    { measure: 'Annual Wellness Visit',           program: 'Stars', dueDate: '12/31/2026', daysLeft: 306, action: 'Schedule AWV', status: 'Open' },
    { measure: 'Depression Screening',            program: 'HEDIS', dueDate: '03/01/2026', daysLeft: 1,  action: 'Administer PHQ-9', status: 'Open' },
  ],
  utilizationEvents: [
    { date: '02/15/2026', type: 'Inpatient', facility: 'Grady Memorial Hospital', drg: '682 — Renal Failure', los: 6, disposition: 'Discharged to Home + Dialysis Center', primaryDx: 'ESRD — volume overload, missed dialysis' },
    { date: '11/20/2025', type: 'ED Visit',  facility: 'Grady Memorial Hospital', disposition: 'Psychiatric hold 72h', primaryDx: 'Bipolar mania with psychosis' },
    { date: '09/05/2025', type: 'Inpatient', facility: 'Grady Memorial Hospital', drg: '895 — Bipolar', los: 8, disposition: 'Discharged to Partial Hospitalization', primaryDx: 'Bipolar mixed episode' },
  ],
  sdohScreening: [
    { domain: 'Food Security',        zCode: 'Z59.41', question: 'Adequate food access?',         response: 'Yes', acuity: 'Medium', notes: 'On dialysis diet, food bank items incompatible' },
    { domain: 'Housing Instability',  zCode: 'Z59.0',  question: 'Stable housing?',               response: 'Yes', acuity: 'None' },
    { domain: 'Transportation',       zCode: 'Z59.82', question: 'Transportation to appointments?',response: 'Yes', acuity: 'None', notes: 'Non-emergency transport to dialysis arranged' },
    { domain: 'Utilities',            zCode: 'Z59.1',  question: 'Difficulty paying utilities?',   response: 'No',  acuity: 'None' },
    { domain: 'Interpersonal Safety', zCode: 'Z69.11', question: 'Feel safe at home?',             response: 'Yes', acuity: 'None' },
  ],
  bhScores: {
    phq9Score: 16, phq9Date: '11/20/2025', phq9Severity: 'Moderately Severe',
    gad7Score: 11, gad7Date: '11/20/2025', gad7Severity: 'Moderate',
    auditC: 3, auditCDate: '11/20/2025', auditCSeverity: 'Moderate',
    morseScore: 40, morseFallRisk: 'Low-Moderate',
    painScore: 3, painDate: '02/15/2026',
    substanceUse: 'Remote alcohol, currently in recovery',
  },
  careTeam: [
    { role: 'PCP',              name: 'Dr. Marcus Johnson, MD', organization: 'Hoback Health System',     phone: '(404) 555-0290', lastContact: '02/15/2026' },
    { role: 'Nephrologist',     name: 'Dr. Arjun Singh, MD',   organization: 'Emory Nephrology/Dialysis',phone: '(404) 555-0360', lastContact: '02/10/2026' },
    { role: 'Psychiatrist',     name: 'Dr. Tonya Barnes, MD',  organization: 'Grady Behavioral Health',  phone: '(404) 555-0472', lastContact: '01/20/2026' },
    { role: 'Care Coordinator', name: 'K. Johnson, LCSW',      organization: 'CareInMotion CM',      phone: '(404) 555-0500', lastContact: '02/16/2026' },
  ],
  outreachContext: {
    outreachType: 'Post-Discharge TCC',
    urgencyScore: 95,
    attempts: 0,
    maxAttempts: 3,
    preferredChannel: 'Phone',
    dueDate: '02/22/2026',
  },
  adlStatus: { 'Bathing': 'Independent', 'Dressing': 'Independent', 'Toileting': 'Independent', 'Transferring': 'Independent', 'Feeding': 'Independent', 'Medication Management': 'Assisted', 'Meal Preparation': 'Independent' },
  safetyAnswers: { 0: null, 1: null, 2: null, 3: null, 4: null },
  healthLiteracy: { 0: true, 1: true, 2: false, 3: true, 4: false },
  cmEligibilityTriggers: ['Multiple chronic conditions (2+)', 'High-risk HCC RAF ≥ 2.0', 'Recent inpatient admission', 'Mental health or substance use diagnosis', 'Non-adherent to medications (PDC < 80%)'],
  memberStatedGoals: 'I need to stay on my dialysis schedule. I want to manage my moods better and stay out of the hospital.',
  barriersSelected: ['Medication complexity', 'Mental health barriers', 'Transportation'],
};

/* ═══════════════════════════════════════════════════════════════
   PATIENT 5 — Linda Sue Chambers
   Breast Cancer (remission), Depression, Obesity — Tier 2
   ═══════════════════════════════════════════════════════════════ */
const lindaChambers: CMDemoPatient = {
  id: 'CM-005',
  demographics: {
    memberId: 'MC-50084712',
    firstName: 'Linda Sue',
    lastName: 'Chambers',
    dob: '11/30/1963',
    age: 62,
    sex: 'Female',
    language: 'English',
    interpreterNeeded: false,
    phone: '(713) 555-0362',
    address: '7720 Westheimer Rd, Unit 301',
    city: 'Houston',
    state: 'TX',
    zip: '77063',
    county: 'Harris',
    payer: 'Medicare',
    planName: 'Tri-City Health Plan - Medicare Advantage Plus',
    memberSince: '01/01/2022',
    pcp: 'Dr. Cynthia Hughes, MD',
    pcpPhone: '(713) 555-0440',
    pcpOrg: 'Houston Methodist Primary Care',
    emergencyContact: 'Michael Chambers (Husband)',
    emergencyPhone: '(713) 555-0363',
    emergencyRelationship: 'Spouse',
    advanceDirective: false,
  },
  riskProfile: { raf: 1.42, lace: 6, charlson: 3, tier: 'Tier 2', readmitRisk: 'Moderate' },
  conditions: [
    { icd10: 'Z85.3',  description: 'Breast Cancer, Personal History (Remission)', hcc: undefined, status: 'Active', onset: '2020', lastUpdated: '01/05/2026' },
    { icd10: 'F32.9',  description: 'Major Depressive Disorder',                   hcc: 59,        status: 'Active', onset: '2021', lastUpdated: '12/15/2025' },
    { icd10: 'E66.01', description: 'Morbid (Severe) Obesity',                    hcc: 22,        status: 'Active', onset: '2018', lastUpdated: '01/05/2026' },
    { icd10: 'I10',    description: 'Essential Hypertension',                     hcc: undefined, status: 'Active', onset: '2019', lastUpdated: '01/05/2026' },
  ],
  medications: [
    { name: 'Tamoxifen 20mg',     dose: '20mg',    frequency: 'Once daily', prescriber: 'Dr. Pham',  pdc: 94, adherent: true,  lastFilled: '02/01/2026' },
    { name: 'Sertraline 100mg',   dose: '100mg',   frequency: 'Once daily', prescriber: 'Dr. Hughes',pdc: 76, adherent: false, lastFilled: '01/15/2026', barriers: 'Side effects (weight gain concern)' },
    { name: 'Lisinopril 20mg',    dose: '20mg',    frequency: 'Once daily', prescriber: 'Dr. Hughes',pdc: 89, adherent: true,  lastFilled: '02/05/2026' },
  ],
  allergies: [],
  qualityGaps: [
    { measure: 'Depression Follow-up (12-week)',         program: 'HEDIS', dueDate: '03/15/2026', daysLeft: 15, action: 'Schedule depression monitoring visit', status: 'Open' },
    { measure: 'Breast Cancer Surveillance Mammogram',   program: 'Stars', dueDate: '06/30/2026', daysLeft: 122, action: 'Order surveillance mammogram', status: 'Open' },
    { measure: 'Annual Wellness Visit',                  program: 'Stars', dueDate: '12/31/2026', daysLeft: 306, action: 'Schedule AWV', status: 'Open' },
    { measure: 'Colorectal Cancer Screening',            program: 'HEDIS', dueDate: '12/31/2026', daysLeft: 306, action: 'Order colonoscopy or FIT', status: 'Open' },
  ],
  utilizationEvents: [
    { date: '12/15/2025', type: 'Specialist', facility: 'Houston Methodist Cancer Center', disposition: 'Stable, annual follow-up', primaryDx: 'Breast cancer surveillance' },
    { date: '10/01/2025', type: 'PCP',        facility: 'Houston Methodist Primary Care',  disposition: 'Routine follow-up',       primaryDx: 'Depression, obesity management' },
  ],
  sdohScreening: [
    { domain: 'Food Security',        zCode: 'Z59.41', question: 'Adequate food access?',         response: 'Yes', acuity: 'None' },
    { domain: 'Housing Instability',  zCode: 'Z59.0',  question: 'Stable housing?',               response: 'Yes', acuity: 'None' },
    { domain: 'Transportation',       zCode: 'Z59.82', question: 'Transportation to appointments?',response: 'Yes', acuity: 'None' },
    { domain: 'Utilities',            zCode: 'Z59.1',  question: 'Difficulty paying utilities?',   response: 'No',  acuity: 'None' },
    { domain: 'Interpersonal Safety', zCode: 'Z69.11', question: 'Feel safe at home?',             response: 'Yes', acuity: 'None' },
  ],
  bhScores: {
    phq9Score: 13, phq9Date: '12/15/2025', phq9Severity: 'Moderate',
    gad7Score: 8,  gad7Date: '12/15/2025', gad7Severity: 'Mild',
    auditC: 1, auditCDate: '12/15/2025', auditCSeverity: 'Low Risk',
    morseScore: 10, morseFallRisk: 'Low',
    painScore: 2, painDate: '12/15/2025',
    substanceUse: 'Denied',
  },
  careTeam: [
    { role: 'PCP',              name: 'Dr. Cynthia Hughes, MD',  organization: 'Houston Methodist Primary Care',   phone: '(713) 555-0440', lastContact: '10/01/2025' },
    { role: 'Oncologist',       name: 'Dr. Linh Pham, MD',       organization: 'Houston Methodist Cancer Center',  phone: '(713) 555-0551', lastContact: '12/15/2025' },
    { role: 'Care Coordinator', name: 'M. Santos, CHW',           organization: 'CareInMotion CM',              phone: '(713) 555-0600', lastContact: '01/10/2026' },
  ],
  outreachContext: {
    outreachType: 'Care Gap Closure',
    urgencyScore: 55,
    attempts: 1,
    maxAttempts: 4,
    preferredChannel: 'Phone',
    dueDate: '03/15/2026',
    lastAttempt: '02/15/2026',
    lastOutcome: 'Reached — Engaged',
  },
  adlStatus: { 'Bathing': 'Independent', 'Dressing': 'Independent', 'Toileting': 'Independent', 'Transferring': 'Independent', 'Feeding': 'Independent', 'Medication Management': 'Independent', 'Meal Preparation': 'Independent' },
  safetyAnswers: { 0: false, 1: false, 2: true, 3: false, 4: false },
  healthLiteracy: { 0: true, 1: true, 2: true, 3: true, 4: true },
  cmEligibilityTriggers: ['Multiple chronic conditions (2+)', 'Mental health or substance use diagnosis', 'Active care gap closing within 30 days'],
  memberStatedGoals: 'I want to stay cancer-free and feel like myself again. The depression is hard. I want to lose weight and have more energy.',
  barriersSelected: ['Mental health barriers', 'Motivation / engagement'],
};

/* ═══════════════════════════════════════════════════════════════
   PATIENT 6 — Marcus DeShawn Williams
   Sickle Cell, Asthma, Anxiety — Tier 2, young adult complex
   ═══════════════════════════════════════════════════════════════ */
const marcusWilliams: CMDemoPatient = {
  id: 'CM-006',
  demographics: {
    memberId: 'MD-60047281',
    firstName: 'Marcus DeShawn',
    lastName: 'Williams',
    dob: '06/15/1995',
    age: 30,
    sex: 'Male',
    language: 'English',
    interpreterNeeded: false,
    phone: '(213) 555-0468',
    address: '3312 Crenshaw Blvd',
    city: 'Los Angeles',
    state: 'CA',
    zip: '90016',
    county: 'Los Angeles',
    payer: 'Medicaid',
    planName: 'Teton Health Plan - Medicaid Standard',
    memberSince: '08/01/2021',
    pcp: 'Dr. Angela Davis, MD',
    pcpPhone: '(213) 555-0520',
    pcpOrg: 'MLK Community Health Center',
    emergencyContact: 'Sandra Williams (Mother)',
    emergencyPhone: '(213) 555-0470',
    emergencyRelationship: 'Parent',
    advanceDirective: false,
  },
  riskProfile: { raf: 2.08, lace: 8, charlson: 2, tier: 'Tier 2', readmitRisk: 'Moderate', lastEdVisit: '01/22/2026' },
  conditions: [
    { icd10: 'D57.1', description: 'Sickle Cell Disease without Crisis',  hcc: 48, status: 'Active', onset: 'Birth', lastUpdated: '01/22/2026' },
    { icd10: 'J45.20',description: 'Mild Intermittent Asthma',            hcc: undefined, status: 'Active', onset: '2005', lastUpdated: '01/22/2026' },
    { icd10: 'F41.1', description: 'Generalized Anxiety Disorder',        hcc: 59, status: 'Active', onset: '2018', lastUpdated: '11/01/2025' },
    { icd10: 'M79.3', description: 'Chronic Pain',                        hcc: undefined, status: 'Active', onset: '2020', lastUpdated: '01/22/2026' },
  ],
  medications: [
    { name: 'Hydroxyurea 500mg',   dose: '500mg', frequency: 'Once daily',           prescriber: 'Dr. Thompson', pdc: 82, adherent: true,  lastFilled: '02/01/2026' },
    { name: 'Albuterol inhaler',   dose: '90mcg', frequency: 'As needed (PRN)',       prescriber: 'Dr. Davis',    pdc: 91, adherent: true,  lastFilled: '02/10/2026' },
    { name: 'Buspirone 15mg',      dose: '15mg',  frequency: 'Twice daily',           prescriber: 'Dr. Davis',    pdc: 63, adherent: false, lastFilled: '01/01/2026', barriers: 'Says "doesn\'t feel like it works"' },
    { name: 'Folic Acid 1mg',      dose: '1mg',   frequency: 'Once daily',            prescriber: 'Dr. Thompson', pdc: 88, adherent: true,  lastFilled: '02/01/2026' },
  ],
  allergies: [
    { allergen: 'NSAIDs', reaction: 'Worsens pain crisis', severity: 'Moderate', documentedDate: '2017' },
  ],
  qualityGaps: [
    { measure: 'Annual Sickle Cell Monitoring',     program: 'MSSP',  dueDate: '04/01/2026', daysLeft: 32,  action: 'CBC, LFTs, reticulocyte count', status: 'Open' },
    { measure: 'Asthma Medication Ratio',           program: 'HEDIS', dueDate: '03/15/2026', daysLeft: 15,  action: 'Controller med refill check', status: 'Open' },
    { measure: 'Follow-up After ED (7-day)',        program: 'HEDIS', dueDate: '01/29/2026', daysLeft: -29, action: 'Overdue — schedule PCP urgently', status: 'Open' },
  ],
  utilizationEvents: [
    { date: '01/22/2026', type: 'ED Visit',   facility: 'MLK Community Hospital', disposition: 'Discharged', primaryDx: 'Sickle cell vaso-occlusive crisis' },
    { date: '11/05/2025', type: 'ED Visit',   facility: 'MLK Community Hospital', disposition: 'Discharged', primaryDx: 'Asthma exacerbation' },
    { date: '08/19/2025', type: 'Inpatient',  facility: 'MLK Community Hospital', drg: '812 — Red Blood Cell Disorders', los: 4, disposition: 'Discharged Home', primaryDx: 'Sickle cell crisis with acute chest syndrome' },
  ],
  sdohScreening: [
    { domain: 'Food Security',        zCode: 'Z59.41', question: 'Adequate food access?',         response: 'Yes', acuity: 'Medium', notes: 'Limited income, relies on SNAP' },
    { domain: 'Housing Instability',  zCode: 'Z59.0',  question: 'Stable housing?',               response: 'Yes', acuity: 'None',   notes: 'Lives with mother' },
    { domain: 'Transportation',       zCode: 'Z59.82', question: 'Transportation to appointments?',response: 'No',  acuity: 'Medium', notes: 'Public transit only, pain limits mobility during crises' },
    { domain: 'Utilities',            zCode: 'Z59.1',  question: 'Difficulty paying utilities?',   response: 'No',  acuity: 'None' },
    { domain: 'Interpersonal Safety', zCode: 'Z69.11', question: 'Feel safe at home?',             response: 'Yes', acuity: 'None' },
  ],
  bhScores: {
    phq9Score: 8,  phq9Date: '11/01/2025', phq9Severity: 'Mild',
    gad7Score: 12, gad7Date: '11/01/2025', gad7Severity: 'Moderate',
    auditC: 2, auditCDate: '11/01/2025', auditCSeverity: 'Low Risk',
    morseScore: 20, morseFallRisk: 'Low',
    painScore: 7, painDate: '01/22/2026',
    substanceUse: 'Denied',
  },
  careTeam: [
    { role: 'PCP',              name: 'Dr. Angela Davis, MD',    organization: 'MLK Community HC',        phone: '(213) 555-0520', lastContact: '01/22/2026' },
    { role: 'Hematologist',     name: 'Dr. Jerome Thompson, MD', organization: 'USC Sickle Cell Program', phone: '(213) 555-0634', lastContact: '10/15/2025' },
    { role: 'Care Coordinator', name: 'A. Garcia, CHW',          organization: 'CareInMotion CM',     phone: '(213) 555-0700', lastContact: '01/25/2026' },
  ],
  outreachContext: {
    outreachType: 'Rising Risk',
    urgencyScore: 71,
    attempts: 1,
    maxAttempts: 4,
    preferredChannel: 'SMS',
    dueDate: '03/01/2026',
    lastAttempt: '02/05/2026',
    lastOutcome: 'Reached — Engaged',
  },
  adlStatus: { 'Bathing': 'Independent', 'Dressing': 'Independent', 'Toileting': 'Independent', 'Transferring': 'Independent', 'Feeding': 'Independent', 'Medication Management': 'Independent', 'Meal Preparation': 'Independent' },
  safetyAnswers: { 0: false, 1: false, 2: true, 3: false, 4: false },
  healthLiteracy: { 0: true, 1: true, 2: true, 3: true, 4: true },
  cmEligibilityTriggers: ['Multiple chronic conditions (2+)', 'High-risk HCC RAF ≥ 2.0', 'ED visit within 30 days', 'Mental health or substance use diagnosis', 'Complex social needs (SDoH acuity)'],
  memberStatedGoals: 'I want to have fewer pain crises and be able to work. I hate going to the ER. I want to manage my anxiety better.',
  barriersSelected: ['Transportation', 'Work / schedule conflicts', 'Anxiety about healthcare settings'],
};

/* ═══════════════════════════════════════════════════════════════
   PATIENT 7 — Dorothy Mae Henderson
   Dementia, Falls, Diabetes — Tier 3, Wellness outreach
   ═══════════════════════════════════════════════════════════════ */
const dorothyHenderson: CMDemoPatient = {
  id: 'CM-007',
  demographics: {
    memberId: 'MC-70091034',
    firstName: 'Dorothy Mae',
    lastName: 'Henderson',
    dob: '08/04/1942',
    age: 83,
    sex: 'Female',
    language: 'English',
    interpreterNeeded: false,
    phone: '(901) 555-0282',
    address: '408 Magnolia Lane',
    city: 'Memphis',
    state: 'TN',
    zip: '38103',
    county: 'Shelby',
    payer: 'Medicare',
    planName: 'Tri-City Health Plan - Medicare Advantage',
    memberSince: '01/01/2014',
    pcp: 'Dr. Sandra Brooks, MD',
    pcpPhone: '(901) 555-0350',
    pcpOrg: 'Regional One Health',
    emergencyContact: 'Thomas Henderson Jr. (Son)',
    emergencyPhone: '(901) 555-0284',
    emergencyRelationship: 'Child',
    medicalPowerOfAttorney: 'Thomas Henderson Jr.',
    advanceDirective: true,
  },
  riskProfile: { raf: 1.95, lace: 5, charlson: 5, tier: 'Tier 3', readmitRisk: 'Low' },
  conditions: [
    { icd10: 'F03.90', description: 'Unspecified Dementia without Behavioral Disturbance', hcc: 52, status: 'Active', onset: '2019', lastUpdated: '11/20/2025' },
    { icd10: 'E11.9',  description: 'Type 2 Diabetes Mellitus',                            hcc: 19, status: 'Active', onset: '2005', lastUpdated: '11/20/2025' },
    { icd10: 'W19.XXXA', description: 'Fall Risk — Multiple Falls History',                hcc: undefined, status: 'Active', onset: '2022', lastUpdated: '11/20/2025' },
    { icd10: 'I10',    description: 'Essential Hypertension',                              hcc: undefined, status: 'Active', onset: '2001', lastUpdated: '11/20/2025' },
    { icd10: 'M81.0',  description: 'Age-Related Osteoporosis',                            hcc: undefined, status: 'Active', onset: '2020', lastUpdated: '11/20/2025' },
  ],
  medications: [
    { name: 'Donepezil 10mg',    dose: '10mg',  frequency: 'Once daily at bedtime', prescriber: 'Dr. Brooks',   pdc: 88, adherent: true,  lastFilled: '02/01/2026' },
    { name: 'Glipizide 5mg',     dose: '5mg',   frequency: 'Once daily',            prescriber: 'Dr. Brooks',   pdc: 84, adherent: true,  lastFilled: '01/25/2026' },
    { name: 'Amlodipine 5mg',    dose: '5mg',   frequency: 'Once daily',            prescriber: 'Dr. Brooks',   pdc: 91, adherent: true,  lastFilled: '02/05/2026' },
    { name: 'Calcium + Vit D',   dose: '600mg/400IU', frequency: 'Twice daily',    prescriber: 'Dr. Brooks',   pdc: 79, adherent: false, lastFilled: '01/10/2026', barriers: 'Son manages medications, occasional lapses' },
  ],
  allergies: [
    { allergen: 'Codeine', reaction: 'Confusion, falls', severity: 'Severe', documentedDate: '2022' },
  ],
  qualityGaps: [
    { measure: 'Annual Wellness Visit',              program: 'Stars', dueDate: '05/01/2026', daysLeft: 62, action: 'Schedule AWV with Dr. Brooks', status: 'Open' },
    { measure: 'HbA1c Control',                      program: 'Stars', dueDate: '06/30/2026', daysLeft: 122, action: 'Order HbA1c lab', status: 'Open' },
    { measure: 'Fall Risk Assessment',               program: 'HEDIS', dueDate: '03/31/2026', daysLeft: 31, action: 'Morse fall risk assessment', status: 'Pending' },
    { measure: 'Osteoporosis Pharmacotherapy',       program: 'HEDIS', dueDate: '12/31/2026', daysLeft: 306, action: 'Review bone density treatment', status: 'Open' },
  ],
  utilizationEvents: [
    { date: '11/20/2025', type: 'PCP',        facility: 'Regional One Health',  disposition: 'Routine follow-up', primaryDx: 'Dementia monitoring, diabetes, fall prevention' },
    { date: '07/14/2025', type: 'ED Visit',   facility: 'Regional One Hospital',disposition: 'Discharged Home',   primaryDx: 'Fall — no fracture, contusion' },
    { date: '02/20/2025', type: 'PCP',        facility: 'Regional One Health',  disposition: 'Annual wellness visit', primaryDx: 'AWV completed' },
  ],
  sdohScreening: [
    { domain: 'Food Security',        zCode: 'Z59.41', question: 'Adequate food access?',         response: 'Yes', acuity: 'Low', notes: 'Son brings meals 3x/week, Meals on Wheels other days' },
    { domain: 'Housing Instability',  zCode: 'Z59.0',  question: 'Stable housing?',               response: 'Yes', acuity: 'None' },
    { domain: 'Transportation',       zCode: 'Z59.82', question: 'Transportation to appointments?',response: 'Yes', acuity: 'None', notes: 'Son drives' },
    { domain: 'Utilities',            zCode: 'Z59.1',  question: 'Difficulty paying utilities?',   response: 'No',  acuity: 'None' },
    { domain: 'Interpersonal Safety', zCode: 'Z69.11', question: 'Feel safe at home?',             response: 'Yes', acuity: 'None' },
  ],
  bhScores: {
    phq9Score: 5,  phq9Date: '11/20/2025', phq9Severity: 'Mild',
    gad7Score: 3,  gad7Date: '11/20/2025', gad7Severity: 'Minimal',
    auditC: 0, auditCDate: '11/20/2025', auditCSeverity: 'Low Risk',
    morseScore: 55, morseFallRisk: 'High',
    painScore: 2, painDate: '11/20/2025',
    substanceUse: 'Denied',
  },
  careTeam: [
    { role: 'PCP',              name: 'Dr. Sandra Brooks, MD', organization: 'Regional One Health',       phone: '(901) 555-0350', lastContact: '11/20/2025' },
    { role: 'Neurologist',      name: 'Dr. William Grant, MD', organization: 'UT Health Memphis Neuro',   phone: '(901) 555-0466', lastContact: '09/10/2025' },
    { role: 'Care Coordinator', name: 'T. Nguyen, RN',         organization: 'CareInMotion CM',       phone: '(901) 555-0550', lastContact: '01/30/2026' },
    { role: 'Family Caregiver', name: 'Thomas Henderson Jr.', organization: 'Family',                     phone: '(901) 555-0284', lastContact: '02/01/2026' },
  ],
  outreachContext: {
    outreachType: 'Wellness Check',
    urgencyScore: 38,
    attempts: 0,
    maxAttempts: 3,
    preferredChannel: 'Phone',
    dueDate: '03/31/2026',
  },
  adlStatus: { 'Bathing': 'Assisted', 'Dressing': 'Assisted', 'Toileting': 'Independent', 'Transferring': 'Assisted', 'Feeding': 'Independent', 'Medication Management': 'Dependent', 'Meal Preparation': 'Dependent' },
  safetyAnswers: { 0: false, 1: false, 2: true, 3: false, 4: false },
  healthLiteracy: { 0: false, 1: false, 2: false, 3: false, 4: false },
  cmEligibilityTriggers: ['Multiple chronic conditions (2+)', 'Complex social needs (SDoH acuity)', 'AWV due', 'Patient-requested CM enrollment'],
  memberStatedGoals: 'I want to stay in my home. I don\'t want to fall again. My son helps me a lot.',
  barriersSelected: ['Cognitive impairment', 'Caregiver burden', 'Limited mobility'],
};

/* ═══════════════════════════════════════════════════════════════
   EXPORT
   ═══════════════════════════════════════════════════════════════ */
export const CM_DEMO_PATIENTS: CMDemoPatient[] = [
  mariaTorres,
  robertWashington,
  priyaPatel,
  jamesCooper,
  lindaChambers,
  marcusWilliams,
  dorothyHenderson,
];

export function getCMPatient(id: string): CMDemoPatient | undefined {
  return CM_DEMO_PATIENTS.find(p => p.id === id);
}

export function getInitials(patient: CMDemoPatient): string {
  const parts = patient.demographics.firstName.trim().split(' ');
  const last = patient.demographics.lastName;
  return (parts[0][0] + last[0]).toUpperCase();
}

export function getFullName(patient: CMDemoPatient): string {
  return `${patient.demographics.firstName} ${patient.demographics.lastName}`;
}
