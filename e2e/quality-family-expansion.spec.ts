import { expect, test, type Page } from '@playwright/test';
import { credentials, login } from './helpers/session';

async function enterQualityPrograms(page: Page, market: 'acos' | 'health-system') {
  await login(page, credentials.adminEmail, credentials.adminPassword);
  await page.getByTestId('market-select-dropdown').selectOption({ value: market });
  await page.getByTestId('market-continue-button').click();
  await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  await page.getByTestId('persona-card-executive').click();
  await expect(page.getByRole('heading', { name: 'Executive' })).toBeVisible();
  await page.getByTestId('sidebar-item-quality-programs').click();
  await expect(page.getByTestId('top-workspace-nav').getByRole('heading', { name: 'Quality Programs' })).toBeVisible();
}

test.describe('Quality family drill expansion', () => {
  test('ACO quality family tabs are visible and each KPI drill preserves exact metric context', async ({ page }) => {
    await enterQualityPrograms(page, 'acos');

    const scenarios = [
      { tabId: 'workspace-tab-ecqm', cardLabel: /View details for Measure Performance/i },
      { tabId: 'workspace-tab-mips', cardLabel: /View details for Composite Rate/i },
      { tabId: 'workspace-tab-mssp', cardLabel: /View details for Quality Score/i },
    ];

    for (const scenario of scenarios) {
      await page.getByTestId(scenario.tabId).click();
      await expect(page.getByTestId(scenario.tabId)).toHaveAttribute('aria-current', 'page');

      const card = page.getByRole('button', { name: scenario.cardLabel });
      await expect(card).toBeVisible();
      await card.click();

      await expect(page.getByTestId('drilldown-detail-view')).toBeVisible();
      await expect(page.getByTestId('drilldown-breakdown-table')).toBeVisible();
      await expect(page.getByTestId('drilldown-summary-match')).toContainText('Summary matched');
      await expect(page.getByTestId('drilldown-metric-match')).toContainText('Metric matched');
      await expect(page.getByTestId('drilldown-detail-view').getByText('market: Sandhill ACO')).toBeVisible();

      await page.getByRole('button', { name: 'Back' }).click();
      await expect(page.getByTestId(scenario.tabId)).toHaveAttribute('aria-current', 'page');
    }
  });

  test('Health system quality tabs are visible and readmissions drill preserves exact metric context', async ({ page }) => {
    await enterQualityPrograms(page, 'health-system');

    await expect(page.getByTestId('workspace-tab-hs-readmissions-performance')).toBeVisible();
    await expect(page.getByTestId('workspace-tab-hs-los-optimization')).toBeVisible();

    await page.getByTestId('workspace-tab-hs-readmissions-performance').click();
    await expect(page.getByTestId('workspace-tab-hs-readmissions-performance')).toHaveAttribute('aria-current', 'page');

    const card = page.getByRole('button', { name: /View details for Current Performance/i });
    await expect(card).toBeVisible();
    await card.click();

    await expect(page.getByTestId('drilldown-detail-view')).toBeVisible();
    await expect(page.getByTestId('drilldown-breakdown-table')).toBeVisible();
    await expect(page.getByTestId('drilldown-summary-match')).toContainText('Summary matched');
    await expect(page.getByTestId('drilldown-metric-match')).toContainText('Metric matched');
    await expect(page.getByTestId('drilldown-detail-view').getByText('market: Hoback Health System')).toBeVisible();
  });
});
