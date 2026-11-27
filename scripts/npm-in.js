#!/usr/bin/env node
// Runs an npm command inside a sub-folder, the same way on Windows, macOS and Linux.
// Usage: node scripts/npm-in.js <folder> <npm arguments...>
//   e.g. node scripts/npm-in.js frontend run build
const { spawnSync } = require('child_process');
const path = require('path');

const [folder, ...args] = process.argv.slice(2);
if (!folder || args.length === 0) {
  console.error('Usage: node scripts/npm-in.js <folder> <npm arguments...>');
  process.exit(1);
}

const cwd = path.join(__dirname, '..', folder);

// Don't let settings from the parent npm process (like its prefix) leak into the child,
// otherwise the child can end up running in the project root instead of `folder`.
const env = {};
for (const [key, value] of Object.entries(process.env)) {
  if (!/^npm_config_(prefix|local_prefix|global)$/i.test(key)) env[key] = value;
}

const isWindows = process.platform === 'win32';
const result = spawnSync(isWindows ? 'npm.cmd' : 'npm', args, {
  cwd,
  env,
  stdio: 'inherit',
  shell: isWindows, // required to run .cmd files on Windows
});

if (result.error) {
  console.error(`Failed to run npm in ${folder}: ${result.error.message}`);
  process.exit(1);
}
process.exit(result.status ?? 1);
