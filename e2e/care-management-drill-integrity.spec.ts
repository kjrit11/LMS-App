import { expect, test } from '@playwright/test';
import { credentials, login } from './helpers/session';

async function enterCareManagement(page: import('@playwright/test').Page) {
  await login(page, credentials.adminEmail, credentials.adminPassword);
  await page.getByTestId('market-select-dropdown').selectOption({ value: 'medicaid' });
  await page.getByTestId('market-continue-button').click();
  await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  await page.getByTestId('persona-card-care-coordinator').click();
  await expect(page.getByTestId('dashboard-title')).toBeVisible();
  const expandCareManagement = page.getByLabel(/Expand Care Management/i);
  if (await expandCareManagement.count()) {
    await expandCareManagement.click();
  }
  await expect(page.getByTestId('sidebar-sub-cm-assessments')).toBeVisible();
}

async function expectKpiDrillMatchesPatientCount(
  page: import('@playwright/test').Page,
  pageId: string,
  buttonName: string,
  aggregateLabel: 'patients' | 'members' = 'patients',
  requiresBack = true,
) {
  await page.getByTestId(`sidebar-sub-${pageId}`).click();
  const card = page.getByRole('button', { name: `View details for ${buttonName}` });
  await expect(card).toBeVisible();
  const countText = await card.locator('.ci-metric-value').innerText();
  const numeric = Number(countText.replace(/[^0-9.-]/g, ''));
  expect(Number.isFinite(numeric)).toBeTruthy();
  await card.click();
  await expect(page.getByText(new RegExp(`${numeric}\\s+${aggregateLabel}`, 'i')).first()).toBeVisible();
  if (requiresBack) {
    await page.getByRole('button', { name: 'Back' }).click();
  }
}

test.describe('Care management drill integrity', () => {
  test('member-count KPI drills reconcile with drill patient totals', async ({ page }) => {
    await enterCareManagement(page);

    await expectKpiDrillMatchesPatientCount(page, 'cm-assessments', 'Members Due');
    await expectKpiDrillMatchesPatientCount(page, 'cm-referrals', 'Members Pending');
    await expectKpiDrillMatchesPatientCount(page, 'cm-transitions', 'Members in Transition');
    await expectKpiDrillMatchesPatientCount(page, 'cm-documentation', 'Members with Notes');
    await expectKpiDrillMatchesPatientCount(page, 'cm-ccm-billing', 'Total Members', 'members', false);
  });

  test('ambiguous charts and non-cohort rate cards are no longer drillable', async ({ page }) => {
    await enterCareManagement(page);

    await page.getByTestId('sidebar-sub-cm-assessments').click();
    await expect(page.getByRole('button', { name: 'View details for Assessments by Type' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'View details for Completion Rate by Risk Tier' })).toHaveCount(0);

    await page.getByTestId('sidebar-sub-cm-outreach').click();
    await expect(page.getByRole('button', { name: 'View details for Avg Engagement' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'View details for Outreach by Channel' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'View details for Engagement Score Distribution' })).toHaveCount(0);

    await page.getByTestId('sidebar-sub-cm-transitions').click();
    await expect(page.getByRole('button', { name: 'View details for Avg Days Since DC' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'View details for Transitions by Type' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'View details for Readmission Risk Distribution' })).toHaveCount(0);
  });
});
