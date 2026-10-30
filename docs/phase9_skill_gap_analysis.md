# CareerPilot AI — Phase 9: Skill Gap Analysis Engine

## Overview
Phase 9 delivers a production-grade, explainable **Skill Gap Analysis & Dependency Architecture Engine** that deterministically evaluates a student's competencies against the canonical requirements of their selected target career role.

---

## 1. Core Mathematical & Classification Framework

### A. Proficiency Levels and Numerical Ranks
- **None**: 0
- **Beginner**: 1
- **Intermediate**: 2
- **Advanced**: 3
- **Expert**: 4

### B. Gap Status Classification
For each demanded skill in `career_role_skills`:
- $\text{current\_rank} \ge \text{required\_rank} \implies \text{MATCHED (🟢)}$
- $\text{current\_rank} > 0 \land \text{current\_rank} < \text{required\_rank} \implies \text{PROFICIENCY\_GAP (🟠)}$
- $\text{current\_rank} = 0 \implies \text{MISSING (🔴 / 🟠 / 🟡 based on importance)}$

### C. Severity Categorization
Missing and gap skills are partitioned into actionable priority groups:
- **Critical (🔴)**: Must-have skills marked with `importance = 'Critical'` (e.g. Deep Learning / PyTorch, Docker for ML/DevOps roles).
- **High (🟠)**: Core competencies with `importance = 'High'` (e.g. Statistics, MLOps, FastAPI).
- **Medium (🟡)**: Specialized differentiators with `importance = 'Medium'` or `'Low'` (e.g. AWS, cloud providers).
- **Matched (🟢)**: Competencies where current student proficiency meets or exceeds the required level.

### D. Overall Skill Match Formulation
$$\text{Readiness Score} = \text{round}\left(\frac{\sum (\text{skill\_score}_i \times w_i)}{\sum w_i} \times 100\right)$$
Where $\text{skill\_score}_i = 1.0$ if Matched, and $\frac{\text{current\_rank}_i}{\text{required\_rank}_i}$ if in progress.

---

## 2. Interactive 4-Tier Skill Dependency DAG (Directed Acyclic Graph)
The engine constructs a directed graph representing full hierarchical skill progression:
- **Level 0 (Root)**: Target Career Role (e.g. Machine Learning Engineer)
- **Level 1 (Core)**: Core Demanded Skills (`is_core = true`)
- **Level 2 (Advanced)**: Specialization Competencies (`is_core = false`)
- **Level 3 (Prerequisites)**: Foundational prerequisites from `skill_prerequisites` (e.g., Python and Pandas & NumPy as prerequisites for PyTorch; Docker as prerequisite for MLOps).

---

## 3. API Endpoints

### 1. `GET /api/skills/gaps`
- **Access**: Guarded by JWT `authenticate` and `authorize('STUDENT')`.
- **Query Params**: `career_role_id` (optional, falls back to student's chosen target role).
- **Response**:
  - `target_role`: Metadata and salary statistics.
  - `overall_match`: Integer (0-100%).
  - `stats`: Total required, matched count, critical gap count, high gap count, medium gap count.
  - `grouped_gaps`: Dictionary with keys `critical` (🔴), `high` (🟠), `medium` (🟡), `matched` (🟢).
  - `prioritized_missing_skills`: Ranked 1..N list with industry rationale and actionable next steps.
  - `comparison_matrix`: Side-by-side array of every skill requirement with depth of gap.

### 2. `GET /api/skills/graph`
- **Access**: Guarded by JWT `authenticate` and `authorize('STUDENT')`.
- **Query Params**: `career_role_id` (optional).
- **Response**:
  - `nodes`: List of nodes with `level`, `type`, `status` (`MATCHED`, `PROFICIENCY_GAP`, `MISSING`), and why recommended.
  - `edges`: Directed relationships (`requires_core`, `requires_specialization`, `prerequisite_for`).
  - `layers`: Pre-partitioned into `level_0`, `level_1`, `level_2`, `level_3`.
  - `summary`: Structural metrics and status counts.

---

## 4. Frontend Suite (`/skills`)
Located at `frontend/src/pages/student/SkillGapAnalysis.jsx`:
1. **Dynamic Target Role Switcher & Live Refresh Bar**: Seamlessly evaluates skill gaps across any of the 11 canonical career paths.
2. **KPI Metrics Cards**: Displays real-time counts of Critical (🔴), High (🟠), Medium (🟡), and Matched (🟢) skills with overall readiness percentage.
3. **Multi-Tab Architecture**:
   - **Dashboard**: High-level visual cards grouped by severity.
   - **Interactive Skill Graph**: 4-tier visual DAG depicting Career Role $\rightarrow$ Core Skills $\rightarrow$ Advanced $\rightarrow$ Prerequisites.
   - **Priority Gap List**: 1 to $N$ sequence with actionable advice on what to learn next.
   - **Proficiency Matrix**: Complete comparison table with visual 4-step proficiency meters, category filtering, and instant search.
   - **Node Inspector Modal**: Interactive popover displaying industry rationale and required prerequisites.
