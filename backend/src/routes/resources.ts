import express from 'express';
import path from 'path';
import fs from 'fs';
import { requireAuth, AuthenticatedRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = express.Router();

const uploadsDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// POST /api/resources/upload — handles file uploads (base64 or direct file)
router.post('/upload', async (req: express.Request, res: express.Response): Promise<void> => {
  try {
    const { filename, contentType, base64 } = req.body;
    if (!filename) {
      res.status(400).json({ error: 'Filename is required' });
      return;
    }

    const cleanName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const uniqueName = `${Date.now()}-${cleanName}`;
    const filePath = path.join(uploadsDir, uniqueName);
    const publicUrl = `/uploads/${uniqueName}`;

    if (base64) {
      const base64Data = base64.replace(/^data:.*?;base64,/, '');
      await fs.promises.writeFile(filePath, Buffer.from(base64Data, 'base64'));
      res.json({
        success: true,
        url: publicUrl,
        path: publicUrl,
        filename: uniqueName
      });
      return;
    }

    // Fallback response for signed upload compatibility
    res.json({
      uploadUrl: `/api/resources/upload-file?file=${encodeURIComponent(uniqueName)}`,
      path: publicUrl,
      url: publicUrl
    });
  } catch (error: any) {
    console.error('File upload error:', error);
    res.status(500).json({ error: error.message || 'File upload failed' });
  }
});

// GET /api/resources?courseId=... — list resources for a course
router.get('/', async (req: express.Request, res: express.Response) => {
  const { courseId, week } = req.query;

  try {
    const where: any = {};
    if (courseId) {
      const decodedCourseId = decodeURIComponent(courseId as string).trim();
      where.OR = [
        { courseId: decodedCourseId },
        { course: { id: { equals: decodedCourseId, mode: 'insensitive' } } },
        { course: { name: { equals: decodedCourseId, mode: 'insensitive' } } }
      ];
    }
    if (week && week !== 'null' && week !== 'all') {
      where.week = parseInt(week as string);
    }

    const resources = await prisma.resource.findMany({
      where,
      orderBy: [{ week: 'asc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
      include: {
        uploader: { select: { name: true, role: true } },
        _count: { select: { embeddings: true } },
      },
    });
    res.json(resources);
  } catch (error) {
    console.error('Fetch resources error:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// GET /api/resources/:id — single resource
router.get('/:id', async (req: express.Request, res: express.Response): Promise<void> => {
  const id = req.params.id as string;
  try {
    const resource = await prisma.resource.findUnique({
      where: { id },
      include: {
        uploader: { select: { name: true, role: true } },
      },
    });
    if (!resource) {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    res.json({
      ...resource,
      downloadUrl: resource.fileUrl
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// POST /api/resources — upload a resource (lecturer/admin)
router.post('/', async (req: AuthenticatedRequest, res: express.Response): Promise<void> => {
  const { courseId, title, fileUrl, fileType, week, sortOrder, uploaderId } = req.body;

  if (!courseId || !title || !fileUrl) {
    res.status(400).json({ error: 'courseId, title, and fileUrl are required' });
    return;
  }

  try {
    // Resolve valid course
    const cleanCourseId = decodeURIComponent(courseId).trim();
    const course = await prisma.course.findFirst({
      where: {
        OR: [
          { id: cleanCourseId },
          { id: { equals: cleanCourseId, mode: 'insensitive' } },
          { name: { equals: cleanCourseId, mode: 'insensitive' } }
        ]
      },
      include: {
        enrollments: {
          where: { role: 'LECTURER' },
          include: { user: true }
        }
      }
    });

    if (!course) {
      res.status(404).json({ error: `Course "${courseId}" not found` });
      return;
    }

    // Resolve uploader ID
    const lecturerEnrollment = course.enrollments[0];
    let resolvedUploaderId = req.dbUser?.id || uploaderId || lecturerEnrollment?.userId;
    if (!resolvedUploaderId) {
      const anyLecturer = await prisma.user.findFirst({ where: { role: 'LECTURER' } });
      resolvedUploaderId = anyLecturer?.id;
    }

    if (!resolvedUploaderId) {
      res.status(400).json({ error: 'Valid lecturer/uploader required' });
      return;
    }

    // Check if a previous version exists
    const existing = await prisma.resource.findFirst({
      where: { courseId: course.id, title },
      orderBy: { version: 'desc' },
    });

    const resource = await prisma.resource.create({
      data: {
        courseId: course.id,
        uploaderId: resolvedUploaderId,
        title: title.trim(),
        fileUrl: fileUrl.trim(),
        fileType: fileType || 'application/pdf',
        week: week !== null && week !== undefined && week !== 'null' ? parseInt(week.toString()) : null,
        sortOrder: sortOrder ? parseInt(sortOrder.toString()) : 0,
        version: existing ? existing.version + 1 : 1,
      },
      include: { uploader: { select: { name: true, role: true } } },
    });

    // Notify enrolled students about new course material
    try {
      const enrolledStudents = await prisma.enrollment.findMany({
        where: { courseId: course.id, role: 'STUDENT' },
        select: { userId: true },
      });
      if (enrolledStudents.length > 0) {
        await prisma.notification.createMany({
          data: enrolledStudents.map(s => ({
            userId: s.userId,
            type: 'ANNOUNCEMENT',
            title: `New Material: ${course.id}`,
            body: `"${title.trim()}" has been posted in course materials.`,
            link: `/courses/${encodeURIComponent(course.id)}/resources`,
          })),
        });
      }
    } catch (notifErr) {
      console.warn('Failed to send resource upload notifications:', notifErr);
    }

    res.status(201).json(resource);
  } catch (error: any) {
    console.error('Resource creation error:', error);
    res.status(500).json({ error: error.message || 'Database error' });
  }
});

// PATCH /api/resources/:id — update metadata
router.patch('/:id', async (req: express.Request, res: express.Response): Promise<void> => {
  const id = req.params.id as string;
  const { title, week, sortOrder, fileUrl, fileType } = req.body;

  try {
    const resource = await prisma.resource.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(week !== undefined && { week: week === null ? null : parseInt(week) }),
        ...(sortOrder !== undefined && { sortOrder: parseInt(sortOrder) }),
        ...(fileUrl !== undefined && { fileUrl }),
        ...(fileType !== undefined && { fileType }),
      },
    });
    res.json(resource);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// DELETE /api/resources/:id or DELETE /api/resources?id=... — remove resource
const handleDeleteResource = async (req: express.Request, res: express.Response): Promise<void> => {
  const id = (req.params.id || req.query.id) as string;
  if (!id) {
    res.status(400).json({ error: 'Resource id is required' });
    return;
  }

  try {
    await prisma.resourceEmbedding.deleteMany({ where: { resourceId: id } });
    await prisma.resource.delete({ where: { id } });
    res.json({ success: true, message: 'Resource deleted successfully' });
  } catch (error) {
    console.error('Delete resource error:', error);
    res.status(500).json({ error: 'Database error' });
  }
};

router.delete('/:id', handleDeleteResource);
router.delete('/', handleDeleteResource);

export default router;
