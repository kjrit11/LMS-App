import { expect, test, type Page } from '@playwright/test';
import { credentials, login } from './helpers/session';

async function enterPersona(page: Page, market: string, personaId: string) {
  await login(page, credentials.adminEmail, credentials.adminPassword);
  await page.getByTestId('market-select-dropdown').selectOption({ value: market });
  await page.getByTestId('market-continue-button').click();
  await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  await page.getByTestId(`persona-card-${personaId}`).click();
  await expect(page.getByTestId('dashboard-title')).toBeVisible();
}

test.describe('Quality and population drill integrity', () => {
  test('quality programs overview widgets remain intentionally non-drillable', async ({ page }) => {
    await enterPersona(page, 'medicare', 'quality-director');

    await page.getByTestId('sidebar-item-quality-programs').click();
    await expect(page.getByRole('heading', { name: 'Quality Measures' })).toBeVisible();

    const drillButtons = page.getByRole('button', { name: /View details for / });
    await expect(drillButtons).toHaveCount(0);
  });

  test('chronic disease aggregate widgets are non-drillable while patient alerts remain actionable', async ({ page }) => {
    await enterPersona(page, 'payer-all', 'executive');

    await page.getByRole('button', { name: 'Expand Population Health' }).click();
    await page.getByTestId('sidebar-sub-chronic-disease').click();
    await expect(page.getByRole('heading', { name: 'Chronic Disease Management' })).toBeVisible();

    await page.getByTestId('chronic-tab-overview').click();
    await page.getByTestId('chronic-overview-kpi-0').click();
    await page.getByTestId('chronic-overview-control-chart').click();
    await page.getByTestId('chronic-overview-pmpm-chart').click();
    await expect(page.getByTestId('drilldown-patient-table')).toHaveCount(0);
    await expect(page.getByTestId('patient-command-drawer')).toHaveCount(0);

    await page.getByTestId('chronic-tab-alerts').click();
    const firstAlert = page.locator('[data-testid^="chronic-alert-card-"]').first();
    await expect(firstAlert).toBeVisible();
    await firstAlert.click();
    await expect(page.getByTestId('patient-command-drawer')).toBeVisible();
  });
});
