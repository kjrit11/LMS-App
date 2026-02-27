import { FONTS } from '@/config/tokens';

const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  'Completed': { bg: '#d1fae5', text: '#046C4E', dot: '#046C4E' },
  'Met': { bg: '#d1fae5', text: '#046C4E', dot: '#046C4E' },
  'Active': { bg: '#d1fae5', text: '#046C4E', dot: '#046C4E' },
  'Accepted': { bg: '#d1fae5', text: '#046C4E', dot: '#046C4E' },
  'In Progress': { bg: '#fef3c7', text: '#9B6F12', dot: '#9B6F12' },
  'Open': { bg: '#fef3c7', text: '#9B6F12', dot: '#9B6F12' },
  'Pending': { bg: '#fef3c7', text: '#9B6F12', dot: '#9B6F12' },
  'Due': { bg: '#fef3c7', text: '#9B6F12', dot: '#9B6F12' },
  'Due Today': { bg: '#fef3c7', text: '#9B6F12', dot: '#9B6F12' },
  'Sent': { bg: '#dbeafe', text: '#1e40af', dot: '#1e40af' },
  'Scheduled': { bg: '#ede9fe', text: '#6C2BD9', dot: '#6C2BD9' },
  'Draft': { bg: '#f3f4f6', text: '#6B7280', dot: '#6B7280' },
  'At Risk': { bg: '#fee2e2', text: '#C81E1E', dot: '#C81E1E' },
  'Overdue': { bg: '#fee2e2', text: '#C81E1E', dot: '#C81E1E' },
  'Rejected': { bg: '#fee2e2', text: '#C81E1E', dot: '#C81E1E' },
  'Not Started': { bg: '#f3f4f6', text: '#6B7280', dot: '#6B7280' },
  'Closed': { bg: '#f3f4f6', text: '#6B7280', dot: '#6B7280' },
  'Archived': { bg: '#f3f4f6', text: '#6B7280', dot: '#6B7280' },
};

const PRIORITY_COLORS: Record<string, { bg: string; text: string }> = {
  'Critical': { bg: '#fecaca', text: '#991b1b' },
  'High': { bg: '#fee2e2', text: '#C81E1E' },
  'Medium': { bg: '#fef3c7', text: '#9B6F12' },
  'Low': { bg: '#e0e7ff', text: '#4338ca' },
};

const RISK_COLORS: Record<string, { bg: string; text: string }> = {
  HIGH: { bg: '#fee2e2', text: '#C81E1E' },
  MEDIUM: { bg: '#fef3c7', text: '#9B6F12' },
  LOW: { bg: '#d1fae5', text: '#046C4E' },
};

export function StatusBadge({ status }: { status: string }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS['Not Started'];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 10px', borderRadius: 20, background: c.bg, fontSize: 11, fontWeight: 600, color: c.text, fontFamily: FONTS.body, whiteSpace: 'nowrap' }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: c.dot }} />
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: string }) {
  const c = PRIORITY_COLORS[priority] || PRIORITY_COLORS['Medium'];
  return (
    <span style={{ display: 'inline-flex', padding: '2px 8px', borderRadius: 20, background: c.bg, fontSize: 11, fontWeight: 600, color: c.text, fontFamily: FONTS.body }}>
      {priority}
    </span>
  );
}

export function RiskBadge({ level }: { level: string }) {
  const c = RISK_COLORS[level] || RISK_COLORS.LOW;
  return (
    <span style={{ padding: '2px 8px', borderRadius: 20, background: c.bg, color: c.text, fontSize: 11, fontWeight: 700, fontFamily: FONTS.body }}>
      {level}
    </span>
  );
}

export function SLAIndicator({ hoursRemaining, status }: { hoursRemaining: number; status: string }) {
  const color = status === 'breached' ? '#C81E1E' : status === 'at-risk' ? '#9B6F12' : '#046C4E';
  const bg = status === 'breached' ? '#fee2e2' : status === 'at-risk' ? '#fef3c7' : '#d1fae5';
  const label = hoursRemaining < 0
    ? `${Math.abs(hoursRemaining)}h overdue`
    : hoursRemaining < 24
      ? `${hoursRemaining}h remaining`
      : `${Math.floor(hoursRemaining / 24)}d remaining`;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 20, background: bg, fontSize: 10, fontWeight: 700, color, fontFamily: FONTS.body, whiteSpace: 'nowrap' }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: color }} />
      {label}
    </span>
  );
}

export function EscalationFlag() {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 20, background: '#fecaca', fontSize: 10, fontWeight: 700, color: '#991b1b', fontFamily: FONTS.body }}>
      ESCALATED
    </span>
  );
}

export function SourceBadge({ source }: { source: string }) {
  const sourceConfig: Record<string, { label: string; bg: string; color: string }> = {
    'assessment': { label: 'Assessment', bg: '#ede9fe', color: '#6C2BD9' },
    'outreach': { label: 'Outreach', bg: '#dbeafe', color: '#1e40af' },
    'care-plan': { label: 'Care Plan', bg: '#d1fae5', color: '#046C4E' },
    'referral': { label: 'Referral', bg: '#fef3c7', color: '#9B6F12' },
    'transition': { label: 'Transition', bg: '#fee2e2', color: '#C81E1E' },
  };
  const cfg = sourceConfig[source] || { label: source, bg: '#f3f4f6', color: '#6B7280' };
  return (
    <span style={{ display: 'inline-flex', padding: '2px 8px', borderRadius: 20, background: cfg.bg, fontSize: 10, fontWeight: 700, color: cfg.color, fontFamily: FONTS.body, whiteSpace: 'nowrap' }}>
      {cfg.label}
    </span>
  );
}
