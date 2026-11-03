# CareerPilot AI — Autonomous Career Navigation & Intelligence Operating System

[![Build & Security Status](https://img.shields.io/badge/Security%20Pass-100%25%20(82%2F82)-success?style=for-the-badge&logo=shield)](file:///scripts/validate-deployment.js)
[![Docker Ready](https://img.shields.io/badge/Docker%20Compose-5%20Services%20Healthy-blue?style=for-the-badge&logo=docker)](file:///docker-compose.yml)
[![Node.js](https://img.shields.io/badge/Node.js-v20%20%7C%20v22-green?style=for-the-badge&logo=node.js)](https://nodejs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-v0.110%2B-teal?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-v19%20%7C%20Vite-61DAFB?style=for-the-badge&logo=react)](https://react.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

---

## 1. Project Overview

**CareerPilot AI** is a production-grade, multi-tenant Career Operating System that bridges the gap between academic preparation and industry hiring. Powered by a dual-engine architecture (**Node.js Express API Gateway** and a **Python FastAPI AI/ML microservice**), the platform continuously analyzes a student's technical proficiencies, parses resumes with deep ATS scoring, calculates algorithmic skill gaps against live industry benchmark roles, creates interactive milestone learning roadmaps, conducts multi-dimensional mock interviews, and matches candidates with recruiters using bias-free, explainable criteria.

---

## 2. Problem Statement

Modern college students and early-career job seekers face three structural disadvantages:
1. **The Skill Alignment Void**: University curricula lag behind rapid tech industry shifts. Students do not know which specific skills are required for roles like *Machine Learning Engineer*, *Cloud Architect*, or *Full Stack Developer*.
2. **The "Black Box" Resume Rejection**: Over 75% of resumes are discarded by Applicant Tracking Systems (ATS) due to formatting errors, missing keywords, and weak impact metrics, leaving candidates uninformed on how to improve.
3. **Fragmented & Biased Career Tools**: Students must jump across disconnected tools for resume reviews, roadmap planning, assessments, mock interviews, and job hunting, while recruiters face noisy application pools without transparent, merit-only skill ranking.

---

## 3. The CareerPilot AI Solution

CareerPilot AI unifies the entire career readiness lifecycle into a single autonomous closed-loop platform:

```
[Resume Upload & ATS] ──► [AI Role Recommendation] ──► [Skill Gap Analysis]
          ▲                                                      │
          │                                                      ▼
[Career Readiness & Analytics] ◄── [Mock Interview] ◄── [Interactive Roadmap]
          │                                                      │
          ▼                                                      ▼
[Fair Recruiter Ranking] ◄────── [Job Matching Engine] ◄─── [Project Blueprints]
```

- **Objective ATS Scoring**: Evaluates format, technical skills, impact verbs, and contact completeness across 100 benchmark criteria.
- **Explainable Multi-Pillar Matching**: Calculates job match percentages (0–100%) based on verified skills (50%), role overlap (25%), experience level (15%), and work preferences (10%).
- **Fair, Bias-Free Recruiter Portal**: Prohibits protected characteristics (race, gender, age) in algorithmic candidate ranking, evaluating candidates strictly on verified skills, projects, and interview performance.
- **Real-Time Data Honesty**: Transparently distinguishes historical user metrics from benchmark target demo data.

---

## 4. Key Features Across 20 Implemented Phases

| Category | Features Implemented & Verified |
| :--- | :--- |
| **Authentication & RBAC** | JWT Access (15m) & Refresh Tokens (7d) in httpOnly cookies, Role-Based Access Control (`STUDENT`, `RECRUITER`, `ADMIN`), rate limiting against brute-force attacks. |
| **Profile & Onboarding** | Multi-step candidate wizard, target career selection, domain interests, location preferences, and skill verification. |
| **Resume Parsing & ATS** | PDF/DOCX parsing (Mammoth, pdf-parse), ATS scoring (0–100), section detection, action verb density, and instant actionable rewrite suggestions. |
| **Career Recommender** | Vector similarity and weighted cosine matching comparing student skills against 10+ canonical benchmark roles with market demand indexing. |
| **Skill Gap Engine** | Directed Acyclic Graph (DAG) dependency mapping, prerequisite analysis, and prioritized missing skill rankings (`Critical`, `High`, `Medium`, `Low`). |
| **Personalized Roadmaps**| Weekly milestone generation, task progression toggles, estimated completion hours, and dynamic readiness recalibration. |
| **Skill Assessments** | Time-limited timed quizzes, randomized question pools, automated grading, and verified skill badge assignment upon achieving ≥ 80%. |
| **Project Engine** | Industry-grade blueprints with problem statements, milestone architectures, tech stacks, and career impact ratings. |
| **Job Portal & Matching**| Full search, multi-faceted filtering (role, location, experience, mode), semantic job matching with explainable fit rationales. |
| **Application Tracker** | 6-stage Kanban board (`SAVED`, `APPLIED`, `ASSESSMENT`, `INTERVIEW`, `REJECTED`, `OFFER`), conversion analytics, and interview date reminders. |
| **AI Mock Interview** | Interactive voice/text session evaluating 7 dimensions: Technical Accuracy, Communication, Completeness, Clarity, Relevance, Problem Solving, Confidence. |
| **AI Career Assistant** | Context-aware chat agent with conversation history, grounded strictly in the student's actual profile, resume, roadmap, and test scores. |
| **Recruiter Portal** | Company requisition manager, candidate talent pool search, explainable ranking, and application pipeline management. |
| **Admin Control Plane** | Platform-wide metrics, user/recruiter suspension, canonical taxonomy CRUD, and content moderation queue. |
| **Notification Center** | In-app alerts, simulated email dispatch, unread counters, category preferences, and automated deadline reminders. |
| **Career Analytics** | Recharts visual analytics: Career readiness trajectory, score deltas ("+18% SQL score this month"), learning hours, and interview radar charts. |

---

## 5. System Architecture

```
                                  [ Client Browser ]
                                          │
                                          ▼ HTTPS / HTTP
                            ┌───────────────────────────┐
                            │    Nginx Reverse Proxy    │
                            │   (Frontend Container)    │
                            └──────┬─────────────┬──────┘
                       /api/*      │             │ /ai/*
                                   ▼             ▼
                     ┌───────────────────┐ ┌───────────────────┐
                     │ Express Gateway   │ │ Python FastAPI    │
                     │ (Port: 5000)      │ │ (Port: 8000)      │
                     │ - Auth & RBAC     │ │ - Resume Parsing  │
                     │ - Rate Limiter    │ │ - Semantic Match  │
                     │ - CRUD APIs       │ │ - AI Roadmaps     │
                     └─────────┬─────────┘ └───────────────────┘
                               │
               ┌───────────────┴───────────────┐
               ▼                               ▼
     ┌───────────────────┐           ┌───────────────────┐
     │   PostgreSQL 16   │           │      Redis 7      │
     │   Port: 5432      │           │   Port: 6379      │
     │   (UUID, Trigrams)│           │   (Cache & Queue) │
     └───────────────────┘           └───────────────────┘
```

---

## 6. Technology Stack

| Layer | Technologies & Libraries |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS, React Router v7, Recharts, Framer Motion, Lucide React, Axios |
| **API Gateway** | Node.js v20/v22, Express v5, Joi, JWT, Helmet, CORS, Multer, bcrypt, express-rate-limit |
| **AI / ML Service** | Python 3.11, FastAPI, Uvicorn, Pydantic v2, PyMuPDF, Scikit-learn, HTTPX |
| **Database** | PostgreSQL 16 with `uuid-ossp` and `pg_trgm` extensions, pg connection pool |
| **Caching & Queues**| Redis 7 Alpine with AOF persistence |
| **DevOps & Containers** | Docker Engine 24+, Docker Compose v2, Nginx 1.27 Alpine |

---

## 7. Monorepo Folder Structure

```
careerpilot-ai/
├── backend/                        # Express API Gateway & Business Logic
│   ├── src/
│   │   ├── config/                 # DB pool, env, seed questions & blueprints
│   │   ├── controllers/            # Auth, resume, jobs, recruiter, admin, assistant
│   │   ├── middleware/             # JWT auth, RBAC authorize, rateLimiters, upload
│   │   ├── routes/                 # Express route definitions
│   │   ├── services/               # Multi-pillar scoring, roadmaps, analytics
│   │   ├── utils/                  # Resume parser, logger, response wrappers
│   │   └── server.js               # Express application entrypoint
│   ├── test-security-pass.js       # Complete 82-check security & API test suite
│   ├── Dockerfile                  # Multi-stage production container
│   └── package.json
│
├── frontend/                       # React 19 Client SPA
│   ├── src/
│   │   ├── components/             # Reusable UI cards, modals, sidebars, charts
│   │   ├── context/                # AuthContext, NotificationContext
│   │   ├── pages/                  # 11 core user, recruiter, and admin views
│   │   │   ├── student/            # Dashboard, Resume, Roadmap, Jobs, Interviews
│   │   │   ├── recruiter/          # Recruiter dashboard, candidate ranking
│   │   │   └── admin/              # User moderation, platform metrics
│   │   └── services/               # Axios API client bindings
│   ├── nginx.conf                  # Production Nginx reverse proxy configuration
│   ├── Dockerfile                  # Multi-stage Nginx production container
│   └── package.json
│
├── ml-service/                     # Python FastAPI AI Microservice
│   ├── app/
│   │   ├── api/                    # Career, resume, skills, roadmap routers
│   │   ├── models/                 # Pydantic schemas
│   │   ├── services/               # Recommender engines & graph solvers
│   │   └── main.py                 # FastAPI application entrypoint
│   ├── Dockerfile                  # Non-root Python 3.11 container
│   └── requirements.txt
│
├── database/                       # Relational Database Assets
│   ├── schema.sql                  # 32 normalized tables with UUIDs & indexes
│   ├── seed.sql                    # Production starter seed taxonomy
│   └── migrations/                 # Incremental schema evolution scripts
│
├── docker-compose.yml              # Production 5-service orchestration
├── .env.example                    # Sanitized environment template (no real secrets)
├── docs/                           # Architecture, setup & deployment guides
│   ├── DEPLOYMENT.md               # End-to-end cloud hosting guide
│   ├── COLLEGE_PROJECT_REPORT.md   # Complete academic software engineering report
│   └── DEMO_PRESENTATION_SCRIPT.md # Step-by-step viva presentation script
└── scripts/
    └── validate-deployment.js      # Automated container validation suite
```

---

## 8. Database Design (32 Normalized Tables)

The PostgreSQL database comprises 32 relational tables organized into modular functional domains:

```
[users] ──┬──► [student_profiles] ──┬──► [student_skills]
          │                         ├──► [resumes] ──► [resume_analysis]
          │                         ├──► [career_recommendations]
          │                         ├──► [skill_gaps]
          │                         ├──► [learning_roadmaps] ──► [roadmap_items]
          │                         ├──► [skill_assessments] ──► [assessment_answers]
          │                         ├──► [job_applications]
          │                         ├──► [mock_interviews] ──► [interview_qa_records]
          │                         ├──► [ai_conversations] ──► [ai_messages]
          │                         └──► [career_readiness_history]
          │
          ├──► [recruiter_profiles] ──► [companies] ──► [jobs] ──► [job_skills]
          │
          └──► [notifications] ──► [notification_preferences]
```

---

## 9. API Documentation Overview

All API endpoints are prefixed with `/api` and return standardized JSON responses:
`{ "success": true, "message": "...", "data": { ... } }`

### Authentication (`/api/auth`)
- `POST /register`: Register candidate or recruiter (HTTP 201).
- `POST /login`: Authenticate user and issue JWT tokens in cookie/body (HTTP 200).
- `GET /me`: Return authenticated profile without exposing password hashes.
- `POST /refresh`: Issue fresh access token from valid refresh token.

### Resume & Career Discovery (`/api/resume`, `/api/career`, `/api/skills`)
- `POST /resume/upload`: Upload PDF/DOCX (5MB max) with UUID sanitization.
- `GET /career/recommendations`: Calculate top matching career roles.
- `GET /skills/gap`: Compute DAG-based missing skill gaps and priorities.

### Roadmap & Assessments (`/api/roadmap`, `/api/assessments`, `/api/projects`)
- `GET /roadmap`: Retrieve milestone learning roadmap with estimated completion hours.
- `PUT /roadmap/items/:id`: Toggle milestone completion status.
- `POST /assessments/submit`: Submit quiz attempt, recalculate verified skills badge.
- `POST /projects/recommend`: Generate tailored hands-on blueprints.

### Jobs & Recruiter (`/api/jobs`, `/api/applications`, `/api/recruiter`)
- `GET /jobs`: Filtered job catalog with calculated match scores.
- `POST /jobs/:id/match`: Explainable multi-pillar match calculation.
- `GET /applications`: Kanban pipeline tracking (`SAVED` to `OFFER`).
- `GET /recruiter/candidates`: Fair candidate ranking without protected attributes.

### Mock Interviews & Assistant (`/api/interviews`, `/api/assistant`)
- `POST /interviews/start`: Launch 7-dimension simulated technical/behavioral interview.
- `POST /interviews/:id/answer`: Submit answer, receive instant feedback and scoring.
- `POST /assistant/conversations/:id/messages`: Context-aware career copilot.

---

## 10. Installation & Running Locally

### Prerequisites
- Node.js v20.x or v22.x
- Python 3.11+
- PostgreSQL 16+ & Redis 7+ (or run via Docker)

### Step 1: Clone and Configure Environment
```bash
git clone https://github.com/your-org/careerpilot-ai.git
cd careerpilot-ai
cp .env.example .env
```

### Step 2: Install Dependencies
```bash
# Backend dependencies
cd backend && npm install

# Frontend dependencies
cd ../frontend && npm install

# Python ML dependencies
cd ../ml-service
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate
pip install -r requirements.txt
```

### Step 3: Run Database Migrations
```bash
psql -U postgres -d careerpilot -f database/schema.sql
psql -U postgres -d careerpilot -f database/seed.sql
```

### Step 4: Start Services
```bash
# Terminal 1: Backend API (Port 5000)
cd backend && npm run dev

# Terminal 2: ML Inference Engine (Port 8000)
cd ml-service && uvicorn app.main:app --port 8000 --reload

# Terminal 3: Frontend Client (Port 5173)
cd frontend && npm run dev
```

---

## 11. Production Docker Orchestration

Launch the entire 5-tier architecture with a single command:

```bash
docker compose up -d --build
```

Verify service health:
```bash
docker compose ps
```

All 5 containers (`postgres`, `redis`, `ml-service`, `backend`, `frontend`) run under non-root users, implement persistent storage volumes, and define automated healthcheck probes.

---

## 12. Automated Testing & Verification

Execute the unified backend security and API validation suite:

```bash
cd backend
npm test
```

**Results**:
- **Total Tests**: 82 / 82 Passed (100% Pass Rate).
- **Security Tests**: Zero password leakages, rate limiting verified (HTTP 429), SQL injection attacks strictly blocked, file upload extensions restricted.
- **AI Robustness**: Zero crashes on empty skills, invalid resumes, missing profiles, or malformed job descriptions.

---

## 13. License

Distributed under the MIT License. See `LICENSE` for more information.
