"""
Pydantic Data Models for CareerPilot AI — Phase 10 Personalized Learning Roadmap
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class RoadmapItemAssessment(BaseModel):
    title: str = "Checkpoint Assessment"
    type: str = "conceptual_and_coding"
    topics: List[str] = []


class RoadmapItemProject(BaseModel):
    title: str = "Mini-Project Showcase"
    description: str = ""
    deliverables: List[str] = []


class RoadmapItemPrerequisite(BaseModel):
    name: str
    relationship_type: str = "strictly_required"
    status: str = "PENDING"  # COMPLETED, PENDING


class RoadmapItemResponse(BaseModel):
    id: str
    skill_id: str
    phase_number: int
    title: str
    skill_name: str
    category: str = "Core Competency"
    description: str
    prerequisites: List[RoadmapItemPrerequisite] = []
    difficulty: str = "Intermediate"  # Beginner, Intermediate, Advanced, Expert
    estimated_hours: int = 20
    learning_objectives: List[str] = []
    practice_task: str
    assessment: RoadmapItemAssessment
    project: RoadmapItemProject
    status: str = "NOT_STARTED"  # NOT_STARTED, IN_PROGRESS, COMPLETED
    started_at: Optional[str] = None
    completed_at: Optional[str] = None
    notes: Optional[str] = None


class RoadmapGenerateRequest(BaseModel):
    target_role_id: Optional[str] = None
    target_role_title: Optional[str] = None
    target_role_domain: Optional[str] = None
    candidate_skills: List[Dict[str, Any]] = []
    missing_skills: List[Dict[str, Any]] = []


class CompletionTimeEstimates(BaseModel):
    casual_pace_10h_per_week_weeks: int = 1
    standard_pace_15h_per_week_weeks: int = 1
    intensive_pace_25h_per_week_weeks: int = 1


class RoadmapGenerateResponse(BaseModel):
    success: bool = True
    id: str
    title: str
    description: str
    target_role_title: str
    target_role_domain: str
    total_items: int
    completed_items: int = 0
    in_progress_items: int = 0
    total_estimated_hours: int
    completed_hours: int = 0
    progress_percentage: float = 0.0
    career_readiness_score: float = 0.0
    status: str = "ACTIVE"
    items: List[RoadmapItemResponse] = []
    completion_time_estimates: CompletionTimeEstimates
