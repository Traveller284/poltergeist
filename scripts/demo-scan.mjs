#!/usr/bin/env node
/** Build the known fixture safely and run its three-property demonstration scan. */
import { execFileSync } from 'node:child_process';
import { existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const fixture = join(root, 'fixtures', 'haunted-repo');
const core = join(root, 'packages', 'core');
const out = join(root, 'hauntings.json');
const expectedTip = '686c3ce299c537eb47b7ead85fcea3561eebfe60';
const good = 'c5f949188dc7b3491b95e0b33f646b60249a84e9';

function run(command, args, cwd = root) {
  execFileSync(command, args, { cwd, stdio: 'inherit' });
}

function npmCli() {
  const fromEnv = process.env.npm_execpath;
  if (fromEnv && existsSync(fromEnv)) return fromEnv;
  const bundled = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js');
  if (existsSync(bundled)) return bundled;
  throw new Error('Could not locate npm-cli.js. Install Node.js with npm and retry.');
}

if (!existsSync(fixture)) {
  run(process.execPath, [join(root, 'fixtures', 'build-haunted-repo.mjs')]);
} else {
  const isDirectory = statSync(fixture).isDirectory();
  const hasGitMetadata = existsSync(join(fixture, '.git'));
  if (!isDirectory || !hasGitMetadata) {
    throw new Error(`Refusing to replace existing non-Git fixture path: ${fixture}`);
  }
  const tip = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: fixture, encoding: 'utf8' }).trim();
  if (tip !== expectedTip) {
    throw new Error(`Fixture has unexpected HEAD ${tip}; expected ${expectedTip}. It was left untouched.`);
  }
}

if (!existsSync(join(core, 'node_modules', 'typescript'))) {
  throw new Error('Core dependencies are missing. Run npm ci in packages/core, then retry.');
}

run(process.execPath, [npmCli(), 'run', 'build'], core);
run(process.execPath, [
  join(core, 'dist', 'cli', 'scan.js'),
  '--repo', fixture,
  '--good', good,
  '--bad', expectedTip,
  '--config', join(root, 'fixtures', 'poltergeist.config.json'),
  '--out', out,
]);

console.log(`\nScan ready: ${out}`);
console.log('Open the dashboard and choose “Open scan JSON”.');

