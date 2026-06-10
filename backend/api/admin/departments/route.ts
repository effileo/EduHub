import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const user = await getUser()
  if (!user || user.dbUser?.role !== 'ADMIN') {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  const departments = await prisma.department.findMany({
    orderBy: { name: 'asc' }
  })
  
  // Real dynamic user counts
  const lecturerCount = await prisma.user.count({ where: { role: 'LECTURER' } })
  const studentCount = await prisma.user.count({ where: { role: 'STUDENT' } })

  const departmentsWithCounts = departments.map(d => ({
    ...d,
    lecturerCount,
    studentCount,
  }))

  return NextResponse.json(departmentsWithCounts)
}

export async function POST(request: NextRequest) {
  const user = await getUser()
  if (!user || user.dbUser?.role !== 'ADMIN') {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  const { name, institutionId, adminId } = await request.json()

  const department = await prisma.department.create({
