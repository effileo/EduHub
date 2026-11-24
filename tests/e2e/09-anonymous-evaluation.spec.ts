import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';
import prisma from '../../backend/src/lib/prisma';

test.describe('Scenario 9: Anonymous Course Evaluations & Anonymity Verification', () => {
  test('student completes 5-dimension evaluation, receives confirmation, and record strictly preserves anonymity', async ({ page }) => {
    await loginAs(page, 'student');
    await expect(page).toHaveURL(/.*\/student/);

    await page.goto('/student/evaluations');
    await expect(page).toHaveURL(/.*\/student\/evaluations/);

    // Verify anonymity banner
    await expect(page.getByText(/Responses are fully anonymous/i)).toBeVisible({ timeout: 10000 });

    // Find first available evaluation button and start evaluation
    const startBtn = page.locator('button:has-text("Start Evaluation")').first();
    await startBtn.waitFor({ state: 'visible', timeout: 15000 });
    await startBtn.click();
    await expect(page).toHaveURL(/.*\/student\/evaluations\/.*/);

      // Rate all 5 dimensions with 5 stars
      const starButtons = page.locator('button:has(svg.lucide-star)');
      const totalStars = await starButtons.count();
      // Click every 5th star (index 4, 9, 14, 19, 24)
      for (let i = 4; i < totalStars; i += 5) {
        await starButtons.nth(i).click();
      }

      // Add qualitative feedback
      const uniqueFeedback = `Rigorous curriculum, engaging lectures, and comprehensive hands-on labs timestamp ${Date.now()}`;
      const feedbackInput = page.locator('textarea');
      await feedbackInput.fill(uniqueFeedback);

      // Submit
      const submitBtn = page.locator('button[type="submit"]');
      await expect(submitBtn).toBeEnabled({ timeout: 5000 });
      await submitBtn.click();

      // Verify completion state
      await expect(page.getByText(/Thank you!/i)).toBeVisible({ timeout: 10000 });
      await expect(page.getByText(/Your anonymous feedback has been recorded/i)).toBeVisible({ timeout: 10000 });

      // Cryptographic / Anonymity Proof via direct DB check
      const record = await prisma.evaluation.findFirst({
        where: { feedback: uniqueFeedback }
      });
      expect(record).not.toBeNull();
      expect(record?.submissionToken).toBeDefined();
      expect(record?.submissionToken.length).toBe(32);
      // Strictly verify no student identifier is attached
      expect((record as any).studentId).toBeUndefined();
      expect((record as any).userId).toBeUndefined();
  });
});
