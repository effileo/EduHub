# ARCH (Academic Engagement & Campus Platform)

## Master Project & System Architecture Specification

> **Notice for AI Assistants & LLM Agents:** This document is the single source of truth for the ARCH platform (internal name: `EduHub`). It contains full system architecture, technology stack, database schema, design system tokens, API routing, business logic, user roles, and implementation conventions. Use this context to reason about, modify, extend, or generate code for this project.

---

## 1. Executive Summary & Vision

**ARCH** is a high-performance academic engagement and institutional intelligence platform designed for universities and higher education institutions.

Traditional Learning Management Systems (LMS) such as Blackboard, Canvas, and Moodle operate as passive file repositories and gradebooks. ARCH solves daily operational friction points with **proactive, real-time academic workflows**:

1. **Lab Attendance & Risk Engine:** Dynamic 4-digit expiring passcodes and QR code check-ins. Automated real-time calculations flag students whose attendance falls below the mandatory 75% threshold.
2. **Virtual Office Hours Queue:** Eliminates physical hallway congestion. Students join live virtual queues with explicit topics; faculty manage queue positions, admit students, and track meeting minutes.
3. **Peer Collaboration & Study Pods:** Students enrolled in identical courses form study groups with private messaging feeds and shared meeting targets.
4. **Anonymous Course Feedback & Sentiment Analysis:** Students submit confidential reviews and rubric ratings decoupled from identities, protecting feedback candor.
5. **AI Academic Assistant:** Integrated Anthropic Claude and OpenAI engines index lecture slides, course syllabi, and academic resources for contextual student guidance.
6. **Unified Institutional Control:** Administrators monitor engagement metrics, manage departmental hierarchies, oversee faculty assignments, and inspect security audit logs.

---

## 2. Technology Stack & Monorepo Architecture

ARCH is structured as an integrated full-stack monorepo:

```
Edu Hub/
├── frontend/             # Next.js 16 Web Application (Port 3000)
├── backend/              # Node.js Express API & Real-time Server (Port 5000)
├── scratch/              # Temporary artifacts & diagnostic scripts
├── ARCH_PROJECT_MASTER_DOCUMENT.md  # Single-file master context
```

### Frontend Core

- **Framework:** Next.js 16.2+ (App Router, Server & Client Components)
- **Library:** React 19.2+ with Turbopack bundler
- **Styling:** Tailwind CSS v4 with bespoke token variables in `globals.css`
- **Typography:** Google Fonts via `next/font`:
  - `Outfit`: Headings, numbers, tabular metrics, badges, and brand headlines.
  - `DM Sans`: Interface body copy, forms, controls, labels, and table cells.
- **Icons:** `lucide-react`
- **Charts:** `recharts` (Area charts, Pie/Donut distributions)
- **Authentication:** Supabase SSR client (`@supabase/ssr`) with cookie-based session persistence across Route Handlers and Server Components.
- **API Proxy:** In `next.config.ts`, all `/api/:path*` requests automatically rewrite and proxy to `http://127.0.0.1:5000/api/:path*`.

### Backend Core

- **Runtime:** Node.js (v24 LTS)
- **Framework:** Express.js with TypeScript (`tsx` for dev execution)
- **ORM:** Prisma ORM 7 (`@prisma/client`, `@prisma/adapter-pg`)
- **Database:** PostgreSQL (`pg` connection pool, hosted on Supabase / Cloud Postgres)
- **AI Integrations:**
  - `@anthropic-ai/sdk` (Claude 3.5 Sonnet / Haiku for academic tutoring and study assistant)
  - `openai` (Embeddings generation for syllabus and PDF semantic vector search)
- **Document Processing:** `pdf-parse` for automated extraction of course materials.
- **QR Generation:** `qrcode` for dynamic session passes.

---

## 3. Design System & Brand Identity

The platform adheres to the **DEVSKILL Teal & Coral** aesthetic. Hardcoded generic hex colors and browser-default fonts are strictly prohibited; all styles must reference the design tokens.

### Color Tokens

| Token Name           | Hex Value | Purpose                                                                                               |
| :------------------- | :-------- | :---------------------------------------------------------------------------------------------------- |
| `Primary Teal`       | `#12806B` | Primary interactive brand color, buttons, active states, donut tracks                                 |
| `Primary Hover`      | `#0F6B5B` | Interactive hover state for teal buttons and navigation items                                         |
| `Dark Teal`          | `#0E4F45` | Sidebar panels, page banners, image overlays, and high-contrast surfaces                              |
| `Dark Teal Card`     | `#093730` | Deepest contrast card borders, tooltip backgrounds, and badge frames                                  |
| `Accent Coral`       | `#F45B3B` | High-attention accents, urgent deadline tags, unread notification dots, active sidebar left indicator |
| `Accent Coral Hover` | `#E24A2B` | Hover state for coral interactive items                                                               |
| `Soft Teal Tint`     | `#E3F2EF` | Icon tile backgrounds, table row hover washes, soft badge surfaces                                    |
| `Soft Coral Tint`    | `#FEEDE8` | Attendance risk alert backgrounds, urgent badge backgrounds                                           |
| `Page Background`    | `#F5F6FA` | Primary viewport background wash                                                                      |
| `Surface White`      | `#FFFFFF` | Card backgrounds, popover dropdowns, modal dialogs                                                    |
| `Text Strong`        | `#14171F` | High-contrast headings and prominent numbers                                                          |
| `Text Muted`         | `#5E6573` | Secondary text, field labels, metadata timestamps                                                     |
| `Border Token`       | `#E3E7EE` | 1px border lines, table dividers, card outlines                                                       |

### Typography Tokens

- **Headings & Numbers:** `font-[var(--font-heading)]` (`Outfit`, geometric, bold/extrabold, letter-spacing -0.02em). Always use `tabular-nums` for numeric counters, percentages, and queue positions.
- **Body & Controls:** `font-[var(--font-body)]` (`DM Sans`, sans-serif, weights 400, 500, 600, 700).

### Standard Radii & Shadows

- **Cards:** `rounded-[20px]` (standard content cards) or `rounded-[24px]` / `rounded-[28px]` (hero banners, action widgets).
- **Buttons & Controls:** `rounded-[8px]` or `rounded-[10px]` for standard inputs and buttons; `rounded-pill` (`9999px`) for search and badges.
- **Card Shadow:** `shadow-[0_8px_24px_rgba(18,128,107,0.04)]` (idle), `shadow-[0_16px_36px_rgba(18,128,107,0.12)]` (hover lift `-translate-y-1`).

---

## 4. User Roles & Permission Model

The system enforces strict Role-Based Access Control (**RBAC**):

```
                        +-----------------------------------------+
                        |               ARCH Platform             |
                        +-----------------------------------------+
                                      /      |      \
                                     /       |       \
                                    v        v        v
                        +-----------+  +-----------+  +-----------+
                        |  STUDENT  |  | LECTURER  |  |   ADMIN   |
                        +-----------+  +-----------+  +-----------+
```

### 1. Student (`STUDENT`)

- **Primary Routes:** `/student/*`
- **Dashboard Command Center (`/student`):**
  - Welcome Banner with eyebrow date and coral name highlight.
  - Attention Alert: Soft coral card with a 4px solid coral left bar warning if course attendance < 75%.
  - 3 Stat Cards: Current GPA, Overall Attendance %, Active Study Pods (with 600ms count-up and top accent lines).
  - Primary Action (Lab Check-in): Gradient card with 4 auto-advancing digit boxes and QR scanner button.
  - Attendance by Course: Animated donut rings (`DonutStat`) with 9px stroke, rounded caps, central percentage, status dot, and course name ellipsis with tooltip.
  - Virtual Office Hours Queue widget: Shows online faculty and real-time line position.
  - Upcoming Deadlines widget: Chronological assignment list with countdown badges.
- **Sub-pages:** `/student/attendance`, `/student/timetable`, `/student/evaluations`, `/student/grades`, `/student/assignments`, `/student/peer-review`, `/student/office-hours`, `/student/study-groups`, `/student/discussions`, `/student/resources`, `/student/assistant`.

### 2. Lecturer / Faculty (`LECTURER`)

- **Primary Routes:** `/lecturer/*`
- **Dashboard:** Active lab session launcher with expiring 4-digit code and live QR display, student check-in progress bar, real-time office hours queue manager, ungraded submissions counter, and course review feed.
- **Sub-pages:** `/lecturer/attendance`, `/lecturer/timetable`, `/lecturer/office-hours`, `/lecturer/evaluations`, `/lecturer/grades`, `/lecturer/resources`, `/lecturer/discussions`.

### 3. Administrator (`ADMIN`)

- **Primary Routes:** `/overview`, `/users`, `/departments`, `/audit-log`
- **Console:** High-level institutional analytics, user distribution pie charts, weekly active user trends, course engagement rankings, account creation, role assignments, and compliance logs.

---

## 5. UI Layout & Navigation Architecture

### Shared Dashboard Shell (`DashboardShell.tsx`)

1. **Collapsible Sidebar (`Sidebar.tsx`):**
   - Background in deep teal `#0E4F45` with subtle inner highlight (`shadow-[inset_1px_1px_0_rgba(255,255,255,0.07)]`).
   - Logo block: "A" mark in teal gradient, "ARCH" header, and white divider at 10% opacity.
   - Section labels (`OVERVIEW`, `ACADEMIC`, `CONNECT`, `RESOURCES`, `CONSOLE`) in `10px` wide tracking.
   - Nav items: `44px` height, `12px` radius. Active state is a white-tinted pill (`bg-white/15`) with a **short coral indicator bar (`#F45B3B`)** on the left edge.
   - Collapses to a `76px` icon rail with floating hover tooltips (persisted in `localStorage` as `arch_sidebar_collapsed`).
   - Custom thin dark scrollbar (`.custom-scrollbar-dark`).
   - Frosted glass user profile card at bottom.
   - On mobile screens, opens as an off-canvas drawer with a blurred backdrop.
2. **Sticky Frosted Top Bar (`Topbar.tsx`):**
   - Positioned as `sticky top-0 z-30` with `h-[64px] bg-white/85 backdrop-blur-xl border-b border-[#E3E7EE]`.
   - Scroll-detection hook applies `shadow-[0_4px_20px_rgba(14,79,69,0.06)]` when the page scrolls.
   - Hierarchy: Muted eyebrow breadcrumb (`text-[10px] uppercase font-bold text-[#5E6573]/80`) placed cleanly above the prominent `18px` Outfit title.
   - Pill search input with expanding focus ring (`focus:w-[280px] focus:ring-4 focus:ring-[#12806B]/15`).
   - Notification bell with unread coral indicator (`ring-2 ring-white`).
   - User avatar with thin teal ring (`ring-2 ring-[#12806B]/25`).
   - Standardized `40px` interactive hit areas.
3. **No Clipping Layout Guarantee:**
   - `<main>` begins with `pt-6 sm:pt-8 pb-20 lg:pb-12 max-w-7xl mx-auto w-full`. Content never sits under the header. Root container has `scroll-pt-20` for anchor offsets.

### Full-Screen 50/50 Split Authentication (`/login`)

- **Desktop (>= 1024px):** Direct 2-column grid (`1fr 1fr`, `100dvh`, `100vw`, 0px padding, 0px margins). Both halves touch the window edges with zero gutters.
- **Left Half:** Edge-to-edge full-bleed Ethiopian campus photography (`/images/hero-ethiopia-education.jpg`, `/images/cta-ethiopia-student.jpg`, `/images/about-ethiopia-students.jpg`), dark teal gradient overlay, ARCH pill top-left, Back to website top-right, translucent info card, and `"Log In as <span coral>{role}</span>"`. Role switching cross-fades images and text with zero layout shift.
- **Right Half:** Solid white flat surface. Form centered vertically and horizontally (`max-w-[460px]`). Features 1-click instant demo logins, role selector tabs, email/password fields with demo hints, and security notes. Right column has internal `overflow-y: auto` so the page never produces an outer browser scrollbar.
- **Mobile (< 1024px):** Converts to a compact `220–250px` edge-to-edge top banner, while the form fills the remainder of the viewport.

---

## 6. Complete Database Schema (Prisma ORM)

Below is the authoritative relational data schema implemented in `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum Role {
  STUDENT
  LECTURER
  ADMIN
}

enum AttendanceStatus {
  PRESENT
  LATE
  ABSENT
}

enum QueueStatus {
  WAITING
  ACTIVE
  COMPLETED
  CANCELLED
}

enum NotificationType {
  ATTENDANCE_RISK
  QUEUE_UPDATE
  ASSIGNMENT_DUE
  GRADE_POSTED
  DISCUSSION_REPLY
  STUDY_GROUP_INVITE
  ANNOUNCEMENT
  EVALUATION_OPEN
}

model User {
  id                    String                @id @default(cuid())
  email                 String                @unique
  name                  String
  avatar                String?
  role                  Role                  @default(STUDENT)
  gpa                   Float?
  availabilitySlots     Json?
  createdAt             DateTime              @default(now())
  updatedAt             DateTime              @updatedAt

  labSessions           LabSession[]
  attendances           Attendance[]
  officeHourQueues      OfficeHourQueue[]     @relation("LecturerOfficeHours")
  studentQueues         OfficeHourQueue[]     @relation("StudentOfficeHours")
  studyGroupMemberships StudyGroupMember[]
  evaluations           Evaluation[]
  notifications         Notification[]
  assignments           Assignment[]
  submissions           Submission[]
  threads               Thread[]
  replies               Reply[]
  messages              Message[]
  resources             Resource[]
  auditLogs             AuditLog[]
  notificationPrefs     NotificationPref[]
  peerReviews           PeerReviewAssignment[]
  enrollments           Enrollment[]
}

model Course {
  id          String       @id
  name        String
  description String?
  createdAt   DateTime     @default(now())
  enrollments Enrollment[]
  threads     Thread[]
  resources   Resource[]
  assignments Assignment[]
}

model Enrollment {
  id        String   @id @default(cuid())
  userId    String
  courseId  String
  role      Role     @default(STUDENT)
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id])
  course    Course   @relation(fields: [courseId], references: [id])

  @@unique([userId, courseId])
}

model LabSession {
  id            String       @id @default(cuid())
  code          String       @unique
  courseId      String
  lecturerId    String
  active        Boolean      @default(true)
  expiresAt     DateTime
  lateThreshold Int          @default(15)
  qrCode        String?
  createdAt     DateTime     @default(now())
  lecturer      User         @relation(fields: [lecturerId], references: [id])
  attendances   Attendance[]
}

model Attendance {
  id           String           @id @default(cuid())
  studentId    String
  labSessionId String
  status       AttendanceStatus @default(PRESENT)
  createdAt    DateTime         @default(now())
  student      User             @relation(fields: [studentId], references: [id])
  labSession   LabSession       @relation(fields: [labSessionId], references: [id])

  @@unique([studentId, labSessionId])
}

model OfficeHourQueue {
  id            String      @id @default(cuid())
  lecturerId    String
  studentId     String
  topic         String
  status        QueueStatus @default(WAITING)
  meetingLink   String?
  position      Int         @default(0)
  estimatedWait Int?
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  lecturer      User        @relation("LecturerOfficeHours", fields: [lecturerId], references: [id])
  student       User        @relation("StudentOfficeHours", fields: [studentId], references: [id])
}

model StudyGroup {
  id        String             @id @default(cuid())
  courseId  String
  title     String
  tags      String[]
  notes     String?
  createdAt DateTime           @default(now())
  members   StudyGroupMember[]
  messages  Message[]
}

model StudyGroupMember {
  id           String     @id @default(cuid())
  studyGroupId String
  userId       String
  joinedAt     DateTime   @default(now())
  studyGroup   StudyGroup @relation(fields: [studyGroupId], references: [id])
  user         User       @relation(fields: [userId], references: [id])

  @@unique([studyGroupId, userId])
}

model Message {
  id           String     @id @default(cuid())
  studyGroupId String
  authorId     String
  body         String
  createdAt    DateTime   @default(now())
  studyGroup   StudyGroup @relation(fields: [studyGroupId], references: [id])
  author       User       @relation(fields: [authorId], references: [id])
}

model Evaluation {
  id              String   @id @default(cuid())
  courseId        String
  submissionToken String   @unique
  contentScore    Int
  deliveryScore   Int
  paceScore       Int
  materialsScore  Int
  supportScore    Int
  feedback        String?
  sentiment       String?
  createdAt       DateTime @default(now())
  submitterId     String?
  submitter       User?    @relation(fields: [submitterId], references: [id])
}

model Assignment {
  id              String       @id @default(cuid())
  courseId        String
  lecturerId      String
  title           String
  description     String?
  dueDate         DateTime
  maxScore        Float
  weight          Float
  isPeerReviewed  Boolean      @default(false)
  reviewsRequired Int          @default(2)
  createdAt       DateTime     @default(now())
  course          Course       @relation(fields: [courseId], references: [id])
  lecturer        User         @relation(fields: [lecturerId], references: [id])
  submissions     Submission[]
}

model Submission {
  id                    String                 @id @default(cuid())
  assignmentId          String
  studentId             String
  fileUrl               String?
  score                 Float?
  feedback              String?
  gradedAt              DateTime?
  gradedBy              String?
  createdAt             DateTime               @default(now())
  assignment            Assignment             @relation(fields: [assignmentId], references: [id])
  student               User                   @relation(fields: [studentId], references: [id])
  peerReviewAssignments PeerReviewAssignment[]

  @@unique([assignmentId, studentId])
}

model PeerReviewAssignment {
  id           String      @id @default(cuid())
  submissionId String
  reviewerId   String
  completed    Boolean     @default(false)
  createdAt    DateTime    @default(now())
  submission   Submission  @relation(fields: [submissionId], references: [id])
  reviewer     User        @relation(fields: [reviewerId], references: [id])
  review       PeerReview?

  @@unique([submissionId, reviewerId])
}

model PeerReview {
  id                   String               @id @default(cuid())
  assignmentId         String               @unique
  rubricScores         Json
  feedback             String
  submittedAt          DateTime             @default(now())
  peerReviewAssignment PeerReviewAssignment @relation(fields: [assignmentId], references: [id])
}

model Thread {
  id         String   @id @default(cuid())
  courseId   String
  authorId   String
  title      String
  body       String
  isPinned   Boolean  @default(false)
  isResolved Boolean  @default(false)
  createdAt  DateTime @default(now())
  course     Course   @relation(fields: [courseId], references: [id])
  author     User     @relation(fields: [authorId], references: [id])
  replies    Reply[]
}

model Reply {
  id               String   @id @default(cuid())
  threadId         String
  authorId         String
  body             String
  isAcceptedAnswer Boolean  @default(false)
  upvotes          Int      @default(0)
  createdAt        DateTime @default(now())
  thread           Thread   @relation(fields: [threadId], references: [id])
  author           User     @relation(fields: [authorId], references: [id])
}

model Resource {
  id         String              @id @default(cuid())
  courseId   String
  uploaderId String
  title      String
  fileUrl    String
  fileType   String
  version    Int                 @default(1)
  week       Int?
  sortOrder  Int                 @default(0)
  createdAt  DateTime            @default(now())
  course     Course              @relation(fields: [courseId], references: [id])
  uploader   User                @relation(fields: [uploaderId], references: [id])
  embeddings ResourceEmbedding[]
}

model ResourceEmbedding {
  id         String   @id @default(cuid())
  resourceId String
  chunkIndex Int
  chunkText  String
  createdAt  DateTime @default(now())
  resource   Resource @relation(fields: [resourceId], references: [id])
}

model Notification {
  id        String           @id @default(cuid())
  userId    String
  type      NotificationType
  title     String
  body      String
  link      String?
  isRead    Boolean          @default(false)
  createdAt DateTime         @default(now())
  user      User             @relation(fields: [userId], references: [id])
}

model NotificationPref {
  id        String           @id @default(cuid())
  userId    String
  eventType NotificationType
  push      Boolean          @default(true)
  email     Boolean          @default(false)
  inApp     Boolean          @default(true)
  user      User             @relation(fields: [userId], references: [id])

  @@unique([userId, eventType])
}

model CourseSchedule {
  id          String   @id @default(cuid())
  courseId    String
  dayOfWeek   Int
  startTime   String
  endTime     String
  room        String?
  isRecurring Boolean  @default(true)
  startDate   DateTime
}

model Department {
  id            String @id @default(cuid())
  name          String
  institutionId String
  adminId       String
}

model AuditLog {
  id          String   @id @default(cuid())
  actorId     String
  action      String
  targetModel String
  targetId    String
  payload     Json?
  createdAt   DateTime @default(now())
  actor       User     @relation(fields: [actorId], references: [id])
}
```

---

## 7. Backend API Architecture & Endpoints

All endpoints are hosted on the Express backend (`http://localhost:5000/api`) and reverse-proxied transparently by Next.js at `/api/*`.

| Endpoint Path                      |   Method   | Purpose & Business Logic                                                                                                 |
| :--------------------------------- | :--------: | :----------------------------------------------------------------------------------------------------------------------- |
| `/api/lab-sessions`                |   `POST`   | Create a new active lab session with expiring 4-digit code & QR code                                                     |
| `/api/lab-sessions/attend`         |   `POST`   | Student submits 4-digit code; validates expiration, duplicate check, and records attendance status (`PRESENT` or `LATE`) |
| `/api/office-hours`                |   `POST`   | Student joins queue for a specific lecturer with inquiry topic                                                           |
| `/api/office-hours/status`         |   `GET`    | Returns student's real-time queue position and estimated wait                                                            |
| `/api/office-hours/advance`        |  `PATCH`   | Faculty admits the next student or marks meeting `COMPLETED`                                                             |
| `/api/notifications`               |   `GET`    | Fetches unread and recent notification stream for the logged-in user                                                     |
| `/api/notifications/mark-all-read` |   `POST`   | Marks all active user notifications as read                                                                              |
| `/api/assignments`                 | `GET/POST` | Lists upcoming assignments or creates new faculty coursework                                                             |
| `/api/assignments/:id/submit`      |   `POST`   | Student submits assignment file/link before deadline                                                                     |
| `/api/peer-reviews`                | `GET/POST` | Distributes submissions to peers anonymously and saves rubric evaluations                                                |
| `/api/evaluations`                 |   `POST`   | Submits cryptographically decoupled anonymous faculty ratings                                                            |
| `/api/study-groups`                | `GET/POST` | Search study pods by course ID, join pod, or broadcast group chat message                                                |
| `/api/threads`                     | `GET/POST` | Course discussion forums, thread replies, and marking accepted answers                                                   |
| `/api/resources`                   | `GET/POST` | Upload lecture notes, syllabi, and generate vector embeddings                                                            |
| `/api/ai-assistant`                |   `POST`   | Streams Claude / GPT academic responses grounded in course embeddings                                                    |
| `/api/schedules`                   |   `GET`    | Fetches weekly recurring calendar events and room assignments                                                            |
| `/api/admin/metrics`               |   `GET`    | Aggregated system metrics: student count, faculty count, average GPA, engagement percentages                             |

---

## 8. Demo Credentials & Testing Data

The platform comes pre-seeded with three demo personas for immediate testing and verification:

| Role         | Name               | Demo Email            | Password       | Default Route |
| :----------- | :----------------- | :-------------------- | :------------- | :------------ |
| **Student**  | Alex Morgan        | `student@eduhub.edu`  | `Password123!` | `/student`    |
| **Lecturer** | Dr. Selam Tesfaye  | `dr.selam@eduhub.edu` | `Password123!` | `/lecturer`   |
| **Admin**    | Root Administrator | `admin@eduhub.edu`    | `Password123!` | `/overview`   |

_(Note: Instant 1-click demo login buttons on the `/login` page authenticate these personas without manual credential typing)._

---

## 9. Key Frontend Component Directory

- **`src/components/layout/`**:
  - `DashboardShell.tsx`: Root client layout handling responsive sidebar width transitions, topbar stickiness, and padding bug prevention.
  - `Sidebar.tsx`: Deep teal panel `#0E4F45` with logo divider, 44px items, left coral active bar, collapse toggle, hover tooltips, and custom dark scrollbar.
  - `Topbar.tsx`: Sticky frosted glass header, breadcrumb hierarchy, search input, notification bell with coral dot, avatar with teal ring.
  - `SignOutButton.tsx`: Supabase session cleanup and redirection.
- **`src/components/ui/`**:
  - `PageBanner.tsx`: Rounded 28px panel in `#0E4F45` with subtle geometric SVG line pattern, eyebrow date, and coral title highlights.
  - `AlertCard.tsx`: Attention alert card with 4px solid coral left bar, circular icon badge, and soft red tint.
  - `StatCard.tsx`: 20px card with tabular Outfit numbers, hover lift, soft layered shadow, CountUp animation, and top accent differentiation.
  - `DonutStat.tsx`: Thicker course attendance gauge (stroke width 9) with rounded caps, central percentage, animated stroke, and status dot.
  - `CountUp.tsx`: 600ms numerical counter respecting `prefers-reduced-motion`.
  - `Card.tsx`, `Badge.tsx`, `Button.tsx`, `EmptyState.tsx`, `Skeleton.tsx`.
- **`src/components/dashboard/`**:
  - `LabCheckinCard.tsx`: Key action teal gradient card with 4 auto-advancing digit boxes, QR button, and enabled/disabled states.
  - `OfficeHoursWidget.tsx`: 20px card with live faculty roster, soft teal row hover, and real-time line position tracking.

---

## 10. Operational Commands & Environment Setup

### Prerequisites

- Node.js >= 20.x (Recommended: Node 24)
- PostgreSQL database (Supabase or local Postgres)

### Running the Monorepo Locally

```bash
# 1. Start Backend API Server (Port 5000)
cd backend
npm install
npm run dev

# 2. Start Frontend Next.js Server (Port 3000)
cd frontend
npm install
npm run dev
```

### Database Operations (inside `frontend/` or `backend/`)

```bash
npx prisma generate     # Generates Prisma Client types
npx prisma db push      # Synchronizes schema with database
npx prisma db seed      # Seeds initial demo courses, users, and lab sessions
```

### Build & Type Verification

```bash
cd frontend
npx tsc --noEmit        # Zero TypeScript compilation errors
npm run build           # Production Turbopack bundle verification
```

---

## 11. Strict Development Constraints for Future AI Tooling

When modifying or generating code for ARCH, adhere to these non-negotiable rules:

1. **Color Tokens Only:** Never hardcode random hex values or plain Tailwind colors (`bg-blue-500`, `text-purple-600`). Always use the defined tokens (`#12806B`, `#0E4F45`, `#F45B3B`, `#E3F2EF`, `#FEEDE8`, `#F5F6FA`, `#14171F`, `#5E6573`, `#E3E7EE`).
2. **Typography Rules:** Use `font-[var(--font-heading)]` (`Outfit`) for headings, stats, badges, and numbers. Use `font-[var(--font-body)]` (`DM Sans`) for body and interface controls. Always add `tabular-nums` to numbers and counters.
3. **Layout Padding & Fixed Header Rule:** The top bar is sticky (`h-[64px]`). Content containers must have top padding (`pt-6` or `pt-8`) so no headings or dates sit under the header.
4. **No Placeholders or Foreign Stock Imagery:** Image panels must reference local authentic assets in `/public/images/`.
5. **No Data Fabrication:** Display metrics, trends, and risk alerts only when backed by database models and real queries.
