import { expect, test } from '@playwright/test';
import { credentials, login, openAdminPanelFromMarket } from './helpers/session';

async function openSectionAccess(page: import('@playwright/test').Page) {
  await openAdminPanelFromMarket(page);
  await page.getByTestId('admin-tab-section-access').click();
}

async function pickScope(
  page: import('@playwright/test').Page,
  market: 'medicaid' | 'medicare' | 'payer-all' | 'acos' | 'health-system' | 'vancouver-health-authority',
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

async function readPersistedPersonaSections(
  page: import('@playwright/test').Page,
  market: 'medicaid' | 'medicare' | 'payer-all' | 'acos' | 'health-system' | 'vancouver-health-authority',
  personaId: string,
) {
  const token = await page.evaluate(() => sessionStorage.getItem('ci_auth_token'));
  const payload = token
    ? await (async () => {
        const response = await page.request.get('/api/config?type=personas', {
          headers: {
            'X-Auth-Token': token,
          },
        });
        expect(response.ok()).toBeTruthy();
        return response.json();
      })()
    : await page.evaluate(() => {
        const raw = window.localStorage.getItem('ci_config_personas');
        return raw ? JSON.parse(raw) : null;
      });

  expect(payload).toBeTruthy();
  const personasByMarket = payload?.data?.personasByMarket || payload?.personasByMarket;
  const persona = (personasByMarket?.[market] || []).find((entry: { id: string }) => entry.id === personaId);
  expect(persona).toBeTruthy();
  return persona?.navSections || [];
}

async function navigateToMarketSelection(page: import('@playwright/test').Page) {
  await page.goto('/');
  if (await page.getByTestId('login-screen').count()) {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    return;
  }
  if (await page.getByTestId('market-selection-screen').count()) {
    await expect(page.getByTestId('market-selection-screen')).toBeVisible();
    return;
  }
  if (await page.getByTestId('sidebar-switch-persona').count()) {
    await page.getByTestId('sidebar-switch-persona').click();
    await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  }
  if (await page.getByTestId('landing-market-switch').count()) {
    await page.getByTestId('landing-market-switch').click();
    await expect(page.getByTestId('market-selection-screen')).toBeVisible();
    return;
  }
  await expect(page.getByTestId('market-selection-screen')).toBeVisible();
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

  test('Vancouver market access changes only affect the selected Vancouver persona at runtime', async ({ page }) => {
    page.on('dialog', async (dialog) => {
      await dialog.accept();
    });
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await openSectionAccess(page);

    const market = 'vancouver-health-authority';
    const scopedPersona = 'vha-public-health-officer';
    const comparisonPersona = 'vha-ceo';
    const sectionId = 'analytics-reporting';

    await pickScope(page, market, scopedPersona);
    const scopedBefore = await readToggleState(page, market, scopedPersona, sectionId);

    await pickScope(page, market, comparisonPersona);
    const comparisonBefore = await readToggleState(page, market, comparisonPersona, sectionId);
    try {
      await pickScope(page, market, scopedPersona);
      await setToggleState(page, market, scopedPersona, sectionId, false);
      await saveAccess(page);

      const persistedSections = await readPersistedPersonaSections(page, market, scopedPersona);
      expect(persistedSections).not.toContain(sectionId);

      await navigateToMarketSelection(page);

      await page.getByTestId('market-select-dropdown').selectOption({ value: market });
      await page.getByTestId('market-continue-button').click();
      await expect(page.getByTestId('persona-selection-screen')).toBeVisible();

      const reloadedSections = await page.evaluate(({ currentMarket, currentPersona }) => {
        const debug = (window as Window & {
          __ciDebugAppConfig?: {
            personasByMarket?: Record<string, Array<{ id: string; navSections?: string[] }>>;
          };
        }).__ciDebugAppConfig;
        const persona = debug?.personasByMarket?.[currentMarket]?.find((entry) => entry.id === currentPersona);
        return persona?.navSections || [];
      }, { currentMarket: market, currentPersona: scopedPersona });
      expect(reloadedSections).not.toContain(sectionId);

      await page.getByTestId(`persona-card-${scopedPersona}`).click();
      await expect(page.getByRole('heading', { name: 'Public Health Officer' })).toBeVisible();
      await expect(page.getByTestId('sidebar-item-analytics-reporting')).toHaveCount(0);
      await expect(page.getByTestId('sidebar-item-mental-health-substance-use')).toBeVisible();

      await page.getByTestId('sidebar-switch-persona').click();
      await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
      await page.getByTestId(`persona-card-${comparisonPersona}`).click();
      await expect(page.getByRole('heading', { name: 'CEO' })).toBeVisible();
      await expect(page.getByTestId('sidebar-item-analytics-reporting')).toBeVisible();

      await navigateToMarketSelection(page);
      await openSectionAccess(page);
      await pickScope(page, market, comparisonPersona);
      const comparisonAfter = await readToggleState(page, market, comparisonPersona, sectionId);
      expect(comparisonAfter).toBe(comparisonBefore);
    } finally {
      await navigateToMarketSelection(page);
      await openSectionAccess(page);
      await pickScope(page, market, scopedPersona);
      await setToggleState(page, market, scopedPersona, sectionId, scopedBefore);
      await saveAccess(page);
    }
  });
});
