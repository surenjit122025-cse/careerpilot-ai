"""
FastAPI Router for AI Project Recommendation Engine (Phase 12)
"""

from fastapi import APIRouter
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

projects_router = APIRouter()

class ProjectRecommendRequest(BaseModel):
    target_career: Optional[str] = "Software Engineer"
    current_skills: List[str] = Field(default_factory=list)
    missing_skills: List[str] = Field(default_factory=list)
    assessment_results: List[Dict[str, Any]] = Field(default_factory=list)
    experience_level: Optional[str] = "Beginner"
    interests: List[str] = Field(default_factory=list)

class Milestone(BaseModel):
    phase: int
    title: str
    description: str
    deliverables: List[str]
    estimated_days: int

class CareerRelevance(BaseModel):
    impact_level: str
    rationale: str

class ProjectBlueprintResponse(BaseModel):
    title: str
    problem_statement: str
    difficulty: str
    skills_learned: List[str]
    technology_stack: List[str]
    milestones: List[Milestone]
    expected_outcome: str
    career_relevance: CareerRelevance
    match_score: float
    bridges_gaps: List[str]

ML_BLUEPRINT_CATALOG = [
    {
        "career_roles": ["Machine Learning Engineer", "AI Engineer", "Data Scientist"],
        "title": "AI Resume Analyzer & ATS Scoring Engine",
        "difficulty": "Advanced",
        "problem_statement": "Modern talent acquisition systems screen thousands of resumes daily with opaque keyword filters. Job seekers lack transparent diagnostics on ATS parseability and semantic skill coverage. This project engineers an automated parsing and benchmarking pipeline that delivers multi-dimensional scores, keyword gap isolation, and non-hallucinated active-voice sentence improvements.",
        "skills_learned": ["Python", "FastAPI", "React", "PostgreSQL", "Docker", "NLP", "Scikit-learn"],
        "technology_stack": ["Python 3.11", "FastAPI", "React 18", "Tailwind CSS", "PostgreSQL 16", "spaCy / NLTK", "Docker"],
        "milestones": [
            {
                "phase": 1,
                "title": "Document Ingestion & Multi-Format Parsing Engine",
                "description": "Build safe file validation and regex-guided section segmentation for PDF and DOCX uploads.",
                "deliverables": ["MIME-type validator", "Text extraction pipeline", "Entity normalizer"],
                "estimated_days": 5,
            },
            {
                "phase": 2,
                "title": "Semantic Skill Matching & ATS Scoring Matrix",
                "description": "Implement TF-IDF/embeddings similarity scoring against standard tech job descriptions.",
                "deliverables": ["Scoring algorithms", "Strengths & weaknesses classifier", "Keyword gap extractor"],
                "estimated_days": 7,
            },
            {
                "phase": 3,
                "title": "Interactive Diagnostics Dashboard & Containerization",
                "description": "Create real-time score visualization, animated breakdowns, and Docker Compose orchestration.",
                "deliverables": ["React frontend interface", "RESTful API endpoints", "Dockerfile & compose manifests"],
                "estimated_days": 6,
            },
        ],
        "expected_outcome": "A production-ready full-stack AI platform capable of parsing resumes in < 2 seconds, generating explainable ATS radar scores across 7 dimensions, and recommending verifiable bullet-point enhancements.",
        "career_relevance": {
            "impact_level": "High",
            "rationale": "Demonstrates end-to-end full-stack AI engineering, combining natural language text processing, microservice architecture, and clean React UX for high-demand tech roles."
        }
    },
    {
        "career_roles": ["Machine Learning Engineer", "Data Scientist", "AI Engineer"],
        "title": "End-to-End MLOps Customer Churn Prediction & Drift Detection Platform",
        "difficulty": "Advanced",
        "problem_statement": "SaaS companies lose ARR due to undetected customer attrition. Standalone models fail in production due to concept drift and lack of deployment pipelines. This project establishes an automated ML lifecycle from feature store engineering to live inference serving and data drift alerts.",
        "skills_learned": ["Machine Learning", "Python", "MLOps", "Docker", "CI/CD Pipelines", "Pandas & NumPy", "FastAPI", "Scikit-learn"],
        "technology_stack": ["Python 3.11", "Scikit-learn", "FastAPI", "MLflow", "Docker", "Prometheus", "Evidently AI", "GitHub Actions"],
        "milestones": [
            {
                "phase": 1,
                "title": "Feature Engineering & Imbalanced Model Optimization",
                "description": "Develop data preprocessing pipelines, handle class imbalance via SMOTE, and tune ensemble models.",
                "deliverables": ["Preprocessing scripts", "XGBoost baseline", "ROC-AUC evaluation"],
                "estimated_days": 6,
            },
            {
                "phase": 2,
                "title": "Model Tracking & Containerized REST Inference Service",
                "description": "Log hyperparameters and artifacts with MLflow; wrap models in high-throughput FastAPI containers.",
                "deliverables": ["MLflow registry", "FastAPI /predict endpoint", "Pydantic request validators"],
                "estimated_days": 5,
            },
            {
                "phase": 3,
                "title": "Automated CI/CD Retraining & Drift Monitoring",
                "description": "Setup GitHub Actions CI/CD to automate testing, build Docker images, and detect covariate data drift.",
                "deliverables": ["GitHub Actions pipeline", "Evidently drift report generator", "Docker Compose deployment"],
                "estimated_days": 7,
            },
        ],
        "expected_outcome": "A fully operational MLOps ecosystem with continuous training pipelines, live prediction endpoints serving sub-50ms latencies, and automated data drift alert webhooks.",
        "career_relevance": {
            "impact_level": "Critical",
            "rationale": "Bridges the gap between raw data science modeling and enterprise DevOps/MLOps practices—a primary requirement for Senior Machine Learning and AI Engineers."
        }
    },
    {
        "career_roles": ["Backend Developer", "Software Engineer", "Full Stack Developer"],
        "title": "Distributed High-Throughput URL Shortener & Analytics Gateway",
        "difficulty": "Intermediate",
        "problem_statement": "Modern URL shorteners must handle millions of concurrent redirection queries with sub-10ms latency. This project engineers a horizontally scalable redirection gateway using Base62 encoding, Redis caching, and async event queues.",
        "skills_learned": ["Node.js", "Express.js", "PostgreSQL", "Redis", "Docker", "RESTful API Design", "System Design & Architecture"],
        "technology_stack": ["Node.js", "Express.js", "PostgreSQL 16", "Redis 7", "Docker", "K6 Load Tester"],
        "milestones": [
            {
                "phase": 1,
                "title": "ID Generation, Base62 Hashing & Relational Persistence",
                "description": "Design distributed unique snowflake ID generation and Base62 encoding with collision prevention.",
                "deliverables": ["Base62 encoder", "PostgreSQL schema with composite index", "CRUD API endpoints"],
                "estimated_days: 4,
            },
            {
                "phase": 2,
                "title": "Sub-Millisecond Redis Caching & Rate Limiting Guardrails",
                "description": "Implement cache-aside pattern with Redis TTL eviction and sliding-window rate limiting.",
                "deliverables": ["Redis caching layer", "Sliding window rate limiter", "Benchmark suite (<10ms target)"],
                "estimated_days": 5,
            },
            {
                "phase": 3,
                "title": "Asynchronous Analytics Collector & Load Testing Stress Test",
                "description": "Queue visit events asynchronously via Redis pub/sub and stress-test the cluster with K6.",
                "deliverables": ["Async analytics logger", "K6 performance load test scripts", "Docker Compose cluster"],
                "estimated_days": 5,
            },
        ],
        "expected_outcome": "A microservice capable of resolving short links in < 5 milliseconds under 10,000 concurrent requests per second, supported by complete test suites and real-time click analytics.",
        "career_relevance": {
            "impact_level": "High",
            "rationale": "Classic FAANG/Tier-1 backend system design interview project that proves mastery over caching strategies, data modeling, concurrency, and rate-limiting."
        }
    },
    {
        "career_roles": ["DevOps Engineer", "Cloud Engineer", "Backend Developer"],
        "title": "Automated Multi-Stage GitOps CI/CD Platform with Kubernetes & Monitoring",
        "difficulty": "Advanced",
        "problem_statement": "Organizations deploy code tens of times per day. Manual server provisioning causes outages. This project architects a declarative GitOps infrastructure with Terraform, automated GitHub Actions testing and container builds, zero-downtime Kubernetes rolling updates, and full Prometheus/Grafana observability.",
        "skills_learned": ["Docker", "Kubernetes", "CI/CD Pipelines", "Terraform", "AWS", "Linux Administration"],
        "technology_stack": ["Docker", "Kubernetes", "Terraform", "GitHub Actions", "Helm", "Prometheus", "Grafana"],
        "milestones": [
            {
                "phase": 1,
                "title": "Infrastructure as Code (IaC) Multi-Tier Provisioning",
                "description": "Write declarative Terraform modules to spin up VPCs, subnets, security groups, and container clusters.",
                "deliverables": ["Terraform VPC module", "Cluster security policies", "IaC validation pipeline"],
                "estimated_days": 6,
            },
            {
                "phase": 2,
                "title": "Multi-Stage Containerized CI/CD Delivery Pipeline",
                "description": "Configure GitHub Actions workflow for linting, security scanning with Trivy, Docker multi-stage builds, and Helm chart packaging.",
                "deliverables": ["GitHub Actions YAML", "Container vulnerability scan reports", "Helm deployment charts"],
                "estimated_days": 6,
            },
            {
                "phase": 3,
                "title": "Observability Stack & Automated Canary Rollback",
                "description": "Deploy Prometheus metrics scrapers, Grafana dashboards, and automated rollback upon elevated HTTP 5xx error rates.",
                "deliverables": ["Grafana dashboard configuration", "Prometheus AlertManager rules", "Canary deployment verification"],
                "estimated_days": 6,
            },
        ],
        "expected_outcome": "A declarative cloud deployment ecosystem where pushing to git automatically tests, packages, scans, and rolls out containerized microservices to Kubernetes with zero downtime and automated rollbacks.",
        "career_relevance": {
            "impact_level": "Critical",
            "rationale": "Core industry standard for DevOps and Cloud Engineers. Shows prospective employers that you can automate enterprise infrastructure and safeguard production reliability."
        }
    }
]

@projects_router.post("/recommend", response_model=Dict[str, Any])
def recommend_projects(req: ProjectRecommendRequest):
    """
    Recommends tailored project blueprints using target career, skill gaps,
    current skills, assessment results, experience level, and interests.
    """
    target = (req.target_career or "").lower()
    missing_lower = [s.lower() for s in req.missing_skills]
    current_lower = [s.lower() for s in req.current_skills]
    interests_lower = [i.lower() for i in req.interests]

    scored_projects = []

    for bp in ML_BLUEPRINT_CATALOG:
        score = 50.0

        # 1. Career Role Alignment
        role_matches = any(target in r.lower() or r.lower() in target for r in bp["career_roles"])
        if role_matches:
            score += 30.0
        else:
            score += 10.0

        # 2. Skill Gap Resolution (Massive boost for bridging gaps!)
        bridged = []
        for s in bp["skills_learned"]:
            if s.lower() in missing_lower:
                bridged.append(s)
                score += 15.0

        # 3. Synergy with Current Skills
        synergy_count = sum(1 for s in bp["skills_learned"] if s.lower() in current_lower)
        score += min(15.0, synergy_count * 5.0)

        # 4. Interest Alignment
        for interest in interests_lower:
            if any(interest in r.lower() for r in bp["career_roles"]):
                score += 10.0
                break

        # 5. Experience Level match
        if req.experience_level and req.experience_level.lower() == bp["difficulty"].lower():
            score += 10.0

        final_score = min(99.0, round(score, 1))

        scored_projects.append({
            **bp,
            "match_score": final_score,
            "bridges_gaps": bridged,
        })

    # Sort descending by match score
    scored_projects.sort(key=lambda x: x["match_score"], reverse=True)

    return {
        "success": True,
        "target_career": req.target_career,
        "projects": scored_projects[:3],
        "count": len(scored_projects[:3])
    }
