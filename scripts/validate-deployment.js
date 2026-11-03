/**
 * CareerPilot AI — Deployment & Container Validation Suite
 * Verifies Dockerfiles, Compose orchestrations, healthchecks, environment variables,
 * and security configurations for production readiness.
 */

import fs from 'fs';
import path from 'path';

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const failures = [];

function assert(condition, name, details = '') {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${name}`);
  } else {
    failedTests++;
    const errMsg = `  ✗ FAIL: ${name} ${details ? `(${details})` : ''}`;
    console.error(errMsg);
    failures.push({ name, details });
  }
}

const rootDir = process.cwd();

console.log('========================================================================');
console.log('  CareerPilot AI — Production Deployment & Docker Validation Suite      ');
console.log('========================================================================\n');

// -----------------------------------------------------------------------------
// 1. DOCKER-COMPOSE CONFIGURATION CHECKS
// -----------------------------------------------------------------------------
console.log('--- 1. Docker Compose Configurations ---');

const composePath = path.join(rootDir, 'docker-compose.yml');
assert(fs.existsSync(composePath), 'Root docker-compose.yml exists');

const composeContent = fs.readFileSync(composePath, 'utf8');

// Required services
const requiredServices = ['postgres:', 'redis:', 'ml-service:', 'backend:', 'frontend:'];
requiredServices.forEach((svc) => {
  assert(composeContent.includes(svc), `docker-compose defines service: ${svc.replace(':', '')}`);
});

// Health checks on all 5 services
const postgresHealth = composeContent.includes('pg_isready');
assert(postgresHealth, 'postgres service defines pg_isready healthcheck');

const redisHealth = composeContent.includes('redis-cli') && composeContent.includes('ping');
assert(redisHealth, 'redis service defines redis-cli ping healthcheck');

const mlHealth = composeContent.includes('/health');
assert(mlHealth, 'ml-service defines /health healthcheck');

const backendHealth = composeContent.includes('/api/health');
assert(backendHealth, 'backend service defines /api/health healthcheck');

const frontendHealth = composeContent.includes('healthz');
assert(frontendHealth, 'frontend service defines healthz healthcheck');

// Service dependency conditions
assert(
  composeContent.includes('condition: service_healthy'),
  'Services define strict condition: service_healthy dependencies'
);

// Named persistent volumes
assert(composeContent.includes('pgdata:'), 'docker-compose defines persistent pgdata volume');
assert(composeContent.includes('redisdata:'), 'docker-compose defines persistent redisdata volume');
assert(composeContent.includes('uploads_data:'), 'docker-compose defines persistent uploads_data volume');

// Bridge network
assert(composeContent.includes('careerpilot-network:'), 'docker-compose defines isolated bridge network');

// -----------------------------------------------------------------------------
// 2. FRONTEND DOCKERFILE & NGINX CHECKS
// -----------------------------------------------------------------------------
console.log('\n--- 2. Frontend Dockerfile & Nginx Configuration ---');

const frontendDockerPath = path.join(rootDir, 'frontend', 'Dockerfile');
assert(fs.existsSync(frontendDockerPath), 'frontend/Dockerfile exists');

const frontendDockerContent = fs.readFileSync(frontendDockerPath, 'utf8');
assert(frontendDockerContent.includes('AS builder'), 'Frontend uses multi-stage build (builder stage)');
assert(frontendDockerContent.includes('AS runner'), 'Frontend uses production runner stage');
assert(frontendDockerContent.includes('nginx'), 'Frontend runner stage uses high-performance Nginx');
assert(frontendDockerContent.includes('HEALTHCHECK'), 'Frontend Dockerfile defines container HEALTHCHECK');
assert(frontendDockerContent.includes('EXPOSE 80'), 'Frontend exposes HTTP port 80');

const nginxConfPath = path.join(rootDir, 'frontend', 'nginx.conf');
assert(fs.existsSync(nginxConfPath), 'frontend/nginx.conf exists');

const nginxContent = fs.readFileSync(nginxConfPath, 'utf8');
assert(nginxContent.includes('proxy_pass http://backend:5000/api/;'), 'Nginx reverse proxies /api/ to backend');
assert(nginxContent.includes('proxy_pass http://ml-service:8000/ai/;'), 'Nginx reverse proxies /ai/ to ml-service');
assert(nginxContent.includes('try_files $uri $uri/ /index.html;'), 'Nginx configures client-side SPA routing fallback');
assert(nginxContent.includes('gzip on;'), 'Nginx enables Gzip compression for production assets');
assert(nginxContent.includes('X-Frame-Options') && nginxContent.includes('X-Content-Type-Options'), 'Nginx attaches security headers');

// -----------------------------------------------------------------------------
// 3. BACKEND DOCKERFILE CHECKS
// -----------------------------------------------------------------------------
console.log('\n--- 3. Backend Dockerfile Configuration ---');

const backendDockerPath = path.join(rootDir, 'backend', 'Dockerfile');
assert(fs.existsSync(backendDockerPath), 'backend/Dockerfile exists');

const backendDockerContent = fs.readFileSync(backendDockerPath, 'utf8');
assert(backendDockerContent.includes('AS deps'), 'Backend uses multi-stage build (deps stage)');
assert(backendDockerContent.includes('AS runner'), 'Backend uses runtime runner stage');
assert(backendDockerContent.includes('USER nodejs'), 'Backend runs under non-root user (nodejs)');
assert(backendDockerContent.includes('EXPOSE 5000'), 'Backend exposes application port 5000');
assert(backendDockerContent.includes('HEALTHCHECK'), 'Backend Dockerfile defines container HEALTHCHECK');
assert(backendDockerContent.includes('node') && backendDockerContent.includes('src/server.js'), 'Backend entrypoint launches production server');

// -----------------------------------------------------------------------------
// 4. ML SERVICE DOCKERFILE CHECKS
// -----------------------------------------------------------------------------
console.log('\n--- 4. ML Service Dockerfile Configuration ---');

const mlDockerPath = path.join(rootDir, 'ml-service', 'Dockerfile');
assert(fs.existsSync(mlDockerPath), 'ml-service/Dockerfile exists');

const mlDockerContent = fs.readFileSync(mlDockerPath, 'utf8');
assert(mlDockerContent.includes('python:3.11-slim'), 'ML Service uses lightweight python:3.11-slim base');
assert(mlDockerContent.includes('USER appuser'), 'ML Service runs under non-root user (appuser)');
assert(mlDockerContent.includes('EXPOSE 8000'), 'ML Service exposes application port 8000');
assert(mlDockerContent.includes('HEALTHCHECK'), 'ML Service defines container HEALTHCHECK');
assert(mlDockerContent.includes('uvicorn') && mlDockerContent.includes('app.main:app'), 'ML Service runs production Uvicorn server');
assert(mlDockerContent.includes('--workers'), 'ML Service runs multi-worker concurrency');

// -----------------------------------------------------------------------------
// 5. ENVIRONMENT & SECRETS SANITIZATION CHECKS
// -----------------------------------------------------------------------------
console.log('\n--- 5. Environment & Secrets Sanitization ---');

const envExamplePath = path.join(rootDir, '.env.example');
assert(fs.existsSync(envExamplePath), '.env.example template exists at root');

const envExampleContent = fs.readFileSync(envExamplePath, 'utf8');

const requiredEnvVars = [
  'NODE_ENV',
  'DB_HOST',
  'DB_PORT',
  'DB_USER',
  'DB_PASSWORD',
  'DB_NAME',
  'REDIS_HOST',
  'REDIS_PORT',
  'PORT',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET',
  'ML_SERVICE_URL',
  'VITE_API_BASE_URL',
  'VITE_ML_BASE_URL',
];

requiredEnvVars.forEach((ev) => {
  assert(envExampleContent.includes(ev), `.env.example includes variable: ${ev}`);
});

// Strict check: No real API keys or actual production secrets in .env.example
assert(
  !envExampleContent.includes('sk-') && !envExampleContent.includes('AIzaSy'),
  '.env.example strictly contains NO live OpenAI or Gemini API secrets'
);
assert(
  envExampleContent.includes('replace_with_') || envExampleContent.includes('replace_this_with_'),
  '.env.example uses safe explicit placeholders for sensitive credentials'
);

// -----------------------------------------------------------------------------
// 6. DEPLOYMENT DOCUMENTATION CHECKS
// -----------------------------------------------------------------------------
console.log('\n--- 6. Deployment Documentation Verification ---');

const docPath = path.join(rootDir, 'docs', 'DEPLOYMENT.md');
assert(fs.existsSync(docPath), 'docs/DEPLOYMENT.md exists');

const docContent = fs.readFileSync(docPath, 'utf8');
assert(docContent.includes('Frontend Hosting'), 'Documentation covers Frontend Hosting');
assert(docContent.includes('Backend Hosting'), 'Documentation covers Backend Hosting');
assert(docContent.includes('ML Service Hosting') || docContent.includes('ML Service'), 'Documentation covers ML Service Hosting');
assert(docContent.includes('PostgreSQL Production') || docContent.includes('PostgreSQL'), 'Documentation covers PostgreSQL Hosting');
assert(docContent.includes('Redis Production') || docContent.includes('Redis'), 'Documentation covers Redis Hosting');
assert(docContent.includes('docker compose up -d --build'), 'Documentation provides production startup commands');
assert(docContent.includes('Zero-Downtime'), 'Documentation provides zero-downtime rolling update instructions');

// -----------------------------------------------------------------------------
// SUMMARY
// -----------------------------------------------------------------------------
console.log('\n========================================================================');
console.log('  Deployment Validation Summary                                         ');
console.log('========================================================================');
console.log(`  Total Checks : ${totalTests}`);
console.log(`  Passed       : ${passedTests}`);
console.log(`  Failed       : ${failedTests}`);
console.log(`  Success Rate : ${Math.round((passedTests / totalTests) * 100)}%`);

if (failures.length > 0) {
  console.log('\n  Failures:');
  failures.forEach((f) => console.log(`    - ${f.name} ${f.details ? `(${f.details})` : ''}`));
  process.exit(1);
} else {
  console.log('\n  🎉 ALL DEPLOYMENT ARTIFACTS AND CONFIGURATIONS VERIFIED READY FOR PRODUCTION!');
  console.log('========================================================================\n');
}
