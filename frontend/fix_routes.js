const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(dirPath);
  });
}

walkDir(path.join(__dirname, 'src/app/api'), (filePath) => {
  if (filePath.endsWith('route.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    // Replace { params }: { params: { ... } } with { params }: { params: Promise<{ ... }> }
    // We use a regex that captures the inner part
    const regex = /{ params }:\s*{\s*params:\s*{([^}]+)}\s*}/g;
    content = content.replace(regex, (match, p1) => {
      return `{ params }: { params: Promise<{${p1}}> }`;
    });

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated ${filePath}`);
    }
  }
});
