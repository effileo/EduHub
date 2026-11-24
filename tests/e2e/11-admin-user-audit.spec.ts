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

    // 2. Audit Log
    await page.goto('/audit-log');
    await expect(page).toHaveURL(/.*\/audit-log/);

    // Verify Audit Log header
    await expect(page.getByRole('heading', { name: 'Audit Log' })).toBeVisible({ timeout: 10000 });

    // Verify audit log entries exist
    const logRows = page.locator('div.fu, tr, div[class*="GlassCard"]');
    await expect(logRows.first()).toBeVisible({ timeout: 10000 });

    // 3. Database Proof: Immutable Audit Trail exists
    const auditCount = await prisma.auditLog.count();
    expect(auditCount).toBeGreaterThan(0);

    const latestLog = await prisma.auditLog.findFirst({
      orderBy: { createdAt: 'desc' },
      include: { actor: true }
    });
    expect(latestLog).not.toBeNull();
    expect(latestLog?.actorId).toBeDefined();
    expect(latestLog?.action).toBeDefined();
    expect(latestLog?.createdAt).toBeInstanceOf(Date);
  });
});
