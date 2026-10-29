# CareerPilot AI — System Architecture Overview

## High-Level Topology

```
React (Vite + Tailwind CSS + Framer Motion)
       │
       ▼ (REST / HTTP/2)
Node.js / Express.js (Port 5000)
       ├──► PostgreSQL (Port 5432)
       ├──► Redis (Port 6379)
       └──► Python FastAPI ML Service (Port 8000)
                   │
                   ├── PyMuPDF Resume Parsing
                   ├── Scikit-learn & Vector Matching
                   └── LLM Orchestration
```

## Directory Structure
- `frontend/`: React 19 single-page application with Tailwind CSS, Lucide icons, and Recharts.
- `backend/`: Node.js Express API server with centralized middleware, controllers, routes, and security layers.
- `ml-service/`: Python FastAPI asynchronous service providing AI and numerical compute capabilities.
- `database/`: Database schema, seeds, and SQL migration files.
- `docker/`: Multi-container Docker Compose definitions for full-stack local deployment.
- `docs/`: System documentation, API contracts, and engineering runbooks.
