# CareIntelligence UI Style Audit (Automated)

Date: 2026-03-06

## Source of Truth
- Parsed style guide from `STYLE_GUIDE.md` in repo, aligned to uploaded `CareIntelligence_Style_Guide.pdf`.

## Automated Checks Run
1. Minimum font-size scan
- Command: `rg -n "fontSize:\\s*([0-9]|10)(\\.[0-9]+)?\\b|font-size:\\s*([0-9]|10)(\\.[0-9]+)?px" src`
- Result: `0` matches after remediation.

2. Drill affordance scan
- Command: `rg -n "Click to drill|role=\\{onClick \\? 'button'" src/components`
- Result: Core KPI/chart/table drill components expose keyboard-accessible click interactions.

3. Chart palette guardrail
- Chart system now routes through `/src/design-system/charts/ChartPanel.tsx` using design-token chart palette and avoiding semantic status colors for series.

4. Design token centralization check
- Token source now exists at `/src/design-system/tokens.ts` and is imported by compatibility layer `/src/config/tokens.ts`.

## Fixes Applied
- Introduced design-system token and component library.
- Added global design-system stylesheet with:
  - tabular numbers,
  - focus-visible rings,
  - loading/empty/error utility states,
  - density-mode row sizing.
- Added global workspace filter bar with persisted filter context (`sessionStorage`).
- Added `Cmd/Ctrl + K` patient search shortcut.
- Raised sub-11px component text usage to comply with minimum typography rule.

## Remaining Manual Follow-Up
- Continue migrating legacy cards/tables to new `/src/design-system/components` for full visual normalization.
- Add targeted UI unit tests around loading/empty/error variants for each major dashboard module.
