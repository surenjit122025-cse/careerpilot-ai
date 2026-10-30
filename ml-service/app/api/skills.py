"""
FastAPI Router for Skill Gap Analysis & Interactive Graph Engine (Phase 9)
"""

from fastapi import APIRouter, HTTPException, status
from app.models.skills import (
    SkillGapAnalysisRequest,
    SkillGapAnalysisResponse,
    SkillGraphResponse,
)
from app.services.skill_gap_engine import (
    analyze_skill_gaps,
    build_skill_graph,
    CANONICAL_PREREQUISITES,
)
from app.api.career import DEFAULT_BENCHMARK_ROLES

skills_router = APIRouter()


@skills_router.post("/gap-analysis", response_model=SkillGapAnalysisResponse)
def compute_gap_analysis(payload: SkillGapAnalysisRequest):
    """
    Computes deep skill-by-skill gap analysis comparing candidate skills
    against target career requirements.
    """
    target_role = None
    if payload.target_role_id or payload.target_role_title:
        for r in DEFAULT_BENCHMARK_ROLES:
            if r.id == payload.target_role_id or r.title.lower() == (payload.target_role_title or "").lower():
                target_role = r.dict()
                break

    if not target_role:
        target_role = DEFAULT_BENCHMARK_ROLES[0].dict()

    req_skills = payload.required_skills or target_role.get("required_skills", [])

    result = analyze_skill_gaps(
        target_role=target_role,
        candidate_skills=payload.candidate_skills,
        required_skills=req_skills,
    )

    return result


@skills_router.post("/graph", response_model=SkillGraphResponse)
def compute_skill_graph(payload: SkillGapAnalysisRequest):
    """
    Generates 4-tier interactive skill graph DAG:
    Career (Level 0) -> Core skills (Level 1) -> Advanced skills (Level 2) -> Prerequisites (Level 3)
    """
    target_role = None
    if payload.target_role_id or payload.target_role_title:
        for r in DEFAULT_BENCHMARK_ROLES:
            if r.id == payload.target_role_id or r.title.lower() == (payload.target_role_title or "").lower():
                target_role = r.dict()
                break

    if not target_role:
        target_role = DEFAULT_BENCHMARK_ROLES[0].dict()

    req_skills = payload.required_skills or target_role.get("required_skills", [])

    gap_result = analyze_skill_gaps(
        target_role=target_role,
        candidate_skills=payload.candidate_skills,
        required_skills=req_skills,
    )

    graph_result = build_skill_graph(
        target_role=target_role,
        gap_analysis=gap_result,
    )

    return graph_result
