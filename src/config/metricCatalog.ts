import { formatCountCompact } from '@/lib/formatters';

export const ENTERPRISE_MEMBERSHIP = {
  totalMembers: 913_000,
  priorTotalMembers: 882_000,
  membershipTarget: 1_000_000,
  byLob: {
    medicare: 594_000,
    medicaid: 203_000,
    commercial: 49_000,
    dsnp: 67_000,
  },
} as const;

export const ENTERPRISE_MEMBERSHIP_DISPLAY = {
  totalMembers: formatCountCompact(ENTERPRISE_MEMBERSHIP.totalMembers),
  priorTotalMembers: formatCountCompact(ENTERPRISE_MEMBERSHIP.priorTotalMembers),
  byLob: {
    medicare: formatCountCompact(ENTERPRISE_MEMBERSHIP.byLob.medicare),
    medicaid: formatCountCompact(ENTERPRISE_MEMBERSHIP.byLob.medicaid),
    commercial: formatCountCompact(ENTERPRISE_MEMBERSHIP.byLob.commercial),
    dsnp: formatCountCompact(ENTERPRISE_MEMBERSHIP.byLob.dsnp),
  },
} as const;
