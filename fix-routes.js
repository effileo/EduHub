const fs = require('fs');
const path = require('path');

const routesDir = path.join(__dirname, 'backend', 'src', 'routes');
const filesToStub = [
  'admin.ts', 'ai-assistant.ts', 'assignments.ts', 'debug.ts', 
  'evaluations.ts', 'lecturers.ts', 'notifications.ts', 'office-hours.ts', 
  'peer-reviews.ts', 'resources.ts', 'schedules.ts', 'study-groups.ts', 'threads.ts'
];

const stubContent = `import express from 'express';

const router = express.Router();

// TODO: Migrate logic from Next.js route handler
router.get('/', (req, res) => {
  res.json({ message: 'Not implemented yet' });
});

export default router;
`;

filesToStub.forEach(file => {
  const filePath = path.join(routesDir, file);
  if (fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, stubContent);
    console.log(`Stubbed ${file}`);
  } else {
    console.log(`File not found: ${file}`);
  }
});
