import { expect, type Page } from '@playwright/test';

export const credentials = {
  adminEmail: process.env.TEST_ADMIN_EMAIL || 'kevin.ritter@alterahealth.com',
  adminPassword: process.env.TEST_ADMIN_PASSWORD || 'kevin1173',
  demoEmail: process.env.TEST_DEMO_EMAIL || 'demo@careintelligence.com',
  demoPassword: process.env.TEST_DEMO_PASSWORD || 'CareDemo2026!',
};

export async function login(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/');
  await expect(page.getByTestId('login-screen')).toBeVisible();
  await page.getByTestId('login-email-input').fill(email);
  await page.getByTestId('login-password-input').fill(password);
  await page.getByTestId('login-submit-button').click();
  await expect(page.getByTestId('market-selection-screen')).toBeVisible();
}

export async function logoutFromMarket(page: Page): Promise<void> {
  await expect(page.getByTestId('market-selection-screen')).toBeVisible();
  await page.getByTestId('market-signout-button').click();
  await expect(page.getByTestId('login-screen')).toBeVisible();
}

export async function openAdminPanelFromMarket(page: Page): Promise<void> {
  await expect(page.getByTestId('market-selection-screen')).toBeVisible();
  await page.getByTestId('admin-panel-button').click();
  await expect(page.getByText('Admin Panel')).toBeVisible();
}

export async function selectMarketAndEnterPersona(page: Page, marketIdOrLabel: string): Promise<void> {
  const marketSelect = page.getByTestId('market-select-dropdown');
  const optionByValue = page.locator(`select[data-testid="market-select-dropdown"] option[value="${marketIdOrLabel}"]`);
  if (await optionByValue.count()) {
    await marketSelect.selectOption({ value: marketIdOrLabel });
  } else {
    await marketSelect.selectOption({ label: marketIdOrLabel });
  }
  await page.getByTestId('market-continue-button').click();
  await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  await expect(page.getByTestId('persona-cards')).toBeVisible();

  const firstPersonaCard = page.getByTestId(/^persona-card-/).first();
  await expect(firstPersonaCard).toBeVisible();
  await firstPersonaCard.click();
  await expect(page.getByTestId('dashboard-title')).toBeVisible();
}

export async function getSessionToken(page: Page): Promise<string | null> {
  return page.evaluate(() => sessionStorage.getItem('ci_auth_token'));
}
