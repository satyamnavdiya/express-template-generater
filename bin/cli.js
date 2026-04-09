#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectName = process.argv[2];

if (!projectName) {
  console.error('\x1b[31m%s\x1b[0m', 'Please specify the project directory:');
  console.log('  \x1b[36mnpx create-express-industrial-kit\x1b[0m <project-directory>');
  console.log();
  console.log('For example:');
  console.log('  \x1b[36mnpx create-express-industrial-kit\x1b[0m my-express-app');
  process.exit(1);
}

const targetPath = path.join(process.cwd(), projectName);
const templatePath = path.join(__dirname, '..', 'template');

if (fs.existsSync(targetPath)) {
  console.error('\x1b[31m%s\x1b[0m', `Error: Target directory "${projectName}" already exists.`);
  process.exit(1);
}

console.log(`\n\x1b[36mCreating a new Express industrial app in:\x1b[0m ${targetPath}\n`);

// Create destination directory
fs.mkdirSync(targetPath, { recursive: true });

// Fallback directory copy function since fs.cpSync is Node 16.7+
function copyFolderSync(from, to) {
  fs.mkdirSync(to, { recursive: true });
  fs.readdirSync(from).forEach((element) => {
    const fromPath = path.join(from, element);
    const toPath = path.join(to, element);
    
    // Skip npm publishing artifacts or node_modules
    if (element === 'node_modules' || element === 'package-lock.json') return;

    if (fs.statSync(fromPath).isFile()) {
      fs.copyFileSync(fromPath, toPath);
    } else {
      copyFolderSync(fromPath, toPath);
    }
  });
}

try {
  copyFolderSync(templatePath, targetPath);

  // Rename _gitignore to .gitignore if present (helps with npm packing)
  const gitignorePath = path.join(targetPath, '_gitignore');
  if (fs.existsSync(gitignorePath)) {
    fs.renameSync(gitignorePath, path.join(targetPath, '.gitignore'));
  }

  // Update package.json name to the project name
  const pkgPath = path.join(targetPath, 'package.json');
  if (fs.existsSync(pkgPath)) {
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    pkg.name = projectName;
    pkg.version = '1.0.0';
    pkg.description = '';
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));
  }

  // Attempt to initialize git
  try {
    execSync('git init', { cwd: targetPath, stdio: 'ignore' });
    console.log('\x1b[32m%s\x1b[0m', 'Initialized a git repository.');
  } catch (err) {
    console.log('\x1b[33m%s\x1b[0m', 'Skipped git initialization.');
  }

  console.log('\n\x1b[32m%s\x1b[0m', `Success! Created ${projectName} at ${targetPath}`);
  console.log('Inside that directory, you can run several commands:');
  console.log();
  console.log('  \x1b[36mnpm run dev\x1b[0m');
  console.log('    Starts the development server with nodemon.');
  console.log();
  console.log('  \x1b[36mnpm start\x1b[0m');
  console.log('    Starts the production server.');
  console.log();
  console.log('We suggest that you begin by typing:');
  console.log();
  console.log(`  \x1b[36mcd\x1b[0m ${projectName}`);
  console.log('  \x1b[36mnpm install\x1b[0m');
  console.log('  \x1b[36mcp .env.example .env\x1b[0m');
  console.log('  \x1b[36mnpm run dev\x1b[0m');
  console.log();
  console.log('Happy hacking!\n');

} catch (error) {
  console.error('\x1b[31m%s\x1b[0m', 'Failed to generate project:', error);
  process.exit(1);
}
