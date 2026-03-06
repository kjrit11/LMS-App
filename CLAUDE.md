# Health Plan Demo — CareIntelligence Platform

## Project Overview

Interactive demo of the **CareIntelligence** health plan intelligence platform. This is a frontend-only React app with mock data — no backend or API calls. It showcases dashboards, drill-through analytics, patient records, and care management workflows for health plan personas.

## Tech Stack

- **Framework:** React 19 + TypeScript (strict mode)
- **Build:** Vite 6
- **Styling:** Tailwind CSS 3 + inline styles
- **Charts:** Recharts
- **Icons:** lucide-react
- **Routing:** react-router-dom v7 (minimal usage — app uses state-based navigation)
- **Fonts:** Libre Franklin (headings), Source Sans 3 (body)

## Commands

- `npm run dev` — Start dev server (Vite, port 5173)
- `npm run build` — Type-check with `tsc -b` then build with Vite
- `npm run preview` — Preview production build

## Project Structure

```
src/
├── App.tsx                 # Root component — state-based routing/navigation
├── main.tsx                # Entry point, wraps app in AppConfigProvider
├── types/index.ts          # All shared TypeScript interfaces
├── styles/index.css        # Global CSS + Tailwind directives
├── components/
│   ├── LoginScreen.tsx     # User login (persona selection)
│   ├── AdminLoginScreen.tsx
│   ├── AdminSettings.tsx   # Admin config panel
│   ├── LandingPage.tsx     # Persona selection after login
│   ├── Sidebar.tsx         # Left nav — persona-aware sections
│   ├── Dashboard.tsx       # Main dashboard layout
│   ├── DashboardWidgets.tsx # KPI, chart, table widget renderers
│   ├── KpiCard.tsx         # Individual KPI card component
│   ├── ChartCard.tsx       # Chart wrapper (line, area, bar, radar)
│   ├── DataTable.tsx       # Filterable data table
│   ├── LobCard.tsx         # Line-of-business card
│   ├── LobDetailHub.tsx    # LOB detail view
│   ├── QualityProgramsHub.tsx # Quality program drill-down
│   ├── DrillThroughView.tsx   # Drill-through detail panel
│   ├── PatientSearch.tsx      # Patient search page
│   ├── PatientSearchModal.tsx # Global patient search modal
│   ├── PatientRecord.tsx      # Individual patient record
│   ├── PatientDrillList.tsx   # Patient list in drill context
│   ├── CareCoordinatorDashboard.tsx
│   └── CareManagementDashboard.tsx
└── config/
    ├── AppConfigContext.tsx  # React context for app-wide config (personas, nav, data)
    ├── tokens.ts            # Design tokens (colors, fonts, persona themes)
    ├── personas.ts          # Persona definitions
    ├── navigation.ts        # Nav sections and quality program groups
    ├── dashboardData.ts     # Dashboard KPIs, charts, tables per persona
    ├── drillThroughData.ts  # Drill-through detail data
    ├── navPageData.ts       # Nav sub-page dashboard data
    ├── navDrillData.ts      # Nav sub-page drill-through data
    ├── patientData.ts       # Mock patient records
    ├── _medicare_*.ts       # Medicare LOB data (programs + drill)
    ├── _medicaid_*.ts       # Medicaid LOB data
    ├── _commercial_*.ts     # Commercial LOB data
    └── _california_*.ts     # California-specific LOB data
```

## Architecture Patterns

- **State-based navigation:** App.tsx manages all routing via `useState` — no URL-based routing for dashboard views. The `activePage` string determines what renders.
- **Persona-driven UI:** Everything adapts based on the selected persona (nav items, dashboard data, visible programs). Persona config lives in `config/personas.ts`.
- **Config/data separation:** All mock data lives in `src/config/`. Dashboard layouts are data-driven — adding a new KPI or chart means adding config, not writing new components.
- **Design tokens:** Colors and fonts are centralized in `config/tokens.ts`. Persona-specific themes map persona IDs to accent colors/gradients.
- **AppConfigContext:** Provides personas, navigation, dashboard data, and drill-through data to all components via React context.
- **Path alias:** `@/*` maps to `./src/*` (configured in both tsconfig.json and vite.config.ts).

## Design Guidelines

- **Color palette:** Navy (#003365) base, slate grays for text, clinical status colors (blue, emerald, amber, rose) only for meaningful indicators.
- **Typography:** Inter font for headings and forbody text.
- **Layout:** Sidebar + main content pattern. Sidebar is collapsible.
- **Component style:** Mix of Tailwind classes and inline styles. No CSS modules or styled-components.

## Key Conventions

- Types are defined centrally in `src/types/index.ts` — add new shared types there.
- Lucide icons are used throughout — import from `lucide-react`.
- Config files prefixed with `_` (e.g., `_medicare_drill.ts`) are LOB-specific data modules.
- No test framework is set up.
- No linter/formatter configured beyond TypeScript strict mode.

## Navigation Standards

- **Primary nav:** Left sidebar remains the primary domain selector (Overview, Population Health, Care Management, Risk, etc.).
- **Secondary nav:** Use a top workspace navigation row for intra-domain tools/pages when a domain has multiple workspaces.
- **Header hierarchy:** Page header/title stays with the page content; workspace nav sits directly above page content and below the shell chrome.
- **Single source of truth:** Top workspace tabs must resolve to existing `activePage` route IDs and use the same `onNavigate` flow as sidebar navigation.

### Top Workspace Nav Rules

- Render top workspace nav only when a domain has more than one visible/allowed tab.
- Drive tabs from shared config/metadata and access rules, not per-page hardcoding.
- Tabs must respect persona/market permissions (`getAllowedPagesFromAccess`) and hide disallowed pages.
- Do not introduce parallel routing systems; all tab clicks must call the same app-level navigation handler.

## Patient Interaction Standards

- Use **PatientCommandDrawer** as first-level patient interaction from list/workqueue/table contexts.
- Clicking a patient in population, care management, risk, or drill-through lists should open the drawer instead of forcing full-page navigation.
- Drawer is the default quick-action context; full patient profile is a secondary action.

### PatientCommandDrawer Rules

- Reuse `src/components/PatientCommandDrawer.tsx` for right-side patient detail/actions.
- Required interaction behavior:
  - opens from right side
  - closes via X, outside click, and Escape key
  - supports loading, empty, and error-safe states
- Standard tabs/patterns:
  - `Summary`, `Care`, `Risk`, `Outreach`, `Timeline`
- Persistent quick actions:
  - Start Outreach
  - Create Care Plan
  - Assign Task
  - View Full Patient Profile

## Design Consistency Rules

- Reuse shared shell components before creating one-off nav/drawer variants.
- Keep active states subtle and enterprise-style (no oversized, high-saturation tab styles).
- Keep spacing/typography consistent with existing CareIntelligence tokens and Patient 360 patterns.
- Avoid page-specific navigation behavior that deviates from sidebar + workspace nav + drawer pattern.

## Developer Implementation Guide

- **Top nav component:** `src/components/TopWorkspaceNav.tsx`
- **Top nav orchestration:** `src/App.tsx` (domain detection, tab mapping, permission filtering)
- **Permission source:** `src/lib/navigationAccess.ts` (`getAllowedPagesFromAccess`)
- **Patient drawer component:** `src/components/PatientCommandDrawer.tsx`

To add a new workspace tab:
1. Add/adjust tab metadata in `src/App.tsx` workspace tab config.
2. Ensure the target page ID exists and is included in access rules.
3. Confirm the page renders through existing `activePage` routing.

To wire a new list/table to open patient drawer:
1. Use app-level `onSelectPatient` callback (patient object).
2. Pass callback into list component and trigger on patient row/name click.
3. Do not force full-page transition unless the user explicitly chooses “View Full Patient Profile”.

## CareIntelligence Design System

This repository uses the CareIntelligence UI Design System under `/src/design-system`.

Mandatory UI rules:

1. All numeric values use tabular numbers (`font-variant-numeric: tabular-nums`)
2. Minimum text size is 11px
3. KPI cards must drill to data/cohort detail views (no dead-end KPI tiles)
4. Tables must support row-level navigation when rows represent actionable records
5. Semantic colors are reserved for operational/clinical status only
6. Semantic colors are never used for chart series palettes
7. Filter context persists across drilldowns and workspace navigation
8. Every data component supports loading, empty, and error states
9. Spacing must use design tokens from `/src/design-system/tokens.ts`
10. Navigation hierarchy follows L1 → L2 → L3 → L4 (global shell → sidebar domain → workspace tabs → page content)
