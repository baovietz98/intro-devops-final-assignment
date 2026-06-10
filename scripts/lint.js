'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const ignoredDirectories = new Set(['.git', 'node_modules', 'coverage']);
const checkedExtensions = new Set(['.js', '.json', '.md', '.yml', '.yaml']);
const failures = [];

walk(root);

if (failures.length > 0) {
  console.error('Lint failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log('Lint passed.');

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (ignoredDirectories.has(entry.name)) {
      continue;
    }

    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      walk(fullPath);
      continue;
    }

    if (checkedExtensions.has(path.extname(entry.name))) {
      checkFile(fullPath);
    }
  }
}

function checkFile(filePath) {
  const relativePath = path.relative(root, filePath);
  const content = fs.readFileSync(filePath, 'utf8');

  if (content.includes('\t')) {
    failures.push(`${relativePath}: tabs are not allowed`);
  }

  if (!content.endsWith('\n')) {
    failures.push(`${relativePath}: file must end with a newline`);
  }

  content.split('\n').forEach((line, index) => {
    if (/\s+$/.test(line)) {
      failures.push(`${relativePath}:${index + 1}: trailing whitespace`);
    }
  });
}
