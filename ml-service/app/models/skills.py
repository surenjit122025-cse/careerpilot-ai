"""
Pydantic Data Models for CareerPilot AI — Phase 9 Skill Gap Analysis Engine
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class SkillGapItem(BaseModel):
    skill_id: str
    skill_name: str
    category: str = "General"
    importance: str = "Critical"  # Critical, High, Medium, Low
    is_core: bool = True
    required_proficiency: str = "Intermediate"
    required_rank: int = 2
    current_proficiency: str = "None"
    current_rank: int = 0
    gap_depth: int = 2
    status: str = "MISSING"  # MATCHED, PROFICIENCY_GAP, MISSING
    gap_severity: str = "Critical"  # Critical, High, Medium, Low, None
    weight: float = 1.0
    why_recommended: str = ""
    prerequisites: List[Dict[str, Any]] = []


class PrioritizedSkillGapItem(SkillGapItem):
    priority_rank: int = 1
    action_advice: str = ""


class SkillGapAnalysisRequest(BaseModel):
    target_role_id: Optional[str] = None
    target_role_title: Optional[str] = None
    candidate_skills: List[Dict[str, Any]] = []
    required_skills: Optional[List[Dict[str, Any]]] = None


class SkillGapAnalysisResponse(BaseModel):
    success: bool = True
    target_role: Dict[str, Any]
    overall_match: int
    stats: Dict[str, Any]
    grouped_gaps: Dict[str, List[SkillGapItem]]
    prioritized_missing_skills: List[PrioritizedSkillGapItem]
    comparison_matrix: List[SkillGapItem]


class SkillGraphNode(BaseModel):
    id: str
    label: str
    category: str = "General"
    level: int  # 0: Career, 1: Core, 2: Advanced, 3: Prerequisite
    type: str  # career, core, advanced, prerequisite
    status: str  # TARGET, MATCHED, PROFICIENCY_GAP, MISSING
    current_proficiency: Optional[str] = None
    required_proficiency: Optional[str] = None
    importance: Optional[str] = None
    gap_severity: Optional[str] = None
    why_recommended: Optional[str] = None


class SkillGraphEdge(BaseModel):
    id: str
    source: str
    target: str
    relationship_type: str  # requires_core, requires_specialization, prerequisite_for
    label: str
    description: Optional[str] = None


class SkillGraphResponse(BaseModel):
    success: bool = True
    target_role: Dict[str, Any]
    nodes: List[SkillGraphNode]
    edges: List[SkillGraphEdge]
    layers: Dict[str, List[SkillGraphNode]]
    summary: Dict[str, Any]
