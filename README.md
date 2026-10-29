# CareerPilot AI — Personal AI Career Operating System

> **A production-ready full-stack AI platform helping students analyze resumes, discover career roles, close skill gaps, generate tailored roadmaps, and practice AI mock interviews.**

---

## 1. System Architecture

```
┌────────────────────────────────────────────────────────┐
│                   Client Layer (SPA)                   │
│         React 19 • Vite • Tailwind CSS • Framer        │
└───────────────────────────┬────────────────────────────┘
                            │ REST / HTTP/2
                            ▼
┌────────────────────────────────────────────────────────┐
│             Core Backend & API Gateway                 │
│         Node.js • Express.js (Port: 5000)              │
│       [Security: Helmet, CORS, Rate-Limiter]           │
└──────────────┬────────────────────────────┬────────────┘
               │                            │
               ▼ (ACID Data Layer)          ▼ (Internal Microservice)
┌──────────────────────────────┐ ┌──────────────────────────────────────┐
│        PostgreSQL 16         │ │          Python ML Service           │
│   (UUID, Trigrams, pgvector) │ │     FastAPI • Uvicorn (Port: 8000)   │
└──────────────────────────────┘ └──────────────────┬───────────────────┘
                                                    │
                                                    ├──► PyMuPDF Parsing
                                                    ├──► Vector Matcher
                                                    └──► LLM Orchestrator
```

---

## 2. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS, React Router v7, Recharts, Framer Motion, Lucide React |
| **Backend Gateway** | Node.js, Express.js, Helmet, CORS, Morgan, Dotenv |
| **AI / ML Service** | Python 3.11, FastAPI, Uvicorn, Pydantic v2, PyMuPDF, Scikit-learn, SentenceTransformers |
| **Database** | PostgreSQL 16 (`uuid-ossp`, `pg_trgm`) |
| **Cache & Queue** | Redis 7, BullMQ |
| **Infrastructure** | Docker, Docker Compose, Nginx |

---

## 3. Monorepo Project Structure

```
careerpilot-ai/
├── frontend/                 # React + Vite Single-Page Application
│   ├── src/
│   │   ├── assets/           # Static graphics and icons
│   │   ├── components/       # Reusable UI components
│   │   ├── context/          # React context providers
│   │   ├── hooks/            # Custom hooks (e.g., useHealthCheck)
│   │   ├── layouts/          # Layout shells (RootLayout)
│   │   ├── pages/            # Page routes (HomePage, Placeholders)
│   │   ├── services/         # Axios API clients
│   │   ├── utils/            # Constants and helper utilities
│   │   ├── App.jsx           # React Router declarations
│   │   └── main.jsx          # DOM entry point
│   ├── package.json
│   └── vite.config.js
│
├── backend/                  # Node.js + Express Core API Gateway
│   ├── src/
│   │   ├── config/           # Database and server configuration
│   │   ├── controllers/      # Route request/response handlers
│   │   ├── middleware/       # Auth, validation, error handlers
│   │   ├── models/           # Data access models and schemas
│   │   ├── routes/           # Express router modules
│   │   ├── services/         # Core business logic
│   │   ├── utils/            # Helper functions
│   │   ├── validators/       # Input validation schemas
│   │   ├── app.js            # Express application setup
│   │   └── server.js         # HTTP server bootstrap
│   ├── package.json
│   └── .env.example
│
├── ml-service/               # Python FastAPI Microservice
│   ├── app/
│   │   ├── api/              # FastAPI routers
│   │   ├── models/           # Pydantic schemas
│   │   ├── services/         # Parsing & ML inference logic
│   │   ├── utils/            # Helper scripts
│   │   └── main.py           # Application entry point
│   ├── requirements.txt
│   └── .env.example
│
├── database/                 # Database Schema & Migrations
│   ├── migrations/           # Versioned SQL migration files
│   ├── schema.sql            # Foundational schema and extensions
│   └── seed.sql              # Initial taxonomy seeds
│
├── docker/                   # Container orchestration
│   ├── docker-compose.yml    # Multi-container dev environment
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── Dockerfile.ml
│
├── docs/                     # Engineering documentation
│   ├── architecture.md
│   └── setup.md
│
├── .env.example              # Central environment variables template
├── .gitignore                # Comprehensive version control ignore rules
└── README.md                 # Project guide
```

---

## 4. Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Python**: v3.10 or higher
- **Docker & Docker Compose** (Optional, recommended for unified deployment)

### 1. Environment Setup
```bash
# Clone the repository
git clone <repository-url>
cd careerpilot-ai

# Copy environment templates
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp ml-service/.env.example ml-service/.env
```

---

## 5. Running the Application

### Option A: Running with Docker Compose (Recommended)
```bash
cd docker
docker compose up --build
```
- **Frontend App**: [http://localhost:5173](http://localhost:5173)
- **Backend Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)
- **ML Service Health Check**: [http://localhost:8000/health](http://localhost:8000/health)

---

### Option B: Running Services Individually

#### 1. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Runs at [http://localhost:5173](http://localhost:5173)

#### 2. Backend (Node.js + Express)
```bash
cd backend
npm install
npm run dev
```
Runs at [http://localhost:5000](http://localhost:5000)

#### 3. ML Service (FastAPI)
```bash
cd ml-service
python -m venv venv

# Windows:
.\venv\Scripts\activate
# Unix/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Runs at [http://localhost:8000](http://localhost:8000)

---

## 6. Phase 1 Verification & Health Endpoints

### Backend Health Check
```bash
GET http://localhost:5000/api/health
```
**Response:**
```json
{
  "success": true,
  "message": "CareerPilot API is running"
}
```

### ML Service Health Check
```bash
GET http://localhost:8000/health
```
**Response:**
```json
{
  "success": true,
  "status": "healthy",
  "service": "CareerPilot ML Service",
  "version": "1.0.0"
}
```

---

## 7. Incremental Development Roadmap

- [x] **Phase 1: Project Setup & Monorepo Foundation** (Active)
- [ ] **Phase 2: Authentication, RBAC & Profile Management**
- [ ] **Phase 3: Resume Parsing & Skills Gap Engine**
- [ ] **Phase 4: Dynamic Roadmap & Project Recommendations**
- [ ] **Phase 5: Adaptive Skill Assessments & Verified Badges**
- [ ] **Phase 6: Semantic Job Matching & Application Tracker**
- [ ] **Phase 7: AI Mock Interview Arena & Career Mentor**

---

## 8. License

Distributed under the MIT License. See `LICENSE` for more information.
