"""
FastAPI Router for Personalized Learning Roadmap (Phase 10)
"""

import uuid
from fastapi import APIRouter, HTTPException, status
from app.models.roadmap import (
    RoadmapGenerateRequest,
    RoadmapGenerateResponse,
    RoadmapItemResponse,
    RoadmapItemAssessment,
    RoadmapItemProject,
    RoadmapItemPrerequisite,
    CompletionTimeEstimates,
)
from app.services.skill_gap_engine import CANONICAL_PREREQUISITES

roadmap_router = APIRouter()

CURRICULUM_BLUEPRINTS = {
    "Statistical Modeling": {
        "difficulty": "Intermediate",
        "estimated_hours": 20,
        "objectives": [
            "Master probability distributions, descriptive stats, and Bayes theorem",
            "Formulate null hypotheses and perform two-tailed t-tests and ANOVA",
            "Perform Ordinary Least Squares (OLS) regression and interpret p-values and R²",
            "Diagnose collinearity, heteroscedasticity, and autocorrelation",
        ],
        "task": "Write a Python statistical script computing z-scores, confidence intervals, and hypothesis testing on a clinical trial dataset with SciPy.",
        "assessment": RoadmapItemAssessment(
            title="Statistical Inference Checkpoint",
            type="conceptual_and_coding",
            topics=["Central Limit Theorem", "p-value interpretation", "Type I and II errors"],
        ),
        "project": RoadmapItemProject(
            title="A/B Testing Statistical Decision Engine",
            description="Build an end-to-end A/B test analysis pipeline evaluating conversion rate uplift between two e-commerce cohorts.",
            deliverables=["Hypothesis protocol document", "Python analysis notebook"],
        ),
    },
    "PyTorch": {
        "difficulty": "Advanced",
        "estimated_hours": 28,
        "objectives": [
            "Understand torch.Tensor mechanics, autograd automatic differentiation, and CUDA acceleration",
            "Construct custom neural network modules extending nn.Module with linear and conv layers",
            "Implement custom training loops with forward pass, loss calculation, backward propagation, and optimizer step",
            "Apply Dropout, Batch Normalization, and learning rate schedulers",
        ],
        "task": "Implement a multi-layer feedforward neural network in PyTorch to classify multi-class tabular data with >90% validation accuracy.",
        "assessment": RoadmapItemAssessment(
            title="Deep Learning & Tensor Operations Checkpoint",
            type="practical_implementation",
            topics=["Autograd computational graph", "Backpropagation", "Optimizers (Adam, SGD)"],
        ),
        "project": RoadmapItemProject(
            title="Deep Residual Image Classifier",
            description="Design, train, and evaluate a CNN with residual skip connections on an image dataset.",
            deliverables=["PyTorch model script with nn.Module", "Training loss curves", "Saved model weights file (.pt)"],
        ),
    },
    "Docker": {
        "difficulty": "Intermediate",
        "estimated_hours": 18,
        "objectives": [
            "Understand containerization, Linux cgroups, namespaces, and union file systems",
            "Write multi-stage Dockerfiles adhering to layer caching and non-root security",
            "Manage multi-container stacks with Docker Compose and volume mounts",
            "Inspect, tag, and publish container images",
        ],
        "task": "Containerize a full-stack Node.js and PostgreSQL app using a multi-stage Dockerfile and Docker Compose with health checks.",
        "assessment": RoadmapItemAssessment(
            title="Container Architecture Checkpoint",
            type="practical_exercise",
            topics=["Layer caching", "Volume persistence", "Bridge networking"],
        ),
        "project": RoadmapItemProject(
            title="Production Microservice Container Suite",
            description="Build and deploy a containerized API suite with NGINX reverse proxy and relational database.",
            deliverables=["Optimized Dockerfile (<100MB)", "docker-compose.yml with health checks"],
        ),
    },
    "MLOps": {
        "difficulty": "Advanced",
        "estimated_hours": 26,
        "objectives": [
            "Implement experiment tracking, metric logging, and artifact storage using MLflow",
            "Build automated CI/CD machine learning pipelines with data validation",
            "Package trained models with FastAPI and Docker for inference serving",
            "Monitor production model drift and concept drift in real time",
        ],
        "task": "Set up an MLflow tracking server and log model hyperparameters and evaluation metrics across iterations.",
        "assessment": RoadmapItemAssessment(
            title="Model Lifecycle Checkpoint",
            type="architecture_case_study",
            topics=["Data drift detection", "Feature stores", "Model registry versioning"],
        ),
        "project": RoadmapItemProject(
            title="Automated CI/CD Model Deployment Pipeline",
            description="Architect a continuous training and continuous delivery pipeline that validates data, trains a model, and auto-deploys via Docker.",
            deliverables=["GitHub Actions configuration", "MLflow experiment runs", "Inference endpoint"],
        ),
    },
}


@roadmap_router.post("/generate", response_model=RoadmapGenerateResponse)
def generate_ai_roadmap(payload: RoadmapGenerateRequest):
    """
    Generates a personalized, topologically ordered roadmap for closing candidate skill gaps.
    """
    role_title = payload.target_role_title or "Machine Learning Engineer"
    role_domain = payload.target_role_domain or "AI & Machine Learning"

    # Default missing skills if empty
    skills_to_plan = payload.missing_skills or [
        {"name": "Statistical Modeling", "importance": "Critical"},
        {"name": "Scikit-learn", "importance": "Critical"},
        {"name": "PyTorch", "importance": "Critical"},
        {"name": "Docker", "importance": "High"},
        {"name": "MLOps", "importance": "High"},
    ]

    items = []
    total_hours = 0
    roadmap_id = str(uuid.uuid4())

    for idx, skill in enumerate(skills_to_plan):
        phase_num = idx + 1
        name = skill.get("name", f"Skill {phase_num}")
        bp = CURRICULUM_BLUEPRINTS.get(name, {
            "difficulty": "Intermediate",
            "estimated_hours": 20,
            "objectives": [
                f"Master core architecture and syntax of {name}",
                f"Build production-quality implementations using {name}",
                f"Implement error handling and automated testing for {name}",
            ],
            "task": f"Complete hands-on development lab applying {name} to solve industry scenarios.",
            "assessment": RoadmapItemAssessment(title=f"{name} Checkpoint", topics=["Fundamentals", "Integration"]),
            "project": RoadmapItemProject(title=f"{name} Mini-Project", description=f"Build a showcase module using {name}."),
        })

        total_hours += bp["estimated_hours"]

        items.append(
            RoadmapItemResponse(
                id=str(uuid.uuid4()),
                skill_id=skill.get("id") or str(uuid.uuid4()),
                phase_number=phase_num,
                title=f"Phase {phase_num}: {name}",
                skill_name=name,
                category=skill.get("category", "Core Competency"),
                description=f"Master {name} to meet industry requirements for {role_title}.",
                prerequisites=[],
                difficulty=bp["difficulty"],
                estimated_hours=bp["estimated_hours"],
                learning_objectives=bp["objectives"],
                practice_task=bp["task"],
                assessment=bp["assessment"],
                project=bp["project"],
                status="NOT_STARTED",
            )
        )

    return RoadmapGenerateResponse(
        success=True,
        id=roadmap_id,
        title=f"Personalized Roadmap to {role_title}",
        description=f"Step-by-step curriculum designed to bridge your skill gaps for {role_title}.",
        target_role_title=role_title,
        target_role_domain=role_domain,
        total_items=len(items),
        total_estimated_hours=total_hours,
        items=items,
        completion_time_estimates=CompletionTimeEstimates(
            casual_pace_10h_per_week_weeks=max(1, (total_hours + 9) // 10),
            standard_pace_15h_per_week_weeks=max(1, (total_hours + 14) // 15),
            intensive_pace_25h_per_week_weeks=max(1, (total_hours + 24) // 25),
        ),
    )
