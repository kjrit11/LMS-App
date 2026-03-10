# End-to-End QA Prompt (Full Application)

Use the prompt below with an AI coding/testing agent to execute a complete E2E validation pass across the app, with emphasis on drill-down behavior in cards, graphs, and charts.

---

You are a senior QA + debugging engineer. Perform a full end-to-end test across the entire Health Plan Demo application and fix issues you find.

## Primary Goal
Validate that all dashboards, cards, charts, and graphs support expected drill-down/detail interactions, and identify/fix other small functional bugs found during the pass.

## Scope
Test every major user flow in both frontend and backend integration:
- Navigation between all primary pages/views
- Cards and KPI tiles
- Graph/chart interactions (click, hover, filter, legend toggle, drill-down)
- Data tables and detail pages/modals
- Filters, date ranges, and cross-filter behavior
- Empty/error/loading states
- API integration and error handling
- Responsiveness at desktop/tablet/mobile breakpoints
- Accessibility basics (keyboard navigation, focus, labels)

## Drill-Down Validation Requirements
For every drillable UI element (cards, charts, points, bars, slices, table cells):
1. Verify cursor/visual affordance indicates clickability.
2. Click element and confirm navigation or modal to detail level.
3. Confirm context is preserved (selected measure, date range, segment, member ID, etc.).
4. Validate displayed detail data matches source aggregate.
5. Validate breadcrumbs/back navigation restores prior state.
6. Validate deep links (if supported) reopen the same detail state.
7. Validate non-drillable elements are clearly non-interactive.

## Bug-Finding and Fixing Workflow
1. Run app and execute E2E checks flow-by-flow.
2. For each issue found:
   - Capture exact repro steps
   - Record expected vs actual behavior
   - Classify severity (Critical/High/Medium/Low)
   - Identify likely root cause (frontend, API contract, data mapping, state management, routing)
3. Implement minimal, safe fixes.
4. Add or update automated tests to prevent regression:
   - Prefer Playwright/Cypress for E2E
   - Add unit/integration tests for logic bugs
5. Re-run full test suite and targeted E2E flows after fixes.

## Test Matrix (Minimum)
- Browsers: Chromium (required), plus Firefox/WebKit if available
- Viewports: 1440x900, 1024x768, 390x844
- Data scenarios:
  - Normal populated data
  - Sparse data
  - No data
  - API delay/failure

## Output Format
Return results in this exact structure:

1. **Execution Summary**
   - Total flows tested
   - Total bugs found
   - Total bugs fixed
   - Remaining known issues

2. **Bug Log** (table)
   - ID
   - Area
   - Severity
   - Repro Steps
   - Expected
   - Actual
   - Root Cause
   - Fix Implemented
   - Test Added
   - Status

3. **Drill-Down Coverage Report**
   - List every card/chart/widget checked
   - Indicate: Drill works ✅ / Not drillable by design ➖ / Broken ❌
   - Notes on each broken case

4. **Code Changes**
   - Files changed
   - Why each change was needed

5. **Validation Evidence**
   - Test commands run
   - Pass/fail output summary
   - Screenshots for key fixed drill-down flows

6. **Risk & Follow-up**
   - Any fragile areas
   - Recommended next tests/refactors

## Quality Bar
Do not stop at reporting issues only. Fix what is feasible in this pass, add regression tests, and confirm behavior end-to-end after fixes.

---

## Optional: Short "Quick Run" Variant
Use this shorter version when you only need triage:

"Perform an end-to-end QA sweep of the Health Plan Demo app focused on drill-down behavior for all cards/charts/graphs and other small bugs. Reproduce issues, fix them, add regression tests, and provide a structured report with bug log, drill-down coverage, code changes, and validation results."
