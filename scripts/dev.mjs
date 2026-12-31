import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const services = [
  { name: 'backend', cmd: npmCmd, cwd: path.join(rootDir, 'backend'), args: ['run', 'dev'], color: '\x1b[36m' },
  { name: 'frontend', cmd: npmCmd, cwd: path.join(rootDir, 'frontend'), args: ['run', 'dev'], color: '\x1b[35m' },
];

const mlVenvPython = isWin
  ? path.join(rootDir, 'ml-service', 'venv', 'Scripts', 'python.exe')
  : path.join(rootDir, 'ml-service', 'venv', 'bin', 'python');

if (process.env.SKIP_ML !== '1' && fs.existsSync(mlVenvPython)) {
  services.push({
    name: 'ml-service',
    cmd: mlVenvPython,
    cwd: path.join(rootDir, 'ml-service'),
    args: ['-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', '8000'],
    color: '\x1b[32m',
    shell: false,
  });
}

const children = [];

function prefixStream(stream, label, color) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.trim()) {
        console.log(`${color}[${label}]\x1b[0m ${line}`);
      }
    }
  });
}

for (const svc of services) {
  const child = spawn(svc.cmd, svc.args, {
    cwd: svc.cwd,
    shell: svc.shell ?? isWin,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  prefixStream(child.stdout, svc.name, svc.color);
  prefixStream(child.stderr, svc.name, svc.color);
  child.on('exit', (code) => {
    console.log(`${svc.color}[${svc.name}]\x1b[0m exited with code ${code ?? 0}`);
  });
  children.push(child);
}

function shutdown() {
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGINT');
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
