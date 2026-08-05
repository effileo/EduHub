const mockPrisma = new Proxy({}, {
  get: (target, model) => {
    if (typeof model === 'symbol') return undefined;
    if (model === 'then') return undefined;
    return new Proxy({}, {
      get: (target, method) => {
        if (typeof method === 'symbol') return undefined;
        if (method === 'then') return undefined;
        return async (...args) => {
          if (method === 'findMany') {
            if (model === 'user') return [{ id: 'L-001' }];
            return [];
          }
          if (method === 'findFirst' || method === 'findUnique') {
            return null;
          }
          if (method === 'count') return 0;
          return {};
        }
      }
    });
  }
});

async function main() {
  console.log('Testing prisma.enrollment.findMany...');
  const res = await mockPrisma.enrollment.findMany();
  console.log('Result:', res);
  
  console.log('Testing React serialize...');
  JSON.stringify(mockPrisma.enrollment);
}

main().catch(console.error);
