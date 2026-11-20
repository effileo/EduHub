import { test, expect } from '@playwright/test';
import { loginAs } from './helpers';
import prisma from '../../backend/src/lib/prisma';

test.describe('Scenario 6: Assignment Grading & Student Feedback Lifecycle', () => {
  test('lecturer grades assignment and student sees score and feedback reflected', async ({ browser }) => {
    // Context A: Lecturer grades assignment
    const lecturerContext = await browser.newContext();
    const lecturerPage = await lecturerContext.newPage();
    await loginAs(lecturerPage, 'lecturer');
    await expect(lecturerPage).toHaveURL(/.*\/lecturer/);

    await lecturerPage.goto('/lecturer/grades');
    await expect(lecturerPage).toHaveURL(/.*\/lecturer\/grades/);

    // Click first assignment Grade Now link
    const gradeLink = lecturerPage.locator('a[href*="/lecturer/grades/"]').first();
    await gradeLink.waitFor({ state: 'visible', timeout: 15000 });
    await gradeLink.click();
    await expect(lecturerPage).toHaveURL(/.*\/lecturer\/grades\/.*/);

    // Find enabled score and feedback inputs
    const scoreInput = lecturerPage.locator('input[type="number"]:not([disabled])').first();
    await scoreInput.waitFor({ state: 'visible', timeout: 10000 });
    await scoreInput.fill('95');

    const feedbackInput = lecturerPage.locator('textarea[placeholder*="feedback"]:not([disabled])').first();
    const uniqueFeedback = `Rigorous analytical structure test ${Date.now()}`;
    await feedbackInput.fill(uniqueFeedback);

    // Click Save All Grades
