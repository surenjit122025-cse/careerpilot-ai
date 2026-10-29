from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class ResumeAnalysisRequest(BaseModel):
    name: Optional[str] = ""
    email: Optional[str] = ""
    phone: Optional[str] = ""
    education: List[str] = Field(default_factory=list)
    skills: List[str] = Field(default_factory=list)
    experience: List[str] = Field(default_factory=list)
    projects: List[str] = Field(default_factory=list)
    certifications: List[str] = Field(default_factory=list)
    achievements: List[str] = Field(default_factory=list)
    links: List[str] = Field(default_factory=list)
    raw_text: Optional[str] = ""

class ScoreBreakdown(BaseModel):
    ats_compatibility: float = Field(..., description="ATS readability and standard formatting")
    technical_skills: float = Field(..., description="Breadth and depth of technical skills")
    projects: float = Field(..., description="Hands-on project deliverables and tech stack depth")
    experience: float = Field(..., description="Industry and research experience with metrics")
    education: float = Field(..., description="Academic institution, degree, and coursework")
    achievements: float = Field(..., description="Certifications, honors, and hackathons")
    formatting: float = Field(..., description="Structural clarity, sectioning, and text density")

class ResumeAnalysisResponse(BaseModel):
    overall_score: int = Field(..., description="Overall resume score out of 100")
    breakdown: ScoreBreakdown
    strengths: List[str]
    weaknesses: List[str]
    missing_skills: List[str]
    recommendations: List[str]
    quality_assessment: str

class ResumeImproveRequest(BaseModel):
    text: str = Field(..., min_length=3, description="Bullet point or section text to improve")
    section: Optional[str] = Field(default="bullet_point", description="Target resume section")

class ResumeImproveResponse(BaseModel):
    original: str
    improved: str
    changes: List[str]
    action_verbs_added: List[str]
    disclaimer: str = "AI-generated recommendations should be reviewed for factual accuracy before applying."
