import { expect, test } from '@playwright/test';
import { credentials, login, openAdminPanelFromMarket } from './helpers/session';

async function openSectionAccess(page: import('@playwright/test').Page) {
  await openAdminPanelFromMarket(page);
  await page.getByTestId('admin-tab-section-access').click();
}

async function pickScope(
  page: import('@playwright/test').Page,
  market: 'medicaid' | 'medicare' | 'payer-all' | 'acos' | 'health-system',
  personaId: string,
) {
  await page.getByTestId('section-access-market-select').selectOption({ value: market });
  await expect(page.getByTestId('section-access-market-select')).toHaveValue(market);
  await page.getByTestId('section-access-persona-select').selectOption({ value: personaId });
  await expect(page.getByTestId('section-access-persona-select')).toHaveValue(personaId);
}

async function readToggleState(
  page: import('@playwright/test').Page,
  market: string,
  personaId: string,
  sectionId: string,
) {
  const toggle = page.getByTestId(`section-toggle-${market}-${personaId}-${sectionId}`).first();
  await expect(toggle).toBeVisible();
  const pressed = await toggle.getAttribute('aria-pressed');
  return pressed === 'true';
}

async function setToggleState(
  page: import('@playwright/test').Page,
  market: string,
  personaId: string,
  sectionId: string,
  expected: boolean,
) {
  const toggle = page.getByTestId(`section-toggle-${market}-${personaId}-${sectionId}`).first();
  await expect(toggle).toBeVisible();
  const current = (await toggle.getAttribute('aria-pressed')) === 'true';
  if (current !== expected) {
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', expected ? 'true' : 'false');
  }
}

async function saveAccess(page: import('@playwright/test').Page) {
  const saveButton = page.getByTestId('section-access-save-button');
  await expect(saveButton).toBeEnabled();
  await saveButton.click();
  await expect(saveButton).toContainText('Save Access', { timeout: 15000 });
}

test.describe('Selection access scoped by market + persona', () => {
  test('same persona id in different markets remains isolated', async ({ page }) => {
    page.on('dialog', async (dialog) => {
      await dialog.accept();
    });
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await openSectionAccess(page);

    const personaId = 'quality-director';
    const sectionId = 'risk';

    await pickScope(page, 'medicare', personaId);
    const medicareBefore = await readToggleState(page, 'medicare', personaId, sectionId);

    await pickScope(page, 'medicaid', personaId);
    const medicaidBefore = await readToggleState(page, 'medicaid', personaId, sectionId);

    await pickScope(page, 'medicare', personaId);
    await setToggleState(page, 'medicare', personaId, sectionId, !medicareBefore);
    await saveAccess(page);

    await pickScope(page, 'medicaid', personaId);
    const medicaidAfter = await readToggleState(page, 'medicaid', personaId, sectionId);
    expect(medicaidAfter).toBe(medicaidBefore);

    // Cleanup to keep the environment stable for future runs.
    await pickScope(page, 'medicare', personaId);
    await setToggleState(page, 'medicare', personaId, sectionId, medicareBefore);
    await saveAccess(page);
  });

  test('same market with different personas remains isolated', async ({ page }) => {
    page.on('dialog', async (dialog) => {
      await dialog.accept();
    });
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await openSectionAccess(page);

    const market = 'medicare';
    const sectionId = 'population-health';
    const primaryPersona = 'executive';
    const secondaryPersona = 'quality-director';

    await pickScope(page, market, primaryPersona);
    const primaryBefore = await readToggleState(page, market, primaryPersona, sectionId);

    await pickScope(page, market, secondaryPersona);
    const secondaryBefore = await readToggleState(page, market, secondaryPersona, sectionId);

    await pickScope(page, market, primaryPersona);
    await setToggleState(page, market, primaryPersona, sectionId, !primaryBefore);
    await saveAccess(page);

    await pickScope(page, market, secondaryPersona);
    const secondaryAfter = await readToggleState(page, market, secondaryPersona, sectionId);
    expect(secondaryAfter).toBe(secondaryBefore);

    // Cleanup.
    await pickScope(page, market, primaryPersona);
    await setToggleState(page, market, primaryPersona, sectionId, primaryBefore);
    await saveAccess(page);
  });
});
