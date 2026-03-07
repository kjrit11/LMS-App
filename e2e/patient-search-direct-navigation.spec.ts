import { expect, test } from '@playwright/test';
import { credentials, login, selectMarketAndEnterPersona } from './helpers/session';

async function openSidebarSearch(page: import('@playwright/test').Page) {
  await page.getByTestId('sidebar-patient-search').click();
  await expect(page.getByTestId('patient-search-modal')).toBeVisible();
}

test.describe('Patient search direct navigation', () => {
  test('clicking a search result opens full patient record directly', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await selectMarketAndEnterPersona(page, 'medicare');

    await openSidebarSearch(page);
    await page.getByTestId('patient-search-modal-first-name-input').fill('a');

    const firstResult = page.locator('[data-testid^="patient-search-modal-result-"]').first();
    await expect(firstResult).toBeVisible();
    await firstResult.click();

    await expect(page.getByTestId('patient-record-name')).toBeVisible();
    await expect(page.getByTestId('patient-command-drawer')).toHaveCount(0);
    await expect(page.getByTestId('patient-search-modal')).toHaveCount(0);
  });

  test('pressing Enter on search input opens full patient record directly', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await selectMarketAndEnterPersona(page, 'medicare');

    await openSidebarSearch(page);
    const firstNameInput = page.getByTestId('patient-search-modal-first-name-input');
    await firstNameInput.fill('a');
    await firstNameInput.press('Enter');

    await expect(page.getByTestId('patient-record-name')).toBeVisible();
    await expect(page.getByTestId('patient-command-drawer')).toHaveCount(0);
    await expect(page.getByTestId('patient-search-modal')).toHaveCount(0);
  });
});
