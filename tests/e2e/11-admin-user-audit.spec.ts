import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';
import prisma from '../../backend/src/lib/prisma';

test.describe('Scenario 11: Admin User Management & Immutable Audit Log', () => {
  test('admin searches users, views user metrics, and verifies immutable audit trail', async ({ page }) => {
    await loginAs(page, 'admin');
    await expect(page).toHaveURL(/.*\/overview/);

    // 1. User Management
    await page.goto('/users');
    await expect(page).toHaveURL(/.*\/users/);

    // Verify User Management header
    await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible({ timeout: 10000 });

    // Search user
    const searchInput = page.locator('input[placeholder*="Search by name"]');
    await searchInput.waitFor({ state: 'visible', timeout: 10000 });
    await searchInput.fill('Alex Morgan');
    await searchInput.press('Enter');

    // Verify search results contain Alex Morgan
    await expect(page.getByText('Alex Morgan').first()).toBeVisible({ timeout: 10000 });

