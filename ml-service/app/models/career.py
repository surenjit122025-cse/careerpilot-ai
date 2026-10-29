"""
Pydantic Data Models for CareerPilot AI — Phase 8 AI Career Recommendation Engine
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class RoleSkillRequirement(BaseModel):
    skill_id: str
    name: str
    category: Optional[str] = "General"
    importance: str = "Critical"  # Critical, High, Medium, Low
    is_core: bool = True
    required_proficiency: str = "Intermediate"  # Beginner, Intermediate, Advanced, Expert
    weight: float = 1.00


class CareerRoleBenchmark(BaseModel):
    id: str
    title: str
    slug: str
    domain: str
    description: Optional[str] = ""
    salary_min: Optional[int] = 70000
    salary_max: Optional[int] = 130000
    market_demand_index: Optional[float] = 0.85
    required_skills: List[RoleSkillRequirement] = []


class CandidateSkill(BaseModel):
    skill_id: Optional[str] = None
    name: str
    proficiency_level: Optional[str] = "Intermediate"
    source: Optional[str] = "profile"  # profile, resume, assessment


class CandidateEducation(BaseModel):
    degree: Optional[str] = None
    branch: Optional[str] = None
    college: Optional[str] = None
    graduation_year: Optional[int] = None


class CandidateProject(BaseModel):
    title: Optional[str] = ""
    description: Optional[str] = ""
    tech_stack: Optional[List[str]] = []


class CandidateInterests(BaseModel):
    interested_domains: Optional[List[str]] = []
    preferred_roles: Optional[List[str]] = []
    work_preference: Optional[str] = "Flexible"


class CandidateProfileInput(BaseModel):
    skills: List[CandidateSkill] = []
    education: Optional[CandidateEducation] = None
    projects: Optional[List[CandidateProject]] = []
    resume_analysis: Optional[Dict[str, Any]] = None
    interests: Optional[CandidateInterests] = None
    assessment_results: Optional[List[Dict[str, Any]]] = []
    experience_level: Optional[str] = "Student / Entry-level"
    experience_entries: Optional[List[Dict[str, Any]]] = []


class CareerRecommendationRequest(BaseModel):
    candidate: CandidateProfileInput
    roles: Optional[List[CareerRoleBenchmark]] = None


class MatchingSkillDetail(BaseModel):
    skill_id: str
    name: str
    candidate_proficiency: str
    required_proficiency: str
    importance: str
    source: str


class MissingSkillDetail(BaseModel):
    skill_id: str
    name: str
    required_proficiency: str
    importance: str
    gap_severity: str
    weight: float
    priority: int


class ScoreBreakdown(BaseModel):
    skills_score: float
    interest_score: float
    projects_score: float
    experience_score: float
    education_score: float


class CareerRoleRecommendation(BaseModel):
    role_id: str
    title: str
    slug: str
    domain: str
    description: str
    salary_min: int
    salary_max: int
    market_demand_index: float
    match_score: float
    matching_skills: List[MatchingSkillDetail]
    missing_skills: List[MissingSkillDetail]
    why_fits: str
    recommended_next_step: str
    score_breakdown: ScoreBreakdown


class CareerRecommendationResponse(BaseModel):
    success: bool = True
    message: str = "Career recommendations calculated successfully"
    total_evaluated: int = 0
    recommendations: List[CareerRoleRecommendation] = []
