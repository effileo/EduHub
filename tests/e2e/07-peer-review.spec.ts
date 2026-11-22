import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Scenario 7: Anonymous Rubric-Based Peer Review', () => {
  test('student views peer review tasks, grades anonymous submission with rubrics and qualitative feedback', async ({ page }) => {
    await loginAs(page, 'student');
    await expect(page).toHaveURL(/.*\/student/);

    await page.goto('/student/peer-review');
    await expect(page).toHaveURL(/.*\/student\/peer-review/);

    // Verify page header
    await expect(page.locator('h1')).toContainText(/Peer Review/i);

    // Wait for peer review cards to load and click Start Review
    const startReviewLink = page.locator('a:has-text("Start Review")').first();
    await startReviewLink.waitFor({ state: 'visible', timeout: 15000 });
    await startReviewLink.click();
    await expect(page).toHaveURL(/.*\/student\/peer-review\/.*/);

      // Verify anonymous protection badge
      await expect(page.getByText(/Identity Protected/i)).toBeVisible({ timeout: 10000 });
