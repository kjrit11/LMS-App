import { expect, test } from '@playwright/test';
import { credentials, login, selectMarketAndEnterPersona } from './helpers/session';
import { PATIENTS } from '@/config/patientData';

async function openSidebarSearch(page: import('@playwright/test').Page) {
  await page.getByTestId('sidebar-patient-search').click();
  await expect(page.getByTestId('patient-search-modal')).toBeVisible();
}

const VANCOUVER_PATIENT = PATIENTS.find((patient) => patient.organizationId === 'vancouver-health-authority');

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

  test('Vancouver sidebar patient search stays in market context and opens a Vancouver patient record directly', async ({ page }) => {
    test.skip(!VANCOUVER_PATIENT, 'Vancouver synthetic patient not available');

    await login(page, credentials.adminEmail, credentials.adminPassword);
    await page.getByTestId('market-select-dropdown').selectOption({ value: 'vancouver-health-authority' });
    await page.getByTestId('market-continue-button').click();
    await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
    await page.getByTestId('persona-card-vha-ceo').click();
    await expect(page.getByRole('heading', { name: 'CEO' })).toBeVisible();

    await openSidebarSearch(page);
    await page.getByTestId('patient-search-modal-member-input').fill(VANCOUVER_PATIENT!.id);

    const firstResult = page.locator('[data-testid^="patient-search-modal-result-"]').first();
    await expect(firstResult).toBeVisible();
    await firstResult.click();

    await expect(page.getByTestId('patient-record-name')).toContainText(`${VANCOUVER_PATIENT!.lastName}, ${VANCOUVER_PATIENT!.firstName}`);
    await expect(page.getByTestId('patient-record-payer')).toContainText('Vancouver Health Authority');
    await expect(page.getByTestId('patient-command-drawer')).toHaveCount(0);
    await expect(page.getByTestId('patient-search-modal')).toHaveCount(0);
  });
});
