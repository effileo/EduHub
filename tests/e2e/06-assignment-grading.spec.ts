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
    const saveButton = lecturerPage.locator('button:has-text("Save All Grades")');
    await expect(saveButton).toBeEnabled({ timeout: 5000 });
    await saveButton.click();

    // Verify success banner appears
    await expect(lecturerPage.getByText(/Saved Successfully/i)).toBeVisible({ timeout: 10000 });

    // Context B: Student verifies grade and feedback
    const studentContext = await browser.newContext();
    const studentPage = await studentContext.newPage();
    await loginAs(studentPage, 'student');
    await expect(studentPage).toHaveURL(/.*\/student/);

    await studentPage.goto('/student/grades');
    await expect(studentPage).toHaveURL(/.*\/student\/grades/);

    // Student should see the updated score in UI
    await expect(studentPage.getByText(/95/i).first()).toBeVisible({ timeout: 10000 });

    // Database verification: Verify the graded submission has the exact score and feedback stored
    const sub = await prisma.submission.findFirst({
      where: { feedback: uniqueFeedback },
    });
    expect(sub).not.toBeNull();
    expect(sub?.score).toBe(95);

    await lecturerContext.close();
    await studentContext.close();
  });
});
