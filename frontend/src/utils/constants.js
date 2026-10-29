export const APP_NAME = 'CareerPilot AI';
export const APP_TAGLINE = 'Personal AI Career Operating System';
export const APP_VERSION = '1.0.0-phase1';

export const SYSTEM_MODULES = [
  {
    name: 'Frontend Application',
    tech: 'React 19 + Vite + Tailwind CSS + Framer Motion',
    status: 'Ready',
    port: 5173,
    description: 'High-performance interactive user experience with real-time analytics and dynamic roadmaps.',
  },
  {
    name: 'Core Backend Gateway',
    tech: 'Node.js + Express.js',
    status: 'Ready',
    port: 5000,
    description: 'Centralized orchestration, authentication, business logic, and database access layer.',
  },
  {
    name: 'AI & Inference Service',
    tech: 'Python + FastAPI + Pydantic',
    status: 'Ready',
    port: 8000,
    description: 'Machine learning service for resume parsing, vector embeddings, and LLM-driven guidance.',
  },
  {
    name: 'Relational Database',
    tech: 'PostgreSQL 16 (UUID + pg_trgm)',
    status: 'Configured',
    port: 5432,
    description: 'ACID-compliant storage for user data, career taxonomy, assessments, and applications.',
  },
];
