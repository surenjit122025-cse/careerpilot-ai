from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv
from app.api.resume import router as resume_router
from app.api.career import career_router
from app.api.skills import skills_router
from app.api.roadmap import roadmap_router
from app.api.projects import projects_router

# Load environment configuration
load_dotenv()

app = FastAPI(
    title="CareerPilot AI — ML & Inference Service",
    description="FastAPI service powering resume parsing, semantic matching, and AI career guidance",
    version="1.0.0"
)

# CORS configuration (env-configured origins; avoids wildcard + credentials conflict)
configured_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGIN",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=configured_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health endpoint
@app.get("/health")
def health_check():
    """
    Health check endpoint for the ML service.
    Returns status and service metadata.
    """
    return {
        "success": True,
        "status": "healthy",
        "service": "CareerPilot ML Service",
        "version": "1.0.0"
    }

# Mount AI Routers
app.include_router(resume_router)
app.include_router(career_router, prefix="/ai/career", tags=["Career Recommendations"])
app.include_router(skills_router, prefix="/ai/skills", tags=["Skill Gap Analysis & Graph"])
app.include_router(roadmap_router, prefix="/ai/roadmap", tags=["Learning Roadmap"])
app.include_router(projects_router, prefix="/ai/projects", tags=["AI Project Recommendations"])

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, reload=True)
