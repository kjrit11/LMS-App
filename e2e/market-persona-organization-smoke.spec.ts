import { test, expect } from '@playwright/test';
import { credentials, login } from './helpers/session';

const MARKET_IDS = ['medicaid', 'medicare', 'payer-all', 'acos', 'health-system'] as const;

test('all standardized organizations load persona dashboards', async ({ page }) => {
  await login(page, credentials.adminEmail, credentials.adminPassword);

  await page.getByTestId('market-select-dropdown').selectOption(MARKET_IDS[0]);
  await page.getByTestId('market-continue-button').click();
  await expect(page.getByTestId('persona-selection-screen')).toBeVisible();

  for (let index = 0; index < MARKET_IDS.length; index += 1) {
    const marketId = MARKET_IDS[index];

    if (index > 0) {
      await page.getByTestId('landing-market-switch').selectOption(marketId);
      await expect(page.getByTestId('landing-market-switch')).toHaveValue(marketId);
    }

    const firstPersonaCard = page.getByTestId(/^persona-card-/).first();
    await expect(firstPersonaCard).toBeVisible();
    await firstPersonaCard.click();
    await expect(page.getByTestId('dashboard-data-table')).toBeVisible();

    await page.getByRole('button', { name: /Switch Persona/i }).click();
    await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  }
});
