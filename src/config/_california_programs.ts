import {
  Star, Gauge, MessageCircle, AlertTriangle, Target, CheckCircle2,
  DollarSign, Users, TrendingDown, Heart, Database, Signal, Brain,
  Clock, Activity, ShieldAlert, Stethoscope, FileText, BarChart3,
  Megaphone, MapPin, Eye, Flame, Focus, Scale, Cable,
  FileSearch, Sparkles, Layers, CircleDot, PieChart, Ruler,
  ShieldCheck, Timer, Percent, ArrowDownRight, ArrowUpRight,
  Zap, Settings, Clipboard, TrendingUp, UserCheck, Phone,
  HeartPulse, Building2, ScanLine, Wrench, Trophy,
  Network, Shield, Bot, Cpu, Calendar, ClipboardList, Pill,
} from 'lucide-react';
import { COLORS, CHART_COLORS } from './tokens';
import type { DashboardData } from '@/types';

const M12 = ['Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May','Jun'];

/* ═══════════════════════════════════════════════════════════════════
   CA MANAGED CARE PERFORMANCE (5)
   ═══════════════════════════════════════════════════════════════════ */

const caMcas: DashboardData = {
  greeting: 'MCAS Scorecard',
  subtitle: 'Managed Care Accountability Set — DHCS performance measures for CA Medi-Cal',
  kpis: [
    { label: 'MCAS Composite', value: '72.6', prev: '68.4', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Measures at MPL', value: '19', prev: '15', icon: CheckCircle2, trend: 'up', suffix: '/24', color: CHART_COLORS.chart1 },
    { label: 'Below MPL', value: '5', prev: '9', icon: AlertTriangle, trend: 'down', suffix: '/24', color: CHART_COLORS.chart5 },
    { label: 'Avg Percentile Rank', value: '64th', prev: '58th', icon: TrendingUp, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'MCAS Composite — Monthly Progression', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(67 + i * 0.5).toFixed(1), MPL: 70,
    })), areas: [{ key: 'MPL', color: CHART_COLORS.target, name: 'Min Performance Level' }, { key: 'Rate', color: CHART_COLORS.chart2, name: 'Current Rate' }] },
    { title: 'MCAS by Domain', type: 'bar', data: [
      { domain: 'Preventive', rate: 76, mpl: 70 }, { domain: 'Acute Care', rate: 71, mpl: 68 },
      { domain: 'Chronic Care', rate: 68, mpl: 66 }, { domain: 'BH Services', rate: 64, mpl: 62 },
      { domain: 'Maternity', rate: 78, mpl: 72 }, { domain: 'Access', rate: 74, mpl: 70 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'Current Rate' }] },
  ],
  table: { title: 'MCAS Measures Requiring Attention', headers: ['Measure', 'Rate', 'MPL', 'Gap', 'Trend', 'Status'], rows: [
    ['Prenatal Care in 1st Trimester', '74.2%', '72.0%', '+2.2pp', 'Improving', 'on-track'],
    ['Well-Child Visits (15–30 mo)', '62.8%', '65.0%', '-2.2pp', 'Improving', 'at-risk'],
    ['Cervical Cancer Screening', '58.4%', '60.0%', '-1.6pp', 'Flat', 'at-risk'],
    ['Controlling HbA1c >9%', '38.2%', '35.0%', '+3.2pp', 'Improving', 'on-track'],
    ['Follow-Up After MH Hospitalization (7d)', '48.6%', '50.0%', '-1.4pp', 'Declining', 'at-risk'],
    ['Immunizations — Combo 10', '40.1%', '38.0%', '+2.1pp', 'Improving', 'on-track'],
  ] },
};

const caMpla: DashboardData = {
  greeting: 'Min. Performance Levels (MPL)',
  subtitle: 'DHCS minimum performance level thresholds for Medi-Cal managed care plans',
  kpis: [
    { label: 'Measures at/Above MPL', value: '19', prev: '15', icon: CheckCircle2, trend: 'up', suffix: '/24', color: CHART_COLORS.chart1 },
    { label: 'Measures Below MPL', value: '5', prev: '9', icon: ShieldAlert, trend: 'down', suffix: '/24', color: CHART_COLORS.chart5 },
    { label: 'Avg MPL Buffer', value: '+3.4', prev: '+1.8', icon: Target, trend: 'up', suffix: 'pp', color: CHART_COLORS.chart1 },
    { label: 'CAP Required', value: '2', prev: '4', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'MPL Attainment — 4yr Trend', type: 'line', data: [
      { year: '2022', Met: 12, Total: 24 }, { year: '2023', Met: 14, Total: 24 },
      { year: '2024', Met: 15, Total: 24 }, { year: '2025', Met: 19, Total: 24 },
    ], lines: [{ key: 'Met', color: CHART_COLORS.chart1 }, { key: 'Total', color: CHART_COLORS.chart4 }] },
    { title: 'Distance from MPL by Measure', type: 'bar', data: [
      { measure: 'Prenatal', gap: 2.2 }, { measure: 'Well-Child', gap: -2.2 },
      { measure: 'Cervical Scr.', gap: -1.6 }, { measure: 'HbA1c', gap: 3.2 },
      { measure: 'MH Follow-Up', gap: -1.4 }, { measure: 'Combo 10', gap: 2.1 },
    ], bars: [{ key: 'gap', color: CHART_COLORS.chart2, name: 'Gap from MPL (pp)' }] },
  ],
  table: { title: 'Measures Below MPL — Corrective Action', headers: ['Measure', 'Rate', 'MPL', 'Gap', 'CAP Status', 'Due Date'], rows: [
    ['Well-Child 15–30 mo', '62.8%', '65.0%', '-2.2pp', 'Active', 'Mar 2026'],
    ['Cervical Cancer Screening', '58.4%', '60.0%', '-1.6pp', 'Active', 'Mar 2026'],
    ['FU After MH Hosp (7d)', '48.6%', '50.0%', '-1.4pp', 'Submitted', 'Feb 2026'],
    ['Chlamydia Screening', '52.1%', '54.0%', '-1.9pp', 'Submitted', 'Feb 2026'],
    ['Timeliness of Prenatal (HPL)', '81.4%', '85.0%', '-3.6pp', 'Drafting', 'Apr 2026'],
  ] },
};

const caAutoAssignment: DashboardData = {
  greeting: 'Auto-Assignment Scores',
  subtitle: 'DHCS auto-assignment quality scores — new member routing algorithm inputs',
  kpis: [
    { label: 'Auto-Assign Score', value: '82.4', prev: '78.1', icon: Star, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'State Rank', value: '4th', prev: '7th', icon: Trophy, trend: 'up', suffix: '/22', color: CHART_COLORS.chart1 },
    { label: 'New Members (Auto)', value: '8,420', prev: '7,140', icon: Users, trend: 'up', suffix: '/mo', color: CHART_COLORS.chart2 },
    { label: 'Retention Rate', value: '88.2', prev: '85.4', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Auto-Assignment Score — 12mo Trend', type: 'line', data: M12.map((m, i) => ({
      month: m, Score: +(77 + i * 0.5).toFixed(1), 'State Avg': +(74 + i * 0.3).toFixed(1),
    })), lines: [{ key: 'Score', color: CHART_COLORS.chart2 }, { key: 'State Avg', color: CHART_COLORS.chart4 }] },
    { title: 'Score Components', type: 'bar', data: [
      { component: 'Quality', score: 86 }, { component: 'Access', score: 82 },
      { component: 'Satisfaction', score: 78 }, { component: 'Network', score: 84 },
      { component: 'Continuity', score: 80 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart1, name: 'Score' }] },
  ],
  table: { title: 'Auto-Assignment Component Detail', headers: ['Component', 'Score', 'Weight', 'Weighted', 'State Avg', 'Rank'], rows: [
    ['Quality Measures', '86.2', '30%', '25.9', '78.4', '3rd'],
    ['Network Access', '84.1', '25%', '21.0', '80.2', '5th'],
    ['Member Satisfaction', '78.4', '20%', '15.7', '76.8', '6th'],
    ['Continuity of Care', '80.2', '15%', '12.0', '74.1', '4th'],
    ['Timely Access', '82.0', '10%', '8.2', '78.6', '4th'],
  ] },
};

const caDhcsDashboard: DashboardData = {
  greeting: 'DHCS Quality Dashboard',
  subtitle: 'California DHCS managed care quality dashboard — state reporting metrics',
  kpis: [
    { label: 'Overall Rating', value: 'Good', prev: 'Fair', icon: Star, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Domains Passing', value: '6', prev: '4', icon: CheckCircle2, trend: 'up', suffix: '/8', color: CHART_COLORS.chart1 },
    { label: 'DHCS Sanctions', value: '0', prev: '1', icon: ShieldCheck, trend: 'down', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Report Timeliness', value: '97.4', prev: '94.1', icon: Timer, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'DHCS Domain Scores — Current Year', type: 'bar', data: [
      { domain: 'Quality of Care', score: 78 }, { domain: 'Access', score: 82 },
      { domain: 'Utilization', score: 74 }, { domain: 'BH Services', score: 68 },
      { domain: 'Member Rights', score: 86 }, { domain: 'Grievances', score: 72 },
      { domain: 'Delegation', score: 80 }, { domain: 'Admin', score: 84 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Domain Score' }] },
    { title: 'DHCS Rating — 4yr Trend', type: 'line', data: [
      { year: '2022', Score: 64, Threshold: 70 }, { year: '2023', Score: 68, Threshold: 70 },
      { year: '2024', Score: 72, Threshold: 70 }, { year: '2025', Score: 78, Threshold: 70 },
    ], lines: [{ key: 'Score', color: CHART_COLORS.chart2 }, { key: 'Threshold', color: CHART_COLORS.chart4 }] },
  ],
  table: { title: 'DHCS Domain Performance', headers: ['Domain', 'Score', 'Threshold', 'Status', 'Prior Year', 'Change'], rows: [
    ['Quality of Care', '78.2', '70.0', 'Passing', '72.4', '+5.8'],
    ['Access & Availability', '82.1', '75.0', 'Passing', '78.2', '+3.9'],
    ['Utilization Management', '74.4', '70.0', 'Passing', '68.1', '+6.3'],
    ['Behavioral Health', '68.2', '70.0', 'Below', '62.4', '+5.8'],
    ['Member Rights & Protections', '86.4', '75.0', 'Passing', '84.1', '+2.3'],
    ['Grievance System', '72.1', '70.0', 'Passing', '66.8', '+5.3'],
    ['Delegation Oversight', '80.4', '72.0', 'Passing', '76.2', '+4.2'],
    ['Administrative Capacity', '84.2', '75.0', 'Passing', '80.8', '+3.4'],
  ] },
};

const caPlanComparison: DashboardData = {
  greeting: 'Plan-to-Plan Comparison',
  subtitle: 'Benchmarking vs other California Medi-Cal managed care plans',
  kpis: [
    { label: 'Statewide Rank', value: '4th', prev: '7th', icon: Trophy, trend: 'up', suffix: '/22', color: CHART_COLORS.chart1 },
    { label: 'Above State Avg', value: '18', prev: '14', icon: ArrowUpRight, trend: 'up', suffix: '/24', color: CHART_COLORS.chart1 },
    { label: 'Below State Avg', value: '6', prev: '10', icon: ArrowDownRight, trend: 'down', suffix: '/24', color: CHART_COLORS.chart4 },
    { label: 'Percentile Score', value: '76th', prev: '68th', icon: BarChart3, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Plan Ranking — Key Measures', type: 'bar', data: [
      { measure: 'Prenatal Care', rank: 3 }, { measure: 'Well-Child', rank: 8 },
      { measure: 'HbA1c Control', rank: 5 }, { measure: 'MH Follow-Up', rank: 12 },
      { measure: 'Cervical Scr.', rank: 6 }, { measure: 'Immunization', rank: 4 },
    ], bars: [{ key: 'rank', color: CHART_COLORS.chart2, name: 'Rank (of 22 plans)' }] },
    { title: 'Plan vs State Average — Trending', type: 'line', data: [
      { year: '2022', Plan: 66.2, 'State Avg': 68.4 }, { year: '2023', Plan: 68.8, 'State Avg': 69.1 },
      { year: '2024', Plan: 72.4, 'State Avg': 70.2 }, { year: '2025', Plan: 76.1, 'State Avg': 71.4 },
    ], lines: [{ key: 'Plan', color: CHART_COLORS.chart2 }, { key: 'State Avg', color: CHART_COLORS.chart4 }] },
  ],
  table: { title: 'Plan-to-Plan Comparison — Key Measures', headers: ['Measure', 'Our Rate', 'State Avg', 'Difference', 'Rank', 'Quartile'], rows: [
    ['Prenatal Care (1st Tri)', '74.2%', '70.1%', '+4.1pp', '3rd', 'Q1'],
    ['Well-Child 15–30 mo', '62.8%', '64.2%', '-1.4pp', '8th', 'Q2'],
    ['Controlling HbA1c >9%', '38.2%', '40.1%', '+1.9pp', '5th', 'Q1'],
    ['MH Follow-Up 7-Day', '48.6%', '52.4%', '-3.8pp', '12th', 'Q3'],
    ['Cervical Cancer Screening', '58.4%', '56.2%', '+2.2pp', '6th', 'Q2'],
    ['Combo 10 Immunization', '40.1%', '37.8%', '+2.3pp', '4th', 'Q1'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   CalAIM & QIP (5)
   ═══════════════════════════════════════════════════════════════════ */

const caEcm: DashboardData = {
  greeting: 'Enhanced Care Mgmt (ECM)',
  subtitle: 'CalAIM Enhanced Care Management enrollment, engagement, and outcomes',
  kpis: [
    { label: 'ECM Enrolled', value: '14,820', prev: '11,240', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Engagement Rate', value: '72.4', prev: '64.8', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'ED Reduction', value: '18.2', prev: '12.6', icon: TrendingDown, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Housing Placed', value: '842', prev: '614', icon: Building2, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
  ],
  charts: [
    { title: 'ECM Enrollment — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Enrolled: 10200 + i * 420, Target: 10000 + i * 500,
    })), areas: [{ key: 'Target', color: CHART_COLORS.target, name: 'Target' }, { key: 'Enrolled', color: CHART_COLORS.chart2, name: 'Enrolled' }] },
    { title: 'ECM Outcomes by Population', type: 'bar', data: [
      { pop: 'Homeless/At-Risk', reduction: 22 }, { pop: 'SMI/SED', reduction: 18 },
      { pop: 'SUD', reduction: 16 }, { pop: 'High Utilizer', reduction: 24 },
      { pop: 'Nursing Fac. Trans.', reduction: 14 },
    ], bars: [{ key: 'reduction', color: CHART_COLORS.chart1, name: 'ED Reduction %' }] },
  ],
  table: { title: 'ECM Population of Focus', headers: ['Population', 'Eligible', 'Enrolled', 'Engagement', 'ED Δ', 'Status'], rows: [
    ['Experiencing Homelessness', '4,280', '3,420 (79.9%)', '76.2%', '-22.4%', 'on-track'],
    ['Serious Mental Illness', '3,840', '2,880 (75.0%)', '68.4%', '-18.1%', 'improving'],
    ['Substance Use Disorder', '2,640', '1,820 (68.9%)', '62.1%', '-16.2%', 'improving'],
    ['High Utilizers (ED)', '2,180', '1,740 (79.8%)', '74.8%', '-24.6%', 'exceeding'],
    ['Nursing Facility Transition', '1,420', '980 (69.0%)', '71.4%', '-14.2%', 'on-track'],
    ['Children w/ Complex Needs', '1,860', '1,280 (68.8%)', '66.2%', '-12.8%', 'improving'],
  ] },
};

const caCommunitySupports: DashboardData = {
  greeting: 'Community Supports',
  subtitle: 'CalAIM Community Supports utilization — housing, meals, medically tailored services',
  kpis: [
    { label: 'Members Receiving CS', value: '22,480', prev: '16,200', icon: Heart, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Services Authorized', value: '48,240', prev: '34,800', icon: ClipboardList, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Housing Supports', value: '6,840', prev: '4,120', icon: Building2, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
    { label: 'Meals Delivered', value: '124K', prev: '86K', icon: HeartPulse, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Community Supports Utilization — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Members: 15000 + i * 680, Services: 32000 + i * 1480,
    })), areas: [{ key: 'Services', color: CHART_COLORS.target, name: 'Services' }, { key: 'Members', color: CHART_COLORS.chart3, name: 'Members' }] },
    { title: 'Supports by Category', type: 'bar', data: [
      { category: 'Housing Deposits', count: 6840 }, { category: 'Med. Tailored Meals', count: 8420 },
      { category: 'Sobering Centers', count: 2180 }, { category: 'Respite Services', count: 1640 },
      { category: 'Day Rehab', count: 3240 }, { category: 'Nursing Fac. Trans.', count: 1420 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart3, name: 'Members' }] },
  ],
  table: { title: 'Community Supports Detail', headers: ['Service', 'Authorized', 'Utilized', 'Rate', 'Avg Cost', 'Trend'], rows: [
    ['Housing Transition/Navigation', '6,840', '5,480 (80.1%)', '80.1%', '$2,840', 'Increasing'],
    ['Medically Tailored Meals', '8,420', '7,680 (91.2%)', '91.2%', '$480/mo', 'Increasing'],
    ['Sobering Centers', '2,180', '1,840 (84.4%)', '84.4%', '$320/visit', 'Stable'],
    ['Short-Term Post-Hospital Respite', '1,640', '1,280 (78.0%)', '78.0%', '$1,420', 'Increasing'],
    ['Day Rehabilitation', '3,240', '2,640 (81.5%)', '81.5%', '$680/mo', 'Stable'],
    ['Nursing Facility Transition', '1,420', '980 (69.0%)', '69.0%', '$4,200', 'Increasing'],
  ] },
};

const caPopHealthMgmt: DashboardData = {
  greeting: 'Population Health Mgmt',
  subtitle: 'CalAIM PHM strategy metrics — risk stratification, outreach, and care coordination',
  kpis: [
    { label: 'Members Stratified', value: '418K', prev: '392K', icon: Layers, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'High-Risk Identified', value: '42,180', prev: '38,400', icon: Flame, trend: 'up', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'IHA Completion', value: '64.2', prev: '58.4', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Outreach Reach Rate', value: '71.8', prev: '66.2', icon: Phone, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Risk Stratification Distribution', type: 'bar', data: [
      { tier: 'Low Risk', members: 248000 }, { tier: 'Rising Risk', members: 98000 },
      { tier: 'Moderate', members: 42000 }, { tier: 'High Risk', members: 28000 },
      { tier: 'Complex', members: 14200 },
    ], bars: [{ key: 'members', color: CHART_COLORS.chart2, name: 'Members' }] },
    { title: 'PHM Engagement — Monthly', type: 'line', data: M12.map((m, i) => ({
      month: m, IHA: +(56 + i * 0.8).toFixed(1), Outreach: +(64 + i * 0.7).toFixed(1),
    })), lines: [{ key: 'IHA', color: CHART_COLORS.chart1 }, { key: 'Outreach', color: CHART_COLORS.chart2 }] },
  ],
  table: { title: 'PHM Performance by Risk Tier', headers: ['Risk Tier', 'Members', 'IHA Rate', 'Outreach', 'CM Engaged', 'Status'], rows: [
    ['Complex / ECM-Eligible', '14,200', '82.4%', '94.2%', '72.8%', 'on-track'],
    ['High Risk', '28,000', '74.1%', '86.4%', '48.2%', 'improving'],
    ['Moderate Risk', '42,000', '68.2%', '74.8%', '24.1%', 'improving'],
    ['Rising Risk', '98,000', '62.4%', '68.2%', '12.4%', 'at-risk'],
    ['Low Risk', '248,000', '58.1%', '42.4%', 'N/A', 'on-track'],
  ] },
};

const caBhqip: DashboardData = {
  greeting: 'BH Quality Incentive (BHQIP)',
  subtitle: 'Behavioral Health Quality Incentive Program — DHCS BH performance measures',
  kpis: [
    { label: 'BHQIP Score', value: '74.8', prev: '68.2', icon: Brain, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
    { label: 'Incentive Earned', value: '$4.2M', prev: '$2.8M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'BH Measures Met', value: '7', prev: '5', icon: CheckCircle2, trend: 'up', suffix: '/10', color: CHART_COLORS.chart1 },
    { label: 'BH Screening Rate', value: '68.4', prev: '61.2', icon: ScanLine, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'BHQIP Score — Quarterly', type: 'line', data: [
      { quarter: 'Q1 2025', Score: 66.2, Target: 70 }, { quarter: 'Q2 2025', Score: 68.8, Target: 70 },
      { quarter: 'Q3 2025', Score: 72.4, Target: 70 }, { quarter: 'Q4 2025', Score: 74.8, Target: 70 },
    ], lines: [{ key: 'Score', color: CHART_COLORS.chart6 }, { key: 'Target', color: CHART_COLORS.chart4 }] },
    { title: 'BHQIP Measures Performance', type: 'bar', data: [
      { measure: 'Depression Scr.', rate: 72 }, { measure: 'MH Follow-Up 7d', rate: 48 },
      { measure: 'MH Follow-Up 30d', rate: 68 }, { measure: 'SUD Initiation', rate: 44 },
      { measure: 'SUD Engagement', rate: 38 }, { measure: 'Antidepressant Mgmt', rate: 62 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart6, name: 'Rate %' }] },
  ],
  table: { title: 'BHQIP Measure Detail', headers: ['Measure', 'Rate', 'Target', 'Gap', 'Incentive', 'Status'], rows: [
    ['Depression Screening (PHQ)', '72.4%', '65.0%', '+7.4pp', '$620K', 'exceeding'],
    ['MH Follow-Up 7-Day', '48.6%', '50.0%', '-1.4pp', '$0', 'at-risk'],
    ['MH Follow-Up 30-Day', '68.2%', '65.0%', '+3.2pp', '$540K', 'on-track'],
    ['SUD Initiation', '44.2%', '42.0%', '+2.2pp', '$480K', 'on-track'],
    ['SUD Engagement', '38.4%', '40.0%', '-1.6pp', '$0', 'at-risk'],
    ['Antidepressant Mgmt (Acute)', '62.1%', '58.0%', '+4.1pp', '$520K', 'exceeding'],
    ['Antidepressant Mgmt (Cont.)', '48.8%', '46.0%', '+2.8pp', '$440K', 'on-track'],
  ] },
};

const caQipMeasures: DashboardData = {
  greeting: 'QIP Measure Performance',
  subtitle: 'Quality Improvement Project measures — DHCS-required QIP interventions',
  kpis: [
    { label: 'QIP Score', value: '78.4', prev: '72.1', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Projects Active', value: '6', prev: '6', icon: Clipboard, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'On-Track', value: '4', prev: '3', icon: CheckCircle2, trend: 'up', suffix: '/6', color: CHART_COLORS.chart1 },
    { label: 'Statistically Sig. Improv.', value: '3', prev: '1', icon: TrendingUp, trend: 'up', suffix: '/6', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'QIP Improvement — Baseline vs Current', type: 'bar', data: [
      { project: 'Well-Child 0-30m', baseline: 58, current: 68 }, { project: 'Prenatal Care', baseline: 66, current: 74 },
      { project: 'Depression Scr.', baseline: 54, current: 68 }, { project: 'HbA1c Control', baseline: 62, current: 72 },
      { project: 'Lead Screening', baseline: 48, current: 62 }, { project: 'Dev. Screening', baseline: 42, current: 56 },
    ], bars: [{ key: 'current', color: CHART_COLORS.chart2, name: 'Current Rate' }] },
    { title: 'QIP Progress — Monthly', type: 'line', data: M12.map((m, i) => ({
      month: m, Composite: +(71 + i * 0.7).toFixed(1), Goal: 80,
    })), lines: [{ key: 'Composite', color: CHART_COLORS.chart2 }, { key: 'Goal', color: CHART_COLORS.chart4 }] },
  ],
  table: { title: 'QIP Project Detail', headers: ['QIP Project', 'Baseline', 'Current', 'Improvement', 'Goal', 'Status'], rows: [
    ['Well-Child Visits 0–30 mo', '58.2%', '68.4%', '+10.2pp', '72.0%', 'on-track'],
    ['Timeliness of Prenatal Care', '66.4%', '74.2%', '+7.8pp', '76.0%', 'on-track'],
    ['Depression Screening (PHQ-9)', '54.1%', '68.4%', '+14.3pp', '70.0%', 'on-track'],
    ['Diabetes HbA1c Control', '62.0%', '72.8%', '+10.8pp', '75.0%', 'improving'],
    ['Lead Screening in Children', '48.4%', '62.1%', '+13.7pp', '68.0%', 'at-risk'],
    ['Developmental Screening (ASQ)', '42.2%', '56.4%', '+14.2pp', '62.0%', 'at-risk'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MEDI-CAL HEDIS (4)
   ═══════════════════════════════════════════════════════════════════ */

const caHedisCurrent: DashboardData = {
  greeting: 'HEDIS MY2025',
  subtitle: 'California Medi-Cal HEDIS rates — Measurement Year 2025 performance',
  kpis: [
    { label: 'HEDIS Composite', value: '68.4', prev: '64.2', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Above 50th %ile', value: '14', prev: '10', icon: CheckCircle2, trend: 'up', suffix: '/22', color: CHART_COLORS.chart1 },
    { label: 'Open Care Gaps', value: '86.4K', prev: '102K', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Closure Rate YTD', value: '31.2', prev: '24.8', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'HEDIS Composite — Monthly Progression', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(62 + i * 0.6).toFixed(1), 'State Avg': +(64 + i * 0.4).toFixed(1),
    })), areas: [{ key: 'State Avg', color: CHART_COLORS.target, name: 'State Average' }, { key: 'Rate', color: CHART_COLORS.chart2, name: 'Our Rate' }] },
    { title: 'Performance by Domain', type: 'bar', data: [
      { domain: 'Child/Adolescent', rate: 64 }, { domain: 'Women Health', rate: 62 },
      { domain: 'Chronic Care', rate: 68 }, { domain: 'Behavioral', rate: 58 },
      { domain: 'Access/Avail.', rate: 74 }, { domain: 'Utilization', rate: 72 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'Rate %' }] },
  ],
  table: { title: 'Key Medi-Cal HEDIS Measures', headers: ['Measure', 'Rate', 'State Avg', 'Percentile', 'Gap', 'Status'], rows: [
    ['Well-Child 0–30 months', '62.8%', '64.2%', '42nd', '-1.4pp', 'at-risk'],
    ['Prenatal Care (1st Tri)', '74.2%', '70.1%', '68th', '+4.1pp', 'on-track'],
    ['Cervical Cancer Screening', '58.4%', '56.2%', '54th', '+2.2pp', 'on-track'],
    ['Controlling HbA1c >9%', '38.2%', '40.1%', '44th', '-1.9pp', 'improving'],
    ['Immunizations Combo 10', '40.1%', '37.8%', '58th', '+2.3pp', 'on-track'],
    ['Lead Screening (LSC)', '62.1%', '58.4%', '62nd', '+3.7pp', 'on-track'],
    ['FU After MH Hospitalization', '48.6%', '52.4%', '38th', '-3.8pp', 'at-risk'],
    ['Postpartum Care', '72.4%', '68.8%', '64th', '+3.6pp', 'on-track'],
  ] },
};

const caHedisTrending: DashboardData = {
  greeting: 'HEDIS Trending',
  subtitle: 'California Medi-Cal HEDIS multi-year trends and improvement velocity',
  kpis: [
    { label: 'Avg YoY Improvement', value: '+3.8', prev: '+2.4', icon: TrendingUp, trend: 'up', suffix: 'pp', color: CHART_COLORS.chart1 },
    { label: 'Measures Improving', value: '18', prev: '14', icon: ArrowUpRight, trend: 'up', suffix: '/22', color: CHART_COLORS.chart1 },
    { label: 'Measures Declining', value: '2', prev: '4', icon: ArrowDownRight, trend: 'down', suffix: '/22', color: CHART_COLORS.chart5 },
    { label: 'Velocity to Target', value: '~10mo', prev: '~16mo', icon: Clock, trend: 'down', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Medi-Cal HEDIS Composite — 4yr Trend', type: 'line', data: [
      { year: '2022', Rate: 58.2, 'State Avg': 60.4 }, { year: '2023', Rate: 61.4, 'State Avg': 62.1 },
      { year: '2024', Rate: 64.2, 'State Avg': 63.8 }, { year: '2025', Rate: 68.4, 'State Avg': 65.2 },
    ], lines: [{ key: 'Rate', color: CHART_COLORS.chart2 }, { key: 'State Avg', color: CHART_COLORS.chart4 }] },
    { title: 'Improvement by Domain (pp YoY)', type: 'bar', data: [
      { domain: 'Child/Adolescent', change: 4.2 }, { domain: 'Women Health', change: 3.8 },
      { domain: 'Chronic Care', change: 3.1 }, { domain: 'Behavioral', change: 2.4 },
      { domain: 'Access', change: 5.2 }, { domain: 'Utilization', change: 4.6 },
    ], bars: [{ key: 'change', color: CHART_COLORS.chart1, name: 'YoY Change (pp)' }] },
  ],
  table: { title: 'Medi-Cal HEDIS Trending — 3yr View', headers: ['Measure', 'MY2023', 'MY2024', 'MY2025', '3yr Δ', 'Velocity', 'Status'], rows: [
    ['Well-Child 0–30 mo', '56.4%', '58.8%', '62.8%', '+6.4pp', '+2.1/yr', 'improving'],
    ['Prenatal Care (1st Tri)', '66.2%', '70.1%', '74.2%', '+8.0pp', '+2.7/yr', 'exceeding'],
    ['Cervical Cancer Screening', '54.8%', '56.4%', '58.4%', '+3.6pp', '+1.2/yr', 'improving'],
    ['HbA1c Poor Control (>9%)', '42.1%', '40.8%', '38.2%', '+3.9pp', '+1.3/yr', 'improving'],
    ['Combo 10 Immunization', '34.2%', '37.4%', '40.1%', '+5.9pp', '+2.0/yr', 'improving'],
    ['FU After MH Hosp 7d', '50.8%', '50.2%', '48.6%', '-2.2pp', '-0.7/yr', 'declining'],
  ] },
};

const caHedisHybrid: DashboardData = {
  greeting: 'Hybrid Chart Review',
  subtitle: 'California HEDIS hybrid chart chase operations and medical record retrieval',
  kpis: [
    { label: 'Charts Requested', value: '18,420', prev: '16,200', icon: FileSearch, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Charts Retrieved', value: '14,840', prev: '12,480', icon: FileText, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Retrieval Rate', value: '80.6', prev: '77.0', icon: Percent, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Avg Turnaround', value: '12.4', prev: '16.8', icon: Timer, trend: 'down', suffix: ' days', color: CHART_COLORS.chart3 },
  ],
  charts: [
    { title: 'Chart Retrieval — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Requested: 1200 + Math.floor(i * 120), Retrieved: 920 + Math.floor(i * 110),
    })), areas: [{ key: 'Requested', color: CHART_COLORS.target, name: 'Requested' }, { key: 'Retrieved', color: CHART_COLORS.chart1, name: 'Retrieved' }] },
    { title: 'Retrieval Rate by Measure', type: 'bar', data: [
      { measure: 'Well-Child', rate: 84 }, { measure: 'Prenatal', rate: 82 },
      { measure: 'Postpartum', rate: 78 }, { measure: 'Lead Screening', rate: 76 },
      { measure: 'Dev. Screening', rate: 72 }, { measure: 'Immunizations', rate: 80 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart1, name: 'Retrieval Rate %' }] },
  ],
  table: { title: 'Chart Chase by Measure', headers: ['Measure', 'Requested', 'Retrieved', 'Rate', 'Rate Lift', 'Status'], rows: [
    ['Well-Child 0–30 mo', '4,240', '3,562 (84.0%)', '84.0%', '+4.2pp', 'on-track'],
    ['Prenatal/Postpartum', '3,680', '3,018 (82.0%)', '82.0%', '+6.8pp', 'on-track'],
    ['Lead Screening (LSC)', '2,840', '2,158 (76.0%)', '76.0%', '+3.4pp', 'improving'],
    ['Dev. Screening (ASQ)', '2,420', '1,742 (72.0%)', '72.0%', '+2.8pp', 'at-risk'],
    ['Immunization Combo 10', '2,640', '2,112 (80.0%)', '80.0%', '+5.1pp', 'on-track'],
    ['Cervical Cancer Screening', '2,600', '2,248 (86.5%)', '86.5%', '+2.2pp', 'exceeding'],
  ] },
};

const caP4pHedis: DashboardData = {
  greeting: 'P4P HEDIS Measures',
  subtitle: 'Pay-for-Performance HEDIS subset — DHCS incentive-linked measures',
  kpis: [
    { label: 'P4P Composite', value: '71.2', prev: '66.4', icon: DollarSign, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'P4P Incentive Earned', value: '$6.8M', prev: '$4.2M', icon: Trophy, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Measures at Goal', value: '8', prev: '5', icon: Target, trend: 'up', suffix: '/12', color: CHART_COLORS.chart1 },
    { label: 'At-Risk Revenue', value: '$9.4M', prev: '$9.4M', icon: AlertTriangle, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'P4P Composite — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(64 + i * 0.7).toFixed(1), Threshold: 68,
    })), areas: [{ key: 'Threshold', color: CHART_COLORS.target, name: 'Threshold' }, { key: 'Rate', color: CHART_COLORS.chart1, name: 'P4P Rate' }] },
    { title: 'Incentive Earned by Measure', type: 'bar', data: [
      { measure: 'Prenatal Care', earned: 1200 }, { measure: 'Well-Child', earned: 800 },
      { measure: 'HbA1c Control', earned: 1100 }, { measure: 'Immunization', earned: 940 },
      { measure: 'Cervical Scr.', earned: 860 }, { measure: 'BH Follow-Up', earned: 0 },
    ], bars: [{ key: 'earned', color: CHART_COLORS.chart1, name: 'Incentive ($K)' }] },
  ],
  table: { title: 'P4P Measure Detail', headers: ['Measure', 'Rate', 'P4P Threshold', 'Gap', 'Incentive', 'Status'], rows: [
    ['Prenatal Care (1st Tri)', '74.2%', '68.0%', '+6.2pp', '$1.2M', 'exceeding'],
    ['Well-Child Visits 0–30m', '62.8%', '65.0%', '-2.2pp', '$0', 'at-risk'],
    ['Controlling HbA1c <8%', '68.4%', '62.0%', '+6.4pp', '$1.1M', 'exceeding'],
    ['Combo 10 Immunization', '40.1%', '38.0%', '+2.1pp', '$940K', 'on-track'],
    ['Cervical Cancer Screening', '58.4%', '56.0%', '+2.4pp', '$860K', 'on-track'],
    ['MH Follow-Up 7d', '48.6%', '50.0%', '-1.4pp', '$0', 'at-risk'],
    ['Postpartum Care', '72.4%', '68.0%', '+4.4pp', '$1.0M', 'on-track'],
    ['Lead Screening', '62.1%', '58.0%', '+4.1pp', '$820K', 'on-track'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   CA MATERNAL & CHILD HEALTH (6)
   ═══════════════════════════════════════════════════════════════════ */

const caPrenatalPostpartum: DashboardData = {
  greeting: 'Prenatal & Postpartum',
  subtitle: 'California Medi-Cal prenatal and postpartum care quality and access',
  kpis: [
    { label: 'Prenatal 1st Tri', value: '74.2', prev: '70.1', icon: HeartPulse, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Postpartum Visit', value: '72.4', prev: '68.8', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Deliveries (YTD)', value: '8,240', prev: '7,840', icon: Heart, trend: 'up', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'C-Section Rate', value: '28.4', prev: '30.2', icon: Activity, trend: 'down', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Prenatal & Postpartum — Monthly', type: 'line', data: M12.map((m, i) => ({
      month: m, Prenatal: +(68 + i * 0.6).toFixed(1), Postpartum: +(66 + i * 0.6).toFixed(1),
    })), lines: [{ key: 'Prenatal', color: CHART_COLORS.chart1 }, { key: 'Postpartum', color: CHART_COLORS.chart2 }] },
    { title: 'Prenatal Care by Race/Ethnicity', type: 'bar', data: [
      { group: 'Hispanic/Latina', rate: 72 }, { group: 'Black', rate: 64 },
      { group: 'White', rate: 78 }, { group: 'Asian/PI', rate: 80 },
      { group: 'Other', rate: 74 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart1, name: 'Prenatal 1st Tri %' }] },
  ],
  table: { title: 'Maternal Health Metrics', headers: ['Metric', 'Rate', 'State Avg', 'Disparity', 'Target', 'Status'], rows: [
    ['Prenatal 1st Trimester (Overall)', '74.2%', '70.1%', 'N/A', '80.0%', 'on-track'],
    ['Prenatal — Black Members', '64.2%', '62.8%', '-10.0pp', '74.0%', 'at-risk'],
    ['Prenatal — Hispanic Members', '72.1%', '68.4%', '-2.1pp', '78.0%', 'improving'],
    ['Postpartum Visit (Overall)', '72.4%', '68.8%', 'N/A', '78.0%', 'on-track'],
    ['Low Birth Weight Rate', '7.8%', '8.2%', 'N/A', '<7.0%', 'improving'],
    ['NTSV C-Section Rate', '24.2%', '26.1%', 'N/A', '<23.9%', 'improving'],
  ] },
};

const caCcs: DashboardData = {
  greeting: "CA Children's Services (CCS)",
  subtitle: "California Children's Services program — complex pediatric care coordination",
  kpis: [
    { label: 'CCS Enrolled', value: '6,840', prev: '6,420', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Care Plan Rate', value: '82.4', prev: '78.1', icon: ClipboardList, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Specialist Referral TAT', value: '8.2', prev: '12.4', icon: Clock, trend: 'down', suffix: ' days', color: CHART_COLORS.chart3 },
    { label: 'Family Satisfaction', value: '84.2', prev: '80.4', icon: Heart, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'CCS Enrollment — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Enrolled: 6300 + i * 50, Active: 5800 + i * 55,
    })), areas: [{ key: 'Enrolled', color: CHART_COLORS.target, name: 'Enrolled' }, { key: 'Active', color: CHART_COLORS.chart2, name: 'Active' }] },
    { title: 'CCS Conditions — Distribution', type: 'bar', data: [
      { condition: 'Cardiac', count: 1840 }, { condition: 'Orthopedic', count: 1420 },
      { condition: 'Neurological', count: 1120 }, { condition: 'Oncology', count: 680 },
      { condition: 'Pulmonary', count: 840 }, { condition: 'Other', count: 940 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Members' }] },
  ],
  table: { title: 'CCS Program Metrics', headers: ['Metric', 'Current', 'Prior', 'Change', 'Target', 'Status'], rows: [
    ['CCS Enrollment', '6,840', '6,420', '+420', '7,000', 'on-track'],
    ['Care Plan Completion', '82.4%', '78.1%', '+4.3pp', '85.0%', 'improving'],
    ['Specialist Referral TAT', '8.2 days', '12.4 days', '-4.2 days', '<10 days', 'exceeding'],
    ['Transition Planning (14+)', '68.2%', '62.4%', '+5.8pp', '75.0%', 'improving'],
    ['ER Visits per 1K', '142', '168', '-26', '<150', 'exceeding'],
    ['Family Satisfaction', '84.2%', '80.4%', '+3.8pp', '85.0%', 'on-track'],
  ] },
};

const caWellChild: DashboardData = {
  greeting: 'Well-Child Visits 0-30m',
  subtitle: 'Infant and toddler well-child visit rates — Medi-Cal W30 measure',
  kpis: [
    { label: 'W30 Rate', value: '62.8', prev: '58.8', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Eligible Members', value: '28,400', prev: '26,800', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Gaps Open', value: '10,560', prev: '11,040', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'State Percentile', value: '42nd', prev: '36th', icon: BarChart3, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'Well-Child Rate — Monthly Progression', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(57 + i * 0.5).toFixed(1), 'State Avg': +(60 + i * 0.35).toFixed(1),
    })), areas: [{ key: 'State Avg', color: CHART_COLORS.target, name: 'State Average' }, { key: 'Rate', color: CHART_COLORS.chart2, name: 'Our Rate' }] },
    { title: 'W30 by Race/Ethnicity', type: 'bar', data: [
      { group: 'Hispanic', rate: 60 }, { group: 'Black', rate: 52 },
      { group: 'White', rate: 68 }, { group: 'Asian/PI', rate: 72 },
      { group: 'Other', rate: 64 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'W30 Rate %' }] },
  ],
  table: { title: 'Well-Child Visit Detail', headers: ['Age Group', 'Eligible', 'Compliant', 'Rate', 'State Avg', 'Status'], rows: [
    ['0–6 months', '8,400', '5,880 (70.0%)', '70.0%', '68.2%', 'on-track'],
    ['7–11 months', '6,200', '4,216 (68.0%)', '68.0%', '66.4%', 'on-track'],
    ['12–17 months', '5,800', '3,654 (63.0%)', '63.0%', '64.8%', 'at-risk'],
    ['18–24 months', '4,600', '2,622 (57.0%)', '57.0%', '60.2%', 'at-risk'],
    ['25–30 months', '3,400', '1,768 (52.0%)', '52.0%', '56.4%', 'at-risk'],
  ] },
};

const caAdolescentWell: DashboardData = {
  greeting: 'Adolescent Well-Care',
  subtitle: 'Adolescent wellness visits (AWC) — ages 12-21 Medi-Cal members',
  kpis: [
    { label: 'AWC Rate', value: '54.2', prev: '48.6', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Eligible Members', value: '62,400', prev: '58,200', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Gaps Open', value: '28,580', prev: '29,920', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'State Percentile', value: '58th', prev: '48th', icon: BarChart3, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'AWC Rate — Monthly Progression', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(47 + i * 0.6).toFixed(1), Target: 58,
    })), areas: [{ key: 'Target', color: CHART_COLORS.target, name: 'Target' }, { key: 'Rate', color: CHART_COLORS.chart2, name: 'AWC Rate' }] },
    { title: 'AWC by Age Band', type: 'bar', data: [
      { age: '12-13', rate: 62 }, { age: '14-15', rate: 56 },
      { age: '16-17', rate: 48 }, { age: '18-19', rate: 42 },
      { age: '20-21', rate: 38 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'AWC Rate %' }] },
  ],
  table: { title: 'Adolescent Well-Care Detail', headers: ['Age Band', 'Eligible', 'Compliant', 'Rate', 'Gap Count', 'Status'], rows: [
    ['12–13 years', '14,200', '8,804 (62.0%)', '62.0%', '5,396', 'on-track'],
    ['14–15 years', '13,800', '7,728 (56.0%)', '56.0%', '6,072', 'improving'],
    ['16–17 years', '12,600', '6,048 (48.0%)', '48.0%', '6,552', 'at-risk'],
    ['18–19 years', '11,400', '4,788 (42.0%)', '42.0%', '6,612', 'at-risk'],
    ['20–21 years', '10,400', '3,952 (38.0%)', '38.0%', '6,448', 'at-risk'],
  ] },
};

const caDevelopmentalScreen: DashboardData = {
  greeting: 'Developmental Screening',
  subtitle: 'ASQ developmental screening rates — Medi-Cal children ages 9-35 months',
  kpis: [
    { label: 'ASQ Screening Rate', value: '56.4', prev: '48.2', icon: Brain, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
    { label: 'Eligible Children', value: '18,600', prev: '17,200', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Positive Screens', value: '2,840', prev: '2,120', icon: AlertTriangle, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Referral Rate', value: '82.4', prev: '74.6', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Developmental Screening — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(46 + i * 0.9).toFixed(1), Target: 58,
    })), areas: [{ key: 'Target', color: CHART_COLORS.target, name: 'Target' }, { key: 'Rate', color: CHART_COLORS.chart6, name: 'ASQ Rate' }] },
    { title: 'Screening by Race/Ethnicity', type: 'bar', data: [
      { group: 'Hispanic', rate: 54 }, { group: 'Black', rate: 44 },
      { group: 'White', rate: 62 }, { group: 'Asian/PI', rate: 68 },
      { group: 'Other', rate: 56 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart6, name: 'ASQ Rate %' }] },
  ],
  table: { title: 'Developmental Screening Detail', headers: ['Age Window', 'Eligible', 'Screened', 'Rate', 'Positive', 'Status'], rows: [
    ['9–11 months', '4,200', '2,646 (63.0%)', '63.0%', '420 (15.9%)', 'on-track'],
    ['12–17 months', '5,400', '3,240 (60.0%)', '60.0%', '648 (20.0%)', 'on-track'],
    ['18–23 months', '4,800', '2,592 (54.0%)', '54.0%', '726 (28.0%)', 'improving'],
    ['24–29 months', '2,400', '1,152 (48.0%)', '48.0%', '518 (44.9%)', 'at-risk'],
    ['30–35 months', '1,800', '756 (42.0%)', '42.0%', '528 (69.8%)', 'at-risk'],
  ] },
};

const caBfi: DashboardData = {
  greeting: 'Birth Equity / Black Infant Health',
  subtitle: 'Birth equity initiatives and Black Infant Health (BIH) program outcomes',
  kpis: [
    { label: 'BIH Enrolled', value: '1,840', prev: '1,420', icon: Heart, trend: 'up', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Black Prenatal Rate', value: '64.2', prev: '58.4', icon: HeartPulse, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Disparity Gap', value: '13.8', prev: '18.2', icon: Scale, trend: 'down', suffix: 'pp', color: CHART_COLORS.chart4 },
    { label: 'Low Birth Weight (Black)', value: '11.2', prev: '13.4', icon: TrendingDown, trend: 'down', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Birth Equity Disparity — Trending', type: 'line', data: [
      { year: '2022', 'Black Rate': 52.1, 'Overall Rate': 68.4, 'Gap': 16.3 },
      { year: '2023', 'Black Rate': 56.2, 'Overall Rate': 70.1, 'Gap': 13.9 },
      { year: '2024', 'Black Rate': 58.4, 'Overall Rate': 70.8, 'Gap': 12.4 },
      { year: '2025', 'Black Rate': 64.2, 'Overall Rate': 74.2, 'Gap': 10.0 },
    ], lines: [{ key: 'Black Rate', color: CHART_COLORS.chart5 }, { key: 'Overall Rate', color: CHART_COLORS.chart2 }, { key: 'Gap', color: CHART_COLORS.chart4 }] },
    { title: 'BIH Program Outcomes', type: 'bar', data: [
      { outcome: 'Prenatal 1st Tri', bih: 78, nonBih: 58 },
      { outcome: 'Postpartum Visit', bih: 82, nonBih: 62 },
      { outcome: 'Breastfeeding', bih: 64, nonBih: 42 },
      { outcome: 'Interconception', bih: 68, nonBih: 38 },
    ], bars: [{ key: 'bih', color: CHART_COLORS.chart5, name: 'BIH Enrolled' }] },
  ],
  table: { title: 'Birth Equity Metrics', headers: ['Metric', 'Black', 'Hispanic', 'White', 'Overall', 'Gap (Black)', 'Trend'], rows: [
    ['Prenatal 1st Trimester', '64.2%', '72.1%', '78.4%', '74.2%', '-10.0pp', 'Closing'],
    ['Postpartum Visit', '62.8%', '70.4%', '76.2%', '72.4%', '-9.6pp', 'Closing'],
    ['Low Birth Weight', '11.2%', '7.4%', '6.2%', '7.8%', '+3.4pp', 'Improving'],
    ['Preterm Birth', '14.8%', '9.2%', '8.4%', '10.1%', '+4.7pp', 'Stable'],
    ['NICU Admission', '16.2%', '10.4%', '8.8%', '11.4%', '+4.8pp', 'Improving'],
    ['Breastfeeding at Discharge', '52.4%', '68.2%', '72.4%', '66.8%', '-14.4pp', 'Closing'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   CA BEHAVIORAL HEALTH (5)
   ═══════════════════════════════════════════════════════════════════ */

const caSmhs: DashboardData = {
  greeting: 'Specialty MH Services (SMHS)',
  subtitle: 'County specialty mental health services — MHP coordination and access',
  kpis: [
    { label: 'SMHS Referrals', value: '4,820', prev: '4,120', icon: Brain, trend: 'up', suffix: '/mo', color: CHART_COLORS.chart6 },
    { label: 'Referral-to-Appt TAT', value: '12.4', prev: '18.2', icon: Clock, trend: 'down', suffix: ' days', color: CHART_COLORS.chart1 },
    { label: 'MHP Coordination Rate', value: '68.4', prev: '62.1', icon: Network, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Transition Success', value: '74.2', prev: '68.8', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'SMHS Referral Volume — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Referrals: 3800 + i * 90, Completed: 3200 + i * 100,
    })), areas: [{ key: 'Referrals', color: CHART_COLORS.target, name: 'Referrals' }, { key: 'Completed', color: CHART_COLORS.chart6, name: 'Completed' }] },
    { title: 'SMHS by Diagnosis Category', type: 'bar', data: [
      { dx: 'Schizophrenia', count: 1420 }, { dx: 'Bipolar', count: 1080 },
      { dx: 'Major Depression', count: 840 }, { dx: 'PTSD', count: 620 },
      { dx: 'SED (Child)', count: 480 }, { dx: 'Other', count: 380 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart6, name: 'Monthly Referrals' }] },
  ],
  table: { title: 'SMHS Performance Metrics', headers: ['Metric', 'Current', 'Prior', 'Target', 'Change', 'Status'], rows: [
    ['Referral Volume (Monthly)', '4,820', '4,120', 'N/A', '+700', 'monitoring'],
    ['Referral-to-Appt TAT', '12.4 days', '18.2 days', '<14 days', '-5.8 days', 'exceeding'],
    ['MHP Coordination Rate', '68.4%', '62.1%', '75.0%', '+6.3pp', 'improving'],
    ['Transition Back to Plan', '74.2%', '68.8%', '80.0%', '+5.4pp', 'improving'],
    ['No-Show Rate', '18.4%', '22.1%', '<15.0%', '-3.7pp', 'improving'],
    ['Crisis Stabilization Use', '8.2%', '10.4%', '<8.0%', '-2.2pp', 'on-track'],
  ] },
};

const caDmcOds: DashboardData = {
  greeting: 'DMC-ODS (SUD Waiver)',
  subtitle: 'Drug Medi-Cal Organized Delivery System — SUD treatment access and outcomes',
  kpis: [
    { label: 'SUD Members in Tx', value: '8,240', prev: '6,840', icon: Pill, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
    { label: 'Initiation Rate', value: '44.2', prev: '38.4', icon: Zap, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Engagement Rate', value: '38.4', prev: '32.1', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'MAT Utilization', value: '52.8', prev: '44.2', icon: HeartPulse, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'SUD Treatment Initiation & Engagement', type: 'line', data: M12.map((m, i) => ({
      month: m, Initiation: +(36 + i * 0.7).toFixed(1), Engagement: +(30 + i * 0.7).toFixed(1),
    })), lines: [{ key: 'Initiation', color: CHART_COLORS.chart3 }, { key: 'Engagement', color: CHART_COLORS.chart1 }] },
    { title: 'DMC-ODS Service Utilization', type: 'bar', data: [
      { service: 'Outpatient', members: 4200 }, { service: 'Residential', members: 1840 },
      { service: 'Withdrawal Mgmt', members: 1020 }, { service: 'MAT/OTP', members: 4340 },
      { service: 'Recovery Support', members: 2840 },
    ], bars: [{ key: 'members', color: CHART_COLORS.chart3, name: 'Active Members' }] },
  ],
  table: { title: 'DMC-ODS Performance', headers: ['Metric', 'Rate', 'Target', 'Gap', 'State Avg', 'Status'], rows: [
    ['SUD Initiation', '44.2%', '46.0%', '-1.8pp', '42.1%', 'improving'],
    ['SUD Engagement', '38.4%', '42.0%', '-3.6pp', '36.8%', 'improving'],
    ['MAT Utilization (OUD)', '52.8%', '55.0%', '-2.2pp', '48.4%', 'on-track'],
    ['30-Day Readmission', '14.2%', '<12.0%', '+2.2pp', '16.1%', 'improving'],
    ['Continuity of Care', '62.4%', '68.0%', '-5.6pp', '58.2%', 'improving'],
    ['Naloxone Distribution', '78.4%', '80.0%', '-1.6pp', '72.1%', 'on-track'],
  ] },
};

const caBhIncentive: DashboardData = {
  greeting: 'BH Incentive Program',
  subtitle: 'Behavioral health incentive measures — DHCS BH pay-for-performance',
  kpis: [
    { label: 'BH Incentive Score', value: '72.4', prev: '66.8', icon: DollarSign, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Incentive Earned', value: '$3.8M', prev: '$2.4M', icon: Trophy, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Measures at Target', value: '6', prev: '4', icon: Target, trend: 'up', suffix: '/9', color: CHART_COLORS.chart1 },
    { label: 'BH Penetration', value: '12.4', prev: '10.8', icon: Brain, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
  ],
  charts: [
    { title: 'BH Incentive Score — Quarterly', type: 'line', data: [
      { quarter: 'Q1 2025', Score: 64.2, Target: 70 }, { quarter: 'Q2 2025', Score: 66.8, Target: 70 },
      { quarter: 'Q3 2025', Score: 70.4, Target: 70 }, { quarter: 'Q4 2025', Score: 72.4, Target: 70 },
    ], lines: [{ key: 'Score', color: CHART_COLORS.chart1 }, { key: 'Target', color: CHART_COLORS.chart4 }] },
    { title: 'BH Measures — Current Rate', type: 'bar', data: [
      { measure: 'Depression Scr.', rate: 68 }, { measure: 'MH FU 7-Day', rate: 48 },
      { measure: 'SUD Initiation', rate: 44 }, { measure: 'Antidepressant', rate: 62 },
      { measure: 'ADHD Follow-Up', rate: 56 }, { measure: 'Metabolic Monitoring', rate: 72 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart6, name: 'Rate %' }] },
  ],
  table: { title: 'BH Incentive Measure Detail', headers: ['Measure', 'Rate', 'Target', 'Gap', 'Incentive', 'Status'], rows: [
    ['Depression Screening (PHQ)', '68.4%', '62.0%', '+6.4pp', '$620K', 'exceeding'],
    ['MH Follow-Up 7-Day', '48.6%', '50.0%', '-1.4pp', '$0', 'at-risk'],
    ['SUD Initiation', '44.2%', '42.0%', '+2.2pp', '$480K', 'on-track'],
    ['Antidepressant Mgmt (Acute)', '62.1%', '58.0%', '+4.1pp', '$520K', 'exceeding'],
    ['ADHD Follow-Up (Init. Rx)', '56.4%', '54.0%', '+2.4pp', '$440K', 'on-track'],
    ['Metabolic Monitoring (SGA)', '72.8%', '68.0%', '+4.8pp', '$580K', 'exceeding'],
    ['BH Penetration Rate', '12.4%', '12.0%', '+0.4pp', '$360K', 'on-track'],
  ] },
};

const caMhpPerformance: DashboardData = {
  greeting: 'MHP Performance',
  subtitle: 'Mental Health Plan performance — county MHP quality and access indicators',
  kpis: [
    { label: 'MHP Access Rate', value: '68.2', prev: '62.4', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Avg Wait Time', value: '14.2', prev: '18.8', icon: Clock, trend: 'down', suffix: ' days', color: CHART_COLORS.chart1 },
    { label: 'Plan-MHP Handoff', value: '72.4', prev: '66.8', icon: Network, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Member Grievances (BH)', value: '42', prev: '68', icon: MessageCircle, trend: 'down', suffix: '/mo', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'MHP Access — Monthly', type: 'line', data: M12.map((m, i) => ({
      month: m, 'Access Rate': +(60 + i * 0.7).toFixed(1), 'Wait Time': +(20 - i * 0.5).toFixed(1),
    })), lines: [{ key: 'Access Rate', color: CHART_COLORS.chart2 }, { key: 'Wait Time', color: CHART_COLORS.chart4 }] },
    { title: 'MHP Performance by County', type: 'bar', data: [
      { county: 'Los Angeles', score: 72 }, { county: 'San Diego', score: 76 },
      { county: 'Sacramento', score: 68 }, { county: 'Alameda', score: 74 },
      { county: 'Fresno', score: 62 }, { county: 'Riverside', score: 66 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Performance Score' }] },
  ],
  table: { title: 'MHP Coordination Metrics', headers: ['Metric', 'Current', 'Prior', 'Target', 'Change', 'Status'], rows: [
    ['Plan-to-MHP Referral Rate', '72.4%', '66.8%', '80.0%', '+5.6pp', 'improving'],
    ['MHP-to-Plan Transition', '64.2%', '58.4%', '70.0%', '+5.8pp', 'improving'],
    ['Avg Time to First Appt', '14.2 days', '18.8 days', '<10 days', '-4.6 days', 'improving'],
    ['No-Show Rate (MHP)', '22.4%', '26.8%', '<18.0%', '-4.4pp', 'improving'],
    ['Crisis Service Utilization', '6.8%', '8.4%', '<6.0%', '-1.6pp', 'improving'],
    ['BH Grievance Rate', '0.10/1K', '0.16/1K', '<0.12/1K', '-0.06', 'on-track'],
  ] },
};

const caScreeningReferral: DashboardData = {
  greeting: 'Screening & Referral Rates',
  subtitle: 'Behavioral health screening and referral — depression, anxiety, SUD',
  kpis: [
    { label: 'BH Screening Rate', value: '68.4', prev: '61.2', icon: ScanLine, trend: 'up', suffix: '%', color: CHART_COLORS.chart6 },
    { label: 'Positive Screen Rate', value: '18.2', prev: '16.4', icon: AlertTriangle, trend: 'up', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Referral Completion', value: '62.8', prev: '54.2', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Follow-Up Within 30d', value: '58.4', prev: '52.1', icon: Calendar, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'BH Screening Rate — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(59 + i * 0.8).toFixed(1), Target: 72,
    })), areas: [{ key: 'Target', color: CHART_COLORS.target, name: 'Target' }, { key: 'Rate', color: CHART_COLORS.chart6, name: 'Screening Rate' }] },
    { title: 'Screening by Type', type: 'bar', data: [
      { type: 'PHQ-9 (Depression)', rate: 72 }, { type: 'GAD-7 (Anxiety)', rate: 64 },
      { type: 'AUDIT-C (Alcohol)', rate: 58 }, { type: 'DAST-10 (Drug)', rate: 48 },
      { type: 'PHQ-A (Adolescent)', rate: 52 }, { type: 'Edinburgh (Perinatal)', rate: 76 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart6, name: 'Screening Rate %' }] },
  ],
  table: { title: 'Screening & Referral Detail', headers: ['Screening Tool', 'Screened', 'Positive', 'Referred', 'FU 30d', 'Status'], rows: [
    ['PHQ-9 (Depression)', '186,400', '28,420 (15.2%)', '22,180 (78.0%)', '64.2%', 'on-track'],
    ['GAD-7 (Anxiety)', '164,200', '24,840 (15.1%)', '18,640 (75.0%)', '58.4%', 'improving'],
    ['AUDIT-C (Alcohol)', '148,600', '18,420 (12.4%)', '12,840 (69.7%)', '52.1%', 'improving'],
    ['DAST-10 (Drug Use)', '124,200', '14,280 (11.5%)', '8,840 (61.9%)', '46.8%', 'at-risk'],
    ['PHQ-A (Adolescent)', '42,800', '8,240 (19.3%)', '6,420 (77.9%)', '62.4%', 'on-track'],
    ['Edinburgh (Perinatal)', '8,240', '1,480 (18.0%)', '1,280 (86.5%)', '78.4%', 'exceeding'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   CA LTSS & DUALS (5)
   ═══════════════════════════════════════════════════════════════════ */

const caDsnp: DashboardData = {
  greeting: 'D-SNP Alignment',
  subtitle: 'Dual Special Needs Plan alignment — Medi-Cal/Medicare integration',
  kpis: [
    { label: 'D-SNP Enrolled', value: '34,200', prev: '28,400', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Alignment Rate', value: '72.4', prev: '66.8', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Care Coord. Score', value: '78.2', prev: '74.1', icon: Network, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Member Satisfaction', value: '82.4', prev: '78.8', icon: Heart, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'D-SNP Enrollment Growth', type: 'area', data: M12.map((m, i) => ({
      month: m, Enrolled: 27000 + i * 650, Aligned: 18000 + i * 580,
    })), areas: [{ key: 'Enrolled', color: CHART_COLORS.target, name: 'Enrolled' }, { key: 'Aligned', color: CHART_COLORS.chart2, name: 'Aligned' }] },
    { title: 'D-SNP Quality Scores', type: 'bar', data: [
      { domain: 'Care Coordination', score: 78 }, { domain: 'Access', score: 82 },
      { domain: 'Transitions', score: 72 }, { domain: 'Medication Mgmt', score: 76 },
      { domain: 'Member Exp.', score: 80 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart2, name: 'Score' }] },
  ],
  table: { title: 'D-SNP Performance Metrics', headers: ['Metric', 'Current', 'Prior', 'Target', 'Change', 'Status'], rows: [
    ['D-SNP Enrollment', '34,200', '28,400', '36,000', '+5,800', 'on-track'],
    ['Medi-Cal Alignment Rate', '72.4%', '66.8%', '80.0%', '+5.6pp', 'improving'],
    ['Integrated Care Plan', '68.2%', '62.4%', '75.0%', '+5.8pp', 'improving'],
    ['Transition of Care (72hr)', '74.8%', '70.2%', '80.0%', '+4.6pp', 'improving'],
    ['Medication Reconciliation', '76.4%', '72.1%', '80.0%', '+4.3pp', 'on-track'],
    ['All-Cause Readmission', '16.2%', '18.4%', '<15.0%', '-2.2pp', 'improving'],
  ] },
};

const caCalmediconnect: DashboardData = {
  greeting: 'Cal MediConnect',
  subtitle: 'Cal MediConnect dual demonstration — integrated Medicare/Medi-Cal delivery',
  kpis: [
    { label: 'CMC Enrolled', value: '18,400', prev: '20,200', icon: Users, trend: 'down', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Integrated Score', value: '76.8', prev: '74.2', icon: Gauge, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Care Plan Rate', value: '82.4', prev: '78.6', icon: ClipboardList, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'LTSS Coordination', value: '68.4', prev: '64.2', icon: Network, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'CMC Enrollment — Transitioning to D-SNP', type: 'line', data: M12.map((m, i) => ({
      month: m, CMC: 20800 - i * 220, 'D-SNP': 27000 + i * 650,
    })), lines: [{ key: 'CMC', color: CHART_COLORS.chart4 }, { key: 'D-SNP', color: CHART_COLORS.chart2 }] },
    { title: 'CMC Quality Domains', type: 'bar', data: [
      { domain: 'Preventive', score: 74 }, { domain: 'Chronic', score: 78 },
      { domain: 'BH', score: 68 }, { domain: 'LTSS', score: 72 },
      { domain: 'Transitions', score: 76 }, { domain: 'Experience', score: 82 },
    ], bars: [{ key: 'score', color: CHART_COLORS.chart3, name: 'Score' }] },
  ],
  table: { title: 'Cal MediConnect Metrics', headers: ['Metric', 'Current', 'Prior', 'Target', 'Change', 'Status'], rows: [
    ['CMC Enrollment', '18,400', '20,200', 'Transition', '-1,800', 'expected'],
    ['D-SNP Transition Rate', '62.4%', '48.2%', '75.0%', '+14.2pp', 'on-track'],
    ['Integrated Care Plan', '82.4%', '78.6%', '85.0%', '+3.8pp', 'on-track'],
    ['LTSS Coordination', '68.4%', '64.2%', '75.0%', '+4.2pp', 'improving'],
    ['Hospital Readmission', '14.8%', '16.2%', '<13.0%', '-1.4pp', 'improving'],
    ['Member Satisfaction', '84.2%', '82.1%', '85.0%', '+2.1pp', 'on-track'],
  ] },
};

const caIhss: DashboardData = {
  greeting: 'IHSS Coordination',
  subtitle: 'In-Home Supportive Services coordination — LTSS integration with Medi-Cal managed care',
  kpis: [
    { label: 'IHSS Recipients', value: '28,400', prev: '26,200', icon: Building2, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Care Coord. Rate', value: '64.2', prev: '58.4', icon: Network, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Authorized Hours/Mo', value: '186.4K', prev: '172.8K', icon: Clock, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'ER Diversion Rate', value: '72.8', prev: '68.4', icon: TrendingDown, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'IHSS Coordination Rate — Monthly', type: 'line', data: M12.map((m, i) => ({
      month: m, 'Coord Rate': +(56 + i * 0.7).toFixed(1), Target: 70,
    })), lines: [{ key: 'Coord Rate', color: CHART_COLORS.chart2 }, { key: 'Target', color: CHART_COLORS.chart4 }] },
    { title: 'IHSS Service Categories', type: 'bar', data: [
      { service: 'Personal Care', hours: 82400 }, { service: 'Domestic', hours: 48200 },
      { service: 'Paramedical', hours: 24800 }, { service: 'Transport', hours: 14200 },
      { service: 'Meal Prep', hours: 16800 },
    ], bars: [{ key: 'hours', color: CHART_COLORS.chart2, name: 'Monthly Hours' }] },
  ],
  table: { title: 'IHSS Coordination Metrics', headers: ['Metric', 'Current', 'Prior', 'Target', 'Change', 'Status'], rows: [
    ['IHSS Recipients Coordinated', '28,400', '26,200', '30,000', '+2,200', 'on-track'],
    ['Care Plan w/ IHSS Integration', '64.2%', '58.4%', '75.0%', '+5.8pp', 'improving'],
    ['Authorized Hours Utilized', '88.4%', '86.2%', '90.0%', '+2.2pp', 'on-track'],
    ['ER Visit Reduction (IHSS)', '72.8%', '68.4%', '75.0%', '+4.4pp', 'improving'],
    ['Hospitalization Avoidance', '62.4%', '58.8%', '68.0%', '+3.6pp', 'improving'],
    ['Member/Caregiver Satisfaction', '82.1%', '78.4%', '85.0%', '+3.7pp', 'on-track'],
  ] },
};

const caLtssAssessment: DashboardData = {
  greeting: 'LTSS Needs Assessment',
  subtitle: 'Long-term services and supports needs assessment — functional screening',
  kpis: [
    { label: 'Assessments Completed', value: '12,840', prev: '10,200', icon: ClipboardList, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Completion Rate', value: '74.2', prev: '68.4', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Avg TAT', value: '18.4', prev: '24.2', icon: Timer, trend: 'down', suffix: ' days', color: CHART_COLORS.chart3 },
    { label: 'LTSS Eligible', value: '42,800', prev: '38,400', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Assessment Completion — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Completed: 860 + i * 45, Target: 900 + i * 50,
    })), areas: [{ key: 'Target', color: CHART_COLORS.target, name: 'Target' }, { key: 'Completed', color: CHART_COLORS.chart2, name: 'Completed' }] },
    { title: 'LTSS Needs Identified', type: 'bar', data: [
      { need: 'Personal Care', pct: 68 }, { need: 'Home Mods', pct: 42 },
      { need: 'Transportation', pct: 54 }, { need: 'Meal Delivery', pct: 48 },
      { need: 'Caregiver Support', pct: 38 }, { need: 'DME', pct: 36 },
    ], bars: [{ key: 'pct', color: CHART_COLORS.chart2, name: '% Identified' }] },
  ],
  table: { title: 'LTSS Assessment Metrics', headers: ['Metric', 'Current', 'Prior', 'Target', 'Change', 'Status'], rows: [
    ['Assessment Completion Rate', '74.2%', '68.4%', '80.0%', '+5.8pp', 'improving'],
    ['Assessment-to-Service TAT', '18.4 days', '24.2 days', '<14 days', '-5.8 days', 'improving'],
    ['Needs Met Within 30 Days', '62.4%', '56.8%', '70.0%', '+5.6pp', 'improving'],
    ['Annual Reassessment Rate', '68.8%', '64.2%', '75.0%', '+4.6pp', 'improving'],
    ['LTSS Service Plan Created', '78.4%', '74.1%', '85.0%', '+4.3pp', 'on-track'],
    ['Member Satisfaction (LTSS)', '80.2%', '76.4%', '82.0%', '+3.8pp', 'on-track'],
  ] },
};

const caNfDiversion: DashboardData = {
  greeting: 'Nursing Facility Diversion',
  subtitle: 'Nursing facility diversion programs — HCBS transition and community placement',
  kpis: [
    { label: 'NF Diversions YTD', value: '1,840', prev: '1,420', icon: Building2, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Community Placement', value: '82.4', prev: '78.2', icon: MapPin, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'NF Days Avoided', value: '84.2K', prev: '68.4K', icon: Calendar, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
    { label: 'Cost Savings', value: '$12.4M', prev: '$8.8M', icon: DollarSign, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'NF Diversion — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Diversions: 120 + i * 12, 'Community Placed': 98 + i * 11,
    })), areas: [{ key: 'Diversions', color: CHART_COLORS.target, name: 'Diversions' }, { key: 'Community Placed', color: CHART_COLORS.chart1, name: 'Community Placed' }] },
    { title: 'Diversion Outcomes', type: 'bar', data: [
      { outcome: 'Home w/ IHSS', count: 680 }, { outcome: 'RCFE/Board & Care', count: 420 },
      { outcome: 'CBAS', count: 280 }, { outcome: 'ALW', count: 240 },
      { outcome: 'Other HCBS', count: 220 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart1, name: 'Members Placed' }] },
  ],
  table: { title: 'NF Diversion Metrics', headers: ['Metric', 'Current', 'Prior', 'Target', 'Change', 'Status'], rows: [
    ['NF Diversions (YTD)', '1,840', '1,420', '2,000', '+420', 'on-track'],
    ['Community Placement Rate', '82.4%', '78.2%', '85.0%', '+4.2pp', 'on-track'],
    ['NF Days Avoided (YTD)', '84,200', '68,400', '90,000', '+15,800', 'on-track'],
    ['90-Day Community Retention', '78.4%', '74.2%', '82.0%', '+4.2pp', 'improving'],
    ['Cost per Diversion', '$6,740', '$7,420', '<$7,000', '-$680', 'exceeding'],
    ['Member Satisfaction', '86.2%', '82.4%', '85.0%', '+3.8pp', 'exceeding'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   CA SDOH & HEALTH EQUITY (5)
   ═══════════════════════════════════════════════════════════════════ */

const caSdohScreening: DashboardData = {
  greeting: 'SDOH Screening Rates',
  subtitle: 'California SDOH screening mandates — social risk factor identification',
  kpis: [
    { label: 'SDOH Screening Rate', value: '62.4', prev: '48.2', icon: ScanLine, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Positive Screens', value: '84,200', prev: '62,400', icon: AlertTriangle, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Referral to CBO', value: '58.4', prev: '42.8', icon: Building2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Closed-Loop Rate', value: '34.2', prev: '24.1', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'SDOH Screening Rate — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Rate: +(46 + i * 1.4).toFixed(1), Target: 65,
    })), areas: [{ key: 'Target', color: CHART_COLORS.target, name: 'DHCS Target' }, { key: 'Rate', color: CHART_COLORS.chart2, name: 'Screening Rate' }] },
    { title: 'SDOH Domains Identified', type: 'bar', data: [
      { domain: 'Food Insecurity', pct: 28 }, { domain: 'Housing Instab.', pct: 22 },
      { domain: 'Transportation', pct: 18 }, { domain: 'Financial Strain', pct: 32 },
      { domain: 'Social Isolation', pct: 14 }, { domain: 'Interpersonal Safety', pct: 8 },
    ], bars: [{ key: 'pct', color: CHART_COLORS.chart4, name: '% of Positive Screens' }] },
  ],
  table: { title: 'SDOH Screening by Domain', headers: ['Domain', 'Screened', 'Positive', 'Referred', 'Closed Loop', 'Status'], rows: [
    ['Food Insecurity', '262,080', '42,400 (16.2%)', '28,420 (67.0%)', '38.4%', 'improving'],
    ['Housing Instability', '262,080', '34,800 (13.3%)', '22,180 (63.7%)', '28.2%', 'improving'],
    ['Transportation Barriers', '262,080', '28,420 (10.8%)', '18,840 (66.3%)', '42.1%', 'on-track'],
    ['Financial Strain', '262,080', '48,200 (18.4%)', '24,840 (51.5%)', '32.4%', 'at-risk'],
    ['Social Isolation', '262,080', '18,400 (7.0%)', '12,480 (67.8%)', '36.8%', 'improving'],
    ['Interpersonal Safety', '262,080', '12,840 (4.9%)', '10,240 (79.7%)', '52.1%', 'on-track'],
  ] },
};

const caEquityMeasures: DashboardData = {
  greeting: 'Health Equity Measures',
  subtitle: 'DHCS health equity accountability — disparity reduction and stratified performance',
  kpis: [
    { label: 'Equity Index', value: '72.4', prev: '66.8', icon: Scale, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Disparity Measures', value: '8', prev: '12', icon: TrendingDown, trend: 'down', suffix: '/18', color: CHART_COLORS.chart1 },
    { label: 'Largest Gap', value: '14.2', prev: '18.4', icon: AlertTriangle, trend: 'down', suffix: 'pp', color: CHART_COLORS.chart4 },
    { label: 'Equity Improvement', value: '+4.8', prev: '+2.4', icon: TrendingUp, trend: 'up', suffix: 'pp', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Disparity Gap Trend — Key Measures', type: 'line', data: [
      { year: '2022', 'Prenatal Gap': 18.4, 'BH Gap': 14.2, 'Chronic Gap': 12.8 },
      { year: '2023', 'Prenatal Gap': 16.2, 'BH Gap': 13.1, 'Chronic Gap': 11.4 },
      { year: '2024', 'Prenatal Gap': 14.8, 'BH Gap': 11.8, 'Chronic Gap': 10.2 },
      { year: '2025', 'Prenatal Gap': 12.4, 'BH Gap': 10.4, 'Chronic Gap': 8.8 },
    ], lines: [{ key: 'Prenatal Gap', color: CHART_COLORS.chart5 }, { key: 'BH Gap', color: CHART_COLORS.chart6 }, { key: 'Chronic Gap', color: CHART_COLORS.chart4 }] },
    { title: 'Performance by Race/Ethnicity', type: 'bar', data: [
      { group: 'Hispanic', composite: 68 }, { group: 'Black', composite: 62 },
      { group: 'White', composite: 74 }, { group: 'Asian/PI', composite: 78 },
      { group: 'AI/AN', composite: 58 }, { group: 'Overall', composite: 72 },
    ], bars: [{ key: 'composite', color: CHART_COLORS.chart2, name: 'HEDIS Composite %' }] },
  ],
  table: { title: 'Equity Stratification — Key Measures', headers: ['Measure', 'Black', 'Hispanic', 'White', 'Asian/PI', 'Max Gap', 'Status'], rows: [
    ['Prenatal 1st Trimester', '64.2%', '72.1%', '78.4%', '80.2%', '16.0pp', 'closing'],
    ['Well-Child 0–30 mo', '52.4%', '60.2%', '68.4%', '72.1%', '19.7pp', 'closing'],
    ['HbA1c Control <8%', '58.4%', '64.2%', '72.8%', '76.4%', '18.0pp', 'closing'],
    ['Depression Screening', '62.1%', '66.4%', '72.8%', '74.2%', '12.1pp', 'improving'],
    ['Postpartum Care', '62.8%', '70.4%', '76.2%', '78.1%', '15.3pp', 'closing'],
    ['Cervical Cancer Screening', '52.4%', '56.8%', '64.2%', '68.4%', '16.0pp', 'stable'],
  ] },
};

const caLanguageAccess: DashboardData = {
  greeting: 'Language Access',
  subtitle: 'Language services and interpreter use — Medi-Cal threshold and concentration languages',
  kpis: [
    { label: 'Interpreter Requests', value: '24,840', prev: '21,200', icon: Phone, trend: 'up', suffix: '/mo', color: CHART_COLORS.chart2 },
    { label: 'Fulfillment Rate', value: '94.2', prev: '91.4', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Threshold Languages', value: '12', prev: '12', icon: Megaphone, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Translated Materials', value: '98.4', prev: '96.2', icon: FileText, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Interpreter Request Volume — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Requests: 20200 + i * 420, Fulfilled: 19000 + i * 410,
    })), areas: [{ key: 'Requests', color: CHART_COLORS.target, name: 'Requests' }, { key: 'Fulfilled', color: CHART_COLORS.chart2, name: 'Fulfilled' }] },
    { title: 'Requests by Language', type: 'bar', data: [
      { language: 'Spanish', count: 14200 }, { language: 'Mandarin', count: 3840 },
      { language: 'Cantonese', count: 2420 }, { language: 'Vietnamese', count: 1840 },
      { language: 'Korean', count: 1220 }, { language: 'Armenian', count: 840 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Monthly Requests' }] },
  ],
  table: { title: 'Language Access — Threshold Languages', headers: ['Language', 'Members', 'Requests/Mo', 'Fulfillment', 'Avg Wait', 'Status'], rows: [
    ['Spanish', '168,000', '14,200', '96.2%', '2.4 min', 'exceeding'],
    ['Mandarin', '28,400', '3,840', '94.8%', '4.2 min', 'on-track'],
    ['Cantonese', '18,200', '2,420', '93.4%', '5.1 min', 'on-track'],
    ['Vietnamese', '14,800', '1,840', '92.1%', '6.2 min', 'on-track'],
    ['Korean', '10,200', '1,220', '91.4%', '7.4 min', 'improving'],
    ['Armenian', '6,400', '840', '90.8%', '8.1 min', 'improving'],
    ['Tagalog', '8,200', '680', '94.2%', '4.8 min', 'on-track'],
  ] },
};

const caNetworkAdequacy: DashboardData = {
  greeting: 'Network Adequacy (CA)',
  subtitle: 'California network adequacy standards — DHCS/DMHC provider ratio requirements',
  kpis: [
    { label: 'Standards Met', value: '42', prev: '38', icon: ShieldCheck, trend: 'up', suffix: '/48', color: CHART_COLORS.chart1 },
    { label: 'PCP Ratio', value: '1:1,420', prev: '1:1,580', icon: Stethoscope, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'BH Provider Gap', value: '84', prev: '124', icon: Brain, trend: 'down', suffix: 'FTE', color: CHART_COLORS.chart4 },
    { label: 'Specialty Wait', value: '12.4', prev: '16.2', icon: Clock, trend: 'down', suffix: ' days', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Network Adequacy Score — Monthly', type: 'line', data: M12.map((m, i) => ({
      month: m, Score: +(82 + i * 0.5).toFixed(1), Threshold: 85,
    })), lines: [{ key: 'Score', color: CHART_COLORS.chart2 }, { key: 'Threshold', color: CHART_COLORS.chart4 }] },
    { title: 'Provider-to-Member Ratios', type: 'bar', data: [
      { specialty: 'PCP', ratio: 92 }, { specialty: 'OB/GYN', ratio: 88 },
      { specialty: 'Pediatric', ratio: 86 }, { specialty: 'BH', ratio: 72 },
      { specialty: 'Dental', ratio: 82 }, { specialty: 'Specialist', ratio: 78 },
    ], bars: [{ key: 'ratio', color: CHART_COLORS.chart2, name: 'Adequacy Score' }] },
  ],
  table: { title: 'Network Adequacy by Specialty', headers: ['Specialty', 'Ratio', 'DHCS Std', 'Score', 'Gap (FTE)', 'Status'], rows: [
    ['Primary Care', '1:1,420', '1:2,000', '92%', '0', 'exceeding'],
    ['OB/GYN', '1:2,840', '1:3,000', '88%', '12', 'on-track'],
    ['Pediatric', '1:1,680', '1:2,000', '86%', '8', 'on-track'],
    ['Behavioral Health', '1:4,200', '1:3,000', '72%', '84', 'at-risk'],
    ['Dental', '1:3,200', '1:3,500', '82%', '0', 'on-track'],
    ['Endocrinology', '1:8,400', '1:8,000', '78%', '6', 'improving'],
    ['Cardiology', '1:6,200', '1:6,500', '84%', '0', 'on-track'],
  ] },
};

const caGeoAccess: DashboardData = {
  greeting: 'Geographic Access',
  subtitle: 'Time and distance standards — CA Medi-Cal geographic access compliance',
  kpis: [
    { label: 'Geo Standards Met', value: '86.4', prev: '82.1', icon: MapPin, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Avg Distance PCP', value: '4.2', prev: '5.1', icon: Ruler, trend: 'down', suffix: ' mi', color: CHART_COLORS.chart1 },
    { label: 'Rural Compliance', value: '72.4', prev: '66.8', icon: MapPin, trend: 'up', suffix: '%', color: CHART_COLORS.chart4 },
    { label: 'Counties Compliant', value: '48', prev: '42', icon: CheckCircle2, trend: 'up', suffix: '/58', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Geo Access Compliance — Monthly', type: 'line', data: M12.map((m, i) => ({
      month: m, Urban: +(90 + i * 0.3).toFixed(1), Rural: +(64 + i * 0.7).toFixed(1),
    })), lines: [{ key: 'Urban', color: CHART_COLORS.chart2 }, { key: 'Rural', color: CHART_COLORS.chart4 }] },
    { title: 'Distance by Specialty (miles)', type: 'bar', data: [
      { specialty: 'PCP', miles: 4.2 }, { specialty: 'Hospital', miles: 8.4 },
      { specialty: 'BH', miles: 12.6 }, { specialty: 'Pharmacy', miles: 3.8 },
      { specialty: 'Specialist', miles: 14.2 }, { specialty: 'OB/GYN', miles: 8.8 },
    ], bars: [{ key: 'miles', color: CHART_COLORS.chart2, name: 'Avg Distance (mi)' }] },
  ],
  table: { title: 'Geographic Access by Setting', headers: ['Provider Type', 'Urban Std', 'Urban Actual', 'Rural Std', 'Rural Actual', 'Status'], rows: [
    ['PCP', '10 mi / 30 min', '4.2 mi / 12 min', '15 mi / 45 min', '8.4 mi / 24 min', 'exceeding'],
    ['Hospital', '15 mi / 30 min', '8.4 mi / 18 min', '30 mi / 60 min', '22.4 mi / 42 min', 'on-track'],
    ['Behavioral Health', '15 mi / 30 min', '12.6 mi / 28 min', '30 mi / 60 min', '28.4 mi / 54 min', 'at-risk'],
    ['Pharmacy', '10 mi / 15 min', '3.8 mi / 8 min', '15 mi / 30 min', '6.2 mi / 14 min', 'exceeding'],
    ['OB/GYN', '15 mi / 30 min', '8.8 mi / 20 min', '30 mi / 60 min', '18.4 mi / 38 min', 'on-track'],
    ['Specialist', '15 mi / 30 min', '14.2 mi / 28 min', '30 mi / 60 min', '32.4 mi / 62 min', 'at-risk'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   CA REGULATORY & COMPLIANCE (6)
   ═══════════════════════════════════════════════════════════════════ */

const caDhcsAudit: DashboardData = {
  greeting: 'DHCS Medical Audit',
  subtitle: 'DHCS medical audit results — corrective action plans and compliance scoring',
  kpis: [
    { label: 'Audit Score', value: '84.2', prev: '78.4', icon: Shield, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Findings Open', value: '8', prev: '14', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'CAPs Active', value: '3', prev: '6', icon: FileText, trend: 'down', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Next Audit', value: 'Sep 2026', prev: 'Mar 2026', icon: Calendar, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Audit Scores — 4yr Trend', type: 'line', data: [
      { year: '2022', Score: 72.4, Threshold: 80 }, { year: '2023', Score: 76.2, Threshold: 80 },
      { year: '2024', Score: 78.4, Threshold: 80 }, { year: '2025', Score: 84.2, Threshold: 80 },
    ], lines: [{ key: 'Score', color: CHART_COLORS.chart1 }, { key: 'Threshold', color: CHART_COLORS.chart4 }] },
    { title: 'Findings by Category', type: 'bar', data: [
      { category: 'Utilization Mgmt', count: 3 }, { category: 'Access', count: 2 },
      { category: 'Quality Mgmt', count: 1 }, { category: 'Member Rights', count: 1 },
      { category: 'Delegation', count: 1 }, { category: 'Admin', count: 0 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart4, name: 'Open Findings' }] },
  ],
  table: { title: 'DHCS Audit Findings', headers: ['Finding', 'Category', 'Severity', 'CAP Due', 'Progress', 'Status'], rows: [
    ['UM denial notice timeliness', 'Utilization Mgmt', 'Major', 'Mar 2026', '72%', 'in-progress'],
    ['PA decision TAT (urgent)', 'Utilization Mgmt', 'Major', 'Apr 2026', '58%', 'in-progress'],
    ['Provider directory accuracy', 'Access', 'Minor', 'Feb 2026', '88%', 'on-track'],
    ['Grievance response timeliness', 'Member Rights', 'Minor', 'Mar 2026', '82%', 'on-track'],
    ['QM program evaluation', 'Quality Mgmt', 'Minor', 'May 2026', '42%', 'in-progress'],
    ['BH access appointment wait', 'Access', 'Major', 'Apr 2026', '64%', 'in-progress'],
  ] },
};

const caDmhcSurvey: DashboardData = {
  greeting: 'DMHC Routine Survey',
  subtitle: 'Department of Managed Health Care routine survey — compliance assessment',
  kpis: [
    { label: 'Survey Score', value: '88.4', prev: '84.2', icon: ShieldCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Deficiencies', value: '4', prev: '8', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Compliance Rate', value: '92.1', prev: '88.4', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Last Survey', value: 'Oct 2025', prev: 'Apr 2024', icon: Calendar, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'DMHC Survey Score — 4yr Trend', type: 'line', data: [
      { year: '2022', Score: 78.4, Pass: 80 }, { year: '2023', Score: 82.1, Pass: 80 },
      { year: '2024', Score: 84.2, Pass: 80 }, { year: '2025', Score: 88.4, Pass: 80 },
    ], lines: [{ key: 'Score', color: CHART_COLORS.chart1 }, { key: 'Pass', color: CHART_COLORS.chart4 }] },
    { title: 'Deficiencies by Category', type: 'bar', data: [
      { category: 'Access & Avail.', count: 1 }, { category: 'Quality Assurance', count: 1 },
      { category: 'Grievance Process', count: 1 }, { category: 'UM Processes', count: 1 },
      { category: 'Continuity of Care', count: 0 }, { category: 'Admin Capacity', count: 0 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart4, name: 'Deficiencies' }] },
  ],
  table: { title: 'DMHC Survey Results', headers: ['Category', 'Score', 'Threshold', 'Deficiencies', 'CAP Due', 'Status'], rows: [
    ['Access & Availability', '86.2%', '80.0%', '1', 'Mar 2026', 'on-track'],
    ['Quality Assurance', '84.8%', '80.0%', '1', 'Apr 2026', 'on-track'],
    ['Grievance Process', '82.4%', '80.0%', '1', 'Mar 2026', 'on-track'],
    ['Utilization Management', '88.2%', '80.0%', '1', 'Apr 2026', 'on-track'],
    ['Continuity of Care', '92.4%', '80.0%', '0', 'N/A', 'exceeding'],
    ['Administrative Capacity', '94.1%', '80.0%', '0', 'N/A', 'exceeding'],
  ] },
};

const caTatCompliance: DashboardData = {
  greeting: 'TAT Compliance',
  subtitle: 'Turnaround time compliance — prior auth, claims, grievances, appeals',
  kpis: [
    { label: 'Overall TAT Compliance', value: '91.4', prev: '87.2', icon: Timer, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'PA Urgent TAT', value: '96.8', prev: '94.2', icon: Zap, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Claims TAT', value: '94.2', prev: '91.8', icon: Clock, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Grievance TAT', value: '88.4', prev: '82.1', icon: MessageCircle, trend: 'up', suffix: '%', color: CHART_COLORS.chart4 },
  ],
  charts: [
    { title: 'TAT Compliance — Monthly', type: 'line', data: M12.map((m, i) => ({
      month: m, PA: +(92 + i * 0.4).toFixed(1), Claims: +(89 + i * 0.5).toFixed(1), Grievance: +(80 + i * 0.7).toFixed(1),
    })), lines: [{ key: 'PA', color: CHART_COLORS.chart1 }, { key: 'Claims', color: CHART_COLORS.chart2 }, { key: 'Grievance', color: CHART_COLORS.chart4 }] },
    { title: 'TAT by Process Type', type: 'bar', data: [
      { process: 'PA Urgent (72hr)', rate: 96.8 }, { process: 'PA Standard (5d)', rate: 92.4 },
      { process: 'Claims (30d)', rate: 94.2 }, { process: 'Claims (90d)', rate: 98.4 },
      { process: 'Grievance (30d)', rate: 88.4 }, { process: 'Appeal (30d)', rate: 86.2 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart1, name: 'Compliance %' }] },
  ],
  table: { title: 'TAT Compliance by Process', headers: ['Process', 'Standard', 'Compliance', 'Avg TAT', 'Volume', 'Status'], rows: [
    ['PA — Urgent', '72 hours', '96.8%', '48 hrs', '2,840/mo', 'exceeding'],
    ['PA — Standard', '5 bus. days', '92.4%', '3.8 days', '8,420/mo', 'on-track'],
    ['PA — BH Urgent', '72 hours', '94.2%', '52 hrs', '840/mo', 'on-track'],
    ['Claims — Clean', '30 days', '94.2%', '18 days', '142K/mo', 'on-track'],
    ['Claims — All', '90 days', '98.4%', '42 days', '168K/mo', 'exceeding'],
    ['Grievance — Standard', '30 days', '88.4%', '22 days', '420/mo', 'at-risk'],
    ['Appeal — Standard', '30 days', '86.2%', '24 days', '280/mo', 'at-risk'],
  ] },
};

const caGrievanceAppeal: DashboardData = {
  greeting: 'Grievance & Appeal Rates',
  subtitle: 'California Medi-Cal grievance and appeal tracking — DHCS/DMHC compliance',
  kpis: [
    { label: 'Grievance Rate', value: '2.4', prev: '3.1', icon: MessageCircle, trend: 'down', suffix: '/1K', color: CHART_COLORS.chart1 },
    { label: 'Appeal Rate', value: '0.8', prev: '1.1', icon: Scale, trend: 'down', suffix: '/1K', color: CHART_COLORS.chart1 },
    { label: 'Resolution Rate', value: '92.4', prev: '88.2', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Avg Resolution Time', value: '18.4', prev: '24.2', icon: Clock, trend: 'down', suffix: ' days', color: CHART_COLORS.chart3 },
  ],
  charts: [
    { title: 'Grievance & Appeal Volume — Monthly', type: 'line', data: M12.map((m, i) => ({
      month: m, Grievances: Math.max(340, 420 - i * 8), Appeals: Math.max(120, 160 - i * 4),
    })), lines: [{ key: 'Grievances', color: CHART_COLORS.chart4 }, { key: 'Appeals', color: CHART_COLORS.chart5 }] },
    { title: 'Grievances by Category', type: 'bar', data: [
      { category: 'Quality of Care', count: 142 }, { category: 'Access', count: 124 },
      { category: 'Billing/Claims', count: 108 }, { category: 'Customer Svc', count: 86 },
      { category: 'Authorization', count: 64 }, { category: 'Other', count: 42 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart4, name: 'Monthly Count' }] },
  ],
  table: { title: 'Grievance & Appeal Detail', headers: ['Category', 'Volume', 'Rate/1K', 'Avg TAT', 'Upheld %', 'Status'], rows: [
    ['Quality of Care (Grievance)', '142/mo', '0.34', '16 days', 'N/A', 'improving'],
    ['Access/Availability (Grievance)', '124/mo', '0.30', '18 days', 'N/A', 'improving'],
    ['Billing/Claims (Grievance)', '108/mo', '0.26', '14 days', 'N/A', 'on-track'],
    ['Standard Appeal', '180/mo', '0.43', '22 days', '32%', 'improving'],
    ['Expedited Appeal', '48/mo', '0.11', '52 hrs', '28%', 'on-track'],
    ['State Fair Hearing', '24/mo', '0.06', '68 days', '18%', 'on-track'],
  ] },
};

const caPna: DashboardData = {
  greeting: 'Provider Network Adequacy',
  subtitle: 'Network adequacy provider ratios — DHCS/DMHC compliance reporting',
  kpis: [
    { label: 'Network Score', value: '86.4', prev: '82.1', icon: Network, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Active Providers', value: '18,420', prev: '16,800', icon: Stethoscope, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Accepting New', value: '72.4', prev: '68.2', icon: UserCheck, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Directory Accuracy', value: '94.8', prev: '91.2', icon: Database, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Network Growth — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Providers: 16400 + i * 180, Target: 16000 + i * 200,
    })), areas: [{ key: 'Target', color: CHART_COLORS.target, name: 'Target' }, { key: 'Providers', color: CHART_COLORS.chart2, name: 'Active Providers' }] },
    { title: 'Provider Distribution by Type', type: 'bar', data: [
      { type: 'PCP', count: 4840 }, { type: 'Specialist', count: 5200 },
      { type: 'BH', count: 2420 }, { type: 'OB/GYN', count: 1840 },
      { type: 'Dental', count: 2420 }, { type: 'Vision', count: 1700 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart2, name: 'Active Providers' }] },
  ],
  table: { title: 'Provider Network by Specialty', headers: ['Specialty', 'Active', 'Accepting New', 'Ratio', 'Standard', 'Status'], rows: [
    ['Primary Care', '4,840', '3,680 (76.0%)', '1:1,420', '1:2,000', 'exceeding'],
    ['Specialist (Avg)', '5,200', '3,640 (70.0%)', '1:1,320', '1:1,500', 'on-track'],
    ['Behavioral Health', '2,420', '1,580 (65.3%)', '1:4,200', '1:3,000', 'at-risk'],
    ['OB/GYN', '1,840', '1,380 (75.0%)', '1:2,840', '1:3,000', 'on-track'],
    ['Dental', '2,420', '1,840 (76.0%)', '1:3,200', '1:3,500', 'on-track'],
    ['Vision', '1,700', '1,240 (72.9%)', '1:4,800', '1:5,000', 'on-track'],
  ] },
};

const caEncounterData: DashboardData = {
  greeting: 'Encounter Data Accuracy',
  subtitle: 'Encounter submission accuracy — DHCS encounter data quality and timeliness',
  kpis: [
    { label: 'Submission Rate', value: '97.4', prev: '95.2', icon: Database, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Acceptance Rate', value: '94.8', prev: '92.1', icon: CheckCircle2, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Rejection Rate', value: '2.6', prev: '4.8', icon: AlertTriangle, trend: 'down', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Avg Submission Lag', value: '14.2', prev: '18.4', icon: Timer, trend: 'down', suffix: ' days', color: CHART_COLORS.chart3 },
  ],
  charts: [
    { title: 'Encounter Submission — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Submitted: 168000 + i * 2400, Accepted: 158000 + i * 2600,
    })), areas: [{ key: 'Submitted', color: CHART_COLORS.target, name: 'Submitted' }, { key: 'Accepted', color: CHART_COLORS.chart1, name: 'Accepted' }] },
    { title: 'Rejection Reasons', type: 'bar', data: [
      { reason: 'Invalid Dx', count: 1840 }, { reason: 'Member ID', count: 1420 },
      { reason: 'Provider NPI', count: 1080 }, { reason: 'Date Logic', count: 840 },
      { reason: 'Duplicate', count: 620 }, { reason: 'Other', count: 480 },
    ], bars: [{ key: 'count', color: CHART_COLORS.chart4, name: 'Monthly Rejections' }] },
  ],
  table: { title: 'Encounter Data Quality', headers: ['Metric', 'Current', 'Prior', 'DHCS Std', 'Change', 'Status'], rows: [
    ['Overall Submission Rate', '97.4%', '95.2%', '95.0%', '+2.2pp', 'exceeding'],
    ['Acceptance Rate', '94.8%', '92.1%', '90.0%', '+2.7pp', 'exceeding'],
    ['Professional Encounters', '96.8%', '94.4%', '95.0%', '+2.4pp', 'on-track'],
    ['Institutional Encounters', '98.2%', '96.8%', '95.0%', '+1.4pp', 'exceeding'],
    ['Pharmacy Encounters', '97.4%', '95.8%', '95.0%', '+1.6pp', 'on-track'],
    ['Avg Submission Lag', '14.2 days', '18.4 days', '<21 days', '-4.2 days', 'exceeding'],
    ['Data Completeness', '96.2%', '94.4%', '93.0%', '+1.8pp', 'exceeding'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   MEDI-CAL CARE GAPS (5)
   ═══════════════════════════════════════════════════════════════════ */

const caGapsDashboard: DashboardData = {
  greeting: 'Gap Closure Dashboard',
  subtitle: 'California Medi-Cal care gap overview — open gaps, closure rates, and outreach',
  kpis: [
    { label: 'Total Open Gaps', value: '186K', prev: '224K', icon: CircleDot, trend: 'down', suffix: '', color: CHART_COLORS.chart5 },
    { label: 'Closure Rate YTD', value: '34.2', prev: '28.4', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Members w/ 3+ Gaps', value: '42,800', prev: '52,400', icon: AlertTriangle, trend: 'down', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Outreach Attempts', value: '284K', prev: '218K', icon: Megaphone, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'Gap Closure — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Open: 228000 - i * 3800, Closed: 52000 + i * 4200,
    })), areas: [{ key: 'Open', color: CHART_COLORS.target, name: 'Open Gaps' }, { key: 'Closed', color: CHART_COLORS.chart1, name: 'Closed YTD' }] },
    { title: 'Gaps by Domain', type: 'bar', data: [
      { domain: 'Child/Adolescent', gaps: 48200 }, { domain: 'Women Health', gaps: 34800 },
      { domain: 'Chronic Care', gaps: 42400 }, { domain: 'Behavioral', gaps: 28400 },
      { domain: 'Preventive', gaps: 22800 }, { domain: 'Other', gaps: 9400 },
    ], bars: [{ key: 'gaps', color: CHART_COLORS.chart5, name: 'Open Gaps' }] },
  ],
  table: { title: 'Top Open Gap Measures', headers: ['Measure', 'Open Gaps', 'Eligible', 'Rate', 'Closure Δ', 'Status'], rows: [
    ['Well-Child 0–30 mo', '10,560', '28,400', '62.8%', '+4.0pp', 'improving'],
    ['Adolescent Well-Care', '28,580', '62,400', '54.2%', '+5.6pp', 'improving'],
    ['Cervical Cancer Screening', '24,840', '58,200', '57.3%', '+2.2pp', 'improving'],
    ['Lead Screening', '12,480', '32,800', '62.0%', '+3.7pp', 'on-track'],
    ['Developmental Screening', '8,100', '18,600', '56.4%', '+8.2pp', 'improving'],
    ['Immunization Combo 10', '14,200', '23,600', '39.8%', '+2.4pp', 'at-risk'],
    ['Depression Screening', '52,400', '168,000', '68.8%', '+7.2pp', 'improving'],
  ] },
};

const caGapsByMeasure: DashboardData = {
  greeting: 'Gaps by Measure',
  subtitle: 'Measure-level California Medi-Cal care gaps — detail by HEDIS/MCAS measure',
  kpis: [
    { label: 'Measures Tracked', value: '22', prev: '22', icon: Layers, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Above 50th %ile', value: '14', prev: '10', icon: ArrowUpRight, trend: 'up', suffix: '/22', color: CHART_COLORS.chart1 },
    { label: 'Biggest Opportunity', value: 'AWC', prev: 'AWC', icon: Focus, trend: 'up', suffix: '', color: CHART_COLORS.chart4 },
    { label: 'Fastest Closing', value: 'DEV', prev: 'PPC', icon: Zap, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Gap Count by Measure — Top 8', type: 'bar', data: [
      { measure: 'AWC', gaps: 28580 }, { measure: 'CCS', gaps: 24840 },
      { measure: 'Depression', gaps: 52400 }, { measure: 'Combo 10', gaps: 14200 },
      { measure: 'W30', gaps: 10560 }, { measure: 'Lead Scr.', gaps: 12480 },
      { measure: 'Dev Scr.', gaps: 8100 }, { measure: 'Postpartum', gaps: 6840 },
    ], bars: [{ key: 'gaps', color: CHART_COLORS.chart5, name: 'Open Gaps' }] },
    { title: 'Closure Velocity by Measure (pp/mo)', type: 'bar', data: [
      { measure: 'Dev Scr.', velocity: 0.9 }, { measure: 'Depression', velocity: 0.8 },
      { measure: 'AWC', velocity: 0.6 }, { measure: 'W30', velocity: 0.5 },
      { measure: 'Prenatal', velocity: 0.7 }, { measure: 'Combo 10', velocity: 0.3 },
    ], bars: [{ key: 'velocity', color: CHART_COLORS.chart1, name: 'pp/month' }] },
  ],
  table: { title: 'Gap Detail by Measure', headers: ['Measure', 'Eligible', 'Compliant', 'Rate', 'Open Gaps', 'Velocity', 'Status'], rows: [
    ['Well-Child 0–30 mo (W30)', '28,400', '17,840', '62.8%', '10,560', '+0.5pp/mo', 'improving'],
    ['Adolescent Well-Care (AWC)', '62,400', '33,820', '54.2%', '28,580', '+0.6pp/mo', 'improving'],
    ['Cervical Cancer Screening', '58,200', '33,360', '57.3%', '24,840', '+0.2pp/mo', 'stable'],
    ['Prenatal 1st Tri (PPC)', '8,240', '6,114', '74.2%', '2,126', '+0.7pp/mo', 'on-track'],
    ['Dev. Screening (ASQ)', '18,600', '10,490', '56.4%', '8,110', '+0.9pp/mo', 'improving'],
    ['Combo 10 Immunization', '23,600', '9,384', '39.8%', '14,216', '+0.3pp/mo', 'at-risk'],
    ['Lead Screening (LSC)', '32,800', '20,340', '62.0%', '12,460', '+0.4pp/mo', 'on-track'],
    ['Depression Screening', '168,000', '115,600', '68.8%', '52,400', '+0.8pp/mo', 'improving'],
  ] },
};

const caGapsOutreach: DashboardData = {
  greeting: 'Outreach & Campaigns',
  subtitle: 'California Medi-Cal outreach campaigns — gap closure and member engagement',
  kpis: [
    { label: 'Active Campaigns', value: '14', prev: '10', icon: Megaphone, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Members Reached', value: '124K', prev: '86K', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Reach Rate', value: '68.4', prev: '62.1', icon: Phone, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Conversion Rate', value: '24.8', prev: '18.4', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
  ],
  charts: [
    { title: 'Outreach Volume — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Attempts: 18000 + i * 1200, Reached: 12000 + i * 1000,
    })), areas: [{ key: 'Attempts', color: CHART_COLORS.target, name: 'Attempts' }, { key: 'Reached', color: CHART_COLORS.chart2, name: 'Reached' }] },
    { title: 'Campaign Effectiveness', type: 'bar', data: [
      { campaign: 'Well-Child Reminder', conversion: 28 }, { campaign: 'Prenatal Outreach', conversion: 34 },
      { campaign: 'Immunization Drive', conversion: 22 }, { campaign: 'BH Screening', conversion: 18 },
      { campaign: 'Chronic Care FU', conversion: 26 }, { campaign: 'Annual Visit', conversion: 20 },
    ], bars: [{ key: 'conversion', color: CHART_COLORS.chart1, name: 'Conversion Rate %' }] },
  ],
  table: { title: 'Active Campaigns', headers: ['Campaign', 'Target Pop', 'Attempts', 'Reached', 'Converted', 'Status'], rows: [
    ['Well-Child Visit Reminder', '10,560', '8,420', '6,240 (74.1%)', '1,748 (28.0%)', 'active'],
    ['Prenatal Care Outreach', '2,126', '1,840', '1,480 (80.4%)', '503 (34.0%)', 'active'],
    ['Immunization Campaign', '14,216', '10,840', '7,420 (68.5%)', '1,632 (22.0%)', 'active'],
    ['BH Screening Campaign', '52,400', '28,420', '18,400 (64.7%)', '3,312 (18.0%)', 'active'],
    ['Annual Wellness Visit', '28,580', '18,200', '12,840 (70.5%)', '2,568 (20.0%)', 'active'],
    ['Chronic Disease Follow-Up', '42,400', '24,200', '16,840 (69.6%)', '4,378 (26.0%)', 'active'],
  ] },
};

const caIraOutreach: DashboardData = {
  greeting: 'IRA / Annual Visit Outreach',
  subtitle: 'Initial Risk Assessment and annual visit outreach — CalAIM IHA/IRA compliance',
  kpis: [
    { label: 'IRA Completion', value: '64.2', prev: '58.4', icon: ClipboardList, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'New Member IHA', value: '72.4', prev: '66.8', icon: Stethoscope, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'Annual Visit Rate', value: '48.2', prev: '42.1', icon: Calendar, trend: 'up', suffix: '%', color: CHART_COLORS.chart2 },
    { label: 'Outreach Attempts', value: '86K', prev: '64K', icon: Phone, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
  ],
  charts: [
    { title: 'IRA/IHA Completion — Monthly', type: 'line', data: M12.map((m, i) => ({
      month: m, IRA: +(56 + i * 0.7).toFixed(1), IHA: +(64 + i * 0.7).toFixed(1),
    })), lines: [{ key: 'IRA', color: CHART_COLORS.chart2 }, { key: 'IHA', color: CHART_COLORS.chart1 }] },
    { title: 'IRA by Member Tenure', type: 'bar', data: [
      { tenure: 'New (0-120d)', rate: 72 }, { tenure: '4-12 mo', rate: 64 },
      { tenure: '1-2 yr', rate: 58 }, { tenure: '2-5 yr', rate: 52 },
      { tenure: '5+ yr', rate: 48 },
    ], bars: [{ key: 'rate', color: CHART_COLORS.chart2, name: 'IRA Rate %' }] },
  ],
  table: { title: 'IRA/IHA Outreach Metrics', headers: ['Metric', 'Current', 'Prior', 'Target', 'Change', 'Status'], rows: [
    ['New Member IHA (120 days)', '72.4%', '66.8%', '80.0%', '+5.6pp', 'improving'],
    ['IRA Completion (Annual)', '64.2%', '58.4%', '75.0%', '+5.8pp', 'improving'],
    ['Annual PCP Visit', '48.2%', '42.1%', '55.0%', '+6.1pp', 'improving'],
    ['Outreach — 1st Attempt Reach', '42.4%', '38.2%', '50.0%', '+4.2pp', 'improving'],
    ['Outreach — 3-Attempt Reach', '68.4%', '62.8%', '75.0%', '+5.6pp', 'improving'],
    ['Outreach — Conversion Rate', '24.8%', '18.4%', '30.0%', '+6.4pp', 'improving'],
  ] },
};

const caChwOutreach: DashboardData = {
  greeting: 'CHW & Promotora Outreach',
  subtitle: 'Community Health Worker and Promotora programs — field-based outreach outcomes',
  kpis: [
    { label: 'Active CHWs', value: '124', prev: '86', icon: Users, trend: 'up', suffix: '', color: CHART_COLORS.chart2 },
    { label: 'Members Engaged', value: '18,400', prev: '12,800', icon: Heart, trend: 'up', suffix: '', color: CHART_COLORS.chart1 },
    { label: 'Gap Closure (CHW)', value: '42.8', prev: '34.2', icon: Target, trend: 'up', suffix: '%', color: CHART_COLORS.chart1 },
    { label: 'SDOH Referrals', value: '4,840', prev: '3,200', icon: Building2, trend: 'up', suffix: '', color: CHART_COLORS.chart3 },
  ],
  charts: [
    { title: 'CHW Engagement — Monthly', type: 'area', data: M12.map((m, i) => ({
      month: m, Engaged: 11400 + i * 640, 'Gaps Closed': 4200 + i * 380,
    })), areas: [{ key: 'Engaged', color: CHART_COLORS.target, name: 'Members Engaged' }, { key: 'Gaps Closed', color: CHART_COLORS.chart1, name: 'Gaps Closed' }] },
    { title: 'CHW Outcomes by Focus Area', type: 'bar', data: [
      { area: 'Well-Child Visits', closure: 48 }, { area: 'Prenatal Care', closure: 52 },
      { area: 'Immunizations', closure: 38 }, { area: 'SDOH Navigation', closure: 62 },
      { area: 'BH Engagement', closure: 34 }, { area: 'Chronic Disease', closure: 42 },
    ], bars: [{ key: 'closure', color: CHART_COLORS.chart1, name: 'Closure/Success Rate %' }] },
  ],
  table: { title: 'CHW/Promotora Program Metrics', headers: ['Metric', 'Current', 'Prior', 'Target', 'Change', 'Status'], rows: [
    ['Active CHW/Promotoras', '124', '86', '140', '+38', 'on-track'],
    ['Members Engaged', '18,400', '12,800', '20,000', '+5,600', 'on-track'],
    ['Home Visits Completed', '8,420/mo', '5,840/mo', '10,000/mo', '+2,580', 'improving'],
    ['Gap Closure Rate (CHW)', '42.8%', '34.2%', '45.0%', '+8.6pp', 'on-track'],
    ['SDOH Referrals Made', '4,840/mo', '3,200/mo', '5,000/mo', '+1,640', 'on-track'],
    ['Member Satisfaction (CHW)', '92.4%', '88.2%', '90.0%', '+4.2pp', 'exceeding'],
  ] },
};

/* ═══════════════════════════════════════════════════════════════════
   EXPORT MAP
   ═══════════════════════════════════════════════════════════════════ */
export const CALIFORNIA_PAGE_DATA: Record<string, DashboardData> = {
  // CA Managed Care Performance
  'ca-mcas': caMcas,
  'ca-mpla': caMpla,
  'ca-auto-assignment': caAutoAssignment,
  'ca-dhcs-dashboard': caDhcsDashboard,
  'ca-plan-comparison': caPlanComparison,
  // CalAIM & QIP
  'ca-ecm': caEcm,
  'ca-community-supports': caCommunitySupports,
  'ca-pop-health-mgmt': caPopHealthMgmt,
  'ca-bhqip': caBhqip,
  'ca-qip-measures': caQipMeasures,
  // Medi-Cal HEDIS
  'ca-hedis-current': caHedisCurrent,
  'ca-hedis-trending': caHedisTrending,
  'ca-hedis-hybrid': caHedisHybrid,
  'ca-p4p-hedis': caP4pHedis,
  // CA Maternal & Child Health
  'ca-prenatal-postpartum': caPrenatalPostpartum,
  'ca-ccs': caCcs,
  'ca-well-child': caWellChild,
  'ca-adolescent-well': caAdolescentWell,
  'ca-developmental-screen': caDevelopmentalScreen,
  'ca-bfi': caBfi,
  // CA Behavioral Health
  'ca-smhs': caSmhs,
  'ca-dmc-ods': caDmcOds,
  'ca-bh-incentive': caBhIncentive,
  'ca-mhp-performance': caMhpPerformance,
  'ca-screening-referral': caScreeningReferral,
  // CA LTSS & Duals
  'ca-dsnp': caDsnp,
  'ca-calmediconnect': caCalmediconnect,
  'ca-ihss': caIhss,
  'ca-ltss-assessment': caLtssAssessment,
  'ca-nf-diversion': caNfDiversion,
  // CA SDOH & Health Equity
  'ca-sdoh-screening': caSdohScreening,
  'ca-equity-measures': caEquityMeasures,
  'ca-language-access': caLanguageAccess,
  'ca-network-adequacy': caNetworkAdequacy,
  'ca-geo-access': caGeoAccess,
  // CA Regulatory & Compliance
  'ca-dhcs-audit': caDhcsAudit,
  'ca-dmhc-survey': caDmhcSurvey,
  'ca-tat-compliance': caTatCompliance,
  'ca-grievance-appeal': caGrievanceAppeal,
  'ca-pna': caPna,
  'ca-encounter-data': caEncounterData,
  // Medi-Cal Care Gaps
  'ca-gaps-dashboard': caGapsDashboard,
  'ca-gaps-by-measure': caGapsByMeasure,
  'ca-gaps-outreach': caGapsOutreach,
  'ca-ira-outreach': caIraOutreach,
  'ca-chw-outreach': caChwOutreach,
};
