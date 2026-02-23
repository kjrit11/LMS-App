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

- **Color palette:** Navy (#0f1a2e) base, slate grays for text, clinical status colors (blue, emerald, amber, rose) only for meaningful indicators.
- **Typography:** Libre Franklin for headings, Source Sans 3 for body text.
- **Layout:** Sidebar + main content pattern. Sidebar is collapsible.
- **Component style:** Mix of Tailwind classes and inline styles. No CSS modules or styled-components.

## Key Conventions

- Types are defined centrally in `src/types/index.ts` — add new shared types there.
- Lucide icons are used throughout — import from `lucide-react`.
- Config files prefixed with `_` (e.g., `_medicare_drill.ts`) are LOB-specific data modules.
- No test framework is set up.
- No linter/formatter configured beyond TypeScript strict mode.
