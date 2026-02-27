import { ALL_CM_DATA, FULL_WORK_QUEUE, TEAM_WORKLOADS } from '@/config/careManagementData';
import type { ChartConfig } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   CHART DATA FOR ALL 8 CM SUBPAGES
   Each function returns { chart1, chart2 } ChartConfig objects
   ═══════════════════════════════════════════════════════════════ */

/* ── 1. My Work Queue ── */
export function getWorkQueueCharts(): { chart1: ChartConfig; chart2: ChartConfig } {
  // Chart 1: Items by Source
  const sourceCounts: Record<string, number> = {};
  const sourceColors: Record<string, string> = {
    assessment: '#6C2BD9', outreach: '#1e40af', 'care-plan': '#046C4E',
    referral: '#9B6F12', transition: '#C81E1E',
  };
  const sourceLabels: Record<string, string> = {
    assessment: 'Assessment', outreach: 'Outreach', 'care-plan': 'Care Plan',
    referral: 'Referral', transition: 'Transition',
  };
  for (const item of FULL_WORK_QUEUE) {
    sourceCounts[item.source] = (sourceCounts[item.source] || 0) + 1;
  }
  const chart1: ChartConfig = {
    title: 'Items by Source',
    type: 'bar',
    data: Object.entries(sourceCounts).map(([src, count]) => ({
      name: sourceLabels[src] || src, count, color: sourceColors[src] || '#2563eb',
    })),
    bars: [{ key: 'count', color: '#2563eb', name: 'Items' }],
  };

  // Chart 2: Items by Priority
  const prioCounts: Record<string, number> = {};
  const prioColors: Record<string, string> = {
    Critical: '#991b1b', High: '#e11d48', Medium: '#d97706', Low: '#2563eb',
  };
  for (const item of FULL_WORK_QUEUE) {
    prioCounts[item.priority] = (prioCounts[item.priority] || 0) + 1;
  }
  const chart2: ChartConfig = {
    title: 'Items by Priority',
    type: 'bar',
    data: ['Critical', 'High', 'Medium', 'Low'].map(p => ({
      name: p, count: prioCounts[p] || 0, color: prioColors[p],
    })),
    bars: [{ key: 'count', color: '#2563eb', name: 'Items' }],
  };

  return { chart1, chart2 };
}

/* ── 2. Team Queue ── */
export function getTeamQueueCharts(): { chart1: ChartConfig; chart2: ChartConfig } {
  // Names are already abbreviated (e.g. "J. Rivera") — use as-is
  const shortName = (n: string) => n;

  const chart1: ChartConfig = {
    title: 'Workload by Team Member',
    type: 'bar',
    data: TEAM_WORKLOADS.map(m => ({
      name: shortName(m.name), Open: m.openItems, Overdue: m.overdueItems,
    })),
    bars: [
      { key: 'Open', color: '#2563eb', name: 'Open' },
      { key: 'Overdue', color: '#e11d48', name: 'Overdue' },
    ],
  };

  const chart2: ChartConfig = {
    title: 'SLA Compliance by Member',
    type: 'bar',
    data: TEAM_WORKLOADS.map(m => ({
      name: shortName(m.name), compliance: m.slaCompliance,
      color: m.slaCompliance >= 90 ? '#059669' : m.slaCompliance >= 75 ? '#d97706' : '#e11d48',
    })),
    bars: [{ key: 'compliance', color: '#059669', name: 'SLA %' }],
  };

  return { chart1, chart2 };
}

/* ── 3. Care Plans ── */
export function getCarePlansCharts(): { chart1: ChartConfig; chart2: ChartConfig } {
  // Chart 1: Plans by Condition (stacked by status)
  const condMap: Record<string, Record<string, number>> = {};
  for (const d of ALL_CM_DATA) {
    for (const cp of d.carePlans) {
      const cond = cp.condition || 'General';
      if (!condMap[cond]) condMap[cond] = { Active: 0, Draft: 0, Completed: 0 };
      const bucket = cp.status === 'Archived' ? 'Completed' : cp.status;
      condMap[cond][bucket] = (condMap[cond][bucket] || 0) + 1;
    }
  }
  const chart1: ChartConfig = {
    title: 'Plans by Condition',
    type: 'bar',
    data: Object.entries(condMap).map(([cond, counts]) => ({
      name: cond.length > 14 ? cond.slice(0, 12) + '…' : cond,
      Active: counts.Active || 0, Draft: counts.Draft || 0, Completed: counts.Completed || 0,
    })),
    bars: [
      { key: 'Active', color: '#2563eb', name: 'Active' },
      { key: 'Draft', color: '#64748b', name: 'Draft' },
      { key: 'Completed', color: '#059669', name: 'Completed' },
    ],
  };

  // Chart 2: Goal Status Distribution
  const goalCounts: Record<string, number> = { Met: 0, 'In Progress': 0, 'At Risk': 0, 'Not Started': 0 };
  const goalColors: Record<string, string> = {
    Met: '#059669', 'In Progress': '#2563eb', 'At Risk': '#e11d48', 'Not Started': '#94a3b8',
  };
  for (const d of ALL_CM_DATA) {
    for (const cp of d.carePlans) {
      for (const g of cp.goals) {
        goalCounts[g.status] = (goalCounts[g.status] || 0) + 1;
      }
    }
  }
  const chart2: ChartConfig = {
    title: 'Goal Status Distribution',
    type: 'bar',
    data: Object.entries(goalCounts).map(([status, count]) => ({
      name: status, count, color: goalColors[status],
    })),
    bars: [{ key: 'count', color: '#2563eb', name: 'Goals' }],
  };

  return { chart1, chart2 };
}

/* ── 4. Assessments ── */
export function getAssessmentsCharts(): { chart1: ChartConfig; chart2: ChartConfig } {
  // Chart 1: Assessments by Type (stacked by status)
  const typeMap: Record<string, Record<string, number>> = {};
  for (const d of ALL_CM_DATA) {
    for (const a of d.assessments) {
      if (!typeMap[a.type]) typeMap[a.type] = { Completed: 0, Due: 0, Overdue: 0, 'In Progress': 0 };
      typeMap[a.type][a.status] = (typeMap[a.type][a.status] || 0) + 1;
    }
  }
  const chart1: ChartConfig = {
    title: 'Assessments by Type',
    type: 'bar',
    data: Object.entries(typeMap).map(([type, counts]) => ({
      name: type.length > 14 ? type.slice(0, 12) + '…' : type,
      Completed: counts.Completed || 0, Due: counts.Due || 0,
      Overdue: counts.Overdue || 0, 'In Progress': counts['In Progress'] || 0,
    })),
    bars: [
      { key: 'Completed', color: '#059669', name: 'Completed' },
      { key: 'Due', color: '#d97706', name: 'Due' },
      { key: 'Overdue', color: '#e11d48', name: 'Overdue' },
      { key: 'In Progress', color: '#2563eb', name: 'In Progress' },
    ],
  };

  // Chart 2: Completion Rate by Risk Tier
  const riskData: Record<string, { total: number; completed: number }> = {
    HIGH: { total: 0, completed: 0 }, MEDIUM: { total: 0, completed: 0 }, LOW: { total: 0, completed: 0 },
  };
  const riskColors: Record<string, string> = { HIGH: '#e11d48', MEDIUM: '#d97706', LOW: '#059669' };
  for (const d of ALL_CM_DATA) {
    for (const a of d.assessments) {
      riskData[d.patient.riskLevel].total++;
      if (a.status === 'Completed') riskData[d.patient.riskLevel].completed++;
    }
  }
  const chart2: ChartConfig = {
    title: 'Completion Rate by Risk Tier',
    type: 'bar',
    data: ['HIGH', 'MEDIUM', 'LOW'].map(r => ({
      name: r, rate: riskData[r].total > 0 ? Math.round((riskData[r].completed / riskData[r].total) * 100) : 0,
      color: riskColors[r],
    })),
    bars: [{ key: 'rate', color: '#2563eb', name: 'Completion %' }],
  };

  return { chart1, chart2 };
}

/* ── 5. Outreach & Engagement ── */
export function getOutreachCharts(): { chart1: ChartConfig; chart2: ChartConfig } {
  // Chart 1: Outreach by Channel (stacked by outcome category)
  const channelMap: Record<string, Record<string, number>> = {};
  for (const d of ALL_CM_DATA) {
    for (const o of d.outreach) {
      if (!channelMap[o.channel]) channelMap[o.channel] = { Reached: 0, Voicemail: 0, 'No Answer': 0, Other: 0 };
      const outcome = o.outcome.includes('Reached') || o.outcome.includes('Completed') ? 'Reached'
        : o.outcome.includes('Voicemail') ? 'Voicemail'
        : o.outcome.includes('No Answer') ? 'No Answer'
        : 'Other';
      channelMap[o.channel][outcome]++;
    }
  }
  const chart1: ChartConfig = {
    title: 'Outreach by Channel',
    type: 'bar',
    data: ['Phone', 'SMS', 'Email', 'Mail'].filter(c => channelMap[c]).map(c => ({
      name: c, Reached: channelMap[c]?.Reached || 0, Voicemail: channelMap[c]?.Voicemail || 0,
      'No Answer': channelMap[c]?.['No Answer'] || 0, Other: channelMap[c]?.Other || 0,
    })),
    bars: [
      { key: 'Reached', color: '#059669', name: 'Reached' },
      { key: 'Voicemail', color: '#d97706', name: 'Voicemail' },
      { key: 'No Answer', color: '#e11d48', name: 'No Answer' },
      { key: 'Other', color: '#64748b', name: 'Other' },
    ],
  };

  // Chart 2: Engagement Score Distribution (histogram)
  const bins = [0, 0, 0, 0, 0]; // 0-20, 21-40, 41-60, 61-80, 81-100
  for (const d of ALL_CM_DATA) {
    const s = d.engagementScore.score;
    const idx = Math.min(4, Math.floor(s / 20));
    bins[idx]++;
  }
  const chart2: ChartConfig = {
    title: 'Engagement Score Distribution',
    type: 'bar',
    data: ['0–20', '21–40', '41–60', '61–80', '81–100'].map((label, i) => ({
      name: label, patients: bins[i],
    })),
    bars: [{ key: 'patients', color: '#2563eb', name: 'Patients' }],
  };

  return { chart1, chart2 };
}

/* ── 6. Referrals ── */
export function getReferralsCharts(): { chart1: ChartConfig; chart2: ChartConfig } {
  // Chart 1: Referrals by Type (stacked by status)
  const typeMap: Record<string, Record<string, number>> = {};
  for (const d of ALL_CM_DATA) {
    for (const r of d.referrals) {
      if (!typeMap[r.referralType]) typeMap[r.referralType] = { Pending: 0, Sent: 0, Accepted: 0, Completed: 0, Rejected: 0 };
      typeMap[r.referralType][r.status] = (typeMap[r.referralType][r.status] || 0) + 1;
    }
  }
  const chart1: ChartConfig = {
    title: 'Referrals by Type',
    type: 'bar',
    data: Object.entries(typeMap).map(([type, counts]) => ({
      name: type.length > 16 ? type.slice(0, 14) + '…' : type,
      Pending: counts.Pending || 0, Sent: counts.Sent || 0,
      Accepted: (counts.Accepted || 0) + (counts.Completed || 0), Rejected: counts.Rejected || 0,
    })),
    bars: [
      { key: 'Pending', color: '#d97706', name: 'Pending' },
      { key: 'Sent', color: '#2563eb', name: 'Sent' },
      { key: 'Accepted', color: '#059669', name: 'Accepted' },
      { key: 'Rejected', color: '#e11d48', name: 'Rejected' },
    ],
  };

  // Chart 2: Referral Urgency Distribution
  const urgCounts: Record<string, number> = {};
  const urgColors: Record<string, string> = { Critical: '#991b1b', High: '#e11d48', Medium: '#d97706', Low: '#2563eb' };
  for (const d of ALL_CM_DATA) {
    for (const r of d.referrals) {
      urgCounts[r.urgency] = (urgCounts[r.urgency] || 0) + 1;
    }
  }
  const chart2: ChartConfig = {
    title: 'Referral Urgency Distribution',
    type: 'bar',
    data: ['Critical', 'High', 'Medium', 'Low'].map(u => ({
      name: u, count: urgCounts[u] || 0, color: urgColors[u],
    })),
    bars: [{ key: 'count', color: '#2563eb', name: 'Referrals' }],
  };

  return { chart1, chart2 };
}

/* ── 7. Transitions of Care ── */
export function getTransitionsCharts(): { chart1: ChartConfig; chart2: ChartConfig } {
  const allTrans = ALL_CM_DATA.flatMap(d => d.transitions);

  // Chart 1: Transitions by Type
  const typeCounts: Record<string, number> = {};
  for (const t of allTrans) {
    const short = t.transitionType.replace(' → ', '→').replace('Inpatient', 'IP').replace('Outpatient', 'OP');
    typeCounts[short] = (typeCounts[short] || 0) + 1;
  }
  const typeColors = ['#2563eb', '#0891b2', '#7c3aed', '#059669', '#d97706'];
  const chart1: ChartConfig = {
    title: 'Transitions by Type',
    type: 'bar',
    data: Object.entries(typeCounts).map(([type, count], i) => ({
      name: type, count, color: typeColors[i % typeColors.length],
    })),
    bars: [{ key: 'count', color: '#2563eb', name: 'Transitions' }],
  };

  // Chart 2: Readmission Risk Distribution
  const riskCounts: Record<string, number> = { High: 0, Medium: 0, Low: 0 };
  const riskColors: Record<string, string> = { High: '#e11d48', Medium: '#d97706', Low: '#059669' };
  for (const t of allTrans) {
    riskCounts[t.readmissionRisk] = (riskCounts[t.readmissionRisk] || 0) + 1;
  }
  const chart2: ChartConfig = {
    title: 'Readmission Risk Distribution',
    type: 'bar',
    data: ['High', 'Medium', 'Low'].map(r => ({
      name: r, count: riskCounts[r], color: riskColors[r],
    })),
    bars: [{ key: 'count', color: '#2563eb', name: 'Transitions' }],
  };

  return { chart1, chart2 };
}

/* ── 8. Documentation ── */
export function getDocumentationCharts(): { chart1: ChartConfig; chart2: ChartConfig } {
  const allNotes = ALL_CM_DATA.flatMap(d => d.documentation);

  // Chart 1: Notes by Type
  const typeColors: Record<string, string> = {
    'Progress Note': '#1e40af', 'Phone Note': '#046C4E',
    'Care Coordination Note': '#6C2BD9', 'Assessment Summary': '#9B6F12',
  };
  const typeCounts: Record<string, number> = {};
  for (const n of allNotes) {
    typeCounts[n.noteType] = (typeCounts[n.noteType] || 0) + 1;
  }
  const chart1: ChartConfig = {
    title: 'Notes by Type',
    type: 'bar',
    data: Object.entries(typeCounts).map(([type, count]) => ({
      name: type.replace(' Note', '').replace(' Summary', ''), count, color: typeColors[type] || '#2563eb',
    })),
    bars: [{ key: 'count', color: '#2563eb', name: 'Notes' }],
  };

  // Chart 2: Notes by Author (top 8)
  const authorCounts: Record<string, number> = {};
  for (const n of allNotes) {
    authorCounts[n.author] = (authorCounts[n.author] || 0) + 1;
  }
  const topAuthors = Object.entries(authorCounts).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const chart2: ChartConfig = {
    title: 'Notes by Author',
    type: 'bar',
    data: topAuthors.map(([author, count]) => ({ name: author, count })),
    bars: [{ key: 'count', color: '#2563eb', name: 'Notes' }],
  };

  return { chart1, chart2 };
}

/* ── 9. CCM Billing ── */
export function getBillingCharts(): { chart1: ChartConfig; chart2: ChartConfig } {
  // Chart 1: Revenue Trend (projected vs actual)
  const chart1: ChartConfig = {
    title: 'Revenue Trend: Projected vs Actual',
    type: 'bar',
    data: [
      { name: 'Sep', Projected: 4200, Actual: 3850 },
      { name: 'Oct', Projected: 4500, Actual: 4100 },
      { name: 'Nov', Projected: 4800, Actual: 4650 },
      { name: 'Dec', Projected: 5100, Actual: 4900 },
      { name: 'Jan', Projected: 5400, Actual: 5200 },
      { name: 'Feb', Projected: 5800, Actual: 0 },
    ],
    bars: [
      { key: 'Projected', color: '#94a3b8', name: 'Projected' },
      { key: 'Actual', color: '#2563eb', name: 'Actual' },
    ],
  };

  // Chart 2: Minutes Distribution
  const chart2: ChartConfig = {
    title: 'Member Minutes Distribution',
    type: 'bar',
    data: [
      { name: '0 min', count: 15 },
      { name: '1-9 min', count: 12 },
      { name: '10-19 min', count: 18 },
      { name: '20-39 min', count: 22 },
      { name: '40-59 min', count: 10 },
      { name: '60+ min', count: 6 },
    ],
    bars: [{ key: 'count', color: '#2563eb', name: 'Members' }],
  };

  return { chart1, chart2 };
}
