import type { MarketId, NavSection, Persona, QualityGroup } from '@/types';

export interface BuiltNavSection {
  section: NavSection;
  allowedSubs: NonNullable<NavSection['subs']>;
}

export function buildNavFromAccess(
  navSections: NavSection[],
  qualityGroups: QualityGroup[],
  persona: Persona,
  marketId?: MarketId | null,
): BuiltNavSection[] {
  const allowedSectionIds = new Set(persona.navSections);
  const allowedSubIds = new Set(persona.navSubItems || []);
  const allowedProgramIds = new Set(persona.qualityPrograms || []);

  return navSections
    .filter((section) => {
      const allowedMarkets = section.allowedMarkets || section.marketVisibility;
      if (!marketId || !allowedMarkets || allowedMarkets.length === 0) return true;
      return allowedMarkets.includes(marketId);
    })
    .filter((section) => {
      const personaAllowed = !section.allowedPersonas || section.allowedPersonas.length === 0
        ? true
        : section.allowedPersonas.includes(persona.id);
      return personaAllowed && allowedSectionIds.has(section.id);
    })
    .map((section) => {
      const allowedSubs = (section.subs || []).filter(
        (sub) => sub.active !== false && allowedSubIds.has(sub.id)
      );
      return { section, allowedSubs };
    })
    .filter(({ section, allowedSubs }) => {
      if (section.isQuality) return qualityGroups.some((group) => group.programs.some((program) => allowedProgramIds.has(program.id)));
      if (section.subs && section.subs.length > 0) return allowedSubs.length > 0;
      return true;
    });
}

export function getAllowedPagesFromAccess(
  navSections: NavSection[],
  qualityGroups: QualityGroup[],
  persona: Persona,
  marketId?: MarketId | null,
): string[] {
  const built = buildNavFromAccess(navSections, qualityGroups, persona, marketId);
  const pages = new Set<string>(['overview']);
  const allowedProgramIds = new Set(persona.qualityPrograms || []);

  for (const item of built) {
    const { section, allowedSubs } = item;
    if (!section.subs || section.isQuality) {
      pages.add(section.id);
    }
    for (const sub of allowedSubs) pages.add(sub.id);
  }

  // Keep quality workspace tab routing permission-aware by allowing explicitly
  // permitted quality program pages to be navigated directly.
  for (const programId of allowedProgramIds) pages.add(programId);
  if (allowedProgramIds.size > 0) pages.add('all-programs');

  return [...pages];
}

export function getFirstAllowedPage(
  navSections: NavSection[],
  qualityGroups: QualityGroup[],
  persona: Persona,
  marketId?: MarketId | null,
): string {
  const built = buildNavFromAccess(navSections, qualityGroups, persona, marketId);

  if (built.length === 0) return 'overview';

  for (const item of built) {
    if (item.allowedSubs.length > 0) return item.allowedSubs[0].id;
    if (item.section.isQuality) return item.section.id;
    if (!item.section.subs && !item.section.isQuality) return item.section.id;
  }

  return 'overview';
}
