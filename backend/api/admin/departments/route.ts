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
    data: { name, institutionId, adminId: adminId || user.id },
  })

  // Audit log
  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: 'CREATE_DEPARTMENT',
      targetModel: 'Department',
      targetId: department.id,
      payload: { name },
    },
  })

  return NextResponse.json(department)
}

export async function DELETE(request: NextRequest) {
  const user = await getUser()
  if (!user || user.dbUser?.role !== 'ADMIN') {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')

  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  await prisma.department.delete({
    where: { id }
  })

  return NextResponse.json({ success: true })
}
