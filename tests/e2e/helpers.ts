import fs from 'fs';
import path from 'path';

try {
  const envPath = path.resolve(__dirname, '../../backend/.env');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf-8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && trimmed.includes('=')) {
        const [k, ...v] = trimmed.split('=');
        const key = k.trim();
        const val = v.join('=').trim().replace(/^["']|["']$/g, '');
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
} catch (e) {}

import { Page, expect } from '@playwright/test';

export const TEST_USERS = {
  student: {
    email: 'student@eduhub.edu',
    password: 'Password123!',
    defaultPath: '/student',
  },
  lecturer: {
    email: 'dr.selam@eduhub.edu',
    password: 'Password123!',
    defaultPath: '/lecturer',
  },
  admin: {
    email: 'admin@eduhub.edu',
    password: 'Password123!',
    defaultPath: '/overview',
  },
};

export async function loginAs(page: Page, role: 'student' | 'lecturer' | 'admin') {
  const user = TEST_USERS[role];
  await page.goto('/login');
  await page.waitForLoadState('domcontentloaded');

  // Fill credentials
  await page.fill('input[type="email"]', user.email);
  await page.fill('input[type="password"]', user.password);

  // Click submit button
  await page.click('button[type="submit"]');

  // Wait for redirect to portal
  await expect(page).toHaveURL(new RegExp(user.defaultPath), { timeout: 20000 });
}
