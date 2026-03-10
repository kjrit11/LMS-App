import { expect, test, type Page } from '@playwright/test';
import { credentials, login } from './helpers/session';

async function enterAcoQualityPrograms(page: Page) {
  await login(page, credentials.adminEmail, credentials.adminPassword);
  await page.getByTestId('market-select-dropdown').selectOption({ value: 'acos' });
  await page.getByTestId('market-continue-button').click();
  await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  await page.getByTestId('persona-card-executive').click();
  await expect(page.getByRole('heading', { name: 'Executive' })).toBeVisible();

  await page.getByTestId('sidebar-item-quality-programs').click();
  await expect(page.getByTestId('top-workspace-nav').getByRole('heading', { name: 'Quality Programs' })).toBeVisible();
}

test.describe('ACO quality drill integrity', () => {
  test('ACO quality tabs are runtime-visible and APP Plus drills to exact metric detail', async ({ page }) => {
    await enterAcoQualityPrograms(page);

    await expect(page.getByTestId('workspace-tab-app_plus')).toBeVisible();
    await expect(page.getByTestId('workspace-tab-ecqm')).toBeVisible();
    await expect(page.getByTestId('workspace-tab-mips')).toBeVisible();
    await expect(page.getByTestId('workspace-tab-mssp')).toBeVisible();

    await page.getByTestId('workspace-tab-app_plus').click();
    await expect(page.getByTestId('workspace-tab-app_plus')).toHaveAttribute('aria-current', 'page');

    const firstCard = page.getByRole('button', { name: /View details for Composite Rate/i });
    await expect(firstCard).toBeVisible();
    await firstCard.click();

    await expect(page.getByTestId('drilldown-detail-view')).toBeVisible();
    await expect(page.getByTestId('drilldown-breakdown-table')).toBeVisible();
    await expect(page.getByTestId('drilldown-summary-match')).toContainText('Summary matched');
    await expect(page.getByTestId('drilldown-metric-match')).toContainText('Metric matched');
    await expect(page.getByTestId('drilldown-detail-view').getByText('market: Sandhill ACO')).toBeVisible();

    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page.getByTestId('workspace-tab-app_plus')).toHaveAttribute('aria-current', 'page');
  });
});
