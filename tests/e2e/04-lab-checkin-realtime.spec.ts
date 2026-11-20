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

    // Wait for the LIVE badge to appear and extract the 4-digit code
    const liveBadge = lecturerPage.locator('span:has-text("LIVE")').first();
    await expect(liveBadge).toBeVisible({ timeout: 10000 });

    const liveRow = lecturerPage.locator('div:has(span:text("LIVE"))').first();
    const codeSpan = liveRow.locator('span.font-\\[var\\(--font-mono\\)\\]').first();
    const sessionCode = (await codeSpan.textContent())?.trim() || '';
    expect(sessionCode.length).toBe(4);

    // Context B: Student logs in and enters this brand-new active 4-digit code
    const studentContext = await browser.newContext();
    const studentPage = await studentContext.newPage();
    await loginAs(studentPage, 'student');
    await expect(studentPage).toHaveURL(/.*\/student/);

    const digitInputs = studentPage.locator('input[type="text"][maxlength="1"]');
    await digitInputs.first().waitFor({ state: 'visible', timeout: 15000 });
    await expect(digitInputs).toHaveCount(4);

    // Enter the freshly created live session code
    const chars = sessionCode.split('');
    await digitInputs.nth(0).fill(chars[0]);
    await digitInputs.nth(1).fill(chars[1]);
    await digitInputs.nth(2).fill(chars[2]);
    await digitInputs.nth(3).fill(chars[3]);

    const checkInBtn = studentPage.getByRole('button', { name: 'Check in', exact: true });
    await expect(checkInBtn).toBeEnabled({ timeout: 5000 });
    await checkInBtn.click();

    // Expect success state
    const successFeedback = studentPage.getByText(/checked in/i);
    await expect(successFeedback.first()).toBeVisible({ timeout: 10000 });

    // In Context A (Lecturer): click View to see the session details
    const viewBtn = lecturerPage.locator('a:has-text("View")').first();
    await viewBtn.click();
    await expect(lecturerPage).toHaveURL(/.*\/lecturer\/attendance\/.*/);

    // Close contexts
    await lecturerContext.close();
    await studentContext.close();
  });
});
