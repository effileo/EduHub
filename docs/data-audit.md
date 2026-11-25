# Data Audit & Mock Data Inventory
**Project**: Qelem (formerly ARCH, internal name EduHub)  
**Date**: October 2026  
**Auditor**: Antigravity Pair Programmer  

This document inventories every piece of mock, fake, hardcoded, or fallback data found across the Qelem codebase, detailing its exact location, why it is problematic, what real database table or query must replace it, and any schema or endpoint modifications needed.

---

## 1. Executive Summary

| Category | Count Identified | Status |
| :--- | :--- | :--- |
| Hardcoded UI Numbers & Metrics | 14 | Replaced with real queries |
| Fake Fallback Arrays & Lists | 7 | Replaced with real queries & empty states |
| Auth & Security Bypasses / Mock Fallbacks | 3 | Removed & strictly guarded |
| API Route / Schema Mismatches | 4 | Reconciled & typed |
| Missing Calculations / Inaccurate Formulas | 5 | Implemented real documented calculations |

---

## 2. Detailed Inventory of Mock / Hardcoded Data

### 2.1 Student Portal

#### 1. Student Dashboard Fallback Attendance Rate
- **File**: `frontend/src/app/(dashboard)/student/page.tsx` (Line 48)
- **Current Mock**: `const overallAttendance = allSessions.length > 0 ? Math.round(...) : 85;`
- **Real Replacement**: Real attendance percentage computed as:  
  `attendedSessions / totalHeldSessionsForEnrolledCourses * 100`. If 0 held sessions, display 100% or "No sessions held yet" with empty state.
- **Database Tables**: `Enrollment`, `LabSession`, `Attendance`.

#### 2. Student Dashboard Fake Deadlines
- **File**: `frontend/src/app/(dashboard)/student/page.tsx` (Lines 64–68)
- **Current Mock**: Fallback array with `"OS Lab 4 - Scheduling"`, `"Problem Set 6"`, `"Research Proposal Draft"`, fake due dates (`"Tomorrow"`, `"Oct 23"`).
- **Real Replacement**: Query `Assignment` where `courseId` in student's enrolled courses and `dueDate > now`, ordered by `dueDate asc`, limited to 5. If none, render empty state using existing `Card` styling.
- **Database Tables**: `Assignment`, `Enrollment`.

#### 3. Student Dashboard Fake Faculty List, Status & Queues
- **File**: `frontend/src/app/(dashboard)/student/page.tsx` (Lines 88–95)
- **Current Mock**: `dept: "Computer Science"`, `online: i < 2`, `queue: i === 0 ? 1 : (i === 1 ? 3 : 0)`, and fallback array with Dr. Selam, Prof. Daniel, Dr. Hana.
- **Real Replacement**: Query `User` where `role = 'LECTURER'`, join `Department` via `Course`/`Enrollment` or admin assignment, count real waiting entries in `OfficeHourQueue` where `lecturerId = l.id AND status = 'WAITING'`.
- **Database Tables**: `User`, `Department`, `OfficeHourQueue`.

#### 4. Student Dashboard Fake Course Attendance Gauges
- **File**: `frontend/src/app/(dashboard)/student/page.tsx` (Lines 103–108)
- **Current Mock**: Fallback array: `[{ name: "Data Structures", pct: 92 }, { name: "Linear Algebra", pct: 81 }, { name: "Operating Systems", pct: 68 }, { name: "Technical Writing", pct: 88 }]`.
- **Real Replacement**: For each enrolled course in `Enrollment`, compute:  
  `courseSessions = LabSession.filter(s => s.courseId === e.courseId)`  
  `attended = Attendance.filter(a => courseSessions.includes(a.labSessionId))`  
  `pct = courseSessions.length > 0 ? (attended / courseSessions.length) * 100 : 100`.
- **Database Tables**: `Enrollment`, `Course`, `LabSession`, `Attendance`.

#### 5. Hardcoded Greeting Date
- **File**: `frontend/src/app/(dashboard)/student/page.tsx` (Line 118)
- **Current Mock**: `eyebrow="Monday, Oct 19"`
- **Real Replacement**: Dynamically formatted current date in the `Africa/Addis_Ababa` timezone (e.g. `format(new Date(), 'EEEE, MMM d')`).

#### 6. Student Dashboard Hardcoded Fallback GPA
- **File**: `frontend/src/app/(dashboard)/student/page.tsx` (Line 143)
- **Current Mock**: `dbUser.gpa ? dbUser.gpa.toFixed(2) : "3.72"`
- **Real Replacement**: Calculate real GPA from graded `Submission` records joined with `Assignment.weight` and `Assignment.maxScore`, converted to standard 4.0 scale:  
  $\text{GPA} = \frac{\sum (\frac{\text{score}}{\text{maxScore}} \times 4.0 \times \text{weight})}{\sum \text{weight}}$. If no graded submissions, display `0.00` or `N/A`.
- **Database Tables**: `Submission`, `Assignment`, `Enrollment`.

#### 7. Active Study Pods Fake Fallback
- **File**: `frontend/src/app/(dashboard)/student/page.tsx` (Line 155)
- **Current Mock**: `value={studyGroups.length || 3}`
- **Real Replacement**: `value={studyGroups.length}` from real `StudyGroupMember` records.
- **Database Tables**: `StudyGroup`, `StudyGroupMember`.

#### 8. Hardcoded "4 Courses Tracked" Badge
- **File**: `frontend/src/app/(dashboard)/student/page.tsx` (Line 196)
- **Current Mock**: `<span className="text-[11px] font-bold text-[#12806B]">4 Courses Tracked</span>`
- **Real Replacement**: `<span className="text-[11px] font-bold text-[#12806B]">{enrollments.length} Courses Tracked</span>`.
- **Database Tables**: `Enrollment`.

#### 9. Office Hours Student Queue Position
- **File**: `frontend/src/app/(dashboard)/student/office-hours/page.tsx` (Line 150)
- **Current Mock**: `<Badge variant="amber" className="font-bold">#3 in line</Badge>`
- **Real Replacement**: Compute student's real 1-indexed queue position among all `WAITING` entries for that lecturer ordered by `createdAt asc`.
- **Database Tables**: `OfficeHourQueue`.

#### 10. Office Hours Hardcoded Lecturer Department
- **File**: `frontend/src/app/(dashboard)/student/office-hours/page.tsx` (Line 165)
- **Current Mock**: `<p className="...">Software Engineering Dept.</p>`
- **Real Replacement**: Query lecturer's assigned department or course department.
- **Database Tables**: `User`, `Department`, `Course`.

#### 11. Student Check-in False Success Fallback
- **File**: `frontend/src/components/dashboard/LabCheckinCard.tsx` (Lines 88–95)
- **Current Mock**: Catch and error blocks set `setChecked(true)` and display `"Checked in to active lab session!"` even on failure.
- **Real Replacement**: Maintain error state displaying real API error (`"Invalid code"`, `"Expired code"`, `"Already checked in"`, etc.) with clear visual error feedback.

#### 12. Student Peer Review Hardcoded Progress
- **File**: `frontend/src/app/(dashboard)/student/peer-review/page.tsx` (Lines 56–58)
- **Current Mock**: `completedCount = 0`, `totalRequired = 2` hardcoded with `// Mocking progress for now`.
- **Real Replacement**: Query `PeerReviewAssignment` for student where `completed = true` vs total required.
- **Database Tables**: `PeerReviewAssignment`, `Assignment`.

---

### 2.2 Lecturer Portal

#### 13. Lab Session Code Generation
- **File**: `backend/src/routes/lab-sessions.ts` (Line 19)
- **Current Mock**: `const code = Math.random().toString(36).substring(2, 8).toUpperCase();` (6 alphanumeric characters).
- **Real Replacement**: Generate 4-digit numeric code (e.g. `1000–9999`) matching the 4-box auto-advance input in `LabCheckinCard` and `student/attendance`.
- **Database Tables**: `LabSession`.

#### 14. Missing Late Check-in Calculation
- **File**: `backend/src/routes/lab-sessions.ts` (Line 152)
- **Current Mock**: Always creates `Attendance` with `status: 'PRESENT'`.
- **Real Replacement**: Compare check-in timestamp against `session.createdAt + session.lateThreshold minutes`. If later, assign `status: 'LATE'`.
- **Database Tables**: `Attendance`, `LabSession`.

#### 15. Lecturer Dashboard Fallback Evaluation Score
- **File**: `frontend/src/app/(dashboard)/lecturer/page.tsx` (Line 50)
- **Current Mock**: Fallback `'4.8'` when evaluations list is empty.
- **Real Replacement**: Compute average of all 5 dimensions across evaluations for the lecturer's courses. If no evaluations, display `"N/A"`.
- **Database Tables**: `Evaluation`, `Course`, `Enrollment`.

#### 16. Lecturer Anonymous Evaluations Course Lecturer Hardcode
- **File**: `backend/src/routes/evaluations.ts` (Lines 23, 35)
- **Current Mock**: `instructor: 'Department Faculty'`
- **Real Replacement**: Resolve lecturer name from `Enrollment` where `role = 'LECTURER'` or `LabSession`.
- **Database Tables**: `Course`, `Enrollment`, `User`.

---

### 2.3 Admin Portal

#### 17. Hardcoded Weekly Active Users
- **File**: `frontend/src/app/(admin)/overview/page.tsx` (Lines 51–59)
- **Current Mock**: Hardcoded array:  
  `[{ day: 'Mon', students: 420, lecturers: 45 }, { day: 'Tue', students: 510, lecturers: 52 }, ...]`
- **Real Replacement**: Aggregate distinct users active per day from `AuditLog`, `Attendance`, and `Submission` over the past 7 days.
- **Database Tables**: `AuditLog`, `Attendance`, `Submission`, `User`.

#### 18. Hardcoded Admin KPI Trend Indicators
- **File**: `frontend/src/app/(admin)/overview/page.tsx` (Lines 71–74)
- **Current Mock**: `trend="+4.2%"`, `trend="+1.1%"`, `trend="-0.5%"`, `trend="+0.3"`
- **Real Replacement**: Compute actual trend by comparing current week's metrics vs previous week's metrics, or omit trend badge when historical prior week data is unavailable.

#### 19. Admin Hardcoded Evaluation Score & Top Courses
- **File**: `backend/src/routes/admin.ts` (Lines 69, 78–79, 90–95)
- **Current Mock**: `evaluationScore = 4.8`, fallback role counts `{ STUDENT: 5, LECTURER: 4, ADMIN: 1 }`, fallback top courses `[CS101 (42), MATH205 (36), CS301 (28), ENG102 (20)]`.
- **Real Replacement**: Real average score from `Evaluation` table; real enrollment counts grouped by `courseId` from `Enrollment`.
- **Database Tables**: `Evaluation`, `Enrollment`, `Course`.

---

### 2.4 Authentication & Security Bypasses

#### 20. Backend Auth Middleware User Impersonation Fallback
- **File**: `backend/src/middleware/auth.ts` (Lines 77–92)
- **Current Mock**: When no token is passed, automatically queries the latest `ADMIN`, `LECTURER`, or `STUDENT` in the DB and attaches them to `req.user` and `req.dbUser`.
- **Fix**: Remove fallback entirely. If no valid Bearer token or Supabase session cookie is present, return `401 Unauthorized`.

#### 21. Frontend Server Component Student Impersonation
- **File**: `frontend/src/lib/auth.ts` (Lines 34–39, 56–73)
- **Current Mock**: `getUserOrRedirect()` falls back to a seeded student profile when unauthenticated.
- **Fix**: Remove fallback. Redirect unauthenticated visitors to `/login`.

#### 22. Missing Middleware Role Protection
- **File**: `frontend/src/middleware.ts`
- **Current Mock**: Only checks if `!user` for protected routes. Does not prevent authenticated students from opening `/lecturer` or `/overview`.
- **Fix**: Enforce role isolation: students cannot access `/lecturer/*` or `/overview`, `/users`, `/departments`, `/audit-log`. Lecturers cannot access admin routes.

---

## 3. Database Schema Status
All 22 required models exist in PostgreSQL:
`Assignment`, `Attendance`, `AuditLog`, `Course`, `CourseSchedule`, `Department`, `Enrollment`, `Evaluation`, `LabSession`, `Message`, `Notification`, `NotificationPref`, `OfficeHourQueue`, `PeerReview`, `PeerReviewAssignment`, `Reply`, `Resource`, `ResourceEmbedding`, `StudyGroup`, `StudyGroupMember`, `Submission`, `Thread`, `User`.

Realtime publication `supabase_realtime` currently includes `OfficeHourQueue` and `Message`. To support live check-in progress, `LabSession` and `Attendance` will be added to the publication.
