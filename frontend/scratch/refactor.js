const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, '../src');

const replacements = [
  { regex: /bg-white\/20/g, replacement: 'bg-white/5' },
  { regex: /bg-white\/30/g, replacement: 'bg-white/5' },
  { regex: /bg-white\/40/g, replacement: 'bg-white/5' },
  { regex: /bg-white\/50/g, replacement: 'bg-white/10' },
  { regex: /bg-white\/60/g, replacement: 'bg-white/10' },
  { regex: /bg-white\/80/g, replacement: 'bg-white/10' },
  { regex: /border-white\/30/g, replacement: 'border-white/10' },
  { regex: /border-white\/40/g, replacement: 'border-white/10' },
  { regex: /border-white\/50/g, replacement: 'border-white/10' },
  { regex: /border-white\/60/g, replacement: 'border-white/10' },
  { regex: /border-white\/80/g, replacement: 'border-white/10' }
];

function processDirectory(dir) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let newContent = content;

      for (const { regex, replacement } of replacements) {
        newContent = newContent.replace(regex, replacement);
      }

      if (content !== newContent) {
        fs.writeFileSync(fullPath, newContent, 'utf8');
        console.log(`Updated: ${fullPath}`);
      }
    }
  }
}

processDirectory(targetDir);
console.log('Refactoring complete!');
