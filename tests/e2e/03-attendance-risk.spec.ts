import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Scenario 4: Attendance Risk Detection & Attention Card', () => {
  test('student below 75% sees the Attention Alert card for Operating Systems', async ({ page }) => {
    await loginAs(page, 'student');
    await expect(page).toHaveURL(/.*\/student/);

    // Verify Welcome Banner shows real Addis Ababa greeting
    const welcomeBanner = page.locator('text=Good morning,');
    await expect(welcomeBanner).toBeVisible();

    // Verify Attention Card appears for CS301 (< 75%)
    const attentionCard = page.locator('text=below the mandatory 75% threshold');
    await expect(attentionCard).toBeVisible();

    // Verify the specific course is flagged
    const flaggedCourse = page.locator('text=Operating Systems');
    await expect(flaggedCourse.first()).toBeVisible();

    // Verify Attendance by Course section renders live gauges
    const attendanceSection = page.locator('text=Attendance by Course');
    await expect(attendanceSection).toBeVisible();

    // Verify at least one course gauge has a percentage displayed
    const percentGauges = page.locator('text=/%/');
    await expect(percentGauges.first()).toBeVisible();
  });
});
