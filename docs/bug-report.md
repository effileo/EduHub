# Qelem Bug Report & Tracking
**Project**: Qelem (formerly ARCH, internal name EduHub)  
**Date**: October 2026  

| Bug ID | Area | Steps to Reproduce | Expected Behavior | Actual Behavior | Severity | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-01** | Backend Auth | Send unauthenticated request to `/api/admin/metrics` without Bearer token | Return `401 Unauthorized` | Middleware silently attaches latest `ADMIN` user and returns data | Blocker | **Resolved** |
| **BUG-02** | Frontend Auth | Navigate to `/student` in incognito window without signing in | Redirect to `/login` | `getUserOrRedirect` returns fallback seeded student | Blocker | **Resolved** |
| **BUG-03** | Role Isolation | Sign in as Student and navigate to `/lecturer` or `/overview` | Access denied / redirect to `/student` | Student accessed lecturer dashboard and admin overview | Blocker | **Resolved** |
| **BUG-04** | Peer Review API | Student submits peer review to `POST /api/peer-reviews/[assignmentId]` | Review recorded and progress updated | 404/400 because backend expected different route | Major | **Resolved** |
| **BUG-05** | Peer Results API | Lecturer navigates to `/lecturer/grades/[id]/peer-results` | Displays aggregated results table | Backend only supported `GET /results/:submissionId` | Major | **Resolved** |
| **BUG-06** | Lab Session Detail | Lecturer clicks into active lab session `/lecturer/attendance/[id]` | Shows session code, QR code and attendee list | Backend missing `GET /api/lab-sessions/:id` | Major | **Resolved** |
| **BUG-07** | Check-in Code Length | Lecturer creates session; student enters 4-digit code in `LabCheckinCard` | Code validates and records attendance | Backend generated 6 alphanumeric chars, UI only accepts 4 digits | Major | **Resolved** |
| **BUG-08** | Late Attendance | Student enters session code after `lateThreshold` (e.g. 15 mins) | Attendance recorded with `status: LATE` | Backend hardcodes `status: PRESENT` | Minor | **Resolved** |
| **BUG-09** | Queue Badge | Student joins office hours queue | Shows dynamic queue position (e.g. `#1`, `#2`) | Shows static hardcoded `#3 in line` badge | Minor | **Resolved** |
| **BUG-10** | Admin Evaluation Metric | Admin views overview KPI card | Shows real average evaluation score from students | Displays hardcoded `4.8` score | Minor | **Resolved** |
| **BUG-11** | Admin Weekly Active Users | Admin views weekly active user chart | Renders real daily active student/lecturer counts | Displays hardcoded mock array | Minor | **Resolved** |
| **BUG-12** | Student GPA | Student with graded submissions views GPA card | Dynamic calculation of GPA based on weights | Falls back to hardcoded `3.72` | Minor | **Resolved** |
| **BUG-13** | Student Dashboard | Navigate to `/student` with active session | Page renders student command center | Uncaught `ReferenceError: Link is not defined` crashes render | Blocker | **Resolved** |
| **BUG-14** | Login Submission | Click "Sign In" button after filling email and password | Form submits authentication request | Button lacks `type="submit"`, preventing keyboard Enter submission | Major | **Resolved** |
| **BUG-15** | Password Reset | Click "Forgot password?" link on login page | Displays password reset request form | Route `/reset-password` was missing entirely, yielding 404 | Major | **Resolved** |
| **BUG-16** | Turbopack Root | Run Turbopack in `frontend` directory | Resolves all frontend modules cleanly | Inferred root to workspace parent, failing to resolve Tailwind plugins | Major | **Resolved** |
| **BUG-17** | Memory Thrashing | Run `next dev` with Turbopack on Node 24 | Stable dev server | Dev compilation triggers heap exhaustion (error 1450); solved via `next start` | Major | **Resolved** |
| **BUG-18** | Office Hours Route | Call `GET /api/office-hours` | Returns filtered queue entries with relation data | Variable `queue` was referenced before declaration, causing ReferenceError | Blocker | **Resolved** |
| **BUG-19** | Lecturer Grades Page | Lecturer visits `/lecturer/grades` | Displays grouped course assignments and pending counts | Backend omitted `submissions` array; `.some()` threw TypeError | Blocker | **Resolved** |
| **BUG-20** | Lecturer Grading Route | Lecturer visits `/lecturer/grades/[id]` | Displays student grading matrix | `GET /api/assignments/:id` returned assignment without `allStudents` | Blocker | **Resolved** |
| **BUG-21** | Assignment Grading PATCH | Lecturer submits grades via `PATCH /api/assignments/:id` | Saves submission score and feedback | Backend ignored `submissionId` in assignment patch route | Major | **Resolved** |
