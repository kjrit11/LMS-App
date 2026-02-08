import {
  LayoutGrid,
  HeartPulse,
  Trophy,
  Stethoscope,
  ShieldAlert,
  ScrollText,
  ScanLine,
  Sparkles,
  MapPin,
  Wrench,
  Activity,
  UsersRound,
  GitMerge,
  Megaphone,
  SlidersHorizontal,
  Layers,
  CircleDot,
  PieChart,
  Ruler,
  ShieldCheck,
  Timer,
  Signal,
  Eye,
  Flame,
  Focus,
  Scale,
  Cable,
  FileSearch,
  Star,
  Gauge,
  MessageCircle,
} from 'lucide-react';
import type { NavSection, QualityGroup } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   QUALITY PROGRAM GROUPS (Payor segment)
   ═══════════════════════════════════════════════════════════════ */
export const QUALITY_GROUPS: QualityGroup[] = [
  {
    id: 'star-ratings',
    label: 'Star Ratings',
    icon: Star,
    programs: [
      { id: 'overall-star', label: 'Overall Star Rating' },
      { id: 'part-c-star', label: 'Part C Stars' },
      { id: 'part-d-star', label: 'Part D Stars' },
    ],
  },
  {
    id: 'quality-measures',
    label: 'Quality Measures',
    icon: Gauge,
    programs: [
      { id: 'hedis-my2025', label: 'HEDIS MY2025' },
      { id: 'hedis-trending', label: 'HEDIS Trending' },
    ],
  },
  {
    id: 'member-experience',
    label: 'Member Experience',
    icon: MessageCircle,
    programs: [
      { id: 'cahps-survey', label: 'CAHPS Survey' },
      { id: 'member-complaints', label: 'Member Complaints' },
    ],
  },
];

/* ═══════════════════════════════════════════════════════════════
   MAIN NAV SECTIONS
   ═══════════════════════════════════════════════════════════════ */
export const NAV_SECTIONS: NavSection[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  {
    id: 'population-health',
    label: 'Population Health',
    icon: HeartPulse,
    subs: [
      { id: 'chronic-disease', label: 'Chronic Disease Mgmt', icon: Activity },
      { id: 'cohorts', label: 'Patient Cohorts', icon: UsersRound },
    ],
  },
  { id: 'quality-programs', label: 'Quality Programs', icon: Trophy, isQuality: true },
  {
    id: 'care-management',
    label: 'Care Management',
    icon: Stethoscope,
    subs: [
      { id: 'coordination', label: 'Care Coordination', icon: GitMerge },
      { id: 'outreach', label: 'Outreach', icon: Megaphone },
    ],
  },
  {
    id: 'risk',
    label: 'Risk',
    icon: ShieldAlert,
    subs: [
      { id: 'adjustment', label: 'Risk Adjustment', icon: SlidersHorizontal },
      { id: 'stratification', label: 'Risk Stratification', icon: Layers },
      { id: 'care-gaps', label: 'Care Gaps', icon: CircleDot },
    ],
  },
  { id: 'contract-management', label: 'Contract Management', icon: ScrollText },
  {
    id: 'data-quality',
    label: 'Data Quality',
    icon: ScanLine,
    subs: [
      { id: 'completeness', label: 'Data Completeness', icon: PieChart },
      { id: 'conformance', label: 'Conformance', icon: Ruler },
      { id: 'validity', label: 'Data Validity', icon: ShieldCheck },
      { id: 'timeliness', label: 'Timeliness', icon: Timer },
      { id: 'feed-scores', label: 'Data Feed Scores', icon: Signal },
    ],
  },
  { id: 'ai-insights', label: 'AI Insights', icon: Sparkles },
  {
    id: 'sdoh',
    label: 'SDOH',
    icon: MapPin,
    subs: [
      { id: 'coverage', label: 'SDOH Data Coverage', icon: Eye },
      { id: 'hotspots', label: 'Hotspot Density', icon: Flame },
      { id: 'risk-concentration', label: 'Risk Concentration', icon: Focus },
      { id: 'disparity', label: 'Disparity Delta', icon: Scale },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    icon: Wrench,
    subs: [
      { id: 'data-feeds', label: 'Data Feeds', icon: Cable },
      { id: 'audit', label: 'Audit', icon: FileSearch },
    ],
  },
];
