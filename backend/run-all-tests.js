import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const testFiles = fs
  .readdirSync(__dirname)
  .filter((name) => /^test-.*\.js$/i.test(name))
  .sort();

function runSuite(file) {
  return new Promise((resolve) => {
    const start = Date.now();
    const child = spawn(process.execPath, [path.join(__dirname, file)], {
      cwd: __dirname,
      env: { ...process.env, NODE_ENV: 'test', GEMINI_API_KEY: '' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += d.toString(); });
    child.stderr.on('data', (d) => { stderr += d.toString(); });

    const timer = setTimeout(() => {
      child.kill('SIGTERM');
    }, 45000);

    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({
        file,
        ok: code === 0,
        code,
        durationMs: Date.now() - start,
        stdout,
        stderr,
      });
    });
  });
}

console.log(`\nRunning ${testFiles.length} CareerPilot AI backend test suites...\n`);

let passed = 0;
let failed = 0;

for (const file of testFiles) {
  const res = await runSuite(file);
  if (res.ok) {
    passed++;
    console.log(`  ✓ PASS: ${res.file} (${res.durationMs}ms)`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${res.file} (exit ${res.code}, ${res.durationMs}ms)`);
    const tail = `${res.stdout}\n${res.stderr}`.trim().split('\n').slice(-10).join('\n');
    if (tail) console.error(tail);
  }
}

console.log(`\nSummary: ${passed}/${testFiles.length} suites passed, ${failed} failed.\n`);
if (failed > 0) {
  process.exitCode = 1;
}
