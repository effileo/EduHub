# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: 11-admin-user-audit.spec.ts >> Scenario 11: Admin User Management & Immutable Audit Log >> admin searches users, views user metrics, and verifies immutable audit trail
- Location: tests\e2e\11-admin-user-audit.spec.ts:6:7

# Error details

```
Test timeout of 45000ms exceeded.
```

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Alex Morgan').first()
Expected: visible
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText('Alex Morgan').first() with timeout 10000ms
  - waiting for getByText('Alex Morgan').first()
  - Test timeout of 45000ms exceeded.

```

```yaml
- alert
- complementary "Admin Navigation":
  - link "Qelem Admin Institutional Control":
    - /url: /
    - heading "Qelem Admin" [level=1]
    - text: Institutional Control
  - paragraph: CONSOLE
  - navigation:
    - link "Overview":
      - /url: /overview
    - link "Users":
      - /url: /users
    - link "Departments":
      - /url: /departments
    - link "Audit Log":
      - /url: /audit-log
  - paragraph: System Integrity
  - text: All Nodes Active RA
  - paragraph: Root Administrator
  - paragraph: Root Admin
  - button "Sign out of account"
- banner:
  - text: Qelem Admin Console
  - heading "Institutional Hub" [level=2]
  - textbox "Search institutional logs and users":
    - /placeholder: Search students, faculty, or system logs...
  - button "View notifications"
  - button "System settings"
  - button "Sign Out"
- main:
  - text: INSTITUTIONAL CONTROL
  - heading "User Management" [level=1]
  - paragraph: Manage permissions, review accounts, and handle high-volume enrollments.
  - button "Bulk Enroll"
  - textbox "Search by name, email, or student ID...": Alex Morgan
  - button "All Roles"
  - button "STUDENT"
  - button "LECTURER"
  - button "ADMIN"
  - table:
    - rowgroup:
      - row "User Details System Role Joined Date Actions":
        - columnheader "User Details"
        - columnheader "System Role"
        - columnheader "Joined Date"
        - columnheader "Actions"
    - rowgroup:
      - row:
        - cell
      - row:
        - cell
      - row:
        - cell
      - row:
        - cell
      - row:
        - cell
  - paragraph: Page 1 of 1
  - button [disabled]
  - button "1"
  - button [disabled]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { loginAs } from './helpers';
  3  | import prisma from '../../backend/src/lib/prisma';
  4  | 
  5  | test.describe('Scenario 11: Admin User Management & Immutable Audit Log', () => {
  6  |   test('admin searches users, views user metrics, and verifies immutable audit trail', async ({ page }) => {
  7  |     await loginAs(page, 'admin');
  8  |     await expect(page).toHaveURL(/.*\/overview/);
  9  | 
  10 |     // 1. User Management
  11 |     await page.goto('/users');
  12 |     await expect(page).toHaveURL(/.*\/users/);
  13 | 
  14 |     // Verify User Management header
  15 |     await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible({ timeout: 10000 });
  16 | 
  17 |     // Search user
  18 |     const searchInput = page.locator('input[placeholder*="Search by name"]');
  19 |     await searchInput.waitFor({ state: 'visible', timeout: 10000 });
  20 |     await searchInput.fill('Alex Morgan');
  21 |     await searchInput.press('Enter');
  22 | 
  23 |     // Verify search results contain Alex Morgan
> 24 |     await expect(page.getByText('Alex Morgan').first()).toBeVisible({ timeout: 10000 });
     |                                                         ^ Error: expect(locator).toBeVisible() failed
  25 | 
  26 |     // 2. Audit Log
  27 |     await page.goto('/audit-log');
  28 |     await expect(page).toHaveURL(/.*\/audit-log/);
  29 | 
  30 |     // Verify Audit Log header
  31 |     await expect(page.getByRole('heading', { name: 'Audit Log' })).toBeVisible({ timeout: 10000 });
  32 | 
  33 |     // Verify audit log entries exist
  34 |     const logRows = page.locator('div.fu, tr, div[class*="GlassCard"]');
  35 |     await expect(logRows.first()).toBeVisible({ timeout: 10000 });
  36 | 
  37 |     // 3. Database Proof: Immutable Audit Trail exists
  38 |     const auditCount = await prisma.auditLog.count();
  39 |     expect(auditCount).toBeGreaterThan(0);
  40 | 
  41 |     const latestLog = await prisma.auditLog.findFirst({
  42 |       orderBy: { createdAt: 'desc' },
  43 |       include: { actor: true }
  44 |     });
  45 |     expect(latestLog).not.toBeNull();
  46 |     expect(latestLog?.actorId).toBeDefined();
  47 |     expect(latestLog?.action).toBeDefined();
  48 |     expect(latestLog?.createdAt).toBeInstanceOf(Date);
  49 |   });
  50 | });
  51 | 
```