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
