# CareIntelligence — Payor Intelligence Demo

A persona-driven healthcare analytics demo for Payor segment leadership. Built with React, TypeScript, Vite, Tailwind CSS, and Recharts.


## Personas

| Persona | Focus Areas |
|---|---|
| **Quality Director** (Sarah Chen) | Star Ratings, HEDIS, CAHPS, quality improvement |
| **Risk Adjustment Director** (Marcus Rivera) | RAF scores, HCC capture, suspected conditions |
| **Executive** (Dr. Patricia Okafor) | Enterprise KPIs, membership, strategic initiatives |
| **CFO** (James Whitfield) | MLR, PMPM, contract performance, QBP revenue |
| **Analytics Director** (Priya Sharma) | Data quality, feed scores, AI model performance |

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

## E2E Testing (Playwright)

Install dependencies and Playwright browsers:

```bash
npm install
npx playwright install
```

Set test env vars (example):

```bash
export APP_BASE_URL="http://127.0.0.1:4173"
export API_BASE_URL="http://127.0.0.1:7071"
export TEST_ADMIN_EMAIL="kevin.ritter@alterahealth.com"
export TEST_ADMIN_PASSWORD="kevin1173"
export TEST_DEMO_EMAIL="demo@careintelligence.com"
export TEST_DEMO_PASSWORD="CareDemo2026!"
```

Run E2E:

```bash
npm run test:e2e
npm run test:e2e:headed
npm run test:e2e:ui
```

Open the HTML report:

```bash
npx playwright show-report
```

## Project Structure

```
src/
├── components/
│   ├── ChartCard.tsx      # Chart wrapper + renderer (Line, Area, Bar, Radar)
│   ├── Dashboard.tsx      # Main dashboard layout with KPIs, charts, table
│   ├── DataTable.tsx      # Status-aware data table
│   ├── KpiCard.tsx        # KPI metric card with trend indicators
│   ├── LandingPage.tsx    # Persona selection landing page
│   └── Sidebar.tsx        # Collapsible navigation with quality program groups
├── config/
│   ├── dashboardData.ts   # Per-persona KPIs, chart data, table data
│   ├── navigation.ts      # Nav sections + quality program groups (Payor)
│   ├── personas.ts        # 5 persona definitions
│   └── tokens.ts          # Design tokens (colors, fonts, themes)
├── styles/
│   └── index.css          # Global styles, animations, Tailwind directives
├── types/
│   └── index.ts           # TypeScript interfaces
├── App.tsx                # Root component with persona state
└── main.tsx               # Entry point
```

## Customization

### Adding a new persona

1. Add to `src/config/personas.ts` with nav section visibility
2. Add theme colors to `PERSONA_THEMES` in `src/config/tokens.ts`
3. Add dashboard data to `src/config/dashboardData.ts`

### Changing market segment

The quality program groups in `src/config/navigation.ts` are configured for Payors (Star Ratings, HEDIS, CAHPS). To switch to ACOs, update `QUALITY_GROUPS` with appropriate programs (MSSP, MIPS, eCQM, etc.).

### Adding nav sections

Add to `NAV_SECTIONS` in `src/config/navigation.ts`, then include the section ID in each persona's `navSections` array.

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build**: Vite 6
- **Styling**: Tailwind CSS 3 + inline styles for component-level design
- **Charts**: Recharts 2
- **Icons**: Lucide React
- **Fonts**: Libre Franklin (headings) + Source Sans 3 (body)
