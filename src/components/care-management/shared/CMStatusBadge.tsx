import { FONTS } from '@/config/tokens';

const STATUS_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  'Completed': { bg: '#d0f0ed', text: '#086e62', dot: '#086e62' },
  'Met': { bg: '#d0f0ed', text: '#086e62', dot: '#086e62' },
  'Active': { bg: '#d0f0ed', text: '#086e62', dot: '#086e62' },
  'Accepted': { bg: '#d0f0ed', text: '#086e62', dot: '#086e62' },
  'In Progress': { bg: '#fdf0cc', text: '#c08a20', dot: '#c08a20' },
  'Open': { bg: '#fdf0cc', text: '#c08a20', dot: '#c08a20' },
  'Pending': { bg: '#fdf0cc', text: '#c08a20', dot: '#c08a20' },
  'Due': { bg: '#fdf0cc', text: '#c08a20', dot: '#c08a20' },
  'Due Today': { bg: '#fdf0cc', text: '#c08a20', dot: '#c08a20' },
  'Sent': { bg: '#d4e8f5', text: '#032d4a', dot: '#032d4a' },
  'Scheduled': { bg: '#ede9fe', text: '#6C2BD9', dot: '#6C2BD9' },
  'Draft': { bg: '#eef2f5', text: '#7b8fa0', dot: '#7b8fa0' },
  'At Risk': { bg: '#fde0dc', text: '#c43a2e', dot: '#c43a2e' },
  'Overdue': { bg: '#fde0dc', text: '#c43a2e', dot: '#c43a2e' },
  'Rejected': { bg: '#fde0dc', text: '#c43a2e', dot: '#c43a2e' },
  'Not Started': { bg: '#eef2f5', text: '#7b8fa0', dot: '#7b8fa0' },
  'Closed': { bg: '#eef2f5', text: '#7b8fa0', dot: '#7b8fa0' },
  'Archived': { bg: '#eef2f5', text: '#7b8fa0', dot: '#7b8fa0' },
};

const PRIORITY_COLORS: Record<string, { bg: string; text: string }> = {
  'Critical': { bg: '#fcd0cc', text: '#991b1b' },
  'High': { bg: '#fde0dc', text: '#c43a2e' },
  'Medium': { bg: '#fdf0cc', text: '#c08a20' },
  'Low': { bg: '#d0f0ed', text: '#086e62' },
};

const RISK_COLORS: Record<string, { bg: string; text: string }> = {
  HIGH: { bg: '#fde0dc', text: '#c43a2e' },
  MEDIUM: { bg: '#fdf0cc', text: '#c08a20' },
  LOW: { bg: '#d0f0ed', text: '#086e62' },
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
  const color = status === 'breached' ? '#c43a2e' : status === 'at-risk' ? '#c08a20' : '#086e62';
  const bg = status === 'breached' ? '#fde0dc' : status === 'at-risk' ? '#fdf0cc' : '#d0f0ed';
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
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, padding: '2px 8px', borderRadius: 20, background: '#fcd0cc', fontSize: 10, fontWeight: 700, color: '#991b1b', fontFamily: FONTS.body }}>
      ESCALATED
    </span>
  );
}

export function SourceBadge({ source }: { source: string }) {
  const sourceConfig: Record<string, { label: string; bg: string; color: string }> = {
    'assessment': { label: 'Assessment', bg: '#ede9fe', color: '#6C2BD9' },
    'outreach': { label: 'Outreach', bg: '#d4e8f5', color: '#032d4a' },
    'care-plan': { label: 'Care Plan', bg: '#d0f0ed', color: '#086e62' },
    'referral': { label: 'Referral', bg: '#fdf0cc', color: '#c08a20' },
    'transition': { label: 'Transition', bg: '#fde0dc', color: '#c43a2e' },
  };
  const cfg = sourceConfig[source] || { label: source, bg: '#eef2f5', color: '#7b8fa0' };
  return (
    <span style={{ display: 'inline-flex', padding: '2px 8px', borderRadius: 20, background: cfg.bg, fontSize: 10, fontWeight: 700, color: cfg.color, fontFamily: FONTS.body, whiteSpace: 'nowrap' }}>
      {cfg.label}
    </span>
  );
}
