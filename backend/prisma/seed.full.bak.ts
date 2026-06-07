import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('❌ DATABASE_URL is missing!');
  process.exit(1);
}

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ SUPABASE_URL or SUPABASE_SECRET_KEY is missing for admin seed!');
  process.exit(1);
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
const supabaseAdmin = createClient(supabaseUrl, supabaseKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const DEFAULT_PASSWORD = process.env.SEED_DEFAULT_PASSWORD || 'Password123!';

let cachedAuthUsers: any[] | null = null;

async function getOrCreateAuthUser(email: string, name: string, role: 'STUDENT' | 'LECTURER' | 'ADMIN') {
  if (!cachedAuthUsers) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
    if (error) {
      throw new Error(`Failed to list users: ${error.message}`);
    }
    cachedAuthUsers = data?.users || [];
  }
  const existing = cachedAuthUsers.find(u => u.email?.toLowerCase() === email.toLowerCase());
  if (existing) {
    return existing.id;
  }

  // Create user
  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: DEFAULT_PASSWORD,
    email_confirm: true,
    user_metadata: { name, role },
  });

  if (createError) {
    throw new Error(`Failed to create auth user ${email}: ${createError.message}`);
  }

  cachedAuthUsers.push(created.user);
  return created.user.id;
}

async function main() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('🌱 QELEM COMPREHENSIVE IDEMPOTENT DATABASE SEEDING');
  console.log('═══════════════════════════════════════════════════════════');

  // Verify DB Host
  try {
    const u = new URL(connectionString!);
    console.log(`📡 Target DB Host: ${u.host} (${u.pathname})`);
  } catch {
    console.log(`📡 Target DB: ${connectionString!.split('@')[1] || 'remote'}`);
  }
  console.log(`🔐 Supabase Project: ${supabaseUrl}`);

  // 1. Clean operational records created by seed/tests without touching real user accounts
  console.log('\n🧹 Cleaning operational tables (preserving user accounts)...');
  await prisma.auditLog.deleteMany({ where: { actor: { email: { contains: 'qelem' } } } }).catch(() => {});
  await prisma.auditLog.deleteMany({ where: { actor: { email: { in: ['student@eduhub.edu', 'dr.selam@eduhub.edu', 'admin@eduhub.edu', 'arch_alex@example.com'] } } } }).catch(() => {});
  await prisma.reply.deleteMany().catch(() => {});
  await prisma.peerReview.deleteMany().catch(() => {});
  await prisma.peerReviewAssignment.deleteMany().catch(() => {});
  await prisma.submission.deleteMany().catch(() => {});
  await prisma.assignment.deleteMany().catch(() => {});
  await prisma.thread.deleteMany().catch(() => {});
  await prisma.resourceEmbedding.deleteMany().catch(() => {});
  await prisma.resource.deleteMany().catch(() => {});
  await prisma.courseSchedule.deleteMany().catch(() => {});
  await prisma.officeHourQueue.deleteMany().catch(() => {});
  await prisma.attendance.deleteMany().catch(() => {});
  await prisma.labSession.deleteMany().catch(() => {});
  await prisma.evaluation.deleteMany().catch(() => {});
  await prisma.message.deleteMany().catch(() => {});
  await prisma.studyGroupMember.deleteMany().catch(() => {});
  await prisma.studyGroup.deleteMany().catch(() => {});
  await prisma.enrollment.deleteMany().catch(() => {});
  await prisma.course.deleteMany().catch(() => {});
  await prisma.department.deleteMany().catch(() => {});

  // 2. Provision Admin Account
  console.log('\n👑 Provisioning Admin Persona...');
  const adminAuthId = await getOrCreateAuthUser('admin@eduhub.edu', 'Root Administrator', 'ADMIN');
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@eduhub.edu' },
    update: { id: adminAuthId, name: 'Root Administrator', role: 'ADMIN' },
    create: {
      id: adminAuthId,
      email: 'admin@eduhub.edu',
      name: 'Root Administrator',
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    },
  });
  console.log(`   ✓ Admin: ${adminUser.email} (ID: ${adminUser.id})`);

  // 3. Provision Departments
  console.log('\n🏛️ Provisioning Academic Departments...');
  const depCS = await prisma.department.upsert({
    where: { id: 'DEP-CS' },
    update: { name: 'Computer Science', adminId: adminUser.id },
    create: { id: 'DEP-CS', name: 'Computer Science', institutionId: 'INST-AAU', adminId: adminUser.id }
  });
  const depSE = await prisma.department.upsert({
    where: { id: 'DEP-SE' },
    update: { name: 'Software Engineering', adminId: adminUser.id },
    create: { id: 'DEP-SE', name: 'Software Engineering', institutionId: 'INST-AAU', adminId: adminUser.id }
  });
  const depMath = await prisma.department.upsert({
    where: { id: 'DEP-MATH' },
    update: { name: 'Mathematics & Statistics', adminId: adminUser.id },
    create: { id: 'DEP-MATH', name: 'Mathematics & Statistics', institutionId: 'INST-AAU', adminId: adminUser.id }
  });
  console.log('   ✓ Departments: Computer Science, Software Engineering, Mathematics');

  // 4. Provision Lecturers (Dr. Selam + 4 realistic Ethiopian lecturers)
  console.log('\n👨‍🏫 Provisioning Faculty / Lecturers...');
  const lecturerDefs = [
    { email: 'dr.selam@eduhub.edu', name: 'Dr. Selam Tesfaye', dept: depCS.id },
    { email: 'prof.daniel@eduhub.edu', name: 'Prof. Daniel Mekonnen', dept: depMath.id },
    { email: 'dr.hana@eduhub.edu', name: 'Dr. Hana Girma', dept: depSE.id },
    { email: 'dr.teddy@test.qelem.local', name: 'Dr. Tewodros Kassahun', dept: depCS.id },
    { email: 'prof.aster@test.qelem.local', name: 'Prof. Aster Aweke', dept: depSE.id },
  ];

  const lecturers: any[] = [];
  for (const lDef of lecturerDefs) {
    const authId = await getOrCreateAuthUser(lDef.email, lDef.name, 'LECTURER');
    const u = await prisma.user.upsert({
      where: { email: lDef.email },
      update: { id: authId, name: lDef.name, role: 'LECTURER' },
      create: {
        id: authId,
        email: lDef.email,
        name: lDef.name,
        role: 'LECTURER',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
      },
    });
    lecturers.push(u);
    console.log(`   ✓ Lecturer: ${u.name} (${u.email})`);
  }

  // 5. Provision Students (Alex Morgan + 25 Ethiopian Students)
  console.log('\n🎓 Provisioning Students (26 total)...');
  const studentDefs = [
    { email: 'student@eduhub.edu', name: 'Alex Morgan' },
    { email: 'arch_alex@example.com', name: 'Alex Morgan' },
    { email: 'abebe.b@test.qelem.local', name: 'Abebe Bikila' }, // Perfect attendance student
    { email: 'almaz.a@test.qelem.local', name: 'Almaz Ayana' },
    { email: 'bekele.d@test.qelem.local', name: 'Bekele Debele' },
    { email: 'chaltu.t@test.qelem.local', name: 'Chaltu Tolosa' },
    { email: 'dawit.k@test.qelem.local', name: 'Dawit Kebede' },
    { email: 'eyerusalem.t@test.qelem.local', name: 'Eyerusalem Tadesse' },
    { email: 'fikadu.h@test.qelem.local', name: 'Fikadu Haile' },
    { email: 'genet.a@test.qelem.local', name: 'Genet Assefa' },
    { email: 'haile.g@test.qelem.local', name: 'Haile Gebrselassie' },
    { email: 'hiwot.m@test.qelem.local', name: 'Hiwot Mengistu' },
    { email: 'kalkidan.f@test.qelem.local', name: 'Kalkidan Fikre' },
    { email: 'lemma.m@test.qelem.local', name: 'Lemma Megersa' },
    { email: 'meron.g@test.qelem.local', name: 'Meron Getachew' },
    { email: 'natnael.b@test.qelem.local', name: 'Natnael Berhane' },
    { email: 'rahel.d@test.qelem.local', name: 'Rahel Daniel' },
    { email: 'samuel.t@test.qelem.local', name: 'Samuel Tefera' },
    { email: 'sara.y@test.qelem.local', name: 'Sara Yohannes' },
    { email: 'tariku.b@test.qelem.local', name: 'Tariku Bekele' },
    { email: 'tigist.a@test.qelem.local', name: 'Tigist Assefa' },
    { email: 'yared.n@test.qelem.local', name: 'Yared Nuguse' },
    { email: 'yohannes.g@test.qelem.local', name: 'Yohannes Gebremariam' },
    { email: 'zeineba.y@test.qelem.local', name: 'Zeineba Yimer' },
    { email: 'biruk.w@test.qelem.local', name: 'Biruk Worku' },
    { email: 'desta.d@test.qelem.local', name: 'Desta Dagne' },
    { email: 'meseret.d@test.qelem.local', name: 'Meseret Defar' },
  ];

  const students: any[] = [];
  for (const sDef of studentDefs) {
    const authId = await getOrCreateAuthUser(sDef.email, sDef.name, 'STUDENT');
    const u = await prisma.user.upsert({
      where: { email: sDef.email },
      update: { id: authId, name: sDef.name, role: 'STUDENT', gpa: 3.72 },
      create: {
        id: authId,
        email: sDef.email,
        name: sDef.name,
        role: 'STUDENT',
        gpa: 3.72,
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
      },
    });
    students.push(u);
  }
  console.log(`   ✓ Provisioned ${students.length} student accounts.`);

  const alexStudents = students.filter(s => s.name === 'Alex Morgan');
  const abebeStudent = students.find(s => s.email === 'abebe.b@test.qelem.local');

  // 6. Create 9 Academic Courses across 3 Departments
  console.log('\n📚 Provisioning 9 Academic Courses...');
  const courseDefs = [
    { id: 'CS101', name: 'Data Structures & Algorithms', desc: 'Abstract data types, trees, graphs, sorting, and algorithmic complexity.', lecturer: lecturers[0] },
    { id: 'CS301', name: 'Operating Systems', desc: 'Process management, concurrency, virtual memory, scheduling, and file systems.', lecturer: lecturers[3] },
    { id: 'CS204', name: 'Database Systems', desc: 'Relational algebra, normalization, transaction management, indexing, and SQL.', lecturer: lecturers[0] },
    { id: 'CS305', name: 'Computer Networks', desc: 'OSI layers, TCP/IP, routing algorithms, transport protocols, and socket programming.', lecturer: lecturers[3] },
    { id: 'SE201', name: 'Software Architecture', desc: 'Design patterns, component-based design, microservices, and architectural styles.', lecturer: lecturers[2] },
    { id: 'SE302', name: 'Web Application Engineering', desc: 'Full-stack engineering, reactive UI, state management, RESTful APIs, and security.', lecturer: lecturers[4] },
    { id: 'MATH205', name: 'Linear Algebra', desc: 'Vector spaces, linear maps, eigenvalues, orthogonality, and matrix decompositions.', lecturer: lecturers[1] },
    { id: 'MATH101', name: 'Calculus & Analytical Geometry', desc: 'Differential and integral calculus, series convergence, and applications.', lecturer: lecturers[1] },
    { id: 'ENG102', name: 'Technical Report Writing', desc: 'Formal engineering documentation, research proposals, specification synthesis.', lecturer: lecturers[2] },
  ];

  const courses: any[] = [];
  for (const cDef of courseDefs) {
    const c = await prisma.course.create({
      data: {
        id: cDef.id,
        name: cDef.name,
        description: cDef.desc,
      }
    });
    courses.push(c);

    // Enroll the course lecturer
    await prisma.enrollment.create({
      data: {
        userId: cDef.lecturer.id,
        courseId: c.id,
        role: 'LECTURER',
      }
    });
  }
  console.log(`   ✓ Created ${courses.length} courses with assigned faculty.`);

  // 7. Enroll Students in Courses
  console.log('\n📝 Enrolling Students in Courses...');
  for (const student of students) {
    // Alex Morgan enrolled in CS101, CS301, MATH205, ENG102
    if (student.name === 'Alex Morgan') {
      const targetCourses = ['CS101', 'CS301', 'MATH205', 'ENG102'];
      for (const cId of targetCourses) {
        await prisma.enrollment.create({
          data: { userId: student.id, courseId: cId, role: 'STUDENT' }
        });
      }
    } else {
      // Enroll each student in 4 to 6 courses
      const studentCourses = courses.slice(0, 5);
      for (const c of studentCourses) {
        await prisma.enrollment.create({
          data: { userId: student.id, courseId: c.id, role: 'STUDENT' }
        });
      }
    }
  }
  console.log('   ✓ Student enrollments completed.');

  // 8. 6-8 Weeks Attendance History & Deliberate Spread
  console.log('\n⏱️ Generating 8 Weeks of Historical Lab Sessions & Attendance...');
  // Requirement:
  // - Spread: most students above 75%
  // - Alex Morgan: below 75% in Operating Systems (CS301) and exactly at the edge (75%) in Linear Algebra (MATH205)
  // - Abebe Bikila: perfect attendance (100%)
  const TOTAL_WEEKS = 8;
  const SESSIONS_PER_COURSE = 12;

  // Active Live Session for CS301 (Operating Systems) with 4-digit code '4912'
  const activeSession = await prisma.labSession.create({
    data: {
      courseId: 'CS301',
      code: '4912',
      active: true,
      expiresAt: new Date(Date.now() + 90 * 60 * 1000), // 90 mins active
      lecturerId: lecturers[3].id,
      lateThreshold: 15,
      createdAt: new Date(),
    }
  });
  console.log(`   ✓ Created active lab session for CS301 with code 4912`);

  // Historical sessions for each course
  const attendancesToInsert: Array<{
    studentId: string;
    labSessionId: string;
    status: 'PRESENT' | 'LATE';
    createdAt: Date;
  }> = [];

  let sessionCodeCounter = 5000;

  for (const c of courses) {
    const courseLecturer = courseDefs.find(cd => cd.id === c.id)!.lecturer;
    const enrolledStudents = await prisma.enrollment.findMany({
      where: { courseId: c.id, role: 'STUDENT' },
      select: { userId: true },
    });

    for (let sessionIdx = 1; sessionIdx <= SESSIONS_PER_COURSE; sessionIdx++) {
      const daysAgo = (SESSIONS_PER_COURSE - sessionIdx + 1) * 4;
      const sessionDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
      const code = String(sessionCodeCounter++);

      const session = await prisma.labSession.create({
        data: {
          courseId: c.id,
          code,
          active: false,
          expiresAt: new Date(sessionDate.getTime() + 90 * 60 * 1000),
          lecturerId: courseLecturer.id,
          lateThreshold: 15,
          createdAt: sessionDate,
        }
      });

      for (const es of enrolledStudents) {
        const isAlex = alexStudents.some(a => a.id === es.userId);
        const isAbebe = es.userId === abebeStudent?.id;

        let shouldAttend = true;

        if (isAbebe) {
          // Abebe: Perfect Attendance (100%)
          shouldAttend = true;
        } else if (isAlex) {
          if (c.id === 'CS301') {
            // CS301: Alex attends 7 out of 12 = 58.3% (< 75% triggers alert card!)
            shouldAttend = sessionIdx <= 7;
          } else if (c.id === 'MATH205') {
            // MATH205: Alex attends exactly 9 out of 12 = 75.0% (edge!)
            shouldAttend = sessionIdx <= 9;
          } else {
            // Other courses: Alex above 75% (11 of 12 = 91.6%)
            shouldAttend = sessionIdx <= 11;
          }
        } else {
          // General student spread: 80% - 95%
          shouldAttend = (sessionIdx % 6 !== 0);
        }

        if (shouldAttend) {
          const isLate = sessionIdx % 5 === 0;
          attendancesToInsert.push({
            studentId: es.userId,
            labSessionId: session.id,
            status: isLate ? 'LATE' : 'PRESENT',
            createdAt: new Date(sessionDate.getTime() + (isLate ? 20 : 5) * 60 * 1000),
          });
        }
      }
    }
  }

  console.log(`   ⏳ Batch inserting ${attendancesToInsert.length} attendance records...`);
  await prisma.attendance.createMany({
    data: attendancesToInsert,
  });
  console.log('   ✓ Attendance history populated with exact 75% risk spread.');

  // 9. Coursework: Assignments, Submissions, Grades, Peer Reviews
  console.log('\n📑 Provisioning Coursework, Peer Reviews & Rubrics...');
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  tomorrow.setHours(23, 59, 0, 0);
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const pastDeadline = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);

  // Assignment 1: Due Tomorrow in CS301 (Peer Reviewed)
  const osAssignment = await prisma.assignment.create({
    data: {
      courseId: 'CS301',
      lecturerId: lecturers[3].id,
      title: 'OS Lab 4 — Multi-Level Feedback Queue Scheduler',
      description: 'Implement a preemptive MLFQ CPU scheduler simulator in C with aging and priority boosting.',
      dueDate: tomorrow,
      maxScore: 100,
      weight: 15,
      isPeerReviewed: true,
      reviewsRequired: 2,
    }
  });

  // Assignment 2: Due Next Week in MATH205
  const mathAssignment = await prisma.assignment.create({
    data: {
      courseId: 'MATH205',
      lecturerId: lecturers[1].id,
      title: 'Problem Set 6 — Orthogonal Projections',
      description: 'Compute Gram-Schmidt orthogonalization and least squares fit for data matrices.',
      dueDate: nextWeek,
      maxScore: 50,
      weight: 10,
      isPeerReviewed: false,
    }
  });

  // Assignment 3: Graded Past Assignment in CS101 (BST & Red-Black Trees)
  const bstAssignment = await prisma.assignment.create({
    data: {
      courseId: 'CS101',
      lecturerId: lecturers[0].id,
      title: 'Binary Search Tree & Red-Black Tree Implementation',
      description: 'Implement self-balancing BST rotations with logarithmic search and delete guarantees.',
      dueDate: pastDeadline,
      maxScore: 100,
      weight: 20,
      isPeerReviewed: true,
      reviewsRequired: 2,
    }
  });

  // Submissions for bstAssignment
  for (const alex of alexStudents) {
    const sub = await prisma.submission.create({
      data: {
        assignmentId: bstAssignment.id,
        studentId: alex.id,
        fileUrl: 'https://github.com/qelem/alex-bst-submission.zip',
        score: 94,
        feedback: 'Excellent tree rotation logic. All edge cases with double black deletion passed.',
        gradedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        gradedBy: lecturers[0].id,
      }
    });

    // Create PeerReviewAssignment for peers reviewing Alex
    const reviewer1 = students.find(s => s.name === 'Almaz Ayana');
    const reviewer2 = students.find(s => s.name === 'Abebe Bikila');

    if (reviewer1 && reviewer2) {
      const pra1 = await prisma.peerReviewAssignment.create({
        data: {
          submissionId: sub.id,
          reviewerId: reviewer1.id,
          completed: true,
        }
      });
      await prisma.peerReview.create({
        data: {
          assignmentId: pra1.id,
          rubricScores: { 'Clarity of Thought': 5, 'Technical Accuracy': 5, 'Structure & Flow': 4 },
          feedback: 'Code is well-commented and clean. Edge case handling is very thorough.',
        }
      });

      const pra2 = await prisma.peerReviewAssignment.create({
        data: {
          submissionId: sub.id,
          reviewerId: reviewer2.id,
          completed: true,
        }
      });
      await prisma.peerReview.create({
        data: {
          assignmentId: pra2.id,
          rubricScores: { 'Clarity of Thought': 4, 'Technical Accuracy': 5, 'Structure & Flow': 5 },
          feedback: 'Great use of helper methods for tree height calculation.',
        }
      });
    }
  }

  // Alex reviewing a peer's submission for osAssignment
  const peerStudent = students.find(s => s.name === 'Bekele Debele');
  if (peerStudent) {
    const peerSub = await prisma.submission.create({
      data: {
        assignmentId: osAssignment.id,
        studentId: peerStudent.id,
        fileUrl: 'https://github.com/qelem/bekele-mlfq.tar.gz',
      }
    });

    for (const alex of alexStudents) {
      await prisma.peerReviewAssignment.create({
        data: {
          submissionId: peerSub.id,
          reviewerId: alex.id,
          completed: false, // Pending review for Alex in peer review portal
        }
      });
    }
  }
  console.log('   ✓ Assignments, submissions, grades, and peer reviews seeded.');

  // 10. Study Pods and Collaboration
  console.log('\n🤝 Provisioning Study Pods & Discussions...');
  const pod1 = await prisma.studyGroup.create({
    data: {
      courseId: 'CS301',
      title: 'OS Kernel & Scheduling Pod',
      notes: 'Group focusing on scheduling benchmarks and virtual memory labs.',
      tags: ['C++', 'Kernel', 'Scheduling'],
      members: {
        create: [
          ...alexStudents.map(a => ({ userId: a.id })),
          { userId: students[2].id },
          { userId: students[3].id },
        ]
      },
      messages: {
        create: [
          {
            authorId: alexStudents[0].id,
            body: 'Hey team, let us review the round-robin quantum formula before tomorrow lab.',
          },
          {
            authorId: students[2].id,
            body: 'Sounds good! I have finished the scheduler queue simulator tests.',
          }
        ]
      }
    }
  });

  const pod2 = await prisma.studyGroup.create({
    data: {
      courseId: 'CS101',
      title: 'Algorithm Masters',
      notes: 'Weekly problem-solving and graph algorithms review.',
      tags: ['Algorithms', 'Graphs', 'Trees'],
      members: {
        create: [
          ...alexStudents.map(a => ({ userId: a.id })),
          { userId: students[4].id },
        ]
      },
    }
  });
  console.log(`   ✓ Created 2 active study pods with members and chat.`);

  // Discussion Thread with accepted answer & upvotes
  await prisma.thread.create({
    data: {
      courseId: 'CS301',
      authorId: alexStudents[0].id,
      title: 'MLFQ Priority Inversion handling in problem 4',
      body: 'How should lower priority threads release mutex locks when higher priority tasks starve?',
      isPinned: true,
      isResolved: true,
      replies: {
        create: [
          {
            authorId: lecturers[3].id,
            body: 'Use Priority Inheritance Protocol (PIP). Temporarily boost the low priority thread priority to the highest waiter.',
            isAcceptedAnswer: true,
            upvotes: 6,
          }
        ]
      }
    }
  });
  console.log('   ✓ Discussion threads created with verified accepted answers.');

  // 11. Office Hours Schedules & Queue
  console.log('\n🚪 Provisioning Office Hours & Live Queue...');
  for (const alex of alexStudents) {
    await prisma.officeHourQueue.create({
      data: {
        lecturerId: lecturers[0].id,
        studentId: alex.id,
        topic: 'Red-Black tree left-leaning invariant proof',
        status: 'WAITING',
        position: 1,
      }
    });
    await prisma.officeHourQueue.create({
      data: {
        lecturerId: lecturers[1].id,
        studentId: alex.id,
        topic: 'Least squares projection question 3',
        status: 'WAITING',
        position: 2,
      }
    });
  }
  console.log('   ✓ Office hours queues created.');

  // 12. Anonymous Course Evaluations across 5 Dimensions
  console.log('\n⭐ Provisioning Anonymous Course Evaluations...');
  for (const c of courses) {
    await prisma.evaluation.createMany({
      data: [
        {
          courseId: c.id,
          submissionToken: `eval-${c.id}-token-1`,
          contentScore: 5,
          deliveryScore: 5,
          paceScore: 4,
          materialsScore: 5,
          supportScore: 5,
          feedback: 'Exceptional hands-on instruction and lucid lectures.',
          sentiment: 'Positive',
        },
        {
          courseId: c.id,
          submissionToken: `eval-${c.id}-token-2`,
          contentScore: 4,
          deliveryScore: 4,
          paceScore: 4,
          materialsScore: 4,
          supportScore: 5,
          feedback: 'Lab sessions are very helpful for mastering concepts.',
          sentiment: 'Positive',
        }
      ]
    });
  }
  console.log('   ✓ Anonymous 5-dimension evaluations populated.');

  // 13. Course Materials & AI Assistant Embeddings
  console.log('\n📄 Provisioning Course Resources & AI Knowledge Embeddings...');
  for (const c of courses) {
    const lecturer = courseDefs.find(cd => cd.id === c.id)!.lecturer;
    const resource = await prisma.resource.create({
      data: {
        courseId: c.id,
        uploaderId: lecturer.id,
        title: `${c.name} — Comprehensive Syllabus & Core Topics Guide`,
        fileUrl: `https://qelem.edu/materials/${c.id}-syllabus.pdf`,
        fileType: 'pdf',
        week: 1,
        sortOrder: 1,
      }
    });

    const chunkContent = `This is the official syllabus and core course material for ${c.id}: ${c.name}. 
Key topics covered include foundational principles, practical lab exercises, problem sets, and modern Ethiopian engineering applications.
Lab attendance is mandatory with a 75% presence threshold required for exam eligibility.
Office hours are held weekly with digital queuing and live sessions.`;

    await prisma.resourceEmbedding.create({
      data: {
        resourceId: resource.id,
        chunkIndex: 0,
        chunkText: chunkContent,
      }
    });
  }
  console.log('   ✓ Course materials and text embeddings generated.');

  // 14. Real Action Audit Logs
  console.log('\n🛡️ Recording Action Audit Logs...');
  await prisma.auditLog.createMany({
    data: [
      {
        actorId: adminUser.id,
        action: 'COURSE_CATALOG_SYNC',
        targetModel: 'Course',
        targetId: 'CS101',
        payload: { status: 'INITIALIZED', departments: 3 },
      },
      {
        actorId: lecturers[3].id,
        action: 'SESSION_LAUNCHED',
        targetModel: 'LabSession',
        targetId: activeSession.id,
        payload: { code: '4912', course: 'CS301' },
      },
      {
        actorId: adminUser.id,
        action: 'ROLE_VERIFIED',
        targetModel: 'User',
        targetId: adminUser.id,
        payload: { role: 'ADMIN', compliance: 'APPROVED' },
      }
    ]
  });
  console.log('   ✓ Audit logs logged.');

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('🎉 SEED COMPLETED SUCCESSFULLY!');
  console.log('👤 Demo Student Account: student@eduhub.edu / Password123!');
  console.log('👨‍🏫 Demo Lecturer Account: dr.selam@eduhub.edu / Password123!');
  console.log('👑 Demo Admin Account: admin@eduhub.edu / Password123!');
  console.log('═══════════════════════════════════════════════════════════');
}

main()
  .catch((e) => {
    console.error('❌ SEED FAILED:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
