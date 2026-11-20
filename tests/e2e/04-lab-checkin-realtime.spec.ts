import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Scenario 3: Lab Check-in & Realtime Sessions', () => {
  test('rejects invalid 4-digit code and shows error message', async ({ page }) => {
    await loginAs(page, 'student');
    await expect(page).toHaveURL(/.*\/student/);

    const digitInputs = page.locator('input[type="text"][maxlength="1"]');
    await digitInputs.first().waitFor({ state: 'visible', timeout: 15000 });
    await expect(digitInputs).toHaveCount(4);

    // Type invalid code '0000'
    await digitInputs.nth(0).fill('0');
    await digitInputs.nth(1).fill('0');
    await digitInputs.nth(2).fill('0');
    await digitInputs.nth(3).fill('0');

    // Click Check in
    const checkInBtn = page.getByRole('button', { name: 'Check in', exact: true });
    await expect(checkInBtn).toBeEnabled({ timeout: 5000 });
    await checkInBtn.click();

    // Verify error message appears
    const errorMsg = page.getByText('Invalid or inactive session code');
    await expect(errorMsg).toBeVisible({ timeout: 10000 });
  });

  test('two-context realtime flow: lecturer creates live session and student checks in', async ({ browser }) => {
    // Context A: Lecturer logs in and generates a fresh live session
    const lecturerContext = await browser.newContext();
    const lecturerPage = await lecturerContext.newPage();
    await loginAs(lecturerPage, 'lecturer');
    await expect(lecturerPage).toHaveURL(/.*\/lecturer/);

    await lecturerPage.goto('/lecturer/attendance');
    await expect(lecturerPage).toHaveURL(/.*\/lecturer\/attendance/);

    // Open New Session modal
    await lecturerPage.click('button:has-text("New Session")');
    await lecturerPage.fill('input[placeholder*="CS101"]', 'CS101');
    await lecturerPage.click('button:has-text("Start Session")');

    // Wait for modal to close
    await expect(lecturerPage.locator('text=Create Lab Session')).toBeHidden({ timeout: 10000 });
