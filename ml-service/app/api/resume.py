from fastapi import APIRouter, HTTPException, status
from app.models.resume import (
    ResumeAnalysisRequest,
    ResumeAnalysisResponse,
    ResumeImproveRequest,
    ResumeImproveResponse
)
from app.services.resume_analyzer import analyze_resume_data
from app.services.resume_improver import improve_resume_text

router = APIRouter(prefix="/ai/resume", tags=["Resume AI"])

@router.post(
    "/analyze",
    response_model=ResumeAnalysisResponse,
    summary="Comprehensive Multi-Dimensional Resume Analysis",
    description="Scores technical skills, ATS compatibility, projects, and formatting with explainable metrics."
)
async def analyze_resume(request: ResumeAnalysisRequest):
    try:
        analysis_result = analyze_resume_data(request)
        return analysis_result
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Resume analysis failed: {str(e)}"
        )

@router.post(
    "/improve",
    response_model=ResumeImproveResponse,
    summary="Factual Resume Statement Enhancement",
    description="Improves bullet point wording and action verbs without inventing facts or metrics."
)
async def improve_resume(request: ResumeImproveRequest):
    try:
        improvement = improve_resume_text(request)
        return improvement
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Resume improvement failed: {str(e)}"
        )
