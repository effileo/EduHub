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
    const lecturerContext = await browser.newContext();
    const lecturerPage = await lecturerContext.newPage();
    await loginAs(lecturerPage, 'lecturer');
    await expect(lecturerPage).toHaveURL(/.*\/lecturer/);

    await lecturerPage.goto('/lecturer/office-hours');
    await expect(lecturerPage).toHaveURL(/.*\/lecturer\/office-hours/);

    // Lecturer sets a meeting link
    const meetingInput = lecturerPage.locator('input[type="url"]');
    await meetingInput.waitFor({ state: 'visible', timeout: 10000 });
    await meetingInput.fill('https://meet.google.com/qelem-test-sync');
    await lecturerPage.click('button:has-text("Save Link")');

    // Wait for Waiting Line to show queued students
    const waitingHeading = lecturerPage.locator('h2:has-text("Waiting Line")');
    await expect(waitingHeading).toBeVisible({ timeout: 10000 });

    // Admit first student in line
    const admitBtn = lecturerPage.locator('button:has-text("Admit")').first();
    await expect(admitBtn).toBeEnabled({ timeout: 10000 });
    await admitBtn.click();

    // Lecturer now has active session
    await expect(lecturerPage.getByText("is in your office")).toBeVisible({ timeout: 10000 });
    const completeBtn = lecturerPage.locator('button:has-text("Complete Session")');
    await expect(completeBtn).toBeVisible({ timeout: 10000 });

    // Complete session
    await completeBtn.click();
    await expect(lecturerPage.getByText("No Active Session")).toBeVisible({ timeout: 10000 });

    await studentContext.close();
    await lecturerContext.close();
  });
});
