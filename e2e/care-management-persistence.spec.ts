import { expect, test, type Page } from '@playwright/test';
import { credentials, getSessionToken, login } from './helpers/session';

async function requireBackendSession(page: Page): Promise<void> {
  const token = await getSessionToken(page);
  test.skip(!token, 'Backend-authenticated session is not available (ci_auth_token missing).');
}

async function enterCareCoordinatorDashboard(page: Page): Promise<void> {
  await page.getByTestId('market-select-dropdown').selectOption({ label: 'Tri-City Health Plan - Medicare' });
  await page.getByTestId('market-continue-button').click();
  await expect(page.getByTestId('persona-selection-screen')).toBeVisible();
  await page.getByTestId('persona-card-care-coordinator').click();
  await expect(page.getByText('My Day Snapshot').first()).toBeVisible();
}

async function openCareManagementSubPage(page: Page, subLabel: string): Promise<void> {
  const sectionButton = page.getByRole('button', { name: 'Care Management', exact: true }).first();
  const subButton = page.getByRole('button', { name: subLabel, exact: true }).first();
  if (!(await subButton.isVisible())) {
    await sectionButton.click();
  }
  await expect(subButton).toBeVisible();
  await subButton.click();
}

async function signOutFromSidebar(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Sign Out', exact: true }).click();
  await expect(page.getByTestId('login-screen')).toBeVisible();
}

test.describe('Care Management persistence', () => {
  test('care plan create/edit persists after refresh and relogin', async ({ page }) => {
    const runId = Date.now();
    const title = `E2E Care Plan ${runId}`;
    const updatedNotes = `Persisted outcome ${runId}`;

    await login(page, credentials.adminEmail, credentials.adminPassword);
    await requireBackendSession(page);
    await enterCareCoordinatorDashboard(page);
    await openCareManagementSubPage(page, 'Care Plans');

    await page.getByTestId('care-plan-create-button').first().click();
    await page.getByTestId('care-plan-title-input').fill(title);
    await page.getByTestId('care-plan-type-input').fill('Comprehensive Care Management');
    await page.getByTestId('care-plan-owner-input').fill('D. Reyes');
    await page.getByTestId('care-plan-problem-textarea').fill('Member has uncontrolled chronic conditions with frequent utilization.');
    await page.getByTestId('care-plan-goal-textarea').fill('Reduce avoidable utilization and improve adherence in 90 days.');
    await page.getByTestId('care-plan-interventions-textarea').fill('Medication reconciliation, weekly outreach, provider coordination.');
    await page.getByTestId('care-plan-outcome-textarea').fill('Initial draft created by E2E.');

    await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/api/careplans') && resp.request().method() === 'POST' && resp.status() < 400),
      page.getByTestId('care-plan-save-button').click(),
    ]);

    await expect(page.getByText(title).first()).toBeVisible();

    await page.getByTestId(/^care-plan-edit-button-/).first().click();
    await page.getByTestId('care-plan-outcome-textarea').fill(updatedNotes);
    await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/api/careplans') && resp.request().method() === 'PUT' && resp.status() < 400),
      page.getByTestId('care-plan-save-button').click(),
    ]);

    await page.reload();
    await openCareManagementSubPage(page, 'Care Plans');
    await expect(page.getByText(title).first()).toBeVisible();
    await page.getByTestId(/^care-plan-edit-button-/).first().click();
    await expect(page.getByTestId('care-plan-outcome-textarea')).toHaveValue(updatedNotes);
    await page.getByTestId('care-plan-cancel-button').click();

    await signOutFromSidebar(page);
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await enterCareCoordinatorDashboard(page);
    await openCareManagementSubPage(page, 'Care Plans');
    await expect(page.getByText(title).first()).toBeVisible();
    await page.getByTestId(/^care-plan-edit-button-/).first().click();
    await expect(page.getByTestId('care-plan-outcome-textarea')).toHaveValue(updatedNotes);
  });

  test('assessment plan create/edit persists after refresh and relogin', async ({ page }) => {
    const runId = Date.now();
    const assessmentType = `E2E Assessment Plan ${runId}`;
    const notes = `Assessment plan notes ${runId}`;
    const updatedNotes = `Updated assessment plan notes ${runId}`;

    await login(page, credentials.adminEmail, credentials.adminPassword);
    await requireBackendSession(page);
    await enterCareCoordinatorDashboard(page);
    await openCareManagementSubPage(page, 'Assessment Plans');

    await page.getByTestId('assessment-plan-create-button').click();
    await page.getByTestId('assessment-plan-type-input').fill(assessmentType);
    await page.getByTestId('assessment-plan-assigned-user-input').fill('D. Reyes');
    await page.getByTestId('assessment-plan-due-date-input').fill('2026-12-15');
    await page.getByTestId('assessment-plan-trigger-input').fill('Risk reassessment cadence');
    await page.getByTestId('assessment-plan-notes-textarea').fill(notes);

    await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/api/assessment-plans') && resp.request().method() === 'POST' && resp.status() < 400),
      page.getByTestId('assessment-plan-save-button').click(),
    ]);

    await expect(page.getByTestId('assessment-plan-table')).toBeVisible();
    await expect(page.getByText(assessmentType).first()).toBeVisible();

    await page.getByText(assessmentType).first().click();
    await page.getByTestId('assessment-plan-edit-button').click();
    await page.getByTestId('assessment-plan-notes-textarea').fill(updatedNotes);
    await Promise.all([
      page.waitForResponse((resp) => resp.url().includes('/api/assessment-plans') && resp.request().method() === 'PUT' && resp.status() < 400),
      page.getByTestId('assessment-plan-save-button').click(),
    ]);
    await expect(page.getByText(updatedNotes).first()).toBeVisible();

    await page.reload();
    await openCareManagementSubPage(page, 'Assessment Plans');
    await expect(page.getByText(assessmentType).first()).toBeVisible();
    await page.getByText(assessmentType).first().click();
    await expect(page.getByText(updatedNotes).first()).toBeVisible();

    await signOutFromSidebar(page);
    await login(page, credentials.adminEmail, credentials.adminPassword);
    await enterCareCoordinatorDashboard(page);
    await openCareManagementSubPage(page, 'Assessment Plans');
    await expect(page.getByText(assessmentType).first()).toBeVisible();
    await page.getByText(assessmentType).first().click();
    await expect(page.getByText(updatedNotes).first()).toBeVisible();
  });
});
