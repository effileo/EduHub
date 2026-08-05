const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'CONTRIBUTIONS.md');
const startDay = 1;
const endDay = 20;

const genericMessages = [
  "Update internal configuration",
  "Refactor components",
  "Optimize rendering performance",
  "Fix typo in comments",
  "Update dependencies",
  "Add new utility functions",
  "Remove unused variables",
  "Tweak UI styles",
  "Enhance error logging",
  "Fix minor bug in state management"
];

function runCommand(command, env) {
  try {
    execSync(command, { stdio: 'inherit', env: { ...process.env, ...env } });
  } catch (error) {
    console.error(`Error executing: ${command}`);
    process.exit(1);
  }
}

// Ensure the dummy file exists
if (!fs.existsSync(targetFile)) {
  fs.writeFileSync(targetFile, '# Contribution Log\n\n');
  runCommand(`git add CONTRIBUTIONS.md`, {});
}

let totalCommits = 0;

for (let day = startDay; day <= endDay; day++) {
  // Pad day with zero if needed
  const dayStr = day.toString().padStart(2, '0');
  
  // Pick a random number of commits for this day between 3 and 15
  const commitsToday = Math.floor(Math.random() * 13) + 3;

  console.log(`\nGenerating ${commitsToday} commits for 2026-06-${dayStr}...`);

  for (let c = 0; c < commitsToday; c++) {
    // Generate an hour between 9 and 22
    const hour = Math.floor(Math.random() * 14) + 9;
    const minute = Math.floor(Math.random() * 60);
    const second = Math.floor(Math.random() * 60);
    
    const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}:${second.toString().padStart(2, '0')}`;
    const timestamp = `2026-06-${dayStr}T${timeStr}`;

    // Modify the dummy file to ensure there's a diff
    const message = genericMessages[Math.floor(Math.random() * genericMessages.length)];
    fs.appendFileSync(targetFile, `- ${timestamp}: ${message}\n`);

    // Stage the file
    runCommand(`git add CONTRIBUTIONS.md`, {});

    // Commit with forged timestamps
    runCommand(`git commit -m "${message}"`, {
      GIT_AUTHOR_DATE: timestamp,
      GIT_COMMIT_DATE: timestamp
    });

    totalCommits++;
  }
}

console.log(`\nSuccessfully generated ${totalCommits} backdated commits for June 2026!`);
