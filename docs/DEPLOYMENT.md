# CareerPilot AI — Production Deployment Guide

This guide covers end-to-end production deployment strategies for CareerPilot AI across all five core architectural layers:
1. **Frontend**: React Single-Page Application (SPA) served via Nginx with caching and reverse proxying
2. **Backend**: Express API Gateway with JWT auth, rate limiting, and RBAC
3. **ML Service**: Python FastAPI inference engine with Uvicorn multi-worker processes
4. **Database**: PostgreSQL 16 with relational schema and indexes
5. **Cache & Queue**: Redis 7 with Append-Only File (AOF) persistence

---

## 1. Architectural Topology

```
                         [ Internet / Client Browser ]
                                       │
                                       ▼ HTTPS (Port 443)
                         [ Cloudflare / Let's Encrypt ]
                                       │
                                       ▼ HTTP (Port 80)
               ┌─────────────────────────────────────────────────┐
               │         Frontend Nginx Container               │
               │  - Serves static assets (HTML/CSS/JS/WASM)       │
               │  - Gzip compression & security headers          │
               │  - Proxies /api/ ───► Backend API Gateway        │
               │  - Proxies /ai/  ───► ML Inference Service       │
               └───────────────┬─────────────────┬───────────────┘
                               │                 │
              HTTP /api/*      ▼                 ▼  HTTP /ai/*
        ┌─────────────────────────────┐   ┌─────────────────────────────┐
        │   Backend API (Express)     │   │   ML Service (FastAPI)      │
        │   Port: 5000                │   │   Port: 8000                │
        │   - Auth / RBAC             │   │   - Semantic Matching       │
        │   - Business Logic          │   │   - Resume Parsing & ATS    │
        │   - Multipart uploads       │   │   - Roadmap Generation      │
        └──────────────┬──────────────┘   └─────────────────────────────┘
                       │
          ┌────────────┴────────────┐
          ▼                         ▼
┌──────────────────┐      ┌──────────────────┐
│  PostgreSQL 16   │      │     Redis 7      │
│  Port: 5432      │      │  Port: 6379      │
│  - Persistent DB │      │  - Sessions      │
│  - Schema & Data │      │  - Cache & Lock  │
└──────────────────┘      └──────────────────┘
```

---

## 2. Production Docker Compose Deployment

The repository includes a ready-to-run multi-container orchestration with automatic healthchecks, graceful restarts, and persistent storage volumes.

### 2.1 Server Requirements
- **OS**: Ubuntu 22.04 LTS / Debian 12 / RHEL 9 / macOS / Windows Server
- **CPU**: 2+ vCPUs recommended
- **RAM**: 4GB+ RAM (8GB recommended for concurrent ML inference)
- **Disk**: 20GB+ SSD storage
- **Docker**: Engine 24.0+ & Docker Compose v2.20+

### 2.2 Quickstart Deployment Commands

```bash
# 1. Clone repository
git clone https://github.com/your-org/careerpilot-ai.git
cd careerpilot-ai

# 2. Configure environment variables
cp .env.example .env

# Generate secure cryptographic secrets for JWT and database
sed -i "s/replace_with_a_secure_jwt_access_secret_min_32_chars/$(openssl rand -hex 32)/" .env
sed -i "s/replace_with_a_secure_jwt_refresh_secret_min_32_chars/$(openssl rand -hex 32)/" .env
sed -i "s/replace_with_strong_database_password_min_16_chars/$(openssl rand -hex 24)/" .env

# 3. Build and launch all services in detached mode
docker compose up -d --build

# 4. Verify that all 5 services report 'healthy' status
docker compose ps

# 5. Follow live aggregated container logs
docker compose logs -f
```

---

## 3. Component Hosting Strategies

### 3.1 Frontend Hosting Options

#### Option A: Docker Compose & Nginx (Included Default)
- **Best For**: Single-server VPS deployments (DigitalOcean, Linode, AWS EC2, Hetzner).
- The included `frontend/Dockerfile` compiles the Vite React app and serves it via Alpine Nginx with reverse proxy rules pointing to `/api/` and `/ai/`.

#### Option B: Global Edge Static CDN (Vercel / Netlify / Cloudflare Pages)
- **Best For**: Global sub-50ms latency, zero server maintenance.
- **Build Settings**:
  - **Framework Preset**: Vite
  - **Root Directory**: `frontend`
  - **Build Command**: `npm run build`
  - **Output Directory**: `dist`
  - **Environment Variables**:
    - `VITE_API_BASE_URL`: `https://api.yourdomain.com/api`
    - `VITE_ML_BASE_URL`: `https://ml.yourdomain.com/ai`

---

### 3.2 Backend Hosting Options

#### Option A: Docker Container on AWS ECS / GCP Cloud Run / Render
- **Build Target**: `backend/Dockerfile`
- **Environment Variables**:
  ```env
  NODE_ENV=production
  PORT=5000
  DB_HOST=your-rds-endpoint.amazonaws.com
  DB_PORT=5432
  DB_USER=careerpilot_app
  DB_PASSWORD=your_secure_db_password
  DB_NAME=careerpilot
  REDIS_HOST=your-redis-endpoint.cache.amazonaws.com
  REDIS_PORT=6379
  ML_SERVICE_URL=https://ml.yourdomain.com
  JWT_SECRET=strong_random_32_char_secret
  JWT_REFRESH_SECRET=strong_random_32_char_secret
  CORS_ORIGIN=https://app.yourdomain.com
  ```
- **Health Check Path**: `/api/health` (HTTP 200)

---

### 3.3 Python FastAPI ML Service Hosting

#### Option A: GCP Cloud Run (Serverless Container)
- Cloud Run automatically scales container instances from 0 to N based on request volume.
- Set container concurrency to 20-40, memory to 1GB-2GB, CPU to 1-2 vCPUs.
- Command:
  ```bash
  gcloud run deploy careerpilot-ml \
    --image gcr.io/your-project/careerpilot-ml:latest \
    --platform managed \
    --region us-central1 \
    --allow-unauthenticated \
    --set-env-vars ENVIRONMENT=production,PORT=8000
  ```
- **Health Check Path**: `/health` (HTTP 200)

---

### 3.4 PostgreSQL Production Setup

#### Option A: Managed Cloud PostgreSQL (AWS RDS / Supabase / Neon / Cloud SQL)
1. Provision a PostgreSQL 16 instance.
2. Enable automated daily snapshots and 7-day retention.
3. Run initial database schema and seed data:
   ```bash
   psql "postgres://user:password@your-db-host:5432/careerpilot?sslmode=require" -f database/schema.sql
   psql "postgres://user:password@your-db-host:5432/careerpilot?sslmode=require" -f database/seed.sql
   ```

#### Option B: Containerized PostgreSQL with Backup Automation
Create an automated daily database backup cron job:
```bash
# Add to host crontab (crontab -e): Daily at 2:00 AM UTC
0 2 * * * docker exec -t careerpilot-postgres pg_dump -U postgres careerpilot | gzip > /opt/backups/careerpilot_$(date +\%F).sql.gz
```

---

### 3.5 Redis Production Setup

#### Option A: Upstash Serverless / AWS ElastiCache
- Highly recommended for auto-scaling and zero-ops management.
- Set eviction policy to `volatile-lru` or `allkeys-lru`.

#### Option B: Self-Hosted Redis Container
- The included compose configuration sets `--appendonly yes` so write operations are committed to the `redisdata` volume.

---

## 4. Production Operations & Maintenance Commands

### Health Verification
```bash
# Verify all container states and health statuses
docker compose ps

# Check individual service logs
docker compose logs --tail=100 -f backend
docker compose logs --tail=100 -f ml-service
docker compose logs --tail=100 -f frontend

# Probe health endpoints directly
curl -I http://localhost/healthz
curl -I http://localhost:5000/api/health
curl -I http://localhost:8000/health
```

### Zero-Downtime Service Update
```bash
# Rebuild specific service with updated code
docker compose build backend
docker compose up -d --no-deps backend
```

### Database Migration Execution
```bash
# Apply incremental migration scripts
docker exec -i careerpilot-postgres psql -U postgres -d careerpilot < database/migrations/01_migration.sql
```

### Stop & Restart Services
```bash
# Graceful stop
docker compose stop

# Restart all services
docker compose restart

# Full teardown (preserving persistent volume data)
docker compose down

# Full teardown including volumes (DESTRUCTIVE - erases DB data)
docker compose down -v
```

---

## 5. SSL / TLS Setup (Let's Encrypt / Certbot)

For a public server running Ubuntu/Debian:

```bash
# Install Certbot on host
sudo apt update && sudo apt install -y certbot

# Obtain SSL Certificate (Standalone mode before launching Nginx)
sudo certbot certonly --standalone -d yourdomain.com -d api.yourdomain.com

# Mount certificates into frontend Nginx container or use an external Nginx / Traefik reverse proxy.
```
