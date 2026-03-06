import type { MarketId, NavSection, Persona, QualityGroup } from '@/types';
import { LOB_CONFIG } from '@/config/navigation';

export interface BuiltNavSection {
  section: NavSection;
  allowedSubs: NonNullable<NavSection['subs']>;
  allowedLobPages: string[];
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
      if (!marketId || !section.marketVisibility || section.marketVisibility.length === 0) return true;
      return section.marketVisibility.includes(marketId);
    })
    .filter((section) => allowedSectionIds.has(section.id))
    .map((section) => {
      const allowedSubs = (section.subs || []).filter(
        (sub) => sub.active !== false && allowedSubIds.has(sub.id)
      );

      const allowedLobPages = section.isQuality
        ? LOB_CONFIG.filter((lob) =>
            qualityGroups.some((group) =>
              group.id.startsWith(lob.groupPrefix) &&
              group.programs.some((program) => allowedProgramIds.has(program.id))
            )
          ).map((lob) => `lob-${lob.id}`)
        : [];

      return { section, allowedSubs, allowedLobPages };
    })
    .filter(({ section, allowedSubs, allowedLobPages }) => {
      if (section.isQuality) return allowedLobPages.length > 0;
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
    const { section, allowedSubs, allowedLobPages } = item;
    if (!section.subs && !section.isQuality) {
      pages.add(section.id);
    }
    for (const sub of allowedSubs) pages.add(sub.id);
    for (const lobPage of allowedLobPages) pages.add(lobPage);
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
    if (item.allowedLobPages.length > 0) return item.allowedLobPages[0];
    if (!item.section.subs && !item.section.isQuality) return item.section.id;
  }

  return 'overview';
}
