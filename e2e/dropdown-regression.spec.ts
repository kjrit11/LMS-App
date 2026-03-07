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
  await expect(page.getByTestId('global-filter-date-range')).toBeVisible();
}

async function ensureLoggedInAtMarket(page: import('@playwright/test').Page): Promise<void> {
  if (await page.getByTestId('login-screen').isVisible().catch(() => false)) {
    await page.getByTestId('login-email-input').fill(credentials.adminEmail);
    await page.getByTestId('login-password-input').fill(credentials.adminPassword);
    await page.getByTestId('login-submit-button').click();
    await expect(page.getByTestId('market-selection-screen')).toBeVisible();
  }
}

test.describe('Dropdown/select/filter regression', () => {
  test('global top filter bar works on Executive', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await enterPersona(page, 'executive');

    const dateFilter = page.getByTestId('global-filter-date-range');
    const lobFilter = page.getByTestId('global-filter-lob');
    const riskFilter = page.getByTestId('global-filter-risk-tier');

    await dateFilter.selectOption('last-quarter');
    await expect(dateFilter).toHaveValue('last-quarter');

    await lobFilter.selectOption('medicaid');
    await expect(lobFilter).toHaveValue('medicaid');

    await riskFilter.selectOption('high');
    await expect(riskFilter).toHaveValue('high');
    await expect(page.getByTestId('global-filter-refresh-status')).toContainText(/LIVE|Updating/i);
  });

  test('global top filter bar works on Risk Adjustment Director and remains stable through refresh + re-login', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await enterPersona(page, 'risk-director');

    await page.getByTestId('global-filter-date-range').selectOption('ytd');
    await expect(page.getByTestId('global-filter-refresh-status')).toContainText(/Updating/i);
    await page.getByTestId('global-filter-lob').selectOption('commercial');
    await page.getByTestId('global-filter-risk-tier').selectOption('medium');
    const rafCard = page.locator('[data-testid^="dashboard-card-"]').filter({ hasText: /RAF/i }).first();
    await expect(rafCard.locator('.ci-metric-value')).toHaveText(/^\d+\.\d{2}$/);

    await page.reload();
    await ensureLoggedInAtMarket(page);
    await enterPersona(page, 'risk-director');
    await expect(page.getByTestId('global-filter-date-range')).toHaveValue('ytd');
    await expect(page.getByTestId('global-filter-lob')).toHaveValue('commercial');
    await expect(page.getByTestId('global-filter-risk-tier')).toHaveValue('medium');
    await expect(page.getByTestId('global-filter-refresh-status')).toContainText(/LIVE|Updating/i);
  });

  test.describe('additional persona filter auto-apply coverage', () => {
    const personaScenarios = [
      { personaId: 'quality-director', market: 'medicare' as const },
      { personaId: 'analytics-director', market: 'medicaid' as const },
      { personaId: 'care-coordinator', market: 'medicaid' as const },
    ];

    for (const scenario of personaScenarios) {
      test(`global filter bar auto-applies on ${scenario.personaId}`, async ({ page }) => {
        await login(page, credentials.adminEmail, credentials.adminPassword);
        await enterPersona(page, scenario.personaId, scenario.market);

        const dateFilter = page.getByTestId('global-filter-date-range');
        const lobFilter = page.getByTestId('global-filter-lob');
        const riskFilter = page.getByTestId('global-filter-risk-tier');

        await dateFilter.selectOption('last-quarter');
        await expect(dateFilter).toHaveValue('last-quarter');
        await expect(page.getByTestId('global-filter-refresh-status')).toContainText(/LIVE|Updating/i);

        await lobFilter.selectOption('commercial');
        await expect(lobFilter).toHaveValue('commercial');

        await riskFilter.selectOption('low');
        await expect(riskFilter).toHaveValue('low');
      });
    }
  });

  test('market selector, landing market switcher, and admin section-access select are functional', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);

    await page.getByTestId('market-select-dropdown').selectOption({ value: 'acos' });
    await expect(page.getByTestId('market-select-dropdown')).toHaveValue('acos');
    await page.getByTestId('market-continue-button').click();

    await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
    await page.getByTestId('landing-market-switch').selectOption({ value: 'medicare' });
    await expect(page.getByTestId('landing-market-switch')).toHaveValue('medicare');

    await page.getByTestId('persona-signout-button').click();
    await expect(page.getByTestId('login-screen')).toBeVisible();
    await page.getByTestId('login-email-input').fill(credentials.adminEmail);
    await page.getByTestId('login-password-input').fill(credentials.adminPassword);
    await page.getByTestId('login-submit-button').click();
    await expect(page.getByTestId('market-selection-screen')).toBeVisible();
    await page.getByTestId('admin-panel-button').click();
    await expect(page.getByText('Admin Panel')).toBeVisible();

    await page.getByTestId('admin-tab-section-access').click();
    await page.getByTestId('section-access-market-select').selectOption('medicare');
    await expect(page.getByTestId('section-access-market-select')).toHaveValue('medicare');
  });
});
