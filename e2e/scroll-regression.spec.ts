import { test, expect } from '@playwright/test';
import { credentials, login } from './helpers/session';

async function enterPersona(
  page: import('@playwright/test').Page,
  personaId: string,
  market: 'medicaid' | 'medicare' | 'payer-all' | 'acos' | 'health-system' = 'medicare',
): Promise<void> {
  await page.getByTestId('market-select-dropdown').selectOption({ value: market });
  await page.getByTestId('market-continue-button').click();
  await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  await page.getByTestId(`persona-card-${personaId}`).click();
  await expect(page.getByTestId('app-main-content-region')).toBeVisible();
}

async function assertElementScrollable(
  page: import('@playwright/test').Page,
  selector: string,
): Promise<void> {
  const target = page.locator(selector).first();
  await expect(target).toBeVisible();
  const beforeAfter = await target.evaluate((el) => {
    const node = el as HTMLElement;
    const before = node.scrollTop;
    node.scrollTop = 320;
    return {
      before,
      after: node.scrollTop,
      scrollHeight: node.scrollHeight,
      clientHeight: node.clientHeight,
    };
  });
  expect(beforeAfter.scrollHeight).toBeGreaterThan(beforeAfter.clientHeight);
  expect(beforeAfter.after).toBeGreaterThanOrEqual(beforeAfter.before);
}

test.describe('Scroll and overflow regression', () => {
  test('executive and risk dashboard regions scroll correctly', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await enterPersona(page, 'executive', 'medicare');
    await assertElementScrollable(page, '[data-testid="dashboard-scroll-region"]');

    await page.getByTestId('sidebar-switch-persona').click();
    await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
    await page.getByTestId('persona-card-risk-director').click();
    await assertElementScrollable(page, '[data-testid="dashboard-scroll-region"]');
  });

  test('population health cohort region scrolls for medicaid analytics persona', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await enterPersona(page, 'analytics-director', 'medicaid');
    await page.getByTestId('sidebar-item-population-health').click();
    await page.getByTestId('sidebar-sub-cohorts').click();
    await assertElementScrollable(page, '[data-testid="population-health-scroll-region"]');
  });

  test('data quality parent route renders overview instead of blank state', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await enterPersona(page, 'quality-director', 'medicare');

    await page.getByTestId('sidebar-item-data-quality').click();
    await expect(page.getByText('Dashboard data not configured for this view.')).toHaveCount(0);
    await expect(page.getByText('Overall Quality Score')).toBeVisible();
    await expect(page.getByText('Quality Domain Scorecard')).toBeVisible();
  });
});
