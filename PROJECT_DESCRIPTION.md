# ARCH (EduHub) — Functional & Product Description

---

## 1. Project Overview & Vision

**ARCH (EduHub)** is an academic management and engagement platform designed for modern universities, colleges, and coaching academies.

### The Problem It Solves

Traditional educational software and standard Learning Management Systems (LMS) act primarily as static document repositories. They fail to solve the real, daily friction points of campus life:

- **Attendance Fraud & Friction:** Inefficient roll-calls or paper sign-in sheets that waste class time and enable proxy sign-ins.
- **Office Hour Bottlenecks:** Students waiting aimlessly in hallway corridors outside faculty doors without knowing if or when a professor is available.
- **Isolated Learning:** Students struggling alone because they have no friction-free way to discover peers enrolled in the same courses to form study groups.
- **Delayed Academic Interventions:** Students falling behind on attendance or coursework without early warning, only realizing they are in danger when it is too late to recover.
- **Hesitant Student Feedback:** Students refraining from providing honest feedback about courses due to fear of academic retribution.

### The ARCH Solution

ARCH transforms academic operations into a **real-time, collaborative, and proactive experience**:

- Attendance is recorded instantly via time-expiring numeric codes and QR check-ins, with an automated risk engine warning students before they fall below required thresholds.
- Office hours operate on a virtual, transparent queue system where students join remotely, state their question, and wait comfortably until summoned.
- Course-specific study pods and peer review systems foster community and peer-to-peer accountability.
- Course evaluations are cryptographically decoupled from student identities, giving faculty candid feedback to elevate teaching quality.

---

## 2. Platform User Roles

The platform is organized around three distinct user roles, each equipped with dedicated dashboards, permissions, and toolkits:

```
                  +----------------------------------------------+
                  |                 ARCH PLATFORM                |
                  +----------------------------------------------+
                                  /       |       \
                                 /        |        \
                                v         v         v
                      +-----------+ +-----------+ +-----------+
                      |  STUDENT  | | LECTURER  | |   ADMIN   |
                      +-----------+ +-----------+ +-----------+
```

1. **Student:** The academic learner engaged in lectures, labs, coursework, study pods, and faculty consultations.
2. **Lecturer / Faculty:** The educator who conducts lab sessions, evaluates student performance, hosts office hours, and manages course content.
3. **Administrator:** The institution manager overseeing user accounts, department structures, course catalogs, and compliance audit logs.

---

## 3. Comprehensive Feature Breakdown by Role

### 🎓 1. Student Features

| Feature Module                    | Description & Capabilities                                                                                                                                                                                                                                                                                                               |
| :-------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Command Center (Home)**         | Displays a personalized morning greeting with live academic vitals: current GPA, overall attendance rate, and count of active study groups. Highlights urgent announcements and upcoming deadlines.                                                                                                                                      |
| **Lab Attendance & Risk Engine**  | Students can check in to active lab or lecture sessions by entering a 4-digit code provided in class or scanning a dynamic QR code. A visual attendance breakdown and circular gauge displays per-course attendance. An **Attendance Risk Banner** automatically flags courses where attendance drops below the mandatory 75% threshold. |
| **Virtual Office Hours Queue**    | Displays a live roster of available faculty members and their online status. Students can select an instructor, enter their question or discussion topic, and join a live virtual queue. The interface shows their real-time position (e.g., `#2 in line`) so they can prepare while waiting.                                            |
| **Assignment & Deadline Tracker** | A consolidated calendar and list of upcoming deadlines across all enrolled courses. Assignments are color-coded by course and categorized by urgency (e.g., `"Tomorrow"` vs future dates) with direct submission links.                                                                                                                  |
| **Peer Review System**            | Facilitates collaborative learning by assigning students anonymized submissions from their peers. Students review work according to a structured rubric, provide ratings and constructive feedback, and receive evaluations on their own submissions.                                                                                    |
| **Study Groups & Pods**           | A discovery hub for finding or creating peer study groups within specific modules. Displays active members, course tags, shared study resources, and an embedded group discussion board.                                                                                                                                                 |
| **Course Discussions & Q&A**      | A forum for asking questions, discussing lecture topics with peers, and receiving verified answers from professors and teaching assistants.                                                                                                                                                                                              |
| **Grades & Academic Progress**    | Detailed transcript breakdown of grades across quizzes, assignments, and exams, including GPA calculation and trend indicators.                                                                                                                                                                                                          |
| **Course Resources & Materials**  | Centralized access to lecture slides, lab manuals, code templates, reading lists, and syllabi uploaded by instructors.                                                                                                                                                                                                                   |
| **Anonymous Course Evaluations**  | Allows students to submit star ratings and qualitative comments about course delivery and instructor effectiveness. Guarantees 100% student anonymity to encourage honest feedback.                                                                                                                                                      |
| **AI Academic Assistant**         | An integrated conversational AI tutor that students can consult 24/7 for concept clarifications, study guides, and problem-solving assistance.                                                                                                                                                                                           |
| **Interactive Timetable**         | A weekly calendar schedule showing class times, lab sessions, and classroom/hall locations.                                                                                                                                                                                                                                              |

---

### 👨‍🏫 2. Lecturer / Faculty Features

| Feature Module                         | Description & Capabilities                                                                                                                                                                                                                                                                 |
| :------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Lecturer Command Center**            | A management dashboard displaying high-priority indicators: active lab sessions, count of students waiting in the office hours queue, pending assignments awaiting grading, average student evaluation rating, and active courses.                                                         |
| **Lab Session Dispatcher**             | Instructors can launch a new lab attendance session with a single click. The system generates a unique 4-digit access code and dynamic QR code with an expiration timer (e.g., 15 minutes) to prevent code sharing outside class. Displays real-time attendee counts and check-in rosters. |
| **Office Hours Queue Management**      | An interactive intake interface for virtual and in-person consultations. Instructors can open their queue, view incoming student inquiries with their topics, admit students one-by-one into consultation, and mark sessions as completed.                                                 |
| **Assignment Manager & Gradebook**     | Instructors can publish coursework specifications, set submission deadlines, and review student file uploads. Provides an inline grading workflow with score entry and direct student feedback.                                                                                            |
| **Evaluation Insights & Analytics**    | Visualizes aggregated student evaluation scores, course satisfaction averages, and candid textual comments. Helps faculty identify areas of pedagogical strength and topics needing revision.                                                                                              |
| **Course Discussions & Announcements** | Instructors can broadcast urgent course-wide announcements (e.g., room changes, deadline extensions), pin important discussion threads, and resolve student queries.                                                                                                                       |
| **Course Content Management**          | Upload and organize lecture slide decks, lab sheets, datasets, and reading materials for enrolled students.                                                                                                                                                                                |
| **Teaching Timetable**                 | Visual schedule of assigned teaching hours, office hour slots, and exam proctoring sessions.                                                                                                                                                                                               |

---

### 🛡️ 3. Administrator Features

| Feature Module                       | Description & Capabilities                                                                                                                                                                                                 |
| :----------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Institutional Overview**           | High-level executive statistics tracking university activity: total registered students, active faculty, total courses offered, active enrollments, and aggregate submission volumes.                                      |
| **User Directory & Account Control** | Centralized administrative management of all user accounts across the institution. Admins can search, provision new accounts, assign roles (`STUDENT`, `LECTURER`, `ADMIN`), and deactivate compromised or departed users. |
| **Department & Course Management**   | Configure university departments (e.g., Computer Science, Mathematics, Medicine), create and edit courses, set course prerequisites, and assign lead instructors.                                                          |
| **System Audit Logs**                | Comprehensive security and operational audit trail logging key system events (user authentications, role modifications, session creations, and data modifications) with timestamps and user identification.                |

---

## 4. Key Interactive Workflows (How the Platform Operates)

### Workflow A: Dynamic Lab Attendance Verification

```
[Lecturer Starts Session]
           │
           ▼
[Generates 4-Digit Code & QR with Expiration Timer]
           │
           ▼
[Student Enters Code or Scans QR in Class]
           │
           ▼
[System Verifies Timestamp & Active Session]
           │
           ├─► [Attendance Marked Present Instantly]
           │
           ▼
[Background Risk Engine Computes Percentage]
           │
           ▼
[If Attendance < 75%: Automated "Attendance Risk" Warning Displayed]
```

---

### Workflow B: Smart Office Hours Consultation

```
[Lecturer Sets Status to "Available" & Opens Queue]
           │
           ▼
[Student Browses Available Faculty & Enters Topic]
           │
           ▼
[Student Assigned Live Queue Position (#1, #2, etc.)]
           │
           ▼
[Lecturer Clicks "Admit Next" -> Session Begins]
           │
           ▼
[Lecturer Concludes Session -> Next Student Advanced Automatically]
```

---

### Workflow C: Peer Review & Collaborative Learning

```
[Student Submits Assignment Before Deadline]
           │
           ▼
[Submission Anonymized & Distributed to Assigned Peers]
           │
           ▼
[Peers Evaluate Submission Against Structured Rubrics]
           │
           ▼
[Feedback & Peer Scores Collated for Lecturer Review]
           │
           ▼
[Final Evaluated Grade & Actionable Peer Comments Released to Student]
```

---

### Workflow D: Anonymous Course Evaluation

```
[Semester / Module Milestone Reached]
           │
           ▼
[Student Submits Anonymous Star Ratings & Feedback]
           │
           ▼
[Identity Decoupled to Prevent Bias or Retribution]
           │
           ▼
[Aggregated Sentiment & Average Ratings Displayed in Faculty Dashboard]
```

---

## 5. Summary Table: Feature Matrix by Role

| Platform Feature                            | Student | Lecturer | Administrator |
| :------------------------------------------ | :-----: | :------: | :-----------: |
| Personalized Academic Dashboard             |   ✅    |    ✅    |      ✅       |
| Check-in via Session Code / QR              |   ✅    |    ❌    |      ❌       |
| Create & Dispatch Lab Attendance Sessions   |   ❌    |    ✅    |      ❌       |
| Attendance Risk Analytics (< 75% Alert)     |   ✅    |    ✅    |      ❌       |
| Join Office Hours Queue                     |   ✅    |    ❌    |      ❌       |
| Manage & Admit Office Hours Queue           |   ❌    |    ✅    |      ❌       |
| View Course Timetable                       |   ✅    |    ✅    |      ❌       |
| Submit Coursework & Assignments             |   ✅    |    ❌    |      ❌       |
| Grade Submissions & Publish Feedback        |   ❌    |    ✅    |      ❌       |
| Peer Review Distribution & Rubric Scoring   |   ✅    |    ✅    |      ❌       |
| Create & Join Peer Study Groups             |   ✅    |    ❌    |      ❌       |
| Threaded Course Discussions & Announcements |   ✅    |    ✅    |      ❌       |
| Download Course Resources & Slides          |   ✅    |    ✅    |      ❌       |
| Upload & Organize Course Resources          |   ❌    |    ✅    |      ❌       |
| Submit Anonymous Course Evaluations         |   ✅    |    ❌    |      ❌       |
| View Aggregated Evaluation Metrics          |   ❌    |    ✅    |      ✅       |
| AI Academic Assistant                       |   ✅    |    ❌    |      ❌       |
| User Provisioning & Role Modification       |   ❌    |    ❌    |      ✅       |
| Department & Course Configuration           |   ❌    |    ❌    |      ✅       |
| System Audit Trail & Security Logs          |   ❌    |    ❌    |      ✅       |
