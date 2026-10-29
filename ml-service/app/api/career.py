"""
FastAPI Router for Career Recommendations (POST /ai/career/recommend)
"""

from fastapi import APIRouter, HTTPException, status
from app.models.career import (
    CareerRecommendationRequest,
    CareerRecommendationResponse,
    CareerRoleBenchmark,
    RoleSkillRequirement,
)
from app.services.career_recommender import recommend_careers

career_router = APIRouter()

# Canonical benchmark roles for default standalone execution
DEFAULT_BENCHMARK_ROLES = [
    CareerRoleBenchmark(
        id="b0000001-0000-0000-0000-000000000007",
        title="Machine Learning Engineer",
        slug="machine-learning-engineer",
        domain="AI & Machine Learning",
        description="Builds, trains, evaluates, and deploys scalable machine learning models into production distributed environments.",
        salary_min=110000,
        salary_max=185000,
        market_demand_index=0.96,
        required_skills=[
            RoleSkillRequirement(skill_id="a0000001-0000-0000-0000-000000000003", name="Python", importance="Critical", is_core=True, required_proficiency="Advanced", weight=1.0),
            RoleSkillRequirement(skill_id="a0000005-0000-0000-0000-000000000003", name="PyTorch", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.95),
            RoleSkillRequirement(skill_id="a0000006-0000-0000-0000-000000000004", name="MLOps", importance="High", is_core=True, required_proficiency="Advanced", weight=0.90),
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000001", name="Docker", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.85),
            RoleSkillRequirement(skill_id="a0000003-0000-0000-0000-000000000003", name="FastAPI", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.80),
        ],
    ),
    CareerRoleBenchmark(
        id="b0000001-0000-0000-0000-000000000006",
        title="Data Scientist",
        slug="data-scientist",
        domain="Data & Analytics",
        description="Applies mathematical modeling, statistical theory, and machine learning to extract predictive insights from unstructured data.",
        salary_min=95000,
        salary_max=165000,
        market_demand_index=0.91,
        required_skills=[
            RoleSkillRequirement(skill_id="a0000001-0000-0000-0000-000000000003", name="Python", importance="Critical", is_core=True, required_proficiency="Advanced", weight=1.0),
            RoleSkillRequirement(skill_id="a0000005-0000-0000-0000-000000000002", name="Scikit-learn", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.95),
            RoleSkillRequirement(skill_id="a0000005-0000-0000-0000-000000000006", name="Statistical Modeling", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.90),
            RoleSkillRequirement(skill_id="a0000005-0000-0000-0000-000000000001", name="Pandas & NumPy", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.85),
            RoleSkillRequirement(skill_id="a0000005-0000-0000-0000-000000000003", name="PyTorch", importance="Medium", is_core=False, required_proficiency="Intermediate", weight=0.75),
        ],
    ),
    CareerRoleBenchmark(
        id="b0000001-0000-0000-0000-000000000008",
        title="AI Engineer",
        slug="ai-engineer",
        domain="AI & Machine Learning",
        description="Architects generative AI solutions, agentic workflows, fine-tuned foundational models, and high-performance vector search systems.",
        salary_min=115000,
        salary_max=195000,
        market_demand_index=0.98,
        required_skills=[
            RoleSkillRequirement(skill_id="a0000006-0000-0000-0000-000000000001", name="Large Language Models (LLMs)", importance="Critical", is_core=True, required_proficiency="Advanced", weight=1.0),
            RoleSkillRequirement(skill_id="a0000006-0000-0000-0000-000000000002", name="LangChain / LlamaIndex", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.95),
            RoleSkillRequirement(skill_id="a0000004-0000-0000-0000-000000000004", name="Vector Databases", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.90),
            RoleSkillRequirement(skill_id="a0000001-0000-0000-0000-000000000003", name="Python", importance="High", is_core=True, required_proficiency="Advanced", weight=0.90),
            RoleSkillRequirement(skill_id="a0000006-0000-0000-0000-000000000003", name="Prompt Engineering", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.85),
        ],
    ),
    CareerRoleBenchmark(
        id="b0000001-0000-0000-0000-000000000005",
        title="Data Analyst",
        slug="data-analyst",
        domain="Data & Analytics",
        description="Transforms complex datasets into actionable business intelligence through statistical querying and visual dashboards.",
        salary_min=65000,
        salary_max=110000,
        market_demand_index=0.88,
        required_skills=[
            RoleSkillRequirement(skill_id="a0000001-0000-0000-0000-000000000006", name="SQL", importance="Critical", is_core=True, required_proficiency="Advanced", weight=1.0),
            RoleSkillRequirement(skill_id="a0000005-0000-0000-0000-000000000004", name="Power BI / Tableau", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.90),
            RoleSkillRequirement(skill_id="a0000005-0000-0000-0000-000000000001", name="Pandas & NumPy", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.85),
            RoleSkillRequirement(skill_id="a0000005-0000-0000-0000-000000000005", name="Exploratory Data Analysis (EDA)", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.80),
        ],
    ),
    CareerRoleBenchmark(
        id="b0000001-0000-0000-0000-000000000004",
        title="Full Stack Developer",
        slug="full-stack-developer",
        domain="Web Development",
        description="Bridges frontend user experience with backend infrastructure, owning end-to-end features from database to browser.",
        salary_min=90000,
        salary_max=155000,
        market_demand_index=0.94,
        required_skills=[
            RoleSkillRequirement(skill_id="a0000001-0000-0000-0000-000000000001", name="JavaScript", importance="Critical", is_core=True, required_proficiency="Advanced", weight=1.0),
            RoleSkillRequirement(skill_id="a0000002-0000-0000-0000-000000000001", name="React", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.95),
            RoleSkillRequirement(skill_id="a0000003-0000-0000-0000-000000000001", name="Node.js", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.95),
            RoleSkillRequirement(skill_id="a0000004-0000-0000-0000-000000000001", name="PostgreSQL", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.85),
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000001", name="Docker", importance="High", is_core=False, required_proficiency="Intermediate", weight=0.80),
        ],
    ),
    CareerRoleBenchmark(
        id="b0000001-0000-0000-0000-000000000003",
        title="Backend Developer",
        slug="backend-developer",
        domain="Web Development",
        description="Engineers server-side business logic, database architectures, microservices, and secure API gateways.",
        salary_min=85000,
        salary_max=150000,
        market_demand_index=0.93,
        required_skills=[
            RoleSkillRequirement(skill_id="a0000003-0000-0000-0000-000000000001", name="Node.js", importance="Critical", is_core=True, required_proficiency="Advanced", weight=1.0),
            RoleSkillRequirement(skill_id="a0000004-0000-0000-0000-000000000001", name="PostgreSQL", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.95),
            RoleSkillRequirement(skill_id="a0000003-0000-0000-0000-000000000004", name="RESTful API Design", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.90),
            RoleSkillRequirement(skill_id="a0000003-0000-0000-0000-000000000002", name="Express.js", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.85),
            RoleSkillRequirement(skill_id="a0000004-0000-0000-0000-000000000002", name="Redis", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.80),
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000001", name="Docker", importance="Medium", is_core=False, required_proficiency="Intermediate", weight=0.75),
        ],
    ),
    CareerRoleBenchmark(
        id="b0000001-0000-0000-0000-000000000002",
        title="Frontend Developer",
        slug="frontend-developer",
        domain="Web Development",
        description="Specializes in building performant, accessible, and responsive user interfaces with modern component frameworks.",
        salary_min=75000,
        salary_max=130000,
        market_demand_index=0.90,
        required_skills=[
            RoleSkillRequirement(skill_id="a0000002-0000-0000-0000-000000000001", name="React", importance="Critical", is_core=True, required_proficiency="Advanced", weight=1.0),
            RoleSkillRequirement(skill_id="a0000001-0000-0000-0000-000000000001", name="JavaScript", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.95),
            RoleSkillRequirement(skill_id="a0000001-0000-0000-0000-000000000002", name="TypeScript", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.90),
            RoleSkillRequirement(skill_id="a0000002-0000-0000-0000-000000000002", name="HTML5 & CSS3", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.90),
            RoleSkillRequirement(skill_id="a0000002-0000-0000-0000-000000000003", name="Tailwind CSS", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.80),
            RoleSkillRequirement(skill_id="a0000002-0000-0000-0000-000000000004", name="Next.js", importance="High", is_core=False, required_proficiency="Intermediate", weight=0.75),
        ],
    ),
    CareerRoleBenchmark(
        id="b0000001-0000-0000-0000-000000000001",
        title="Software Engineer",
        slug="software-engineer",
        domain="Software Development",
        description="Designs, develops, tests, and maintains robust, scalable software applications and algorithmic systems across the stack.",
        salary_min=80000,
        salary_max=145000,
        market_demand_index=0.95,
        required_skills=[
            RoleSkillRequirement(skill_id="a0000009-0000-0000-0000-000000000001", name="Data Structures & Algorithms", importance="Critical", is_core=True, required_proficiency="Advanced", weight=1.0),
            RoleSkillRequirement(skill_id="a0000009-0000-0000-0000-000000000002", name="Git & Version Control", importance="Critical", is_core=True, required_proficiency="Intermediate", weight=0.90),
            RoleSkillRequirement(skill_id="a0000009-0000-0000-0000-000000000003", name="System Design & Architecture", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.85),
            RoleSkillRequirement(skill_id="a0000001-0000-0000-0000-000000000004", name="Java", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.80),
            RoleSkillRequirement(skill_id="a0000004-0000-0000-0000-000000000001", name="PostgreSQL", importance="Medium", is_core=False, required_proficiency="Intermediate", weight=0.70),
        ],
    ),
    CareerRoleBenchmark(
        id="b0000001-0000-0000-0000-000000000009",
        title="DevOps Engineer",
        slug="devops-engineer",
        domain="Infrastructure & Operations",
        description="Automates build pipelines, ensures system uptime, orchestrates container clusters, and implements monitoring infrastructure.",
        salary_min=95000,
        salary_max=160000,
        market_demand_index=0.92,
        required_skills=[
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000001", name="Docker", importance="Critical", is_core=True, required_proficiency="Advanced", weight=1.0),
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000002", name="Kubernetes", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.95),
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000003", name="CI/CD Pipelines", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.90),
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000006", name="Linux Administration", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.85),
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000004", name="Terraform", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.80),
        ],
    ),
    CareerRoleBenchmark(
        id="b0000001-0000-0000-0000-000000000010",
        title="Cloud Engineer",
        slug="cloud-engineer",
        domain="Infrastructure & Operations",
        description="Designs, migrates, provisions, and maintains highly available, secure multi-cloud architectures across global regions.",
        salary_min=95000,
        salary_max=165000,
        market_demand_index=0.93,
        required_skills=[
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000005", name="AWS", importance="Critical", is_core=True, required_proficiency="Advanced", weight=1.0),
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000004", name="Terraform", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.95),
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000001", name="Docker", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.85),
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000002", name="Kubernetes", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.80),
        ],
    ),
    CareerRoleBenchmark(
        id="b0000001-0000-0000-0000-000000000011",
        title="Cybersecurity Analyst",
        slug="cybersecurity-analyst",
        domain="Security",
        description="Protects networks and data systems against breaches, performs vulnerability analysis, and orchestrates incident response.",
        salary_min=85000,
        salary_max=145000,
        market_demand_index=0.94,
        required_skills=[
            RoleSkillRequirement(skill_id="a0000008-0000-0000-0000-000000000001", name="Network Security", importance="Critical", is_core=True, required_proficiency="Advanced", weight=1.0),
            RoleSkillRequirement(skill_id="a0000008-0000-0000-0000-000000000002", name="Penetration Testing", importance="Critical", is_core=True, required_proficiency="Advanced", weight=0.90),
            RoleSkillRequirement(skill_id="a0000008-0000-0000-0000-000000000003", name="SIEM & Threat Monitoring", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.85),
            RoleSkillRequirement(skill_id="a0000007-0000-0000-0000-000000000006", name="Linux Administration", importance="High", is_core=True, required_proficiency="Intermediate", weight=0.80),
        ],
    ),
]


@career_router.post("/recommend", response_model=CareerRecommendationResponse)
async def get_career_recommendations(request: CareerRecommendationRequest):
    """
    Computes explainable match scores for career roles based on student profile, skills, and resume.
    """
    try:
        benchmark_roles = request.roles if request.roles and len(request.roles) > 0 else DEFAULT_BENCHMARK_ROLES
        recs = recommend_careers(request.candidate, benchmark_roles)

        return CareerRecommendationResponse(
            success=True,
            message="Career recommendations calculated successfully",
            total_evaluated=len(benchmark_roles),
            recommendations=recs,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate career recommendations: {str(e)}",
        )
