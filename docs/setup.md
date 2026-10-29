# CareerPilot AI — Developer Setup Guide

## Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher
- **Python**: v3.10 or higher
- **PostgreSQL**: v15 or v16
- **Docker & Docker Compose** (Optional, recommended for unified deployment)

## Step 1: Environment Configuration
Copy `.env.example` in the root and in individual service directories:
```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp ml-service/.env.example ml-service/.env
cp frontend/.env.example frontend/.env
```

## Step 2: Running with Docker Compose (Recommended)
```bash
cd docker
docker compose up --build
```
- Frontend: http://localhost:5173
- Backend Health: http://localhost:5000/api/health
- ML Service Health: http://localhost:8000/health

## Step 3: Running Services Independently

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend
```bash
cd backend
npm install
npm run dev
```

### Python ML Service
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
