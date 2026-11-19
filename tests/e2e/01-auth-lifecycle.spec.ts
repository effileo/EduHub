import { test, expect } from '@playwright/test';
import { TEST_USERS } from './helpers';

test.describe('Scenario 1: Authentication Lifecycle', () => {
  test('logs in successfully as seeded student and navigates to student portal', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveTitle(/Qelem|EduHub/i);

    // Verify 1-click or credential login works
    await page.fill('input[type="email"]', TEST_USERS.student.email);
    await page.fill('input[type="password"]', TEST_USERS.student.password);
    await page.click('button[type="submit"]');

    // Should arrive on /student
    await page.waitForURL('**/student', { timeout: 15000 });
    expect(page.url()).toContain('/student');
  });

  test('signs out successfully and returns to /login', async ({ page }) => {
    // Log in first
    await page.goto('/login');
    await page.fill('input[type="email"]', TEST_USERS.student.email);
    await page.fill('input[type="password"]', TEST_USERS.student.password);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/student', { timeout: 15000 });

    // Click Sign Out
    const signOutBtn = page.locator('button[title*="Sign out"], button:has-text("Sign Out")').first();
    await expect(signOutBtn).toBeVisible({ timeout: 10000 });
