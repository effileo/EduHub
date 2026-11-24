import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Scenario 12: Security Bundle Isolation & Responsive Layout Integrity', () => {
  test('service role key is strictly absent from client DOM and HTML source', async ({ page }) => {
    await page.goto('/login');
    const pageContent = await page.content();

    // Verify service role secret is NEVER rendered or exposed
    expect(pageContent).not.toContain(process.env.SUPABASE_SECRET_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30');
    expect(pageContent).not.toContain('service_role');
  });

  test('responsive viewport adaptation at desktop (1280px), tablet (768px), and mobile (375px)', async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await loginAs(page, 'student');
    await expect(page).toHaveURL(/.*\/student/);

    // 1. Desktop 1280x800
    await page.setViewportSize({ width: 1280, height: 800 });
    await expect(page.locator('main')).toBeVisible();

    // 2. Tablet 768x1024
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('main')).toBeVisible();

    // 3. Mobile 375x667
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('main')).toBeVisible();

    // Verify no critical runtime script crashes
    const fatalErrors = consoleErrors.filter(e => e.includes('Uncaught Error') || e.includes('ChunkLoadError'));
    expect(fatalErrors).toHaveLength(0);
  });
});
