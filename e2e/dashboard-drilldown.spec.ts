import { expect, test } from '@playwright/test';
import { credentials, login } from './helpers/session';

async function enterDashboard(page: import('@playwright/test').Page, personaId = 'quality-director') {
  await login(page, credentials.adminEmail, credentials.adminPassword);
  await page.getByTestId('market-select-dropdown').selectOption({ value: 'medicare' });
  await page.getByTestId('market-continue-button').click();
  await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  await page.getByTestId(`persona-card-${personaId}`).click();
  await expect(page.getByTestId('dashboard-title')).toBeVisible();
}

test.describe('Dashboard drilldown flows', () => {
  test('cards are clickable and open detail routes', async ({ page }) => {
    await enterDashboard(page, 'quality-director');
    await page.getByTestId('global-filter-lob').selectOption('medicare');
    await expect(page.getByTestId('global-filter-lob')).toHaveValue('medicare');

    const cards = page.locator('[data-testid^="dashboard-card-"]');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i += 1) {
      const card = cards.nth(i);
      await card.scrollIntoViewIfNeeded();
      await card.click();
      await expect(page).toHaveURL(/\/dashboard\/[^/]+\/detail\/[^/]+/);
      await expect(page.getByTestId('drilldown-detail-view')).toBeVisible();
      await expect(page.getByTestId('drilldown-breakdown-table')).toBeVisible();
      await expect(page.getByTestId('drilldown-summary-match')).toContainText('Summary matched');
      await expect(page.getByTestId('drilldown-metric-match')).toContainText('Metric matched');
      await expect(page.getByTestId('drilldown-detail-view').getByText('lob: medicare')).toBeVisible();
      await page.getByRole('button', { name: 'Back' }).click();
      await expect(page.getByTestId('dashboard-title')).toBeVisible();
      await expect(page.getByTestId('global-filter-lob')).toHaveValue('medicare');
    }

    const donutCards = page.locator('[data-testid^="dashboard-donut-card-"]');
    const donutCount = await donutCards.count();
    for (let i = 0; i < donutCount; i += 1) {
      const donut = donutCards.nth(i);
      await donut.scrollIntoViewIfNeeded();
      await donut.click();
      await expect(page).toHaveURL(/\/dashboard\/[^/]+\/detail\/[^/]+/);
      await expect(page.getByTestId('drilldown-breakdown-table')).toBeVisible();
      await expect(page.getByTestId('drilldown-summary-match')).toContainText('Summary matched');
      await expect(page.getByTestId('drilldown-metric-match')).toContainText('Metric matched');
      await expect(page.getByTestId('drilldown-detail-view').getByText('lob: medicare')).toBeVisible();
      await page.getByRole('button', { name: 'Back' }).click();
      await expect(page.getByTestId('global-filter-lob')).toHaveValue('medicare');
    }

    await page.getByTestId('dashboard-table-row-0').click();
    await expect(page).toHaveURL(/\/dashboard\/[^/]+\/detail\/[^/]+/);
    await expect(page.getByTestId('drilldown-breakdown-table')).toBeVisible();
    await expect(page.getByTestId('drilldown-metric-match')).toContainText('Metric matched');
    await expect(page.getByTestId('drilldown-detail-view').getByText('lob: medicare')).toBeVisible();
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page.getByTestId('global-filter-lob')).toHaveValue('medicare');
  });

  test('patient-level navigation works from drilldown detail', async ({ page }) => {
    await enterDashboard(page, 'quality-director');

    const firstCard = page.locator('[data-testid^="dashboard-card-"]').first();
    await firstCard.click();

    await expect(page.getByTestId('drilldown-patient-table')).toBeVisible();
    await page.locator('[data-testid^="patient-table-row-"]').first().click();
    await expect(page.getByTestId('patient-command-drawer')).toBeVisible();
    await page.getByRole('button', { name: 'View Full Patient Profile' }).click();
    await expect(page.getByTestId('patient-record-name')).toBeVisible();
  });
});
