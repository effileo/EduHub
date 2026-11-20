import { test, expect } from '@playwright/test';
import { TEST_USERS, loginAs } from './helpers';

test.describe('Scenario 2: Role Isolation & Access Control', () => {
  test('unauthenticated users cannot access student, lecturer, or admin portals', async ({ page }) => {
    // Attempt visiting student dashboard without session
    await page.goto('/student');
    await expect(page).toHaveURL(/.*\/login/);

    // Attempt visiting lecturer portal
    await page.goto('/lecturer');
    await expect(page).toHaveURL(/.*\/login/);

    // Attempt visiting admin portal
    await page.goto('/overview');
    await expect(page).toHaveURL(/.*\/login/);
  });

  test('students are blocked from lecturer and admin routes and kept in /student', async ({ page }) => {
    await loginAs(page, 'student');
    await expect(page).toHaveURL(/.*\/student/);

