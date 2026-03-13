import { expect, test, type Page } from '@playwright/test';
import { credentials, login } from './helpers/session';

async function enterVancouverExecutive(page: Page) {
  await login(page, credentials.adminEmail, credentials.adminPassword);
  await page.getByTestId('market-select-dropdown').selectOption({ value: 'vancouver-health-authority' });
  await page.getByTestId('market-continue-button').click();
  await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  await page.getByTestId('persona-card-vha-ceo').click();
  await expect(page.getByRole('heading', { name: 'CEO' })).toBeVisible();
}

async function expectExactMetricDrill(
  page: Page,
  navTestId: string,
  cardTestId: string,
) {
  await page.getByTestId(navTestId).click();
  const card = page.getByTestId(cardTestId);
  await expect(card).toBeVisible();
  await card.click();

  await expect(page.getByTestId('drilldown-detail-view')).toBeVisible();
  await expect(page.getByTestId('drilldown-breakdown-table')).toBeVisible();
  await expect(page.getByTestId('drilldown-summary-match')).toContainText('Summary matched');
  await expect(page.getByTestId('drilldown-metric-match')).toContainText('Metric matched');
  await expect(page.getByTestId('drilldown-detail-view').getByText('market: Vancouver Health Authority')).toBeVisible();

  await page.getByRole('button', { name: 'Back' }).click();
}

test.describe('Vancouver dashboard drill integrity', () => {
  test('new Vancouver modules drill to exact displayed metrics', async ({ page }) => {
    await enterVancouverExecutive(page);

    await expectExactMetricDrill(page, 'sidebar-item-public-health', 'dashboard-card-public-health-vaccination-coverage');
    await expectExactMetricDrill(page, 'sidebar-item-mental-health-substance-use', 'dashboard-card-mental-health-substance-use-overdose-incidents');
    await expectExactMetricDrill(page, 'sidebar-item-hospitals-facilities', 'dashboard-card-hospitals-facilities-bed-occupancy');
    await expectExactMetricDrill(page, 'sidebar-item-community-health-programs', 'dashboard-card-community-health-programs-enrolled-members');
    await expectExactMetricDrill(page, 'sidebar-item-analytics-reporting', 'dashboard-card-analytics-reporting-published-reports');
    await expectExactMetricDrill(page, 'sidebar-item-patient-360', 'dashboard-card-patient-360-patients-available');
  });
});
