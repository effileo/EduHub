import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { redirect } from 'next/navigation'

export async function getUser() {
  try {
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      return null
    }

    // Fetch the user's profile from our database
    let dbUser = null
    try {
      dbUser = await prisma.user.findUnique({
        where: { id: user.id }
      })
    } catch (e) {
      // Catch possible UUID / CUID format mismatches
    }

    // Fallback: try by email if id doesn't match
    if (!dbUser && user.email) {
      try {
        dbUser = await prisma.user.findUnique({
          where: { email: user.email }
        })
      } catch (e) {}
    }

    // If user exists in Supabase auth but not in Prisma, auto-provision DB profile
    if (!dbUser && user.email) {
      try {
        const metadataRole = user.user_metadata?.role?.toUpperCase();
        const role = (metadataRole === 'LECTURER' || metadataRole === 'ADMIN') ? metadataRole : 'STUDENT';
