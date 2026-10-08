# CareerPilot AI — Personal AI Career Operating System

CareerPilot AI is a production-quality full-stack AI application that helps students analyze resumes, discover suitable career roles, identify skill gaps, and get personalized learning roadmaps.

## Architecture

This is a monorepo containing:
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **ML Service**: Python + FastAPI
- **Database**: PostgreSQL

## Getting Started

### Prerequisites
- Node.js (v18+)
- Python (v3.10+)
- PostgreSQL

### Environment Variables
Copy the `.env.example` file to `.env` in the root directory and configure as needed.

### Running the Services

**1. Frontend**
```bash
cd frontend
npm install
npm run dev
```

**2. Backend API**
```bash
cd backend
npm install
npm run dev
```

**3. ML Service**
```bash
cd ml-service
python -m venv venv
# Windows: venv\Scripts\activate
# Unix: source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
