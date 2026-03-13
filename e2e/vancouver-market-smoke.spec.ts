import { expect, test } from '@playwright/test';
import { credentials, login } from './helpers/session';

test.describe('Vancouver Health Authority smoke', () => {
  test('market selection exposes Vancouver personas and Vancouver-specific navigation', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);

    await page.getByTestId('market-select-dropdown').selectOption({ value: 'vancouver-health-authority' });
    await page.getByTestId('market-continue-button').click();

    await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
    await expect(page.getByTestId('persona-card-vha-ceo')).toBeVisible();
    await expect(page.getByTestId('persona-card-vha-public-health-officer')).toBeVisible();
    await expect(page.getByText('Vancouver Health Authority Demo')).toBeVisible();

    await page.getByTestId('persona-card-vha-ceo').click();
    await expect(page.getByRole('heading', { name: 'CEO' })).toBeVisible();

    await expect(page.getByTestId('sidebar-item-population-health')).toBeVisible();
    await expect(page.getByTestId('sidebar-item-quality-programs')).toBeVisible();
    await expect(page.getByTestId('sidebar-item-care-management')).toBeVisible();
    await expect(page.getByTestId('sidebar-item-public-health')).toBeVisible();
    await expect(page.getByTestId('sidebar-item-mental-health-substance-use')).toBeVisible();
    await expect(page.getByTestId('sidebar-item-hospitals-facilities')).toBeVisible();
    await expect(page.getByTestId('sidebar-item-community-health-programs')).toBeVisible();
    await expect(page.getByTestId('sidebar-item-analytics-reporting')).toBeVisible();
    await expect(page.getByTestId('sidebar-item-patient-360')).toBeVisible();

    await page.getByTestId('sidebar-item-public-health').click();
    await expect(page.getByTestId('dashboard-card-public-health-vaccination-coverage')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Preventive Program Performance' })).toBeVisible();

    await page.getByTestId('sidebar-item-patient-360').click();
    await expect(page.getByRole('heading', { name: 'Patient 360 Access Patterns' })).toBeVisible();
    await expect(page.getByText('Patients Available')).toBeVisible();
  });

  test('chief data & analytics officer sees Vancouver population health dashboard data', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);

    await page.getByTestId('market-select-dropdown').selectOption({ value: 'vancouver-health-authority' });
    await page.getByTestId('market-continue-button').click();

    await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
    await page.getByTestId('persona-card-vha-chief-data-analytics-officer').click();

    await expect(page.getByRole('heading', { name: 'Chief Data & Analytics Officer' })).toBeVisible();
    await expect(page.getByText('Dashboard data not configured for this view.')).toHaveCount(0);
    await expect(page.getByText('Population Served')).toBeVisible();
    await expect(page.getByText('Predictive Alerts')).toBeVisible();
    await expect(page.getByTestId('sidebar-item-population-health')).toBeVisible();

    await page.getByTestId('sidebar-item-population-health').click();

    await expect(page.getByText('Dashboard data not configured for this view.')).toHaveCount(0);
    await expect(page.getByText('Population Served')).toBeVisible();
    await expect(page.getByText('Chronic Disease Burden')).toBeVisible();
  });

  test('Vancouver sidebar sections expand and collapse from chevron controls', async ({ page }) => {
    await login(page, credentials.adminEmail, credentials.adminPassword);

    await page.getByTestId('market-select-dropdown').selectOption({ value: 'vancouver-health-authority' });
    await page.getByTestId('market-continue-button').click();
    await page.getByTestId('persona-card-vha-ceo').click();

    const publicHealthToggle = page.getByTestId('sidebar-toggle-public-health');
    const epidemiologySub = page.getByTestId('sidebar-sub-epidemiology-dashboard');

    await expect(publicHealthToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(epidemiologySub).toHaveCount(0);

    await publicHealthToggle.click();
    await expect(publicHealthToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(epidemiologySub).toBeVisible();

    await publicHealthToggle.click();
    await expect(publicHealthToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(epidemiologySub).toHaveCount(0);
  });

  test('mobile viewport uses sidebar drawer toggle cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await login(page, credentials.adminEmail, credentials.adminPassword);

    await page.getByTestId('market-select-dropdown').selectOption({ value: 'vancouver-health-authority' });
    await page.getByTestId('market-continue-button').click();
    await page.getByTestId('persona-card-vha-ceo').click();

    await expect(page.getByTestId('utility-nav-toggle')).toBeVisible();
    await expect(page.getByTestId('app-sidebar')).toHaveCount(0);

    await page.getByTestId('utility-nav-toggle').click();
    await expect(page.getByTestId('sidebar-mobile-backdrop')).toBeVisible();
    await expect(page.getByTestId('app-sidebar')).toBeVisible();

    await page.getByTestId('sidebar-mobile-backdrop').click({ position: { x: 380, y: 120 } });
    await expect(page.getByTestId('app-sidebar')).toHaveCount(0);
  });
});
