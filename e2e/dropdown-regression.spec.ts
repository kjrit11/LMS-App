import { test, expect } from '@playwright/test';
import { credentials, login } from './helpers/session';

async function enterPersona(page: import('@playwright/test').Page, personaId: string): Promise<void> {
  await page.getByTestId('market-select-dropdown').selectOption({ value: 'medicare' });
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
  });

  test('global top filter bar works on Risk Adjustment Director and remains stable through refresh + re-login', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await enterPersona(page, 'risk-director');

    await page.getByTestId('global-filter-date-range').selectOption('ytd');
    await page.getByTestId('global-filter-lob').selectOption('commercial');
    await page.getByTestId('global-filter-risk-tier').selectOption('medium');

    await page.reload();
    await ensureLoggedInAtMarket(page);
    await enterPersona(page, 'risk-director');
    await expect(page.getByTestId('global-filter-date-range')).toHaveValue('ytd');
    await expect(page.getByTestId('global-filter-lob')).toHaveValue('commercial');
    await expect(page.getByTestId('global-filter-risk-tier')).toHaveValue('medium');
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
