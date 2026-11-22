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

      // Fill feedback textarea with >= 50 characters of constructive review
      const feedbackInput = page.locator('textarea');
      await feedbackInput.waitFor({ state: 'visible', timeout: 10000 });
      await feedbackInput.fill('The analysis demonstrates rigorous understanding of the problem space, with well-structured algorithmic steps and thorough test scenarios.');

      // Adjust rubric sliders if present
      const sliders = page.locator('input[type="range"]');
      const sliderCount = await sliders.count();
      for (let i = 0; i < sliderCount; i++) {
        await sliders.nth(i).fill('8');
      }

      // Submit review
      const submitBtn = page.locator('button[type="submit"]');
      await expect(submitBtn).toBeEnabled({ timeout: 5000 });
      await submitBtn.click();

      // Should return to overview or advance
      await expect(page).toHaveURL(/.*\/student\/peer-review/, { timeout: 15000 });
  });
});
