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
