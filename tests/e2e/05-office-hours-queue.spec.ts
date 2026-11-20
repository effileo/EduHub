import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';

test.describe('Scenario 5: Office Hours Queue & Real-time Advancement', () => {
  test('student joins queue, lecturer admits, and meeting link becomes available', async ({ browser }) => {
    // Context A: Student joins office hours queue for Dr. Selam
    const studentContext = await browser.newContext();
    const studentPage = await studentContext.newPage();
    await loginAs(studentPage, 'student');
    await expect(studentPage).toHaveURL(/.*\/student/);

    await studentPage.goto('/student/office-hours');
    await expect(studentPage).toHaveURL(/.*\/student\/office-hours/);

    // Find Dr. Selam's card precisely using h3 heading inside the Available Lecturers grid
    const selamHeading = studentPage.locator('h3:has-text("Dr. Selam Tesfaye")');
    await selamHeading.waitFor({ state: 'visible', timeout: 15000 });
    const selamCard = studentPage.locator('div:has(> h3:has-text("Dr. Selam Tesfaye"))');
    const joinBtn = selamCard.locator('button:has-text("Join Queue")');
    await joinBtn.click();

    // Fill inquiry modal
    const topicInput = studentPage.locator('textarea');
    await topicInput.waitFor({ state: 'visible', timeout: 5000 });
    const uniqueTopic = `Office hours discussion ${Date.now()}`;
    await topicInput.fill(uniqueTopic);

    // Click Confirm
    const confirmBtn = studentPage.locator('button:has-text("Confirm")');
    await confirmBtn.click();

    // Verify student sees "Your Active Queues" with the topic
    await expect(studentPage.getByText(uniqueTopic)).toBeVisible({ timeout: 10000 });
    await expect(studentPage.getByText(/in line/i).first()).toBeVisible({ timeout: 10000 });

    // Context B: Lecturer opens queue management
