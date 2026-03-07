import { expect, test, type Page } from '@playwright/test';
import {
  credentials,
  getSessionToken,
  login,
  logoutFromMarket,
  openAdminPanelFromMarket,
  selectMarketAndEnterPersona,
} from './helpers/session';

async function requireBackendSession(page: Page): Promise<void> {
  const token = await getSessionToken(page);
  test.skip(!token, 'Backend-authenticated session is not available (ci_auth_token missing).');
}

async function backToMarketFromAdmin(page: Page): Promise<void> {
  await page.getByTestId('admin-back-button').click();
  await expect(page.getByTestId('market-selection-screen')).toBeVisible();
}

test.describe('CareIntelligence critical flows', () => {
  test('Flow 1: auth + sign out + authenticated route blocked', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await expect(page.getByTestId('market-selection-screen')).toBeVisible();

    await logoutFromMarket(page);

    await page.goto('/');
    await expect(page.getByTestId('login-screen')).toBeVisible();
    await expect(page.getByTestId('market-selection-screen')).toHaveCount(0);

    await login(page, credentials.adminEmail, credentials.adminPassword);
    await expect(page.getByTestId('market-selection-screen')).toBeVisible();
  });

  test('Flow 2: market -> persona -> dashboard + refresh keeps session', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await requireBackendSession(page);

    await selectMarketAndEnterPersona(page, 'medicare');
    await expect(page.getByTestId('dashboard-title')).toBeVisible();

    await page.reload();
    await expect(page.getByTestId('dashboard-title')).toBeVisible();
  });

  test('Flow 3: admin users + create demo user + demo blocked from user admin', async ({ page }) => {
    const runId = Date.now();
    const demoEmail = `demo+e2e-${runId}@careintelligence.com`;
    const demoPassword = `DemoPass!${runId}`;

    await login(page, credentials.adminEmail, credentials.adminPassword);
    await requireBackendSession(page);

    await openAdminPanelFromMarket(page);
    await page.getByTestId('admin-tab-users').click();

    await expect(page.getByText('User Management')).toBeVisible();
    await page.getByTestId('add-demo-user-button').click();
    await expect(page.getByTestId('add-demo-user-form')).toBeVisible();

    await page.getByTestId('user-form-name-input').fill(`E2E Demo ${runId}`);
    await page.getByTestId('user-form-email-input').fill(demoEmail);
    await page.getByTestId('user-form-password-input').fill(demoPassword);

    await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/api/useradmin') && resp.request().method() === 'POST' && resp.status() < 400),
      page.getByTestId('user-form-submit-button').click(),
    ]);

    await expect(page.getByText(demoEmail)).toBeVisible();

    await backToMarketFromAdmin(page);
    await logoutFromMarket(page);

    await login(page, demoEmail, demoPassword);
    await requireBackendSession(page);

    await openAdminPanelFromMarket(page);
    await page.getByTestId('admin-tab-users').click();

    const forbiddenState = page.getByTestId('users-forbidden-state');
    if (await forbiddenState.count()) {
      await expect(forbiddenState).toBeVisible();
    } else {
      await expect(page.getByTestId('add-user-button')).toHaveCount(0);
      await expect(page.getByTestId('add-demo-user-button')).toHaveCount(0);
      await expect(page.locator('[data-testid^="toggle-user-active-"]')).toHaveCount(0);
      await expect(page.locator('[data-testid^="delete-user-"]')).toHaveCount(0);
    }

    const forcedStatus = await page.evaluate(async () => {
      const token = sessionStorage.getItem('ci_auth_token');
      if (!token) return -1;
      const response = await fetch('/api/useradmin', {
        headers: { 'x-auth-token': token },
      });
      return response.status;
    });
    expect([401, 403]).toContain(forcedStatus);
  });

  test('Flow 4: section access matrix save persists after refresh and re-login', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await requireBackendSession(page);

    await openAdminPanelFromMarket(page);
    await page.getByTestId('admin-tab-section-access').click();

    await page.getByTestId('section-access-market-select').selectOption({ value: 'medicare' });

    const selectedToggleIds = await page.evaluate(() => {
      const pick = (prefix: string) => Array.from(document.querySelectorAll(`[data-testid^="${prefix}"]`))
        .map((el) => el.getAttribute('data-testid'))
        .filter((id): id is string => !!id);

      const section = pick('section-toggle-medicare-');
      const sub = pick('sub-toggle-medicare-');
      const program = pick('program-toggle-medicare-');

      const ids: string[] = [];
      if (section[0]) ids.push(section[0]);
      if (sub[0]) ids.push(sub[0]);
      if (program[0]) ids.push(program[0]);
      if (!ids[1] && section[1]) ids.push(section[1]);
      if (!ids[2] && section[2]) ids.push(section[2]);
      return ids.slice(0, 3);
    });

    expect(selectedToggleIds.length).toBeGreaterThanOrEqual(2);

    const expectedStateAfterToggle: Record<string, string> = {};
    for (const testId of selectedToggleIds) {
      const cellToggle = page.getByTestId(testId);
      await expect(cellToggle).toBeVisible();
      const beforeState = (await cellToggle.getAttribute('aria-pressed')) || 'false';
      await cellToggle.click();
      expectedStateAfterToggle[testId] = beforeState === 'true' ? 'false' : 'true';
    }

    await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/api/config?type=personas') && resp.request().method() === 'PUT' && resp.status() < 400),
      page.getByTestId('section-access-save-button').click(),
    ]);

    await expect(page.getByTestId('toast-success').filter({ hasText: /saved/i }).first()).toBeVisible();

    await page.reload();
    await page.getByTestId('admin-tab-section-access').click();
    await page.getByTestId('section-access-market-select').selectOption({ value: 'medicare' });

    for (const testId of selectedToggleIds) {
      await expect(page.getByTestId(testId)).toHaveAttribute('aria-pressed', expectedStateAfterToggle[testId]);
    }

    await backToMarketFromAdmin(page);
    await logoutFromMarket(page);

    await login(page, credentials.adminEmail, credentials.adminPassword);
    await openAdminPanelFromMarket(page);
    await page.getByTestId('admin-tab-section-access').click();
    await page.getByTestId('section-access-market-select').selectOption({ value: 'medicare' });

    for (const testId of selectedToggleIds) {
      await expect(page.getByTestId(testId)).toHaveAttribute('aria-pressed', expectedStateAfterToggle[testId]);
    }
  });

  test('Flow 4b: audit log loads and shows admin actions', async ({ page }) => {
    const runId = Date.now();
    const demoEmail = `audit+e2e-${runId}@careintelligence.com`;
    const demoPassword = `AuditPass!${runId}`;

    await login(page, credentials.adminEmail, credentials.adminPassword);
    await requireBackendSession(page);
    await openAdminPanelFromMarket(page);

    await page.getByTestId('admin-tab-users').click();
    await page.getByTestId('add-demo-user-button').click();
    await page.getByTestId('user-form-name-input').fill(`Audit Demo ${runId}`);
    await page.getByTestId('user-form-email-input').fill(demoEmail);
    await page.getByTestId('user-form-password-input').fill(demoPassword);
    await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/api/useradmin') && resp.request().method() === 'POST' && resp.status() < 400),
      page.getByTestId('user-form-submit-button').click(),
    ]);

    await page.getByTestId('admin-tab-audit').click();
    await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/api/auditlog') && resp.request().method() === 'GET' && resp.status() < 400),
      expect(page.getByTestId('audit-log-title')).toBeVisible(),
    ]);

    await expect(page.getByTestId('audit-log-table')).toBeVisible();
    await expect(page.getByText('Internal server error')).toHaveCount(0);
    await expect(page.getByText('USER_CREATED').first()).toBeVisible();
  });

  test('Flow 5 (optional): non-admin nav/access enforcement baseline', async ({ page }) => {
    test.skip(
      !process.env.TEST_DEMO_EMAIL || !process.env.TEST_DEMO_PASSWORD,
      'Optional demo-user access test requires TEST_DEMO_EMAIL and TEST_DEMO_PASSWORD',
    );

    await login(page, credentials.demoEmail, credentials.demoPassword);

    await expect(page.getByTestId('admin-panel-button')).toHaveCount(0);
    await selectMarketAndEnterPersona(page, 'medicare');
    await expect(page.getByText('Admin Panel')).toHaveCount(0);
  });
});
