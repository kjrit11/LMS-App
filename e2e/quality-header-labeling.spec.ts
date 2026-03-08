import { expect, test } from '@playwright/test';
import { credentials, login, selectMarketAndEnterPersona } from './helpers/session';

test.describe('Quality header labeling regression', () => {
  test('uses neutral Quality Measures title and subtitle across LOB changes', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await selectMarketAndEnterPersona(page, 'Alpine Health Plan');

    const qualityNavItem = page.getByTestId('sidebar-item-quality-programs');
    test.skip((await qualityNavItem.count()) === 0, 'Selected persona does not have access to Quality Programs.');

    await qualityNavItem.click();
    await expect(page.getByTestId('quality-header-title')).toHaveText('Quality Measures');
    await expect(page.getByTestId('quality-header-subtitle')).toHaveText(
      'Quality performance across selected programs and lines of business',
    );

    await expect(page.getByText('Commercial Quality Management')).toHaveCount(0);
    await expect(page.getByText('Comprehensive quality program performance across all Commercial lines')).toHaveCount(0);
    await expect(page.getByTestId('quality-header-title')).toHaveText('Quality Measures');
    await expect(page.getByText('TOTAL COMMERCIAL MEMBERS')).toHaveCount(0);
    await expect(page.getByText('TOTAL MEMBERS')).toBeVisible();

    const totalMembersText = await page.getByTestId('lob-overview-commercial-kpi-0-value').innerText();
    const totalMembers = Number(totalMembersText.replace(/[^0-9]/g, ''));
    expect(totalMembers).toBeGreaterThan(1000);
  });
});
