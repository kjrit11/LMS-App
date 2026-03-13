import type { MarketId, NavSection, Persona, QualityGroup, QualityProgram } from '@/types';

export type StableMarketKey =
  | 'teton_medicaid'
  | 'tri_city_medicare'
  | 'alpine_commercial'
  | 'sandhill_aco'
  | 'hoback_health_system'
  | 'vancouver_health_authority';

export type AccessGroupKey =
  | 'core_navigation'
  | 'population_health'
  | 'risk'
  | 'sdoh'
  | 'quality_programs'
  | 'care_management'
  | 'finance_operations'
  | 'admin_ai_foundry';

export type QualityProgramFamilyKey =
  | 'medicare_quality'
  | 'medicaid_quality'
  | 'aco_quality_measures'
  | 'health_system_quality'
  | 'commercial_quality'
  | 'california_managed_care_quality'
  | 'cross_market_quality';

export interface PermissionEntry {
  marketKey: StableMarketKey;
  personaKey: string;
  groupKey: AccessGroupKey;
  sectionKey: string;
  subsectionKey?: string;
  programKey?: string;
  isEnabled: boolean;
  sourceType: 'default' | 'inherited' | 'override';
}

export interface EffectivePermissions {
  entries: PermissionEntry[];
  enabledGroupKeys: Set<AccessGroupKey>;
  enabledSectionKeys: Set<string>;
  enabledSubsectionKeys: Set<string>;
  enabledProgramKeys: Set<string>;
}

export const QUALITY_PROGRAM_FAMILY_ORDER: QualityProgramFamilyKey[] = [
  'medicare_quality',
  'medicaid_quality',
  'aco_quality_measures',
  'health_system_quality',
  'commercial_quality',
  'california_managed_care_quality',
  'cross_market_quality',
];

export const QUALITY_PROGRAM_FAMILY_LABELS: Record<QualityProgramFamilyKey, string> = {
  medicare_quality: 'Medicare',
  medicaid_quality: 'Medicaid',
  aco_quality_measures: 'ACO',
  health_system_quality: 'Health System',
  commercial_quality: 'Commercial',
  california_managed_care_quality: 'California Managed Care',
  cross_market_quality: 'Cross-Market / Regulatory',
};

export function toStableMarketKey(marketId: MarketId): StableMarketKey {
  if (marketId === 'medicaid') return 'teton_medicaid';
  if (marketId === 'medicare') return 'tri_city_medicare';
  if (marketId === 'payer-all') return 'alpine_commercial';
  if (marketId === 'acos') return 'sandhill_aco';
  if (marketId === 'health-system') return 'hoback_health_system';
  return 'vancouver_health_authority';
}

const SECTION_TO_GROUP: Record<string, AccessGroupKey> = {
  overview: 'core_navigation',
  'population-health': 'population_health',
  risk: 'risk',
  sdoh: 'sdoh',
  'quality-programs': 'quality_programs',
  'care-management': 'care_management',
  'cost-utilization': 'finance_operations',
  'contract-management': 'finance_operations',
  operations: 'finance_operations',
  'patient-engagement': 'care_management',
  'provider-performance': 'finance_operations',
  attribution: 'finance_operations',
  'data-quality': 'admin_ai_foundry',
  'ai-insights': 'admin_ai_foundry',
  'aco-command-center': 'admin_ai_foundry',
  'public-health': 'population_health',
  'mental-health-substance-use': 'population_health',
  'hospitals-facilities': 'care_management',
  'community-health-programs': 'population_health',
  'analytics-reporting': 'admin_ai_foundry',
  'patient-360': 'care_management',
};

export function getSectionGroupKey(sectionId: string): AccessGroupKey {
  return SECTION_TO_GROUP[sectionId] || 'core_navigation';
}

const ACO_QUALITY_PROGRAM_IDS = new Set(['app_plus', 'ecqm', 'mips', 'mssp']);

export function getQualityProgramSubgroupKey(groupId: string, programId?: string): QualityProgramFamilyKey {
  if (programId && ACO_QUALITY_PROGRAM_IDS.has(programId)) return 'aco_quality_measures';
  if (groupId.startsWith('ma-')) return 'medicare_quality';
  if (groupId.startsWith('mcaid-')) return 'medicaid_quality';
  if (groupId.startsWith('ca-')) return 'california_managed_care_quality';
  if (groupId.startsWith('comm-')) return 'commercial_quality';
  if (groupId.startsWith('hs-') || groupId.includes('health-system')) return 'health_system_quality';
  if (groupId.includes('aco-quality')) return 'aco_quality_measures';
  return 'cross_market_quality';
}

export function getEffectivePermissions(
  persona: Persona,
  navSections: NavSection[],
  qualityGroups: QualityGroup[],
  marketId: MarketId,
): EffectivePermissions {
  const marketKey = toStableMarketKey(marketId);
  const enabledSectionKeys = new Set(persona.navSections || []);
  const enabledSubsectionKeys = new Set(persona.navSubItems || []);
  const enabledProgramKeys = new Set(persona.qualityPrograms || []);
  const entries: PermissionEntry[] = [];

  for (const section of navSections) {
    const allowedMarkets = section.allowedMarkets || section.marketVisibility;
    const allowed = !allowedMarkets || allowedMarkets.length === 0 || allowedMarkets.includes(marketId);
    if (!allowed) continue;

    const groupKey = getSectionGroupKey(section.id);
    const sectionEnabled = enabledSectionKeys.has(section.id);
    entries.push({
      marketKey,
      personaKey: persona.id,
      groupKey,
      sectionKey: section.id,
      isEnabled: sectionEnabled,
      sourceType: 'override',
    });

    for (const sub of section.subs || []) {
      if (sub.active === false) continue;
      entries.push({
        marketKey,
        personaKey: persona.id,
        groupKey,
        sectionKey: section.id,
        subsectionKey: sub.id,
        isEnabled: sectionEnabled && enabledSubsectionKeys.has(sub.id),
        sourceType: 'override',
      });
    }
  }

  for (const group of qualityGroups) {
    for (const program of group.programs) {
      const subgroupKey = getQualityProgramSubgroupKey(group.id, program.id);
      entries.push({
        marketKey,
        personaKey: persona.id,
        groupKey: 'quality_programs',
        sectionKey: 'quality-programs',
        subsectionKey: subgroupKey,
        programKey: program.id,
        isEnabled: enabledSectionKeys.has('quality-programs') && enabledProgramKeys.has(program.id),
        sourceType: 'override',
      });
    }
  }

  const enabledGroupKeys = new Set<AccessGroupKey>();
  for (const entry of entries) {
    if (entry.isEnabled) enabledGroupKeys.add(entry.groupKey);
  }

  return {
    entries,
    enabledGroupKeys,
    enabledSectionKeys,
    enabledSubsectionKeys,
    enabledProgramKeys,
  };
}

export function canAccessGroup(effective: EffectivePermissions, groupKey: AccessGroupKey): boolean {
  return effective.enabledGroupKeys.has(groupKey);
}

export function canAccessSection(effective: EffectivePermissions, sectionKey: string): boolean {
  return effective.enabledSectionKeys.has(sectionKey);
}

export function canAccessProgram(effective: EffectivePermissions, programKey: string): boolean {
  return effective.enabledProgramKeys.has(programKey);
}

export function isQualityProgramEnabled(
  persona: Persona,
  sectionEnabled: boolean,
  program: QualityProgram,
): boolean {
  return sectionEnabled && persona.qualityPrograms.includes(program.id);
}
