import { expect, test, type Page } from '@playwright/test';
import { credentials, login } from './helpers/session';

async function enterRiskAdjustment(page: Page) {
  await login(page, credentials.adminEmail, credentials.adminPassword);
  await page.getByTestId('market-select-dropdown').selectOption({ value: 'medicare' });
  await page.getByTestId('market-continue-button').click();
  await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  await page.getByTestId('persona-card-risk-director').click();
  await expect(page.getByTestId('dashboard-title')).toBeVisible();

  const expandRisk = page.getByRole('button', { name: 'Expand Risk' });
  if (await expandRisk.count()) {
    await expandRisk.click();
  }
  const adjustmentLink = page.getByTestId('sidebar-sub-adjustment');
  if (await adjustmentLink.count()) {
    await adjustmentLink.click();
  }
  await expect(page.getByTestId('top-workspace-nav').getByRole('heading', { name: 'Risk Adjustment' })).toBeVisible();
}

test.describe('Risk drill integrity', () => {
  test('risk adjustment widgets drill to exact metric detail with filter carryover', async ({ page }) => {
    await enterRiskAdjustment(page);

    await page.getByTestId('global-filter-lob').selectOption('medicare');
    await expect(page.getByTestId('global-filter-lob')).toHaveValue('medicare');

    const firstCard = page.locator('[data-testid^="dashboard-card-"]').first();
    await expect(firstCard).toBeVisible();
    await firstCard.click();

    await expect(page.getByTestId('drilldown-detail-view')).toBeVisible();
    await expect(page.getByTestId('drilldown-breakdown-table')).toBeVisible();
    await expect(page.getByTestId('drilldown-summary-match')).toContainText('Summary matched');
    await expect(page.getByTestId('drilldown-metric-match')).toContainText('Metric matched');
    await expect(page.getByTestId('drilldown-detail-view').getByText('lob: medicare')).toBeVisible();

    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page.getByTestId('top-workspace-nav').getByRole('heading', { name: 'Risk Adjustment' })).toBeVisible();
    await expect(page.getByTestId('global-filter-lob')).toHaveValue('medicare');
  });
});
