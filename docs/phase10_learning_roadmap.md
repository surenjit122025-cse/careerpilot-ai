# CareerPilot AI — Phase 10: Personalized Learning Roadmap Generator

## Overview
Phase 10 implements the **Personalized Learning Roadmap Generator** for **CareerPilot AI**. Leveraging the deterministic skill gap analysis and 4-tier dependency DAG from Phase 9, this engine produces an explainable, step-by-step curriculum tailored to close each candidate's missing competencies and elevate their career readiness.

---

## 1. Core Milestone Schema & Requirements
Every roadmap milestone contains rich, production-grade curricular content:
- **`skill`**: Canonical skill identification, name, and domain category.
- **`description`**: Thorough explanation of the skill and its industry relevance.
- **`prerequisites`**: Array of foundational prerequisites with mastery indicators (`COMPLETED` or `PENDING`).
- **`difficulty`**: Classified as `Beginner`, `Intermediate`, `Advanced`, or `Expert`.
- **`estimated_hours`**: Realistic time investment (typically 14 to 30 hours per milestone).
- **`learning_objectives`**: 3 to 5 actionable learning outcomes.
- **`practice_task`**: Hands-on lab or coding challenge to build practical familiarity.
- **`assessment`**: Checkpoint outline and conceptual topics (interactive testing arena arrives in Phase 11).
- **`project`**: Capstone mini-project blueprint with tangible portfolio deliverables.
- **`status`**: Tracked across three states:
  - `NOT_STARTED`
  - `IN_PROGRESS`
  - `COMPLETED`

---

## 2. Progressive Phase Sequencing (Topological Order)
Rather than presenting skills haphazardly, the engine sequences milestones logically from foundations to production engineering:
```
Phase 1: Foundational Prerequisites (e.g. Linux Administration, Python Basics, Statistics)
   ↓
Phase 2: Core Data & Numerical Computing (e.g. Pandas & NumPy, Scikit-learn, SQL)
   ↓
Phase 3: Specialized Modeling & Frameworks (e.g. Deep Learning, PyTorch, React, FastAPI)
   ↓
Phase 4: Containerization & Infrastructure (e.g. Docker, AWS, Kubernetes)
   ↓
Phase 5: Production Automation & MLOps (e.g. CI/CD Pipelines, MLOps, Model Monitoring)
```

---

## 3. Dynamic Career Readiness Updates
Whenever a student marks a roadmap phase as `COMPLETED`:
1. The skill is automatically synchronized into the student's verified profile (`student_skills`) with the achieved proficiency level.
2. The student's overall skill gaps and readiness metrics are dynamically recalculated.
3. Both `learning_roadmaps.career_readiness_score` and `student_profiles.career_readiness_score` update in real time.
4. The UI surfaces an immediate readiness boost notification celebrating their progress (e.g., `+7% Career Readiness!`).

---

## 4. API Endpoints

### 1. `POST /api/roadmap/generate`
- **Access**: Guarded by JWT `authenticate` and `authorize('STUDENT')`.
- **Payload**: Optional `{ career_role_id }`.
- **Response**: Newly synthesized roadmap with ordered phase items, total hours, and pace estimates.

### 2. `GET /api/roadmap`
- **Access**: Guarded by JWT `authenticate` and `authorize('STUDENT')`.
- **Response**: Current active roadmap with completed items count, progress percentage, hours remaining, and dynamic completion time estimates.

### 3. `GET /api/roadmap/:id`
- **Access**: Guarded by JWT `authenticate` and `authorize('STUDENT')`.
- **Response**: Specific roadmap by ID with ownership verification.

### 4. `PUT /api/roadmap/items/:id`
- **Access**: Guarded by JWT `authenticate` and `authorize('STUDENT')`.
- **Payload**: `{ status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED', notes: string }`.
- **Response**: Updated item record, recalculated roadmap progress percentage, and updated career readiness score.

---

## 5. UI Features (`/roadmap`)
- **Hero Progress Ribbon**: Real-time progress bar, dynamic career readiness badge, hours completed vs remaining, and estimated completion time in weeks.
- **Weekly Pace Selector**: Interactive pace toggle (10h/wk, 15h/wk, 25h/wk) updating target completion timelines.
- **Vertical Stepped Timeline**: Visual nodes linking Phase 1 to Phase $N$, color-coded by status (🟢 Completed, 🔵 In Progress, ⚪ Not Started).
- **Expandable Milestone Drawers**: Full access to learning objectives, practice tasks, mini-project deliverables, and checkpoint outlines.
- **One-Click Status Toggles**: Instant status updates with optimistic feedback and readiness boost celebration banners.
