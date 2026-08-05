import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'

export async function getUser() {
  // MOCK USER FOR DEVELOPMENT
  // Bypassing Supabase and Prisma because the remote Supabase project is paused/offline
  
  const mockDbUser = {
    id: 'S-001',
    email: 'student@eduhub.edu',
    name: 'Alex Student',
    role: 'STUDENT',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=student',
    gpa: 4.0
  }

  return { 
    id: mockDbUser.id,
    email: mockDbUser.email,
    user_metadata: { name: mockDbUser.name },
    dbUser: mockDbUser 
  }
}

export async function getUserOrRedirect() {
  const user = await getUser()

  if (!user || !user.dbUser) {
    redirect('/login')
  }

  return user as typeof user & { dbUser: NonNullable<typeof user.dbUser> }
}
