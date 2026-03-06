import {
  Target, CheckCircle2, ClipboardCheck, RefreshCw, FileText, PlusCircle,
} from 'lucide-react';
import { COLORS } from '@/config/tokens';
import CMTimeline from '../shared/CMTimeline';
import type { TimelineEntry } from '../shared/CMTimeline';
import type { CarePlanVersion } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   CARE PLAN TIMELINE — version history display
   ═══════════════════════════════════════════════════════════════ */

interface CarePlanTimelineProps {
  versions: CarePlanVersion[];
}

const CHANGE_TYPE_CONFIG: Record<string, { color: string; bg: string; icon: React.ComponentType<{ style?: React.CSSProperties }> }> = {
  'Goal Added':      { color: COLORS.blue,    bg: COLORS.blueLight,    icon: PlusCircle },
  'Goal Updated':    { color: COLORS.amber,   bg: COLORS.amberLight,   icon: Target },
  'Task Added':      { color: COLORS.emerald, bg: COLORS.emeraldLight, icon: PlusCircle },
  'Task Completed':  { color: COLORS.emerald, bg: COLORS.emeraldLight, icon: CheckCircle2 },
  'Plan Reviewed':   { color: COLORS.violet,  bg: COLORS.violetLight,  icon: ClipboardCheck },
  'Status Changed':  { color: COLORS.cyan,    bg: COLORS.cyanLight,    icon: RefreshCw },
};

const DEFAULT_CONFIG = { color: COLORS.slateLight, bg: '#eef2f5', icon: FileText };

export default function CarePlanTimeline({ versions }: CarePlanTimelineProps) {
  // Sort newest first
  const sorted = [...versions].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  );

  const entries: TimelineEntry[] = sorted.map(v => {
    const cfg = CHANGE_TYPE_CONFIG[v.changeType] ?? DEFAULT_CONFIG;
    return {
      id: v.versionId,
      date: v.timestamp,
      title: v.summary,
      subtitle: `by ${v.changedBy}`,
      icon: cfg.icon,
      color: cfg.color,
      badge: (
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          padding: '2px 8px', borderRadius: 20,
          background: cfg.bg, color: cfg.color,
          fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap',
        }}>
          {v.changeType}
        </span>
      ),
    };
  });

  return <CMTimeline entries={entries} emptyMessage="No version history recorded yet." />;
}
