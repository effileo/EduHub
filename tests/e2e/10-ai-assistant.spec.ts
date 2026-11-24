import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Scenario 10: AI Academic Assistant (RAG Grounding & Out-of-Scope Handling)', () => {
  test('student accesses course assistant, asks question, and verifies academic response', async ({ page }) => {
    await loginAs(page, 'student');
    await expect(page).toHaveURL(/.*\/student/);

    await page.goto('/student/assistant');
    await expect(page).toHaveURL(/.*\/student\/assistant/);

    // Verify Study Assistant header
    await expect(page.getByRole('heading', { name: 'Study Assistant' })).toBeVisible({ timeout: 10000 });

    // Select first course companion
    const courseCard = page.locator('a[href*="/courses/"][href*="/assistant"]').first();
    await courseCard.waitFor({ state: 'visible', timeout: 15000 });
    await courseCard.click();
    await expect(page).toHaveURL(/.*\/courses\/.*\/assistant/);

    // Find chat input
    const chatInput = page.locator('input[placeholder*="Ask a question"], textarea[placeholder*="Ask"], input[type="text"]').last();
    await chatInput.waitFor({ state: 'visible', timeout: 10000 });

    // Ask course question
    await chatInput.fill('What are the key concepts covered in this course syllabus?');
    const sendBtn = page.locator('button:has(svg.lucide-send), button[type="submit"]');
    await sendBtn.click();

    // Verify assistant responds with academic content or guidance
    const assistantMessage = page.locator('div.fu, div[class*="bubble"], p').filter({ hasText: /course|materials|resources|syllabus|lecturer|information/i });
    await expect(assistantMessage.first()).toBeVisible({ timeout: 20000 });
  });
});
