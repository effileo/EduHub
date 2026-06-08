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

async function getOrCreateAndSyncAuthUser(email: string, name: string, role: 'STUDENT' | 'LECTURER' | 'ADMIN') {
  const { data: { users }, error: listError } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
  if (listError) {
    throw new Error(`Failed to list users: ${listError.message}`);
  }

  const existing = users.find(u => u.email?.toLowerCase() === email.toLowerCase());

  if (existing) {
    // Reset password and user metadata to guarantee login works
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(existing.id, {
      password: DEFAULT_PASSWORD,
      user_metadata: { name, role },
      email_confirm: true,
    });
    if (updateError) {
      console.warn(`Warning updating ${email}:`, updateError.message);
    }
    return existing.id;
  }

  // Create new user in Supabase Auth
  const { data: created, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password: DEFAULT_PASSWORD,
    email_confirm: true,
    user_metadata: { name, role },
  });

  if (createError) {
    throw new Error(`Failed to create auth user ${email}: ${createError.message}`);
  }

  return created.user.id;
}

async function main() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('🌱 CLEAN 3-USER SEED FOR REAL END-TO-END TESTING');
  console.log('═══════════════════════════════════════════════════════════');

  // 1. Wipe all operational tables (clean slate for manual testing)
  console.log('\n🧹 Clearing all courses, assignments, submissions, resources, and attendance...');
  await prisma.auditLog.deleteMany().catch(() => {});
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

  const TARGET_EMAILS = [
    'admin@eduhub.edu',
    'dr.selam@eduhub.edu',
    'student@eduhub.edu'
  ];

  // Remove any mock users in Prisma that are NOT in TARGET_EMAILS
  await prisma.user.deleteMany({
    where: {
      email: {
        notIn: TARGET_EMAILS
      }
    }
  }).catch(() => {});

  // 2. Provision Admin Account
  console.log('\n👑 Provisioning Admin Persona...');
  const adminId = await getOrCreateAndSyncAuthUser('admin@eduhub.edu', 'Root Administrator', 'ADMIN');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@eduhub.edu' },
    update: { id: adminId, name: 'Root Administrator', role: 'ADMIN' },
    create: {
      id: adminId,
      email: 'admin@eduhub.edu',
      name: 'Root Administrator',
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    },
  });
  console.log(`   ✓ Admin: ${admin.email} (ID: ${admin.id})`);

  // 3. Provision Lecturer Account
  console.log('\n👨‍🏫 Provisioning Lecturer Persona...');
  const lecturerId = await getOrCreateAndSyncAuthUser('dr.selam@eduhub.edu', 'Dr. Selam Tesfaye', 'LECTURER');
  const lecturer = await prisma.user.upsert({
    where: { email: 'dr.selam@eduhub.edu' },
    update: { id: lecturerId, name: 'Dr. Selam Tesfaye', role: 'LECTURER' },
    create: {
      id: lecturerId,
      email: 'dr.selam@eduhub.edu',
      name: 'Dr. Selam Tesfaye',
      role: 'LECTURER',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    },
  });
  console.log(`   ✓ Lecturer: ${lecturer.email} (ID: ${lecturer.id})`);

  // 4. Provision Student Account
  console.log('\n🎓 Provisioning Student Persona...');
  const studentId = await getOrCreateAndSyncAuthUser('student@eduhub.edu', 'Alex Morgan', 'STUDENT');
  const student = await prisma.user.upsert({
    where: { email: 'student@eduhub.edu' },
    update: { id: studentId, name: 'Alex Morgan', role: 'STUDENT' },
    create: {
      id: studentId,
      email: 'student@eduhub.edu',
      name: 'Alex Morgan',
      role: 'STUDENT',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
    },
  });
  console.log(`   ✓ Student: ${student.email} (ID: ${student.id})`);

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('🎉 SEED COMPLETED: CLEAN SLATE WITH 3 USERS ONLY');
  console.log('👑 Admin:    admin@eduhub.edu    / Password123!');
  console.log('👨‍🏫 Lecturer: dr.selam@eduhub.edu / Password123!');
  console.log('🎓 Student:  student@eduhub.edu  / Password123!');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('✨ All courses, files, and assignments are clear.');
  console.log('✨ You can now create your own real courses and files!');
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
