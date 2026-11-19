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
    await signOutBtn.click();

    // Should be redirected back to /login
    await page.waitForURL('**/login', { timeout: 15000 });
    expect(page.url()).toContain('/login');
  });

  test('displays error message on invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'nonexistent@eduhub.edu');
    await page.fill('input[type="password"]', 'WrongPassword123!');
    await page.click('button[type="submit"]');

    // Check for error element
    const errorAlert = page.locator('div.text-rose-600, div.bg-rose-50, [role="alert"]');
    await expect(errorAlert.first()).toBeVisible({ timeout: 10000 });
  });

  test('handles password reset request gracefully', async ({ page }) => {
    await page.goto('/reset-password');
    await page.fill('input[type="email"]', 'arch_alex@example.com');
    await page.click('button[type="submit"]');

    // Verify feedback appears (either instructions sent or provider notice)
    const feedbackMsg = page.locator('div:has-text("Password reset instructions sent"), div:has-text("Email")');
    await expect(feedbackMsg.first()).toBeVisible({ timeout: 10000 });
  });
});
