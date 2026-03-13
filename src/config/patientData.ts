/* ═══════════════════════════════════════════════════════════════
   PATIENT DATA — 2,617 synthetic patients w/ full clinical profiles
   ═══════════════════════════════════════════════════════════════ */

export interface Allergy { allergen: string; severity: 'Severe'|'Moderate'|'Mild'; reaction: string; }
export interface Condition { name: string; status: 'Active'|'Resolved'|'Inactive'; onset: string; hcc?: string; }
export interface Medication { name: string; dose: string; frequency: string; prescriber: string; start: string; }
export interface Immunization { vaccine: string; date: string; site: string; status: 'Completed'|'Due'|'Overdue'; }
export interface LabResult { test: string; value: string; unit: string; range: string; flag: 'Normal'|'High'|'Low'|'Critical'; date: string; }
export interface Vital { type: string; value: string; unit: string; date: string; flag: 'Normal'|'Abnormal'; }
export interface HccCode { code: string; description: string; raf: number; status: 'Confirmed'|'Suspected'|'Historical'; source: string; }
export interface CareGap { measure: string; description: string; dueDate: string; status: 'Open'|'Closed'|'Pending'; priority: 'High'|'Medium'|'Low'; }
export interface QualityMeasure { measure: string; description: string; status: 'Met'|'Not Met'|'Excluded'; dueDate: string; }
export interface SdohScreening { domain: string; result: 'Positive'|'Negative'|'Not Screened'; date: string; intervention?: string; }
export interface Encounter { date: string; type: string; provider: string; facility: string; diagnosis: string; }
export interface EdIpVisit { date: string; type: 'ED'|'Inpatient'|'Observation'; facility: string; admitDx: string; dischargeDx: string; los: number; readmit: boolean; }
export interface ClaimSummary { period: string; totalClaims: number; totalPaid: string; inpatient: string; outpatient: string; pharmacy: string; professional: string; }
export interface ClaimLine { claimId: string; dos: string; type: string; provider: string; dx: string; cpt: string; billed: string; paid: string; status: 'Paid'|'Denied'|'Pending'; }
export interface CareTeamMember { role: string; name: string; phone: string; facility: string; since: string; }
export interface Assessment { type: string; date: string; score: string; risk: string; nextDue: string; }

export interface Patient {
  id: string; mrn: string; firstName: string; lastName: string; dob: string; age: number;
  gender: 'Male'|'Female'; phone: string; email: string; address: string; pcp: string;
  memberId: string;
  organizationId: 'medicaid'|'medicare'|'payer-all'|'acos'|'health-system'|'vancouver-health-authority';
  organizationName: string;
  lineOfBusiness: 'Medicaid'|'Medicare'|'Commercial'|'ACO'|'Health System'|'Regional Health Authority';
  pcpOrganization: string;
  city: string;
  state: string;
  nextAppointmentDate: string;
  outreachStatus: 'Not Started'|'Attempted'|'Reached'|'Scheduled'|'Completed';
  careManagementStatus: 'Not Enrolled'|'Enrolled'|'In Progress'|'Escalated'|'Closed';
  active: boolean;
  lastVisit: string; riskLevel: 'HIGH'|'MEDIUM'|'LOW'; raf: number; programs: string[];
  payer: string; allergies: Allergy[]; conditions: Condition[]; medications: Medication[];
  immunizations: Immunization[]; labs: LabResult[]; vitals: Vital[]; hccCodes: HccCode[];
  careGaps: CareGap[]; qualityMeasures: QualityMeasure[]; sdoh: SdohScreening[];
  encounters: Encounter[]; edIpVisits: EdIpVisit[]; claimsSummary: ClaimSummary[];
  claimLines: ClaimLine[]; careTeam: CareTeamMember[]; assessments: Assessment[];
}

/* ─── Seeded random ─── */
function sr(seed:number){let s=seed;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};}
function pk<T>(a:T[],r:()=>number):T{return a[Math.floor(r()*a.length)];}
function pkN<T>(a:T[],n:number,r:()=>number):T[]{const s=[...a].sort(()=>r()-0.5);return s.slice(0,Math.min(n,a.length));}
function ri(a:number,b:number,r:()=>number){return a+Math.floor(r()*(b-a+1));}
function dt(r:()=>number,y0:number,y1:number){const y=ri(y0,y1,r),m=ri(1,12,r),d=ri(1,28,r);return`${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1]} ${d<10?'0'+d:d}, ${y}`;}
function sd(r:()=>number,y0:number,y1:number){const y=ri(y0,y1,r),m=ri(1,12,r),d=ri(1,28,r);return`${String(m).padStart(2,'0')}/${String(d).padStart(2,'0')}/${y}`;}
function money(n:number){return'$'+n.toLocaleString();}

/* ─── Seed pools ─── */
const FM=['James','Robert','John','Michael','David','William','Richard','Joseph','Thomas','Christopher','Charles','Daniel','Matthew','Anthony','Mark','Donald','Steven','Andrew','Paul','Joshua','Kenneth','Kevin','Brian','George','Timothy','Ronald','Edward','Jason','Jeffrey','Ryan','Jacob','Nicholas','Gary','Eric','Jonathan','Stephen','Larry','Justin','Scott','Brandon','Benjamin','Samuel','Raymond','Gregory','Frank','Alexander','Patrick','Jack','Dennis','Jerry'];
const FF=['Mary','Patricia','Jennifer','Linda','Barbara','Elizabeth','Susan','Jessica','Sarah','Karen','Lisa','Nancy','Betty','Margaret','Sandra','Ashley','Dorothy','Kimberly','Emily','Donna','Michelle','Carol','Amanda','Melissa','Deborah','Stephanie','Rebecca','Sharon','Laura','Cynthia','Kathleen','Amy','Angela','Shirley','Anna','Brenda','Pamela','Emma','Nicole','Helen','Samantha','Katherine','Christine','Debra','Rachel','Carolyn','Janet','Catherine','Maria','Heather'];
const LN=['Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez','Hernandez','Lopez','Gonzalez','Wilson','Anderson','Thomas','Taylor','Moore','Jackson','Martin','Lee','Perez','Thompson','White','Harris','Sanchez','Clark','Ramirez','Lewis','Robinson','Walker','Young','Allen','King','Wright','Scott','Torres','Nguyen','Hill','Flores','Green','Adams','Nelson','Baker','Hall','Rivera','Campbell','Mitchell','Carter','Roberts','Phillips','Evans','Turner','Diaz','Parker','Cruz','Edwards','Collins','Reyes','Stewart','Morris','Morales','Murphy','Cook','Rogers','Gutierrez','Ortiz','Morgan','Cooper','Peterson','Bailey','Reed','Kelly','Howard','Ramos','Kim','Cox','Ward','Richardson','Watson','Brooks','Chavez','Wood','Bennett','Gray','Mendoza','Ruiz','Hughes','Price','Alvarez','Castillo','Sanders','Patel','Myers','Long','Ross','Foster','Jimenez','Powell'];
const ST=['Oak','Maple','Washington','Main','Cedar','Elm','Pine','Walnut','Birch','Willow','Lake','Park','Highland','Spring','Valley','Sunset','Ridge','Meadow','Forest','Hill'];
const CT=['Chicago, IL','Des Plaines, IL','Naperville, IL','Evanston, IL','Arlington Heights, IL','Schaumburg, IL','Joliet, IL','Aurora, IL','Elgin, IL','Oak Park, IL','Skokie, IL','Berwyn, IL','Tinley Park, IL','Orland Park, IL','Palatine, IL'];
const BC_CT=['Vancouver, BC','Richmond, BC','North Vancouver, BC','West Vancouver, BC','Squamish, BC','Sechelt, BC','Whistler, BC','Burnaby, BC','Surrey, BC','Delta, BC'];
const VHA_ORGS=['Vancouver General Hospital','Richmond Community Health','North Shore Health Network','Sea-to-Sky Regional Clinic','Sunshine Coast Health Centre'];
const PY=['Teton Health Plan - Medicaid','Tri-City Health Plan - Medicare','Alpine Health Plan - Commercial','Sandhill ACO','Hoback Health System','Vancouver Health Authority'];
const PG=['BHI','PCM','CCM','TCM','RPM','AWV'];
const DR=['Dr. William Thompson','Dr. Maria Santos','Dr. James Chen','Dr. Sarah Johnson','Dr. Robert Kim','Dr. Lisa Patel','Dr. Michael Brown','Dr. Jennifer Lee','Dr. David Martinez','Dr. Angela Davis','Dr. Thomas Wilson','Dr. Karen Taylor','Dr. Christopher Moore','Dr. Nancy Anderson','Dr. Daniel Garcia'];
const AL:[string,string,string][]=[['Penicillin','Severe','Anaphylaxis'],['ACE Inhibitors','Severe','Hyperkalemia'],['Sulfonamides','Moderate','Rash'],['Aspirin','Moderate','GI Bleeding'],['Codeine','Severe','Respiratory Depression'],['Latex','Moderate','Contact Dermatitis'],['Ibuprofen','Mild','Nausea'],['Metformin','Moderate','Lactic Acidosis'],['Statins','Mild','Myalgia'],['Amoxicillin','Severe','Urticaria'],['Lisinopril','Moderate','Angioedema'],['Morphine','Severe','Resp. Depression'],['Contrast Dye','Severe','Anaphylactoid'],['Erythromycin','Mild','GI Upset']];
const CN:[string,string?,number?][]=[['Essential Hypertension'],['Type 2 Diabetes with Complications','HCC 18',0.302],['Type 2 Diabetes without Complications'],['Hypothyroidism'],['Major Depressive Disorder','HCC 59',0.309],['CKD Stage 3','HCC 138',0.069],['CKD Stage 4','HCC 137',0.237],['Congestive Heart Failure','HCC 85',0.323],['Atrial Fibrillation','HCC 96',0.271],['COPD','HCC 111',0.335],['Chronic Pain Syndrome'],['Obesity'],['Osteoarthritis'],['GERD'],['Hyperlipidemia'],['Stroke/TIA History','HCC 100',0.230],['Peripheral Vascular Disease','HCC 108',0.288],['Rheumatoid Arthritis','HCC 40',0.337],['Breast Cancer History','HCC 12',0.146],['Anxiety Disorder'],['Bipolar Disorder','HCC 59',0.309],['Asthma'],['Sleep Apnea'],['Diabetic Neuropathy','HCC 18',0.302],['Chronic Liver Disease','HCC 34',0.363],['Dementia','HCC 52',0.395],['Iron Deficiency Anemia'],['Vitamin D Deficiency'],['Osteoporosis'],['Gout']];
const MD:[string,string,string][]=[['Lisinopril','10mg','Once daily'],['Metformin','500mg','Twice daily'],['Atorvastatin','40mg','Once at bedtime'],['Amlodipine','5mg','Once daily'],['Metoprolol','25mg','Twice daily'],['Omeprazole','20mg','Before breakfast'],['Levothyroxine','50mcg','Empty stomach AM'],['Aspirin','81mg','Once daily'],['Sertraline','50mg','Once daily'],['Gabapentin','300mg','Three times daily'],['Furosemide','40mg','Once daily'],['Warfarin','5mg','Once daily'],['Insulin Glargine','20 units','Bedtime'],['Albuterol','90mcg','As needed'],['Losartan','50mg','Once daily'],['Glipizide','5mg','Before breakfast'],['Carvedilol','12.5mg','Twice daily'],['Spironolactone','25mg','Once daily'],['Clopidogrel','75mg','Once daily'],['Duloxetine','60mg','Once daily']];
const VC:[string,string][]=[['Influenza (Flu)','IM Left Deltoid'],['COVID-19 Booster','IM Right Deltoid'],['Pneumococcal (PCV20)','IM Left Deltoid'],['Tdap','IM Right Deltoid'],['Shingrix (Zoster)','IM Left Deltoid'],['Hepatitis B','IM Right Deltoid']];
const LB:[string,string,string][]=[['HbA1c','%','4.0–5.6'],['Creatinine','mg/dL','0.6–1.2'],['eGFR','mL/min','≥60'],['LDL Cholesterol','mg/dL','<100'],['Total Cholesterol','mg/dL','<200'],['Triglycerides','mg/dL','<150'],['TSH','mIU/L','0.4–4.0'],['Potassium','mEq/L','3.5–5.0'],['Sodium','mEq/L','136–145'],['BUN','mg/dL','7–20'],['ALT','U/L','7–56'],['WBC','K/uL','4.5–11.0'],['Hemoglobin','g/dL','12.0–17.5'],['Platelets','K/uL','150–400'],['INR','ratio','0.8–1.2'],['Glucose (fasting)','mg/dL','70–100']];
const CG:[string,string][]=[['BCS','Breast Cancer Screening — Mammogram'],['COL','Colorectal Screening — Colonoscopy/FIT'],['CBP','Controlling Blood Pressure <140/90'],['CDC-A1c','Diabetes A1c Control <8.0%'],['CDC-Eye','Diabetic Retinal Eye Exam'],['MAD-DM','Med Adherence — Diabetes PDC≥80%'],['MAD-RAS','Med Adherence — RAS PDC≥80%'],['MAD-Statin','Med Adherence — Statin PDC≥80%'],['SPC','Statin Therapy — CV Disease'],['FUA','Follow-Up After ED Visit'],['AWV','Annual Wellness Visit'],['KED','Kidney Evaluation — eGFR + UACR'],['FMC','Mental Health Follow-Up 30-day']];
const SD=['Food Insecurity','Housing Instability','Transportation','Financial Strain','Social Isolation','Interpersonal Safety','Education/Literacy'];
const FC=['Northwestern Memorial','Rush University Medical Center','Advocate Christ Medical','Loyola University Medical','UChicago Medicine','Amita Health St. Alexius','Edward-Elmhurst Hospital','NorthShore University Health','Presence Saint Joseph'];
const AC=[312,630,847,708,773,224];
const BC_AC=[236,250,604,672,778];
const CURRENT_YEAR = 2026;

const ORG_DISTRIBUTION = [
  { id: 'medicaid', count: 240, organizationName: 'Teton Health Plan - Medicaid', lob: 'Medicaid', ageMin: 1, ageMax: 62, pcpOrgPrefix: 'Teton Community Health' },
  { id: 'medicare', count: 220, organizationName: 'Tri-City Health Plan - Medicare', lob: 'Medicare', ageMin: 65, ageMax: 95, pcpOrgPrefix: 'Tri-City Primary Care' },
  { id: 'payer-all', count: 200, organizationName: 'Alpine Health Plan', lob: 'Commercial', ageMin: 18, ageMax: 74, pcpOrgPrefix: 'Alpine Network Clinic' },
  { id: 'acos', count: 180, organizationName: 'Sandhill ACO', lob: 'ACO', ageMin: 28, ageMax: 86, pcpOrgPrefix: 'Sandhill ACO Network' },
  { id: 'health-system', count: 160, organizationName: 'Hoback Health System', lob: 'Health System', ageMin: 22, ageMax: 92, pcpOrgPrefix: 'Hoback Health System' },
  { id: 'vancouver-health-authority', count: 1617, organizationName: 'Vancouver Health Authority', lob: 'Regional Health Authority', ageMin: 0, ageMax: 98, pcpOrgPrefix: 'Vancouver Health Authority' },
] as const;

const ORG_BY_ID = Object.fromEntries(ORG_DISTRIBUTION.map((org) => [org.id, org])) as Record<typeof ORG_DISTRIBUTION[number]['id'], typeof ORG_DISTRIBUTION[number]>;

const ORG_ASSIGNMENTS: typeof ORG_DISTRIBUTION[number]['id'][] = (() => {
  const ids: typeof ORG_DISTRIBUTION[number]['id'][] = [];
  for (const org of ORG_DISTRIBUTION) {
    for (let i = 0; i < org.count; i += 1) ids.push(org.id);
  }
  const r = sr(20260307);
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(r() * (i + 1));
    const tmp = ids[i];
    ids[i] = ids[j];
    ids[j] = tmp;
  }
  return ids;
})();

function orgForIndex(index1: number) {
  const orgId = ORG_ASSIGNMENTS[index1 - 1] || ORG_DISTRIBUTION[ORG_DISTRIBUTION.length - 1].id;
  return ORG_BY_ID[orgId];
}

function riskForOrg(orgId: typeof ORG_DISTRIBUTION[number]['id'], r: () => number): Patient['riskLevel'] {
  const x = r();
  if (orgId === 'medicaid') return x < 0.22 ? 'HIGH' : x < 0.65 ? 'MEDIUM' : 'LOW';
  if (orgId === 'medicare') return x < 0.34 ? 'HIGH' : x < 0.78 ? 'MEDIUM' : 'LOW';
  if (orgId === 'payer-all') return x < 0.12 ? 'HIGH' : x < 0.50 ? 'MEDIUM' : 'LOW';
  if (orgId === 'acos') return x < 0.25 ? 'HIGH' : x < 0.70 ? 'MEDIUM' : 'LOW';
  if (orgId === 'vancouver-health-authority') return x < 0.21 ? 'HIGH' : x < 0.67 ? 'MEDIUM' : 'LOW';
  return x < 0.30 ? 'HIGH' : x < 0.75 ? 'MEDIUM' : 'LOW';
}

function bcPostalCode(r:()=>number){
  const first='V';
  const second=String(ri(1,9,r));
  const third=pk(['A','B','C','E','G','J','K','L','M','N','P','R','T','V','W','X','Y'],r);
  const fourth=String(ri(1,9,r));
  const fifth=pk(['A','B','C','E','G','H','J','K','L','M','N','P','R','S','T','V','W','X','Y','Z'],r);
  const sixth=String(ri(1,9,r));
  return`${first}${second}${third} ${fourth}${fifth}${sixth}`;
}

function gp(i:number):Patient{
  const r=sr(i*7919+31);
  const org = orgForIndex(i);
  const isVancouver = org.id === 'vancouver-health-authority';
  const g:Patient['gender']=r()>0.5?'Male':'Female';
  const fn=g==='Male'?pk(FM,r):pk(FF,r), ln=pk(LN,r);
  const age=ri(org.ageMin, org.ageMax, r);
  const by=CURRENT_YEAR-age, bm=ri(1,12,r), bd=ri(1,28,r);
  const dob=`${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][bm-1]} ${bd}, ${by}`;
  const ac=isVancouver?pk(BC_AC,r):pk(AC,r);
  const phone=`(${ac}) ${ri(200,999,r)}-${String(ri(1000,9999,r)).padStart(4,'0')}`;
  const email=`${fn.toLowerCase()[0]}${ln.toLowerCase()}@${pk(['gmail.com','aol.com','yahoo.com','outlook.com'],r)}`;
  const cityState = isVancouver ? pk(BC_CT,r) : pk(CT,r);
  const [city, state] = cityState.split(',').map((v) => v.trim());
  const addr=`${ri(100,9900,r)} ${pk(ST,r)} ${pk(['Drive','Street','Avenue','Lane','Court'],r)}, ${cityState} ${isVancouver ? bcPostalCode(r) : ri(60001,60699,r)}`;

  const rl = riskForOrg(org.id, r);
  const raf=rl==='HIGH'?+(1.4+r()*2.5).toFixed(2):rl==='MEDIUM'?+(0.8+r()*0.7).toFixed(2):+(0.3+r()*0.5).toFixed(2);
  const nc=rl==='HIGH'?ri(5,10,r):rl==='MEDIUM'?ri(3,6,r):ri(1,3,r);
  const nm=Math.max(2,nc+ri(0,4,r));
  const na=org.id==='medicaid' ? ri(1,5,r) : ri(0,4,r);
  const prg=pkN(PG,rl==='HIGH'?ri(2,4,r):rl==='MEDIUM'?ri(1,2,r):ri(0,1,r),r);

  const conds:Condition[]=pkN(CN,nc,r).map(c=>({
    name:(c[0] as string).trim(),
    status:r()>0.15?'Active':r()>0.5?'Resolved':'Inactive',
    onset:String(ri(2005,2024,r)),
    hcc:c[1] as string|undefined,
  }));

  const hccs:HccCode[]=conds.filter(c=>c.hcc).map(c=>{
    const src=CN.find(cc=>(cc[0] as string).trim()===c.name);
    return{code:c.hcc!,description:c.name,raf:(src?.[2] as number)||0,
      status:r()>0.3?'Confirmed':r()>0.5?'Suspected':'Historical',
      source:pk(['Claims','Chart Review','In-Home Assessment'],r)};
  });

  const allergies:Allergy[]=pkN(AL,na,r).map(a=>({allergen:a[0],severity:a[1] as Allergy['severity'],reaction:a[2]}));
  const medications:Medication[]=pkN(MD,nm,r).map(m=>({name:m[0],dose:m[1],frequency:m[2],prescriber:pk(DR,r),start:dt(r,2020,2025)}));
  const immunizations:Immunization[]=pkN(VC,ri(3,6,r),r).map(v=>({vaccine:v[0],date:dt(r,2022,2025),site:v[1],status:r()>0.3?'Completed':r()>0.5?'Due':'Overdue'}));

  const labs:LabResult[]=pkN(LB,ri(6,12,r),r).map(l=>{
    const ab=r()>0.6;
    let v:number;
    if(l[0]==='HbA1c')v=ab?+(7+r()*4).toFixed(1):+(4.5+r()*1.1).toFixed(1);
    else if(l[0]==='eGFR')v=ab?Math.floor(20+r()*35):Math.floor(60+r()*60);
    else if(l[0]==='LDL Cholesterol')v=ab?Math.floor(100+r()*100):Math.floor(50+r()*50);
    else if(l[0]==='Creatinine')v=ab?+(1.3+r()*2).toFixed(1):+(0.6+r()*0.6).toFixed(1);
    else v=+(50+r()*100).toFixed(l[1]==='%'?1:0);
    return{test:l[0],value:String(v),unit:l[1],range:l[2],
      flag:ab?(r()>0.7?'Critical':r()>0.5?'High':'Low'):'Normal',date:sd(r,2024,2025)};
  });

  const sys=ri(110,165,r),dia=ri(65,100,r),vd=sd(r,2025,2025);
  const vitals:Vital[]=[
    {type:'Blood Pressure',value:`${sys}/${dia}`,unit:'mmHg',date:vd,flag:sys>140||dia>90?'Abnormal':'Normal'},
    {type:'Heart Rate',value:String(ri(58,102,r)),unit:'bpm',date:vd,flag:'Normal'},
    {type:'Temperature',value:(97.5+r()*2).toFixed(1),unit:'°F',date:vd,flag:'Normal'},
    {type:'Respiratory Rate',value:String(ri(14,22,r)),unit:'/min',date:vd,flag:'Normal'},
    {type:'SpO2',value:String(ri(93,100,r)),unit:'%',date:vd,flag:r()>0.85?'Abnormal':'Normal'},
    {type:'Weight',value:String(ri(120,280,r)),unit:'lbs',date:vd,flag:'Normal'},
    {type:'BMI',value:(20+r()*18).toFixed(1),unit:'kg/m²',date:vd,flag:r()>0.5?'Abnormal':'Normal'},
  ];

  const careGaps:CareGap[]=pkN(CG,ri(1,6,r),r).map(c=>({
    measure:c[0],description:c[1],dueDate:dt(r,2025,2026),
    status:r()>0.4?'Open':r()>0.5?'Closed':'Pending',
    priority:r()>0.6?'High':r()>0.4?'Medium':'Low',
  }));

  const qualityMeasures:QualityMeasure[]=pkN(CG,ri(4,8,r),r).map(c=>({
    measure:c[0],description:c[1],
    status:r()>0.4?'Met':r()>0.3?'Not Met':'Excluded',
    dueDate:dt(r,2025,2025),
  }));

  const sdohPositiveBias = org.id === 'medicaid' ? 0.46 : org.id === 'health-system' ? 0.33 : 0.26;
  const sdoh:SdohScreening[]=SD.map(d=>({
    domain:d,result:r()>0.62?'Not Screened':r()>sdohPositiveBias?'Negative':'Positive',
    date:r()>0.6?'':sd(r,2024,2025),
    intervention:r()>0.7?pk(['CBO Referral','Care Navigator','Resource Guide','Benefits Enrollment'],r):undefined,
  }));

  const encounters:Encounter[]=Array.from({length:ri(3,10,r)},()=>({
    date:sd(r,2024,2025),type:pk(['Office Visit','Telehealth','Lab Visit','Specialist','Annual Wellness','Urgent Care'],r),
    provider:pk(DR,r),facility:pk(FC,r),diagnosis:conds.length>0?pk(conds,r).name:'Routine',
  }));

  const ne=((org.id==='health-system' || org.id==='vancouver-health-authority') && rl!=='LOW')
    ? (rl==='HIGH' ? ri(2,5,r) : ri(1,3,r))
    : (rl==='HIGH' ? ri(1,4,r) : rl==='MEDIUM' ? ri(0,2,r) : Math.floor(r()*0.4));
  const edIpVisits:EdIpVisit[]=Array.from({length:ne},()=>{
    const t=pk(['ED','Inpatient','Observation'] as const,r);
    return{date:sd(r,2024,2025),type:t,facility:pk(FC,r),
      admitDx:conds.length>0?pk(conds,r).name:'Chest Pain',
      dischargeDx:conds.length>0?pk(conds,r).name:'Stabilized',
      los:t==='ED'?0:ri(1,8,r),readmit:r()>0.8};
  });

  const tc=ri(4000,120000,r);
  const claimsSummary:ClaimSummary[]=[
    {period:'Last 12 Months',totalClaims:ri(8,50,r),totalPaid:money(tc),inpatient:money(Math.floor(tc*(.3+r()*.2))),outpatient:money(Math.floor(tc*(.12+r()*.1))),pharmacy:money(Math.floor(tc*(.12+r()*.15))),professional:money(Math.floor(tc*(.08+r()*.1)))},
    {period:'Prior 12 Months',totalClaims:ri(6,40,r),totalPaid:money(Math.floor(tc*(.7+r()*.3))),inpatient:money(Math.floor(tc*(.2+r()*.2))),outpatient:money(Math.floor(tc*(.1+r()*.1))),pharmacy:money(Math.floor(tc*(.1+r()*.12))),professional:money(Math.floor(tc*(.06+r()*.08)))},
  ];

  const claimLines:ClaimLine[]=Array.from({length:ri(5,15,r)},(_,ci)=>({
    claimId:`CLM${String(i).padStart(4,'0')}${String(ci).padStart(3,'0')}`,
    dos:sd(r,2024,2025),type:pk(['Professional','Institutional','Pharmacy'],r),
    provider:pk(DR,r),dx:conds.length>0?(pk(conds,r).hcc||'Z00.00'):'Z00.00',
    cpt:String(ri(99201,99499,r)),billed:money(ri(50,2500,r)),paid:money(ri(30,1800,r)),
    status:r()>0.12?'Paid':r()>0.5?'Denied':'Pending',
  }));

  const careTeam:CareTeamMember[]=[
    {role:'PCP',name:pk(DR,r),phone:phone,facility:pk(FC,r),since:String(ri(2018,2023,r))},
    {role:'Care Manager',name:`${pk(FF,r)} ${pk(LN,r)}, RN`,phone:`(${pk(AC,r)}) ${ri(200,999,r)}-${ri(1000,9999,r)}`,facility:'CareInMotion',since:String(ri(2023,2025,r))},
    ...(rl!=='LOW'?[{role:'Specialist',name:pk(DR,r),phone:`(${pk(AC,r)}) ${ri(200,999,r)}-${ri(1000,9999,r)}`,facility:pk(FC,r),since:String(ri(2020,2024,r))}]:[]),
    ...(prg.includes('BHI')?[{role:'BH Specialist',name:`${pk(FF,r)} ${pk(LN,r)}, LCSW`,phone:`(${pk(AC,r)}) ${ri(200,999,r)}-${ri(1000,9999,r)}`,facility:'Behavioral Health Associates',since:String(ri(2023,2025,r))}]:[]),
    ...(prg.includes('RPM')?[{role:'RPM Coordinator',name:`${pk(FF,r)} ${pk(LN,r)}`,phone:`(${pk(AC,r)}) ${ri(200,999,r)}-${ri(1000,9999,r)}`,facility:'CareInMotion',since:'2024'}]:[]),
  ];

  const assessments:Assessment[]=[
    {type:'HRA — Health Risk Assessment',date:sd(r,2024,2025),score:String(ri(10,95,r)),risk:rl,nextDue:dt(r,2025,2026)},
    {type:'PHQ-9 — Depression',date:sd(r,2024,2025),score:String(ri(0,27,r)),risk:r()>0.5?'Moderate':'Minimal',nextDue:dt(r,2025,2026)},
    {type:'AUDIT-C — Alcohol',date:sd(r,2024,2025),score:String(ri(0,12,r)),risk:r()>0.8?'At-Risk':'Low Risk',nextDue:dt(r,2025,2026)},
    {type:'Fall Risk Assessment',date:sd(r,2024,2025),score:String(age>65?ri(4,12,r):ri(0,4,r)),risk:age>75&&r()>0.5?'High':'Low',nextDue:dt(r,2025,2026)},
  ];

  return{
    id:`P${String(i).padStart(6,'0')}`,mrn:`P5000${String(15000+i).padStart(5,'0')}`,
    firstName:fn,lastName:ln,dob,age,gender:g,phone,email,address:addr,pcp:pk(DR,r),
    memberId:isVancouver?`${ri(7000,9999,r)}-${ri(100,999,r)}-${ri(100,999,r)}`:`M${String(700000 + i).padStart(7,'0')}`,
    organizationId: org.id,
    organizationName: isVancouver ? pk(VHA_ORGS,r) : org.organizationName,
    lineOfBusiness: org.lob,
    pcpOrganization: isVancouver ? pk(VHA_ORGS,r) : org.pcpOrgPrefix,
    city,
    state,
    nextAppointmentDate: dt(r,2026,2026),
    outreachStatus: pk(['Not Started','Attempted','Reached','Scheduled','Completed'], r),
    careManagementStatus: pk(['Not Enrolled','Enrolled','In Progress','Escalated','Closed'], r),
    active: r() > 0.04,
    lastVisit:dt(r,2024,2025),riskLevel:rl,raf,programs:prg,payer:isVancouver ? 'Vancouver Health Authority' : org.id === 'payer-all' ? 'Alpine Health Plan - Commercial' : org.organizationName,
    allergies,conditions:conds,medications,immunizations,labs,vitals,hccCodes:hccs,
    careGaps,qualityMeasures,sdoh,encounters,edIpVisits,claimsSummary,claimLines,
    careTeam,assessments,
  };
}

export const PATIENTS:Patient[]=Array.from({length:2617},(_,i)=>gp(i+1));
export const PATIENT_COUNT = PATIENTS.length;
export const PATIENT_DISTRIBUTION_BY_ORGANIZATION = PATIENTS.reduce<Record<string, number>>((acc, patient) => {
  acc[patient.organizationName] = (acc[patient.organizationName] || 0) + 1;
  return acc;
}, {});

// Exported constants for cohort builder pickers
export const CONDITION_NAMES = CN.map(c => c[0] as string);
export const CARE_GAP_MEASURES = CG.map(c => ({ code: c[0] as string, label: c[1] as string }));
export const PAYER_NAMES = [...PY];
export const PROGRAM_NAMES = [...PG];
