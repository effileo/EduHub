// Bypassing real Prisma client because the Supabase database is offline
const mockPrisma = new Proxy({}, {
  get: (target, model: string | symbol) => {
    if (typeof model === 'symbol') return undefined;
    if (model === 'then') return undefined;
    return new Proxy({}, {
      get: (target, method: string | symbol) => {
        if (typeof method === 'symbol') return undefined;
        if (method === 'then') return undefined;
        return async (...args: any[]) => {
          if (method === 'findMany') {
            if (model === 'user') return [
              { id: 'L-001', name: 'Dr. Alan Turing', role: 'LECTURER', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lecturer' }
            ];
            if (model === 'enrollment') return [
              { id: '1', courseId: 'CS400', userId: 'S-001', course: { id: 'CS400', name: 'Software Engineering', _count: { threads: 12 } } }
            ];
            if (model === 'assignment') return [
              { id: '1', courseId: 'CS400', title: 'Sprint 3', dueDate: new Date(Date.now() + 86400000) }
            ];
            if (model === 'labSession') return [];
            if (model === 'attendance') return [];
            if (model === 'studyGroup') return [];
            return [];
          }
          if (method === 'findFirst' || method === 'findUnique') {
            if (model === 'user') return { id: 'S-001', name: 'Alex Student', role: 'STUDENT', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=student' };
            return null;
          }
          if (method === 'count') return 0;
          return {};
        }
      }
    });
  }
})

const prisma = mockPrisma as any;
export default prisma;


