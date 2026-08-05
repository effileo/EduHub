const fs = require('fs');
const path = require('path');

const apiDir = path.join(__dirname, '../../src/app/api');
const routesDir = path.join(__dirname, '../src/routes');

if (!fs.existsSync(routesDir)) {
  fs.mkdirSync(routesDir, { recursive: true });
}

function traverseAndGenerate(dir, routePrefix = '') {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      traverseAndGenerate(fullPath, `${routePrefix}/${entry.name}`);
    } else if (entry.name === 'route.ts') {
      const expressRoutePath = routePrefix.replace(/\[(.*?)\]/g, ':$1'); // convert [id] to :id
      const moduleName = routePrefix.split('/')[1] || 'index';
      const outputFilePath = path.join(routesDir, `${moduleName}.ts`);
      
      let existingContent = '';
      if (fs.existsSync(outputFilePath)) {
        existingContent = fs.readFileSync(outputFilePath, 'utf8');
      } else {
        existingContent = `import express from 'express';\nimport { requireAuth } from '../middleware/auth';\nimport prisma from '../lib/prisma';\n\nconst router = express.Router();\n\n`;
      }

      // We just append a comment about the route to let the AI fill it in later, or generate a stub.
      const stub = `// TODO: Migrate ${expressRoutePath} from Next.js\n// See: ${fullPath}\n\n`;
      
      if (!existingContent.includes(stub)) {
        fs.writeFileSync(outputFilePath, existingContent + stub);
      }
    }
  }
}

traverseAndGenerate(apiDir);

// Generate server.ts imports
const routeFiles = fs.readdirSync(routesDir);
let serverImports = `import express from 'express';\nimport cors from 'cors';\nimport dotenv from 'dotenv';\n\n`;
let serverRoutes = `\nconst app = express();\nconst port = process.env.PORT || 5000;\n\napp.use(cors());\napp.use(express.json());\n\n`;

for (const file of routeFiles) {
  if (file.endsWith('.ts')) {
    const name = file.replace('.ts', '');
    serverImports += `import ${name}Routes from './routes/${name}';\n`;
    serverRoutes += `app.use('/api/${name}', ${name}Routes);\n`;
  }
}

serverRoutes += `\napp.listen(port, () => {\n  console.log(\`Server is running on port \${port}\`);\n});\n`;

const serverFilePath = path.join(__dirname, '../src/server.ts');
fs.writeFileSync(serverFilePath, serverImports + serverRoutes);

console.log('Migration stubs generated.');
