import { COLORS } from './tokens';
import type { DrillDetail } from '@/types';

const M = ['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'];

/* helper to build a quick drill detail */
function d(title: string, subtitle: string, color: string, cards: {label:string;value:string;subtext?:string}[], headers: string[], rows: Record<string,string|number>[], insights: {type:'positive'|'negative'|'warning'|'neutral';text:string}[], chart?: DrillDetail['chart']): DrillDetail {
  return { title, subtitle, color, summaryCards: cards, breakdownTable: { headers, rows }, insights, chart };
}

/* ═══════════════════════════════════════════════════════════════
   QUALITY PROGRAMS — ALL PROGRAMS
   ═══════════════════════════════════════════════════════════════ */
const qp: Record<string, DrillDetail> = {
  'kpi-0': d('Programs Tracked — Detail', 'Overview of all quality programs in the portfolio', COLORS.blue,
    [{label:'Total Programs',value:'7'},{label:'CMS Programs',value:'4'},{label:'State Programs',value:'2'},{label:'Commercial',value:'1'}],
    ['Program','Type','Owner','Start Date','Cycle','Status'],
    [{Program:'Overall Star Rating',Type:'CMS',Owner:'Quality',  'Start Date':'Jan 2025',Cycle:'Annual',Status:'active'},{Program:'Part C Stars',Type:'CMS',Owner:'Quality','Start Date':'Jan 2025',Cycle:'Annual',Status:'active'},{Program:'Part D Stars',Type:'CMS',Owner:'Pharmacy','Start Date':'Jan 2025',Cycle:'Annual',Status:'active'},{Program:'HEDIS MY2025',Type:'NCQA',Owner:'Quality','Start Date':'Jan 2025',Cycle:'Annual',Status:'active'},{Program:'CAHPS Survey',Type:'CMS',Owner:'CX','Start Date':'Mar 2025',Cycle:'Annual',Status:'active'},{Program:'Medicaid P4P',Type:'State',Owner:'Quality','Start Date':'Jul 2025',Cycle:'State FY',Status:'active'},{Program:'Commercial Quality',Type:'Employer',Owner:'Account Mgmt','Start Date':'Jan 2025',Cycle:'Calendar',Status:'active'}],
    [{type:'positive',text:'All 7 programs active and on track for PY2025.'},{type:'neutral',text:'Medicaid P4P follows state fiscal year — mid-cycle reporting due Sep 2025.'}]),
  'kpi-1': d('Programs Above Target — Detail', '4 of 7 programs exceeding performance targets', COLORS.emerald,
    [{label:'Above Target',value:'4/7'},{label:'At Target',value:'1/7'},{label:'Below Target',value:'2/7'},{label:'Avg Surplus',value:'+2.4pp'}],
    ['Program','Score','Target','Surplus/Gap','Key Strength','Status'],
    [{Program:'CAHPS Survey',Score:'82.1%',Target:'80.0%','Surplus/Gap':'+2.1pp','Key Strength':'Getting Needed Care',Status:'exceeding'},{Program:'HEDIS Trending',Score:'+4.3pp',Target:'+3.0pp','Surplus/Gap':'+1.3pp','Key Strength':'Improvement velocity',Status:'exceeding'},{Program:'Member Complaints',Score:'1.2/1K',Target:'<1.5/1K','Surplus/Gap':'Met','Key Strength':'Resolution time',Status:'exceeding'},{Program:'Part C Stars',Score:'4.25★',Target:'4.0★','Surplus/Gap':'+0.25','Key Strength':'Staying Healthy',Status:'exceeding'}],
    [{type:'positive',text:'4 programs exceeding targets — strongest performance in plan history.'},{type:'neutral',text:'CAHPS and Part C showing sustained momentum.'}]),
  'kpi-2': d('Programs Below Target — Detail', '2 programs needing focused improvement', COLORS.amber,
    [{label:'Below Target',value:'2/7'},{label:'Biggest Gap',value:'HEDIS -1.6pp'},{label:'Revenue at Risk',value:'$10.4M'},{label:'Interventions',value:'6 active'}],
    ['Program','Score','Target','Gap','Root Cause','Intervention','Status'],
    [{Program:'HEDIS MY2025',Score:'78.4%',Target:'80.0%',Gap:'-1.6pp','Root Cause':'CBP & FUA measures','Intervention':'Gap closure campaigns',Status:'improving'},{Program:'HOS Survey',Score:'76.2%',Target:'78.0%',Gap:'-1.8pp','Root Cause':'Physical health composite','Intervention':'Chronic disease mgmt',Status:'at-risk'}],
    [{type:'warning',text:'HEDIS gap driven primarily by CBP (-8.6pp) and FUA (-7.2pp) measures.'},{type:'positive',text:'Both programs showing positive trajectory — gap narrowing quarter over quarter.'}]),
  'kpi-3': d('Average Performance — Detail', 'Composite performance score across all programs', COLORS.violet,
    [{label:'Avg Performance',value:'84.1%'},{label:'Median',value:'82.1%'},{label:'Range',value:'76-92%'},{label:'Std Dev',value:'4.8pp'}],
    ['Program','Score','Weight','Weighted Score','YoY Change','Rank'],
    [{Program:'Star Rating',Score:'80',Weight:'25%','Weighted Score':'20.0','YoY Change':'+3',Rank:'4th'},{Program:'HEDIS',Score:'78',Weight:'20%','Weighted Score':'15.6','YoY Change':'+4',Rank:'5th'},{Program:'CAHPS',Score:'82',Weight:'15%','Weighted Score':'12.3','YoY Change':'+2',Rank:'3rd'},{Program:'Complaints',Score:'91',Weight:'10%','Weighted Score':'9.1','YoY Change':'+4',Rank:'1st'},{Program:'HOS',Score:'76',Weight:'10%','Weighted Score':'7.6','YoY Change':'+1',Rank:'6th'},{Program:'Med Adherence',Score:'78',Weight:'10%','Weighted Score':'7.8','YoY Change':'+3',Rank:'4th'},{Program:'Medicaid P4P',Score:'84',Weight:'10%','Weighted Score':'8.4','YoY Change':'+2',Rank:'2nd'}],
    [{type:'positive',text:'Weighted average up 3.5pp from prior year 80.6%.'},{type:'neutral',text:'Complaints metric is strongest at 91% — best practices to be replicated.'}]),
  'chart-0': d('Program Performance vs Target — Breakdown', 'Detailed performance gap analysis by program', COLORS.blue,
    [{label:'Above Target',value:'4'},{label:'At Target',value:'1'},{label:'Below Target',value:'2'},{label:'Avg Gap',value:'+1.8pp'}],
    ['Program','Score','Target','Gap','Trajectory','Est. Close Date','Status'],
    [{Program:'Overall Star',Score:'80',Target:'85',Gap:'-5','Trajectory':'+2.5/yr','Est. Close Date':'Dec 2026',Status:'improving'},{Program:'Part C',Score:'85',Target:'85',Gap:'0','Trajectory':'Stable','Est. Close Date':'Met',Status:'on-track'},{Program:'Part D',Score:'80',Target:'82',Gap:'-2','Trajectory':'+2.5/yr','Est. Close Date':'Jun 2026',Status:'improving'},{Program:'HEDIS',Score:'78',Target:'80',Gap:'-2','Trajectory':'+4.3/yr','Est. Close Date':'Sep 2025',Status:'improving'},{Program:'CAHPS',Score:'82',Target:'80',Gap:'+2','Trajectory':'+1.5/yr','Est. Close Date':'Exceeded',Status:'exceeding'},{Program:'Complaints',Score:'91',Target:'85',Gap:'+6','Trajectory':'Stable','Est. Close Date':'Exceeded',Status:'exceeding'},{Program:'HOS',Score:'76',Target:'78',Gap:'-2','Trajectory':'+1/yr','Est. Close Date':'Mar 2027',Status:'at-risk'}],
    [{type:'positive',text:'HEDIS on fastest improvement trajectory at +4.3pp/yr — likely to hit target by Sep 2025.'},{type:'warning',text:'HOS improvement velocity slowest at +1/yr — may miss 2026 target.'}]),
  'chart-1': d('YoY Improvement Trends — Analysis', 'Year-over-year improvement velocity by program', COLORS.blue,
    [{label:'Best Improver',value:'HEDIS +6pp'},{label:'Slowest',value:'CAHPS +2pp'},{label:'3yr Avg Gain',value:'+3.2pp/yr'},{label:'Projected 2026',value:'87.4%'}],
    ['Program','2022','2023','2024','2025','3yr Δ','Velocity'],
    [{Program:'Stars',2022:'70',2023:'73',2024:'77',2025:'80','3yr Δ':'+10',Velocity:'+3.3/yr'},{Program:'HEDIS',2022:'72',2023:'74',2024:'76',2025:'78','3yr Δ':'+6',Velocity:'+2.0/yr'},{Program:'CAHPS',2022:'74',2023:'76',2024:'79',2025:'82','3yr Δ':'+8',Velocity:'+2.7/yr'}],
    [{type:'positive',text:'Stars showing accelerating improvement — 3pt gain in 2025 vs 4pt in prior 2 years combined.'},{type:'neutral',text:'HEDIS growth accelerated to +4.3pp in latest year, up from +2pp avg prior years.'}]),
  'table-0': d('Overall Star Rating — Program Detail', 'Full breakdown of CMS Star Rating program', COLORS.blue,
    [{label:'Rating',value:'4.0★'},{label:'Part C',value:'4.25★'},{label:'Part D',value:'4.0★'},{label:'QBP Impact',value:'$18.4M'}],
    ['Category','Current','Cut Point','Buffer','Weight','Weighted Score'],
    [{Category:'C01 — Staying Healthy',Current:'4.5★','Cut Point':'4.2',Buffer:'+0.3',Weight:'20%','Weighted Score':'0.90'},{Category:'C02 — Chronic',Current:'4.0★','Cut Point':'3.8',Buffer:'+0.2',Weight:'20%','Weighted Score':'0.80'},{Category:'C03 — Experience',Current:'3.75★','Cut Point':'3.7',Buffer:'+0.05',Weight:'15%','Weighted Score':'0.56'},{Category:'D01 — Drug Safety',Current:'4.5★','Cut Point':'4.0',Buffer:'+0.5',Weight:'15%','Weighted Score':'0.68'},{Category:'D02 — Adherence',Current:'3.75★','Cut Point':'3.6',Buffer:'+0.15',Weight:'15%','Weighted Score':'0.56'}],
    [{type:'positive',text:'First time achieving 4.0★ — unlocks full QBP tier at $18.4M.'},{type:'warning',text:'C03 and D02 within 0.15 of cut-point — at risk of regression.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   OVERALL STAR
   ═══════════════════════════════════════════════════════════════ */
const os: Record<string, DrillDetail> = {
  'kpi-0': d('Overall Star Rating — Full Detail', 'CMS composite rating methodology and scoring', COLORS.blue,
    [{label:'Overall',value:'4.0★'},{label:'5yr Gain',value:'+0.75★'},{label:'CMS Avg',value:'3.7★'},{label:'Above Avg By',value:'+0.3★'}],
    ['Year','Part C','Part D','Overall','Change','CMS Avg','Rank'],
    [{Year:'2021','Part C':'3.5','Part D':'3.0',Overall:'3.25',Change:'—','CMS Avg':'3.50',Rank:'Below Avg'},{Year:'2022','Part C':'3.5','Part D':'3.5',Overall:'3.50',Change:'+0.25','CMS Avg':'3.55',Rank:'At Avg'},{Year:'2023','Part C':'3.75','Part D':'3.5',Overall:'3.50',Change:'0.0','CMS Avg':'3.60',Rank:'Below Avg'},{Year:'2024','Part C':'4.0','Part D':'3.75',Overall:'3.75',Change:'+0.25','CMS Avg':'3.65',Rank:'Above Avg'},{Year:'2025','Part C':'4.25','Part D':'4.0',Overall:'4.0',Change:'+0.25','CMS Avg':'3.70',Rank:'Well Above'}],
    [{type:'positive',text:'Crossed 4.0★ threshold — 0.3 above national average for first time.'},{type:'neutral',text:'Consistent +0.15-0.25★ annual improvement over 5 years.'}]),
  'kpi-1': d('Categories at 4+ Stars — Detail', '4 of 6 categories achieving 4-star or higher', COLORS.emerald,
    [{label:'At 4+',value:'4/6'},{label:'At 4.5+',value:'2/6'},{label:'Below 4',value:'2/6'},{label:'Improvement Plan',value:'Active'}],
    ['Category','Rating','Prior Year','Change','4-Star Cut','Gap to 4','Status'],
    [{Category:'C01 — Staying Healthy',Rating:'4.5★','Prior Year':'4.0★',Change:'+0.5','4-Star Cut':'4.2',  'Gap to 4':'+0.3',Status:'above'},{Category:'C02 — Managing Chronic',Rating:'4.0★','Prior Year':'3.75★',Change:'+0.25','4-Star Cut':'3.8','Gap to 4':'+0.2',Status:'above'},{Category:'C03 — Member Experience',Rating:'3.75★','Prior Year':'3.5★',Change:'+0.25','4-Star Cut':'3.7','Gap to 4':'-0.25',Status:'at-risk'},{Category:'C04 — Complaints',Rating:'4.0★','Prior Year':'4.0★',Change:'0.0','4-Star Cut':'3.6','Gap to 4':'+0.4',Status:'above'},{Category:'D01 — Drug Safety',Rating:'4.5★','Prior Year':'4.25★',Change:'+0.25','4-Star Cut':'4.0','Gap to 4':'+0.5',Status:'above'},{Category:'D02 — Adherence',Rating:'3.75★','Prior Year':'3.5★',Change:'+0.25','4-Star Cut':'3.6','Gap to 4':'-0.25',Status:'at-risk'}],
    [{type:'positive',text:'C01 and D01 at 4.5★ — strongest categories.'},{type:'warning',text:'C03 and D02 below 4★ — targeted improvement plans active.'}]),
  'kpi-2': d('Cut-Point Buffer Analysis', 'Buffer between current scores and star-level cut-points', COLORS.violet,
    [{label:'Avg Buffer',value:'+0.12'},{label:'Min Buffer',value:'+0.05 (C03)'},{label:'Max Buffer',value:'+0.5 (D01)'},{label:'Risk of Drop',value:'2 categories'}],
    ['Category','Score','Cut Point (current)','Buffer','Cut Point (next)','Gap to Next','Risk'],
    [{Category:'C01',Score:'4.5','Cut Point (current)':'4.2',Buffer:'+0.3','Cut Point (next)':'4.6','Gap to Next':'-0.1',Risk:'low'},{Category:'C02',Score:'4.0','Cut Point (current)':'3.8',Buffer:'+0.2','Cut Point (next)':'4.2','Gap to Next':'-0.2',Risk:'medium'},{Category:'C03',Score:'3.75','Cut Point (current)':'3.7',Buffer:'+0.05','Cut Point (next)':'4.0','Gap to Next':'-0.25',Risk:'high'},{Category:'D01',Score:'4.5','Cut Point (current)':'4.0',Buffer:'+0.5','Cut Point (next)':'4.6','Gap to Next':'-0.1',Risk:'low'},{Category:'D02',Score:'3.75','Cut Point (current)':'3.6',Buffer:'+0.15','Cut Point (next)':'4.0','Gap to Next':'-0.25',Risk:'high'}],
    [{type:'warning',text:'C03 has only +0.05 buffer — any regression risks dropping a star level.'},{type:'neutral',text:'CMS cut-point methodology may shift in PY2026, impacting buffers.'}]),
  'kpi-3': d('QBP Tier Impact — Revenue Analysis', 'Quality Bonus Payment revenue by tier achievement', COLORS.emerald,
    [{label:'Total QBP',value:'$18.4M'},{label:'Tier Level',value:'4-Star'},{label:'Incremental',value:'+$6.2M vs 3.5★'},{label:'Max at 5★',value:'$32.0M'}],
    ['Tier','Star Level','QBP Amount','% of Max','Revenue Lift','Members Affected'],
    [{Tier:'Tier 1','Star Level':'3.0-3.5★','QBP Amount':'$12.2M','% of Max':'38%','Revenue Lift':'Baseline',  'Members Affected':'842K'},{Tier:'Tier 2','Star Level':'4.0-4.5★','QBP Amount':'$18.4M','% of Max':'58%','Revenue Lift':'+$6.2M','Members Affected':'842K'},{Tier:'Tier 3','Star Level':'4.5-5.0★','QBP Amount':'$32.0M','% of Max':'100%','Revenue Lift':'+$19.8M','Members Affected':'842K'}],
    [{type:'positive',text:'Achieving 4.0★ moved plan from Tier 1 to Tier 2 — $6.2M incremental QBP.'},{type:'neutral',text:'Path to Tier 3 (4.5★) would unlock additional $13.6M in QBP.'}]),
  'chart-0': d('Star Rating 5-Year Analysis', 'Detailed trajectory analysis with drivers', COLORS.blue,
    [{label:'5yr Gain',value:'+0.75★'},{label:'Avg Annual',value:'+0.15★'},{label:'Acceleration',value:'Yes'},{label:'Projected 2026',value:'4.25★'}],
    ['Year','Rating','Change','Primary Driver','Secondary Driver','Investment'],
    [{Year:'2021',Rating:'3.25',Change:'—','Primary Driver':'Baseline','Secondary Driver':'—',Investment:'$1.2M'},{Year:'2022',Rating:'3.50',Change:'+0.25','Primary Driver':'Part D MTM','Secondary Driver':'Drug Safety',Investment:'$1.8M'},{Year:'2023',Rating:'3.50',Change:'0.0','Primary Driver':'—','Secondary Driver':'Cut-point shift',Investment:'$2.4M'},{Year:'2024',Rating:'3.75',Change:'+0.25','Primary Driver':'HEDIS gains','Secondary Driver':'Analytics platform',Investment:'$3.2M'},{Year:'2025',Rating:'4.00',Change:'+0.25','Primary Driver':'Cross-domain','Secondary Driver':'CareIntelligence',Investment:'$4.2M'}],
    [{type:'positive',text:'Investment in quality infrastructure showing compounding returns.'},{type:'neutral',text:'2023 flat year due to CMS cut-point methodology change, not performance regression.'}]),
  'chart-1': d('Category Scores vs Cut-Points', 'Current year category performance detail', COLORS.blue,
    [{label:'Categories',value:'6'},{label:'Above Cut',value:'4'},{label:'Near Cut',value:'2'},{label:'Below Cut',value:'0'}],
    ['Category','Score','Target','Surplus','Weight','Contribution'],
    [{Category:'C01 Staying Healthy',Score:'90',Target:'84',Surplus:'+6',Weight:'20%',Contribution:'Exceeding'},{Category:'C02 Chronic',Score:'80',Target:'76',Surplus:'+4',Weight:'20%',Contribution:'Above'},{Category:'C03 Experience',Score:'75',Target:'74',Surplus:'+1',Weight:'15%',Contribution:'At-risk'},{Category:'C04 Complaints',Score:'80',Target:'72',Surplus:'+8',Weight:'15%',Contribution:'Exceeding'},{Category:'D01 Drug Safety',Score:'90',Target:'80',Surplus:'+10',Weight:'15%',Contribution:'Exceeding'},{Category:'D02 Adherence',Score:'75',Target:'72',Surplus:'+3',Weight:'15%',Contribution:'At-risk'}],
    [{type:'positive',text:'D01 Drug Safety showing strongest surplus at +10 points above target.'},{type:'warning',text:'C03 Experience only +1 above target — highest risk category.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   POPULATION HEALTH — CHRONIC DISEASE
   ═══════════════════════════════════════════════════════════════ */
const cd: Record<string, DrillDetail> = {
  'kpi-0': d('Chronic Disease Members — Detail', 'Members with 1+ chronic conditions by disease type', COLORS.rose,
    [{label:'Total Chronic',value:'412K'},{label:'% of Population',value:'48.9%'},{label:'Multi-Chronic (3+)',value:'142K'},{label:'Avg Conditions',value:'2.8'}],
    ['Condition','Prevalence','Members','Multi-Morbid %','Avg RAF','Annual Cost'],
    [{Condition:'Hypertension',Prevalence:'38%',Members:'160,400','Multi-Morbid %':'62%','Avg RAF':'1.12','Annual Cost':'$8,400'},{Condition:'Diabetes Type 2',Prevalence:'28%',Members:'118,200','Multi-Morbid %':'74%','Avg RAF':'1.34','Annual Cost':'$12,800'},{Condition:'Depression',Prevalence:'22%',Members:'92,800','Multi-Morbid %':'58%','Avg RAF':'1.08','Annual Cost':'$7,200'},{Condition:'Heart Failure',Prevalence:'14%',Members:'59,100','Multi-Morbid %':'82%','Avg RAF':'1.86','Annual Cost':'$22,400'},{Condition:'COPD',Prevalence:'12%',Members:'50,600','Multi-Morbid %':'71%','Avg RAF':'1.42','Annual Cost':'$14,600'},{Condition:'CKD Stage 3+',Prevalence:'11%',Members:'46,400','Multi-Morbid %':'78%','Avg RAF':'1.62','Annual Cost':'$18,200'}],
    [{type:'positive',text:'Multi-chronic identification improved 8% YoY — better documentation and coding.'},{type:'warning',text:'Heart Failure patients have highest multi-morbidity at 82% — complex care needs.'}]),
  'kpi-1': d('Avg Conditions per Member', 'Multi-morbidity distribution', COLORS.amber,
    [{label:'Avg Conditions',value:'2.8'},{label:'1 Condition',value:'168K'},{label:'2-3 Conditions',value:'142K'},{label:'4+ Conditions',value:'102K'}],
    ['Conditions','Members','% of Chronic','Avg RAF','Avg PMPM','Care Mgmt Enrolled'],
    [{Conditions:'1 Condition',Members:'168,000','% of Chronic':'40.8%','Avg RAF':'0.92','Avg PMPM':'$380','Care Mgmt Enrolled':'18%'},{Conditions:'2 Conditions',Members:'102,000','% of Chronic':'24.8%','Avg RAF':'1.24','Avg PMPM':'$620','Care Mgmt Enrolled':'42%'},{Conditions:'3 Conditions',Members:'82,000','% of Chronic':'19.9%','Avg RAF':'1.58','Avg PMPM':'$940','Care Mgmt Enrolled':'68%'},{Conditions:'4 Conditions',Members:'38,000','% of Chronic':'9.2%','Avg RAF':'2.04','Avg PMPM':'$1,480','Care Mgmt Enrolled':'84%'},{Conditions:'5+ Conditions',Members:'22,000','% of Chronic':'5.3%','Avg RAF':'2.68','Avg PMPM':'$2,840','Care Mgmt Enrolled':'92%'}],
    [{type:'warning',text:'5+ condition members represent 5.3% of chronic but drive 18% of total cost.'},{type:'positive',text:'Care management enrollment scales well with complexity — 92% at 5+ conditions.'}]),
  'kpi-2': d('Disease Control Rates', 'Clinical control measures across chronic conditions', COLORS.emerald,
    [{label:'Avg Control',value:'68.4%'},{label:'Best Controlled',value:'DM A1c (72.8%)'},{label:'Worst Controlled',value:'Depression (54.8%)'},{label:'Target',value:'75%'}],
    ['Condition','Control Metric','Rate','Target','Gap','Intervention'],
    [{Condition:'Diabetes',  'Control Metric':'A1c <8.0%',Rate:'72.8%',Target:'75%',Gap:'-2.2pp',Intervention:'Care coaching'},{Condition:'Hypertension','Control Metric':'BP <140/90',Rate:'61.4%',Target:'70%',Gap:'-8.6pp',Intervention:'Home monitoring'},{Condition:'Heart Failure','Control Metric':'30-day stable',Rate:'64.2%',Target:'70%',Gap:'-5.8pp',Intervention:'Telemonitoring'},{Condition:'COPD','Control Metric':'Exacerbation-free',Rate:'58.4%',Target:'65%',Gap:'-6.6pp',Intervention:'Pulm rehab'},{Condition:'Depression','Control Metric':'PHQ-9 <10',Rate:'54.8%',Target:'60%',Gap:'-5.2pp',Intervention:'BH integration'}],
    [{type:'negative',text:'Depression has lowest control rate at 54.8% — behavioral health access is key barrier.'},{type:'positive',text:'Diabetes control nearing target — pharmacy + care coaching combination effective.'}]),
  'kpi-3': d('ER Avoidance Rate', 'Avoidable ED visits prevented through chronic disease programs', COLORS.blue,
    [{label:'Avoidance Rate',value:'72.1%'},{label:'ED Visits Avoided',value:'14,200'},{label:'Cost Savings',value:'$28.4M'},{label:'Avg Cost/Visit',value:'$2,000'}],
    ['Program','Members','ED Avoided','Rate','Savings','Status'],
    [{Program:'CHF Telemonitoring',Members:'4,200',  'ED Avoided':'1,890',Rate:'78%',Savings:'$5.6M',Status:'exceeding'},{Program:'DM Care Coaching',Members:'8,400','ED Avoided':'3,024',Rate:'72%',Savings:'$9.1M',Status:'on-track'},{Program:'COPD Action Plans',Members:'3,800','ED Avoided':'1,520',Rate:'68%',Savings:'$4.6M',Status:'on-track'},{Program:'BH Crisis Line',Members:'6,200','ED Avoided':'2,480',Rate:'64%',Savings:'$5.0M',Status:'improving'},{Program:'Transition of Care',Members:'2,800','ED Avoided':'1,260',Rate:'82%',Savings:'$4.1M',Status:'exceeding'}],
    [{type:'positive',text:'CHF Telemonitoring and Transition of Care showing highest avoidance rates.'},{type:'neutral',text:'$28.4M in avoided ED costs exceeds program investment of $8.2M by 3.5x ROI.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   RISK — ADJUSTMENT
   ═══════════════════════════════════════════════════════════════ */
const ra: Record<string, DrillDetail> = {
  'kpi-0': d('RAF Score Breakdown', 'Risk Adjustment Factor by population segment', COLORS.rose,
    [{label:'Overall RAF',value:'1.24'},{label:'MA Average',value:'1.18'},{label:'D-SNP',value:'1.82'},{label:'Under-coded',value:'0.08'}],
    ['Segment','Members','Avg RAF','Prior RAF','Δ','Revenue Impact','Status'],
    [{'Segment':'MA <65',Members:'124K','Avg RAF':'0.87','Prior RAF':'0.84','Δ':'+0.03','Revenue Impact':'+$2.1M',Status:'on-track'},{'Segment':'MA 65-74',Members:'218K','Avg RAF':'1.12','Prior RAF':'1.08','Δ':'+0.04','Revenue Impact':'+$4.8M',Status:'on-track'},{'Segment':'MA 75-84',Members:'102K','Avg RAF':'1.48','Prior RAF':'1.41','Δ':'+0.07','Revenue Impact':'+$3.9M',Status:'on-track'},{'Segment':'MA 85+',Members:'36K','Avg RAF':'1.92','Prior RAF':'1.85','Δ':'+0.07','Revenue Impact':'+$1.4M',Status:'on-track'},{'Segment':'D-SNP',Members:'62K','Avg RAF':'1.82','Prior RAF':'1.74','Δ':'+0.08','Revenue Impact':'+$2.8M',Status:'exceeding'},{'Segment':'ESRD',Members:'8.4K','Avg RAF':'3.21','Prior RAF':'3.14','Δ':'+0.07','Revenue Impact':'+$0.3M',Status:'on-track'}],
    [{type:'positive',text:'RAF improvement of +0.06 translates to ~$15.3M incremental revenue.'},{type:'warning',text:'Under-coding estimate of 0.08 suggests $14.2M additional recovery opportunity.'}]),
  'kpi-1': d('Coding Accuracy Detail', 'HCC coding accuracy by provider and source', COLORS.emerald,
    [{label:'Overall Accuracy',value:'94.2%'},{label:'Chart Review',value:'96.8%'},{label:'Claims-based',value:'92.4%'},{label:'In-Home',value:'97.1%'}],
    ['Source','Submissions','Accurate','Accuracy','Error Type','Improvement'],
    [{Source:'Provider Claims',Submissions:'2.4M',Accurate:'2.22M',Accuracy:'92.4%','Error Type':'Under-coding','Improvement':'+2.1pp'},{Source:'Chart Review',Submissions:'142K',Accurate:'137K',Accuracy:'96.8%','Error Type':'Specificity','Improvement':'+1.4pp'},{Source:'In-Home Assessment',Submissions:'86K',Accurate:'84K',Accuracy:'97.1%','Error Type':'Missing Dx','Improvement':'+0.8pp'},{Source:'Retrospective',Submissions:'48K',Accurate:'45K',Accuracy:'94.2%','Error Type':'Code changes','Improvement':'+2.8pp'}],
    [{type:'positive',text:'In-Home Assessments achieving highest accuracy at 97.1%.'},{type:'neutral',text:'Provider claims-based coding improving but still lags other sources by 3-5pp.'}]),
  'kpi-2': d('Revenue Impact Analysis', 'Revenue recovered through risk adjustment activities', COLORS.blue,
    [{label:'Total Recovered',value:'$18.4M'},{label:'Chart Reviews',value:'$8.2M'},{label:'Provider Ed',value:'$2.6M'},{label:'In-Home',value:'$7.6M'}],
    ['Activity','Q1','Q2','Q3','Q4 (proj)','Total','YoY Change'],
    [{Activity:'In-Home Assessments',Q1:'$1.8M',Q2:'$2.1M',Q3:'$2.0M','Q4 (proj)':'$1.7M',Total:'$7.6M','YoY Change':'+22%'},{Activity:'Chart Review',Q1:'$1.6M',Q2:'$2.0M',Q3:'$2.4M','Q4 (proj)':'$2.2M',Total:'$8.2M','YoY Change':'+18%'},{Activity:'Provider Education',Q1:'$0.4M',Q2:'$0.6M',Q3:'$0.8M','Q4 (proj)':'$0.8M',Total:'$2.6M','YoY Change':'+34%'}],
    [{type:'positive',text:'Provider Education showing highest growth rate at +34% YoY.'},{type:'positive',text:'Total recovery on track to exceed $18.4M target.'}]),
  'kpi-3': d('Provider Compliance Rates', 'Provider risk adjustment documentation compliance', COLORS.violet,
    [{label:'Overall Compliance',value:'87.6%'},{label:'Top Decile',value:'96.2%'},{label:'Bottom Decile',value:'68.4%'},{label:'Non-Compliant',value:'42 providers'}],
    ['Provider Group','Providers','Compliance','Prior Year','Δ','Action','Status'],
    [{  'Provider Group':'Primary Care — Network A',Providers:'284',Compliance:'91.2%','Prior Year':'87.4%','Δ':'+3.8pp',Action:'Recognition',Status:'on-track'},{'Provider Group':'Primary Care — Network B',Providers:'198',Compliance:'84.6%','Prior Year':'80.2%','Δ':'+4.4pp',Action:'Ongoing coaching',Status:'improving'},{'Provider Group':'Cardiology',Providers:'86',Compliance:'92.8%','Prior Year':'90.1%','Δ':'+2.7pp',Action:'Recognition',Status:'exceeding'},{'Provider Group':'Endocrinology',Providers:'42',Compliance:'88.4%','Prior Year':'84.8%','Δ':'+3.6pp',Action:'EMR template',Status:'on-track'},{'Provider Group':'Behavioral Health',Providers:'124',Compliance:'72.4%','Prior Year':'68.2%','Δ':'+4.2pp',Action:'Training program',Status:'at-risk'}],
    [{type:'warning',text:'Behavioral Health compliance at 72.4% — lowest among all specialties.'},{type:'positive',text:'All provider groups showing positive trajectory — average improvement +3.7pp.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   CARE MANAGEMENT — COORDINATION
   ═══════════════════════════════════════════════════════════════ */
const cc: Record<string, DrillDetail> = {
  'kpi-0': d('Active Cases — Detail', 'Care coordination caseload by program and acuity', COLORS.blue,
    [{label:'Active Cases',value:'12,480'},{label:'High Acuity',value:'3,420'},{label:'Moderate',value:'5,860'},{label:'Low/Maint',value:'3,200'}],
    ['Program','Cases','Avg Duration','Staff Ratio','Engagement','Outcomes'],
    [{Program:'CHF Management',Cases:'3,240','Avg Duration':'56 days','Staff Ratio':'1:42',Engagement:'82%',Outcomes:'-28% readmit'},{Program:'Diabetes Mgmt',Cases:'4,180','Avg Duration':'38 days','Staff Ratio':'1:55',Engagement:'77%',Outcomes:'-22% readmit'},{Program:'Transition of Care',Cases:'2,810','Avg Duration':'14 days','Staff Ratio':'1:35',Engagement:'84%',Outcomes:'-31% readmit'},{Program:'BH Integration',Cases:'1,420','Avg Duration':'62 days','Staff Ratio':'1:30',Engagement:'68%',Outcomes:'-18% readmit'},{Program:'Complex Care',Cases:'830','Avg Duration':'120 days','Staff Ratio':'1:18',Engagement:'91%',Outcomes:'-34% readmit'}],
    [{type:'positive',text:'Complex Care program showing best outcomes (-34% readmit) with highest engagement (91%).'},{type:'warning',text:'BH Integration engagement at 68% — stigma and access barriers contributing.'}]),
  'kpi-1': d('Case Duration Analysis', 'Time to resolution by program and acuity', COLORS.emerald,
    [{label:'Avg Duration',value:'42 days'},{label:'Shortest',value:'ToC (14d)'},{label:'Longest',value:'Complex (120d)'},{label:'vs Prior',value:'-6 days'}],
    ['Acuity','Cases','Avg Days','Prior Year','Improvement','Target','Status'],
    [{Acuity:'Critical',Cases:'1,420','Avg Days':'84','Prior Year':'96',Improvement:'-12 days',Target:'90',Status:'exceeding'},{Acuity:'High',Cases:'3,240','Avg Days':'56','Prior Year':'62',Improvement:'-6 days',Target:'60',Status:'exceeding'},{Acuity:'Moderate',Cases:'4,860','Avg Days':'38','Prior Year':'42',Improvement:'-4 days',Target:'40',Status:'exceeding'},{Acuity:'Low/Maint.',Cases:'2,960','Avg Days':'18','Prior Year':'22',Improvement:'-4 days',Target:'20',Status:'exceeding'}],
    [{type:'positive',text:'All acuity levels beating duration targets — care pathways optimization working.'},{type:'positive',text:'Critical cases improved most (-12 days) — early intervention protocols effective.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   CONTRACT MANAGEMENT
   ═══════════════════════════════════════════════════════════════ */
const cm: Record<string, DrillDetail> = {
  'kpi-0': d('Total Contract Value — Breakdown', 'Contract portfolio by line of business', COLORS.emerald,
    [{label:'Total Value',value:'$412M'},{label:'Govt Programs',value:'$352M'},{label:'Commercial',value:'$62M'},{label:'Growth',value:'+6.2%'}],
    ['Contract','Value','% Portfolio','Growth','Term','Renewal Date','Status'],
    [{Contract:'MA Region 1 HMO',Value:'$124M','% Portfolio':'30.1%',Growth:'+4.2%',Term:'3yr','Renewal Date':'Dec 2026',Status:'active'},{Contract:'MA Region 2 PPO',Value:'$98M','% Portfolio':'23.8%',Growth:'+2.1%',Term:'3yr','Renewal Date':'Dec 2027',Status:'active'},{Contract:'Medicaid MCO',Value:'$87M','% Portfolio':'21.1%',Growth:'+3.5%',Term:'5yr','Renewal Date':'Jun 2028',Status:'active'},{Contract:'Commercial ASO',Value:'$62M','% Portfolio':'15.0%',Growth:'0.0%',Term:'1yr','Renewal Date':'Dec 2025',Status:'at-risk'},{Contract:'D-SNP',Value:'$41M','% Portfolio':'10.0%',Growth:'+6.9%',Term:'3yr','Renewal Date':'Dec 2026',Status:'active'}],
    [{type:'positive',text:'Portfolio grew 6.2% YoY — D-SNP showing strongest growth at 6.9%.'},{type:'warning',text:'Commercial ASO flat and renewal in Dec 2025 — retention risk.'}]),
  'kpi-1': d('Contract Performance Detail', 'Performance metrics by contract', COLORS.blue,
    [{label:'Avg Performance',value:'101.2%'},{label:'Exceeding',value:'3/5'},{label:'At Target',value:'1/5'},{label:'Below',value:'1/5'}],
    ['Contract','Performance','Star Rating','HEDIS','MLR','NPS','Status'],
    [{Contract:'MA R1 HMO',Performance:'103.2%','Star Rating':'4.25★',HEDIS:'80.2%',MLR:'83.1%',NPS:'52',Status:'exceeding'},{Contract:'MA R2 PPO',Performance:'97.8%','Star Rating':'3.75★',HEDIS:'75.4%',MLR:'87.0%',NPS:'41',Status:'at-risk'},{Contract:'Medicaid',Performance:'101.1%','Star Rating':'N/A',HEDIS:'81.4%',MLR:'85.1%',NPS:'44',Status:'exceeding'},{Contract:'Commercial ASO',Performance:'94.2%','Star Rating':'N/A',HEDIS:'N/A',MLR:'80.6%',NPS:'34',Status:'at-risk'},{Contract:'D-SNP',Performance:'108.4%','Star Rating':'4.25★',HEDIS:'84.2%',MLR:'85.4%',NPS:'48',Status:'exceeding'}],
    [{type:'positive',text:'D-SNP highest performer at 108.4% — integrated care model delivering.'},{type:'negative',text:'Commercial ASO at 94.2% — claims turnaround and client NPS need attention.'}]),
  'kpi-2': d('QBP Earned — Detail', 'Quality bonus payments by contract and tier', COLORS.emerald,
    [{label:'Total QBP',value:'$28.6M'},{label:'Max Available',value:'$36.2M'},{label:'Capture Rate',value:'79%'},{label:'vs Prior',value:'+$6.5M'}],
    ['Contract','Max QBP','Earned','Capture','Tier','Key Driver','Opportunity'],
    [{Contract:'MA R1',  'Max QBP':'$12.4M',Earned:'$8.4M',Capture:'67.7%',Tier:'4-Star','Key Driver':'HEDIS','Opportunity':'$4.0M'},{Contract:'MA R2','Max QBP':'$8.8M',Earned:'$5.2M',Capture:'59.1%',Tier:'3.5-Star','Key Driver':'Experience','Opportunity':'$3.6M'},{Contract:'Medicaid','Max QBP':'$9.2M',Earned:'$6.8M',Capture:'73.9%',Tier:'P4P-2','Key Driver':'Quality','Opportunity':'$2.4M'},{Contract:'D-SNP','Max QBP':'$3.8M',Earned:'$4.1M',Capture:'107.9%',Tier:'4-Star','Key Driver':'Risk Accuracy','Opportunity':'Exceeded'}],
    [{type:'positive',text:'D-SNP exceeding max QBP through performance sharing — model to replicate.'},{type:'warning',text:'MA R2 lowest capture at 59.1% — member experience scores limiting tier.'}]),
  'kpi-3': d('Revenue At Risk — Analysis', 'Contingent revenue tied to quality and performance', COLORS.amber,
    [{label:'Total At Risk',value:'$42M'},{label:'Expected Loss',value:'$6.8M'},{label:'Budget Buffer',value:'$8.0M'},{label:'Net Position',value:'+$1.2M'}],
    ['Category','Amount','Probability','Expected Loss','Mitigation','Owner','Status'],
    [{Category:'Star QBP',Amount:'$18.2M',Probability:'15%','Expected Loss':'$2.7M',Mitigation:'Quality plan',Owner:'Quality',Status:'on-track'},{Category:'HEDIS',Amount:'$10.4M',Probability:'25%','Expected Loss':'$2.6M',Mitigation:'Gap closure',Owner:'Quality',Status:'at-risk'},{Category:'Contract Penalties',Amount:'$5.8M',Probability:'10%','Expected Loss':'$0.6M',Mitigation:'SLA monitoring',Owner:'Ops',Status:'on-track'},{Category:'MLR Rebates',Amount:'$4.2M',Probability:'5%','Expected Loss':'$0.2M',Mitigation:'Cost mgmt',Owner:'Finance',Status:'low-risk'},{Category:'CMS Audit',Amount:'$3.4M',Probability:'20%','Expected Loss':'$0.7M',Mitigation:'Compliance review',Owner:'Compliance',Status:'at-risk'}],
    [{type:'warning',text:'HEDIS performance carries highest expected loss at $2.6M.'},{type:'positive',text:'Total expected loss ($6.8M) within budget contingency ($8.0M) — net positive.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   DATA QUALITY — COMPLETENESS
   ═══════════════════════════════════════════════════════════════ */
const dq: Record<string, DrillDetail> = {
  'kpi-0': d('Completeness Score — Domain Breakdown', 'Field-level completeness across all domains', COLORS.violet,
    [{label:'Overall',value:'94.2%'},{label:'Highest',value:'Demographics (98.4%)'},{label:'Lowest',value:'Provider Dir (86.2%)'},{label:'Trend',value:'+2.4pp YoY'}],
    ['Domain','Score','Critical Fields','Null Rate','Top Missing Field','Records','Status'],
    [{Domain:'Demographics',Score:'98.4%','Critical Fields':'99.2%','Null Rate':'1.6%','Top Missing Field':'Email',Records:'842K',Status:'passing'},{Domain:'Clinical Dx',Score:'95.1%','Critical Fields':'97.8%','Null Rate':'4.9%','Top Missing Field':'Onset Date',Records:'4.2M',Status:'passing'},{Domain:'Claims Prof',Score:'96.8%','Critical Fields':'99.1%','Null Rate':'3.2%','Top Missing Field':'Rendering NPI',Records:'12.4M',Status:'passing'},{Domain:'Claims Inst',Score:'95.2%','Critical Fields':'98.4%','Null Rate':'4.8%','Top Missing Field':'Admit Source',Records:'2.8M',Status:'passing'},{Domain:'Pharmacy',Score:'97.1%','Critical Fields':'98.8%','Null Rate':'2.9%','Top Missing Field':'Prescriber NPI',Records:'8.4M',Status:'passing'},{Domain:'Lab Results',Score:'88.4%','Critical Fields':'92.1%','Null Rate':'11.6%','Top Missing Field':'LOINC',Records:'4.8M',Status:'at-risk'},{Domain:'Provider Dir',Score:'86.2%','Critical Fields':'90.4%','Null Rate':'13.8%','Top Missing Field':'Specialty',Records:'48K',Status:'at-risk'}],
    [{type:'positive',text:'5 of 7 domains above 95% — governance thresholds exceeded.'},{type:'warning',text:'Lab Results and Provider Directory still below 90% — active remediation in progress.'}]),
  'kpi-1': d('Critical Fields Performance', 'High-priority field completeness detail', COLORS.emerald,
    [{label:'Critical Score',value:'98.1%'},{label:'Fields Tracked',value:'42'},{label:'Below Threshold',value:'3'},{label:'Governance',value:'97% min'}],
    ['Field','Domain','Completeness','Threshold','Gap','Impact','Status'],
    [{Field:'Member ID',Domain:'Demographics',Completeness:'100.0%',Threshold:'99.9%',Gap:'+0.1pp',Impact:'Critical',Status:'passing'},{Field:'DOB',Domain:'Demographics',Completeness:'99.8%',Threshold:'99.5%',Gap:'+0.3pp',Impact:'Critical',Status:'passing'},{Field:'ICD-10 Code',Domain:'Clinical',Completeness:'97.8%',Threshold:'97.0%',Gap:'+0.8pp',Impact:'High',Status:'passing'},{Field:'NPI',Domain:'Claims',Completeness:'96.4%',Threshold:'97.0%',Gap:'-0.6pp',Impact:'High',Status:'at-risk'},{Field:'LOINC Code',Domain:'Labs',Completeness:'92.1%',Threshold:'95.0%',Gap:'-2.9pp',Impact:'Medium',Status:'at-risk'}],
    [{type:'positive',text:'Core identity fields (Member ID, DOB) at near-100% completeness.'},{type:'warning',text:'NPI and LOINC below thresholds — vendor data quality issues being addressed.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   AI INSIGHTS
   ═══════════════════════════════════════════════════════════════ */
const ai: Record<string, DrillDetail> = {
  'kpi-0': d('AI Models in Production — Inventory', 'Full model lifecycle and performance tracking', COLORS.violet,
    [{label:'Production',value:'5'},{label:'Staging',value:'2'},{label:'Development',value:'3'},{label:'Total Pipeline',value:'10'}],
    ['Model','Stage','Accuracy','F1','AUC-ROC','Last Retrained','Owner','Status'],
    [{Model:'Readmission Predictor',Stage:'Production',Accuracy:'91.3%',F1:'0.87','AUC-ROC':'0.94','Last Retrained':'Dec 2025',Owner:'Data Science',Status:'active'},{Model:'HCC Suspect Engine',Stage:'Production',Accuracy:'88.7%',F1:'0.84','AUC-ROC':'0.91','Last Retrained':'Jan 2026',Owner:'Data Science',Status:'active'},{Model:'Care Gap Prioritizer',Stage:'Production',Accuracy:'92.1%',F1:'0.89','AUC-ROC':'0.95','Last Retrained':'Jan 2026',Owner:'Data Science',Status:'active'},{Model:'Member Churn',Stage:'Production',Accuracy:'85.2%',F1:'0.81','AUC-ROC':'0.88','Last Retrained':'Nov 2025',Owner:'Data Science',Status:'retraining'},{Model:'Cost Anomaly',Stage:'Production',Accuracy:'87.4%',F1:'0.83','AUC-ROC':'0.90','Last Retrained':'Dec 2025',Owner:'Data Science',Status:'active'},{Model:'Prior Auth Predictor',Stage:'Staging',Accuracy:'84.1%',F1:'0.79','AUC-ROC':'0.86','Last Retrained':'Jan 2026',Owner:'Data Science',Status:'testing'},{Model:'SDOH Risk Scorer',Stage:'Staging',Accuracy:'81.8%',F1:'0.76','AUC-ROC':'0.84','Last Retrained':'Jan 2026',Owner:'Data Science',Status:'testing'}],
    [{type:'positive',text:'Care Gap Prioritizer highest performing model — 0.95 AUC-ROC driving 34% gap closure rate.'},{type:'warning',text:'Member Churn model showing drift — retraining initiated with expanded feature set.'}]),
  'kpi-1': d('Prediction Volume — Detail', 'Daily prediction output by model and use case', COLORS.blue,
    [{label:'Total/Day',value:'48.2K'},{label:'Highest',value:'Care Gap (18.4K)'},{label:'Lowest',value:'Readmission (4.2K)'},{label:'Growth',value:'+26% YoY'}],
    ['Model','Predictions/Day','Acted On','Action Rate','Value/Prediction','Daily Value'],
    [{Model:'Care Gap Prioritizer','Predictions/Day':'18,400','Acted On':'6,256',  'Action Rate':'34%','Value/Prediction':'$42','Daily Value':'$262K'},{Model:'HCC Suspect',  'Predictions/Day':'12,800','Acted On':'4,480','Action Rate':'35%','Value/Prediction':'$180','Daily Value':'$806K'},{Model:'Member Churn','Predictions/Day':'8,400','Acted On':'1,680','Action Rate':'20%','Value/Prediction':'$1,200','Daily Value':'$2.0M'},{Model:'Cost Anomaly','Predictions/Day':'4,400','Acted On':'342','Action Rate':'7.8%','Value/Prediction':'$6,100','Daily Value':'$2.1M'},{Model:'Readmission','Predictions/Day':'4,200','Acted On':'1,260','Action Rate':'30%','Value/Prediction':'$3,400','Daily Value':'$4.3M'}],
    [{type:'positive',text:'Readmission predictions generating highest value per prediction at $3,400.'},{type:'neutral',text:'Cost Anomaly detector has low action rate (7.8%) but high value — false positives being reduced.'}]),
  'kpi-2': d('Model Accuracy Dashboard', 'Accuracy trends and drift monitoring', COLORS.emerald,
    [{label:'Avg Accuracy',value:'91.3%'},{label:'Governance Min',value:'85%'},{label:'Models Above',value:'4/5'},{label:'Drift Alerts',value:'1'}],
    ['Model','Current','30d Avg','90d Avg','Drift','Threshold','Status'],
    [{Model:'Readmission',Current:'91.3%','30d Avg':'91.1%','90d Avg':'91.0%',Drift:'Stable',Threshold:'85%',Status:'active'},{Model:'HCC Suspect',Current:'88.7%','30d Avg':'88.4%','90d Avg':'88.2%',Drift:'Stable',Threshold:'85%',Status:'active'},{Model:'Care Gap',Current:'92.1%','30d Avg':'92.0%','90d Avg':'91.8%',Drift:'Stable',Threshold:'85%',Status:'active'},{Model:'Churn',Current:'85.2%','30d Avg':'85.8%','90d Avg':'86.4%',Drift:'Declining',Threshold:'85%',Status:'retraining'},{Model:'Cost Anomaly',Current:'87.4%','30d Avg':'87.2%','90d Avg':'87.0%',Drift:'Stable',Threshold:'85%',Status:'active'}],
    [{type:'warning',text:'Churn model accuracy declining 0.2pp/week — retraining with updated features in progress.'},{type:'positive',text:'All other models showing stable or improving accuracy trends.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   SDOH — COVERAGE
   ═══════════════════════════════════════════════════════════════ */
const sdoh: Record<string, DrillDetail> = {
  'kpi-0': d('SDOH Screening Rate — Detail', 'Screening penetration by channel and program', COLORS.blue,
    [{label:'Screening Rate',value:'34.2%'},{label:'In-Person',value:'48%'},{label:'Phone',value:'32%'},{label:'Digital',value:'18%'}],
    ['Channel','Members Screened','Rate','Positive','Referred','Resolved','Status'],
    [{Channel:'Annual Wellness Visit',  'Members Screened':'48,000',Rate:'62%',Positive:'14,400',Referred:'12,200',Resolved:'8,400',Status:'exceeding'},{Channel:'Care Mgmt Intake','Members Screened':'28,000',Rate:'84%',Positive:'11,200',Referred:'9,800',Resolved:'6,200',Status:'exceeding'},{Channel:'Phone Outreach','Members Screened':'32,000',Rate:'24%',Positive:'12,800',Referred:'9,600',Resolved:'5,400',Status:'on-track'},{Channel:'Member Portal','Members Screened':'16,000',Rate:'12%',Positive:'4,800',Referred:'3,200',Resolved:'1,800',Status:'improving'}],
    [{type:'positive',text:'AWV-based screening achieving 62% capture rate — highest among channels.'},{type:'neutral',text:'Digital screening growing but low volume — consider gamification/incentives.'}]),
  'kpi-1': d('Members Screened — Breakdown', 'Demographic and geographic screening distribution', COLORS.violet,
    [{label:'Total Screened',value:'124K'},{label:'% of Population',value:'14.7%'},{label:'Dual Eligible',value:'42K (34%)'},{label:'Rural',value:'18K (15%)'}],
    ['Segment','Population','Screened','Rate','Positive Rate','Key Finding'],
    [{Segment:'Under 65',Population:'166K',Screened:'22K',Rate:'13.3%','Positive Rate':'38%','Key Finding':'Transportation'},{Segment:'65-74',Population:'318K',Screened:'48K',Rate:'15.1%','Positive Rate':'42%','Key Finding':'Social isolation'},{Segment:'75+',Population:'272K',Screened:'38K',Rate:'14.0%','Positive Rate':'52%','Key Finding':'Food insecurity'},{Segment:'Dual Eligible',Population:'62K',Screened:'42K',Rate:'67.7%','Positive Rate':'64%','Key Finding':'Multi-domain'}],
    [{type:'positive',text:'Dual eligible screening at 67.7% — integrated care model driving capture.'},{type:'warning',text:'75+ members have highest positive rate (52%) — age-related SDOH factors prevalent.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   OPERATIONS — DATA FEEDS & AUDIT
   ═══════════════════════════════════════════════════════════════ */
const ops: Record<string, DrillDetail> = {
  'kpi-0': d('Active Feeds — Inventory', 'Complete data feed inventory and operational status', COLORS.blue,
    [{label:'Active',value:'24'},{label:'Running',value:'21'},{label:'Delayed',value:'2'},{label:'Scheduled',value:'1'}],
    ['Feed','Type','Frequency','Source','Format','Volume/Day','Status'],
    [{Feed:'Claims 837P',Type:'Financial',Frequency:'Hourly',Source:'Claims System',Format:'X12',  'Volume/Day':'142K',Status:'running'},{Feed:'Claims 837I',Type:'Financial',Frequency:'Hourly',Source:'Claims System',Format:'X12','Volume/Day':'48K',Status:'running'},{Feed:'Eligibility 834',Type:'Enrollment',Frequency:'Daily',Source:'Enrollment',Format:'X12','Volume/Day':'28K',Status:'running'},{Feed:'Pharmacy NCPDP',Type:'Pharmacy',Frequency:'Hourly',Source:'PBM',Format:'NCPDP','Volume/Day':'87K',Status:'running'},{Feed:'Clinical ADT',Type:'Clinical',Frequency:'Real-time',Source:'HIE',Format:'HL7 v2','Volume/Day':'34K',Status:'running'},{Feed:'Lab Results',Type:'Clinical',Frequency:'4x/day',Source:'Quest/LabCorp',Format:'HL7 ORU','Volume/Day':'22K',Status:'delayed'},{Feed:'Provider Directory',Type:'Reference',Frequency:'Daily',Source:'Network Ops',Format:'CSV','Volume/Day':'2K',Status:'delayed'}],
    [{type:'positive',text:'21 of 24 feeds running normally — 99.7% operational uptime.'},{type:'warning',text:'Lab Results and Provider Directory feeds in delayed status — active monitoring.'}]),
  'kpi-1': d('Daily Volume Trends', 'Record ingestion volume by feed type', COLORS.navy,
    [{label:'Daily Volume',value:'4.2M'},{label:'Peak Day',value:'4.8M'},{label:'Avg Growth',value:'+10%/yr'},{label:'Storage',value:'2.4TB/mo'}],
    ['Feed Type','Daily Avg','Weekly Peak','Monthly Total','Growth','Storage/mo'],
    [{  'Feed Type':'Claims',  'Daily Avg':'190K','Weekly Peak':'240K','Monthly Total':'5.7M',Growth:'+8%','Storage/mo':'420GB'},{'Feed Type':'Eligibility','Daily Avg':'28K','Weekly Peak':'142K','Monthly Total':'840K',Growth:'+4%','Storage/mo':'84GB'},{'Feed Type':'Pharmacy','Daily Avg':'87K','Weekly Peak':'102K','Monthly Total':'2.6M',Growth:'+12%','Storage/mo':'310GB'},{'Feed Type':'Clinical','Daily Avg':'56K','Weekly Peak':'72K','Monthly Total':'1.7M',Growth:'+18%','Storage/mo':'680GB'},{'Feed Type':'Reference','Daily Avg':'2K','Weekly Peak':'2K','Monthly Total':'60K',Growth:'+2%','Storage/mo':'12GB'}],
    [{type:'positive',text:'Clinical feed growth highest at +18% — new HIE and FHIR integrations driving volume.'},{type:'neutral',text:'Total storage growing at ~2.4TB/month — capacity planning through Q4 2026.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   HEDIS MY2025
   ═══════════════════════════════════════════════════════════════ */
const hedis: Record<string, DrillDetail> = {
  'kpi-0': d('HEDIS Composite Rate — Detail', 'Performance across all 28 HEDIS measures', COLORS.emerald,
    [{label:'Composite',value:'78.4%'},{label:'At/Above 4★',value:'18/28'},{label:'Above NCQA 50th',value:'22/28'},{label:'Above 90th',value:'4/28'}],
    ['Measure','Domain','Rate','NCQA 50th','NCQA 75th','Star Level','Trend'],
    [{Measure:'BCS — Breast Cancer',Domain:'Prevention',Rate:'68.2%','NCQA 50th':'70.1%','NCQA 75th':'76.3%','Star Level':'3★',Trend:'improving'},{Measure:'COL — Colorectal',Domain:'Prevention',Rate:'89.1%','NCQA 50th':'72.4%','NCQA 75th':'80.2%','Star Level':'5★',Trend:'stable'},{Measure:'CBP — Blood Pressure',Domain:'Chronic',Rate:'61.4%','NCQA 50th':'64.8%','NCQA 75th':'72.1%','Star Level':'3★',Trend:'flat'},{Measure:'CDC — Diabetes A1c',Domain:'Chronic',Rate:'72.8%','NCQA 50th':'68.3%','NCQA 75th':'75.9%','Star Level':'4★',Trend:'improving'},{Measure:'MAD — Med Adherence',Domain:'Medication',Rate:'77.1%','NCQA 50th':'78.0%','NCQA 75th':'83.4%','Star Level':'3★',Trend:'improving'},{Measure:'FUA — ED Follow-Up',Domain:'Access',Rate:'52.8%','NCQA 50th':'58.2%','NCQA 75th':'66.4%','Star Level':'2★',Trend:'declining'},{Measure:'SPC — Statin Therapy',Domain:'Medication',Rate:'70.3%','NCQA 50th':'71.4%','NCQA 75th':'79.8%','Star Level':'3★',Trend:'improving'},{Measure:'FMC — MH Follow-Up',Domain:'Behavioral',Rate:'64.7%','NCQA 50th':'60.1%','NCQA 75th':'68.9%','Star Level':'4★',Trend:'stable'}],
    [{type:'positive',text:'COL at 5-Star (89.1%) — best practice replication for BCS is in progress.'},{type:'negative',text:'FUA declining to 2-Star — notification lag from ED facilities is root cause.'}]),
  'kpi-1': d('Measures at 4-Star — Detail', '18 measures achieving 4-star or above', COLORS.blue,
    [{label:'At 4★+',value:'18'},{label:'At 5★',value:'4'},{label:'Newly at 4★',value:'4'},{label:'Revenue Protected',value:'$14.2M'}],
    ['Measure','Rate','Star Level','Newly at 4★','Revenue Impact','Status'],
    [{Measure:'COL — Colorectal',Rate:'89.1%','Star Level':'5★','Newly at 4★':'No','Revenue Impact':'$1.8M',Status:'exceeding'},{Measure:'AWV — Annual Wellness',Rate:'91.2%','Star Level':'5★','Newly at 4★':'No','Revenue Impact':'$1.4M',Status:'exceeding'},{Measure:'CDC-A1c — Diabetes',Rate:'72.8%','Star Level':'4★','Newly at 4★':'Yes','Revenue Impact':'$2.1M',Status:'on-track'},{Measure:'FMC — MH Follow-Up',Rate:'64.7%','Star Level':'4★','Newly at 4★':'Yes','Revenue Impact':'$1.6M',Status:'on-track'}],
    [{type:'positive',text:'4 measures newly crossed 4-Star threshold this year — momentum is strong.'},{type:'neutral',text:'$14.2M in revenue directly tied to maintaining these 18 measures at 4★+.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   CARE GAPS
   ═══════════════════════════════════════════════════════════════ */
const cg: Record<string, DrillDetail> = {
  'kpi-0': d('Care Gaps — Full Inventory', 'Open gaps by measure and closure pipeline', COLORS.amber,
    [{label:'Total Open',value:'42.8K'},{label:'In Outreach',value:'28.4K'},{label:'Scheduled',value:'8,200'},{label:'Closed (MTD)',value:'2,800'}],
    ['Measure','Open Gaps','In Outreach','Scheduled','Closed (MTD)','Closure Rate','Revenue Impact'],
    [{Measure:'CBP — Blood Pressure','Open Gaps':'8,677','In Outreach':'6,400',Scheduled:'1,200','Closed (MTD)':'420','Closure Rate':'4.8%','Revenue Impact':'$3.2M'},{Measure:'SPC — Statin Therapy','Open Gaps':'4,811','In Outreach':'3,800',Scheduled:'890','Closed (MTD)':'380','Closure Rate':'7.9%','Revenue Impact':'$2.1M'},{Measure:'BCS — Breast Cancer','Open Gaps':'4,490','In Outreach':'3,200',Scheduled:'1,100','Closed (MTD)':'310','Closure Rate':'6.9%','Revenue Impact':'$1.8M'},{Measure:'MAD — Med Adherence','Open Gaps':'4,269','In Outreach':'3,400',Scheduled:'920','Closed (MTD)':'290','Closure Rate':'6.8%','Revenue Impact':'$1.6M'},{Measure:'FUA — ED Follow-Up','Open Gaps':'3,228','In Outreach':'2,100',Scheduled:'480','Closed (MTD)':'140','Closure Rate':'4.3%','Revenue Impact':'$1.4M'},{Measure:'CDC — Diabetes','Open Gaps':'3,120','In Outreach':'2,600',Scheduled:'720','Closed (MTD)':'260','Closure Rate':'8.3%','Revenue Impact':'$1.2M'}],
    [{type:'positive',text:'CDC (Diabetes) showing highest closure rate at 8.3% — care coaching effective.'},{type:'negative',text:'FUA closure rate lowest at 4.3% — scheduling barriers remain.'}]),
  'kpi-1': d('Gap Closure Rate — Trend', 'Monthly closure velocity and projections', COLORS.emerald,
    [{label:'Current Rate',value:'34.2%'},{label:'Prior Year',value:'28.1%'},{label:'Improvement',value:'+6.1pp'},{label:'Year-End Proj',value:'42.8%'}],
    ['Month','Gaps Open (Start)','Closed','New Gaps','Net Change','Cumulative Rate'],
    [{Month:'Jul','Gaps Open (Start)':'58,200',Closed:'2,100','New Gaps':'1,400','Net Change':'-700','Cumulative Rate':'3.6%'},{Month:'Aug','Gaps Open (Start)':'57,500',Closed:'2,400','New Gaps':'1,200','Net Change':'-1,200','Cumulative Rate':'7.7%'},{Month:'Sep','Gaps Open (Start)':'56,300',Closed:'2,800','New Gaps':'1,100','Net Change':'-1,700','Cumulative Rate':'12.5%'},{Month:'Oct','Gaps Open (Start)':'54,600',Closed:'3,200','New Gaps':'1,000','Net Change':'-2,200','Cumulative Rate':'18.0%'},{Month:'Nov','Gaps Open (Start)':'52,400',Closed:'3,600','New Gaps':'900','Net Change':'-2,700','Cumulative Rate':'24.2%'},{Month:'Dec','Gaps Open (Start)':'49,700',Closed:'3,400','New Gaps':'800','Net Change':'-2,600','Cumulative Rate':'29.4%'}],
    [{type:'positive',text:'Closure velocity accelerating — monthly closures increasing from 2,100 to 3,400.'},{type:'neutral',text:'New gap generation declining as preventive care engagement improves.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   OUTREACH
   ═══════════════════════════════════════════════════════════════ */
const out: Record<string, DrillDetail> = {
  'kpi-0': d('Active Campaigns — Detail', 'Campaign inventory and performance tracking', COLORS.violet,
    [{label:'Active',value:'14'},{label:'Gap Closure',value:'6'},{label:'Wellness',value:'4'},{label:'Engagement',value:'4'}],
    ['Campaign','Type','Target Pop','Contacted','Engaged','Conversion','ROI','Status'],
    [{Campaign:'BCS Gap Closure',Type:'HEDIS','Target Pop':'4,490',Contacted:'3,200',Engaged:'1,840',Conversion:'34.2%',ROI:'4.2x',Status:'active'},{Campaign:'CBP Gap Closure',Type:'HEDIS','Target Pop':'8,677',Contacted:'6,400',Engaged:'2,180',Conversion:'28.4%',ROI:'3.8x',Status:'active'},{Campaign:'Annual Wellness',Type:'Preventive','Target Pop':'42,000',Contacted:'28,400',Engaged:'14,200',Conversion:'50.0%',ROI:'5.1x',Status:'active'},{Campaign:'Med Adherence',Type:'Pharmacy','Target Pop':'4,269',Contacted:'3,400',Engaged:'1,620',Conversion:'47.6%',ROI:'6.2x',Status:'active'},{Campaign:'SDOH Screening',Type:'Social','Target Pop':'18,000',Contacted:'12,200',Engaged:'8,400',Conversion:'68.9%',ROI:'3.4x',Status:'exceeding'}],
    [{type:'positive',text:'SDOH Screening campaign achieving 68.9% conversion — highest across all campaigns.'},{type:'positive',text:'Med Adherence campaign showing best ROI at 6.2x — pharmacy partnership driving results.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   DISPARITY
   ═══════════════════════════════════════════════════════════════ */
const disp: Record<string, DrillDetail> = {
  'kpi-0': d('Max Disparity Gap — Analysis', 'Largest outcome disparity across all measures', COLORS.rose,
    [{label:'Largest Gap',value:'14.2pp'},{label:'Measure',value:'CBP'},{label:'Groups',value:'Asian vs Black'},{label:'Trend',value:'Narrowing'}],
    ['Measure','Highest Rate','Lowest Rate','Gap','5yr Trend','Intervention','Status'],
    [{Measure:'CBP Blood Pressure','Highest Rate':'Asian 72.1%','Lowest Rate':'Black 57.9%',Gap:'14.2pp','5yr Trend':'Narrowing (-2pp)','Intervention':'Community HTN Program',Status:'active'},{Measure:'BCS Breast Cancer','Highest Rate':'White 74.8%','Lowest Rate':'Hispanic 62.4%',Gap:'12.4pp','5yr Trend':'Narrowing (-1pp)','Intervention':'Mobile Mammo',Status:'active'},{Measure:'FUA ED Follow-Up','Highest Rate':'White 58.2%','Lowest Rate':'Black 46.8%',Gap:'11.4pp','5yr Trend':'Widening (+2pp)','Intervention':'Post-ED Outreach',Status:'at-risk'},{Measure:'CDC Diabetes','Highest Rate':'Asian 78.4%','Lowest Rate':'Black 69.8%',Gap:'8.6pp','5yr Trend':'Stable','Intervention':'Cultural DM Program',Status:'active'},{Measure:'MAD Med Adherence','Highest Rate':'White 80.2%','Lowest Rate':'Hispanic 73.4%',Gap:'6.8pp','5yr Trend':'Narrowing (-1pp)','Intervention':'Bilingual Pharmacy',Status:'active'}],
    [{type:'negative',text:'FUA disparity is widening — ED follow-up access differs significantly by race.'},{type:'positive',text:'CBP and BCS gaps narrowing with targeted community programs.'}]),
};

/* ═══════════════════════════════════════════════════════════════
   MASTER LOOKUP — NAV PAGE DRILL-THROUGH DATA
   ═══════════════════════════════════════════════════════════════ */
export const NAV_DRILL_DATA: Record<string, Record<string, DrillDetail>> = {
  // Quality Programs
  'all-programs': qp,
  'overall-star': os,
  'part-c-star': os,       // reuse overall star detail
  'part-d-star': os,
  'hedis-my2025': hedis,
  'hedis-trending': hedis,
  'cahps-survey': qp,      // reuse quality programs
  'member-complaints': qp,
  // Population Health
  'chronic-disease': cd,
  'cohorts': cd,
  // Risk
  'adjustment': ra,
  'stratification': ra,
  'care-gaps': cg,
  // Care Management
  'coordination': cc,
  'outreach': out,
  // Contract Management
  'contract-management': cm,
  // Data Quality
  'completeness': dq,
  'conformance': dq,
  'validity': dq,
  'timeliness': dq,
  'feed-scores': dq,
  // SDOH
  'coverage': sdoh,
  'hotspots': sdoh,
  'risk-concentration': sdoh,
  'disparity': disp,
  // Operations
  'data-feeds': ops,
  'audit': ops,
  // AI Insights
  'ai-insights': ai,
};
