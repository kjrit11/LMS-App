import { expect, test } from '@playwright/test';
import { credentials, login, selectMarketAndEnterPersona } from './helpers/session';

function parseDisplayCount(value: string): number {
  const normalized = value.trim().replace(/,/g, '').toUpperCase();
  const suffix = normalized.slice(-1);
  const multiplier = suffix === 'K' ? 1_000 : suffix === 'M' ? 1_000_000 : suffix === 'B' ? 1_000_000_000 : 1;
  const numericText = normalized.replace(/([KMB])$/, '').replace(/[^0-9.+-]/g, '');
  const parsed = Number(numericText);
  return Number.isFinite(parsed) ? parsed * multiplier : 0;
}

test.describe('Metric consistency regression', () => {
  test('executive total members KPI stays aligned with membership-by-LOB donut', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await selectMarketAndEnterPersona(page, 'Sandhill ACO');

    await page.getByTestId('sidebar-switch-persona').click();
    await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
    const executiveCard = page.getByTestId('persona-card-executive');
    test.skip((await executiveCard.count()) === 0, 'Executive persona is not available in this market.');
    await executiveCard.click();
    await expect(page.getByTestId('dashboard-title')).toBeVisible();

    const cardValueText = await page.locator('.ci-metric-value').first().innerText();
    const donutCenterText = await page.getByTestId('dashboard-donut-card-0-center-value').innerText();

    expect(parseDisplayCount(cardValueText)).toBe(parseDisplayCount(donutCenterText));
  });
});
