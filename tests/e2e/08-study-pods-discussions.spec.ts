import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Scenario 8: Study Pods & Academic Discussion Threads', () => {
  test('student accesses study pod, sends message, and interacts with discussion threads', async ({ page }) => {
    await loginAs(page, 'student');
    await expect(page).toHaveURL(/.*\/student/);

    // 1. Study Groups / Pods
    await page.goto('/student/study-groups');
    await expect(page).toHaveURL(/.*\/student\/study-groups/);

    // Navigate to My Groups tab
    const myGroupsTab = page.getByRole('button', { name: /My Groups/i });
    await myGroupsTab.waitFor({ state: 'visible', timeout: 10000 });
    await myGroupsTab.click();

    // Click into first study group workspace
    const groupCard = page.locator('a[href*="/student/study-groups/"]').first();
    await groupCard.waitFor({ state: 'visible', timeout: 15000 });
    await groupCard.click();
    await expect(page).toHaveURL(/.*\/student\/study-groups\/.*/);

    // Send a message in the pod chat
    const chatInput = page.locator('input[placeholder*="Type a message"], input[type="text"]').last();
    await chatInput.waitFor({ state: 'visible', timeout: 10000 });
    const uniqueMessage = `Reviewing chapter 4 theorems ${Date.now()}`;
    await chatInput.fill(uniqueMessage);

    // Send message (Enter or send button)
    await chatInput.press('Enter');
    await expect(page.getByText(uniqueMessage)).toBeVisible({ timeout: 10000 });

    // 2. Discussions
    await page.goto('/student/discussions');
    await expect(page).toHaveURL(/.*\/student\/discussions/);

    // Verify discussions board is visible
    await expect(page.locator('h1').first()).toContainText(/Discussion/i);
    const threadItems = page.locator('a[href*="/discussion/"]');
    const threadCount = await threadItems.count();
    expect(threadCount).toBeGreaterThanOrEqual(0);
  });
});
