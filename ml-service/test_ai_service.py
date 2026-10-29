import sys
from app.models.resume import ResumeAnalysisRequest, ResumeImproveRequest
from app.services.resume_analyzer import analyze_resume_data
from app.services.resume_improver import improve_resume_text

def main():
    print("Testing ML Service Resume Analysis Engine...", flush=True)

    payload = ResumeAnalysisRequest(
        name="Alex Chen",
        email="alex.chen@mit.edu",
        phone="+1-617-555-0199",
        links=["https://linkedin.com/in/alexchen", "https://github.com/alexchen"],
        education=[
            "Massachusetts Institute of Technology - B.S. in Computer Science (2022 - 2026)",
            "Relevant Coursework: Distributed Systems, Deep Learning"
        ],
        skills=[
            "Python", "TypeScript", "JavaScript", "React", "Node.js", "Express.js",
            "FastAPI", "SQL", "PostgreSQL", "Docker", "AWS", "Git"
        ],
        experience=[
            "Software Engineering Intern at CloudScale (Summer 2024)",
            "Optimized PostgreSQL query performance, reducing p99 latency from 450ms to 85ms across 1M daily requests.",
            "Built high-throughput microservices in Node.js and FastAPI."
        ],
        projects=[
            "CareerPilot AI: Full-stack career platform built with Express, FastAPI, and PostgreSQL.",
            "Designed and implemented real-time canvas drawing with WebSockets and OT conflict resolution."
        ],
        certifications=["AWS Certified Cloud Practitioner"],
        achievements=["1st Place - MIT Hackathon 2024"]
    )

    res = analyze_resume_data(payload)
    print(f"[PASS] Resume Score: {res.overall_score}/100", flush=True)
    print(f"[PASS] Quality Tier: {res.quality_assessment}", flush=True)
    print(f"[PASS] Breakdown: ATS={res.breakdown.ats_compatibility}, Skills={res.breakdown.technical_skills}, Projects={res.breakdown.projects}, Exp={res.breakdown.experience}, Edu={res.breakdown.education}, Ach={res.breakdown.achievements}, Fmt={res.breakdown.formatting}", flush=True)
    assert res.overall_score > 0
    assert len(res.strengths) > 0
    assert len(res.recommendations) > 0
    print(f"[PASS] Strengths ({len(res.strengths)}): {res.strengths[0]}", flush=True)
    print(f"[PASS] Recommendations ({len(res.recommendations)}): {res.recommendations[0]}", flush=True)
    print(f"[PASS] Missing Skills Identified: {res.missing_skills}", flush=True)

    print("\nTesting Resume Improvement Engine...", flush=True)
    imp_req = ResumeImproveRequest(
        text="helped build a website and worked with db and fixed bugs",
        section="experience"
    )
    imp_res = improve_resume_text(imp_req)
    print(f"  Original:    {imp_res.original}", flush=True)
    print(f"  Improved:    {imp_res.improved}", flush=True)
    print(f"  Changes:     {imp_res.changes}", flush=True)
    print(f"  Verbs Added: {imp_res.action_verbs_added}", flush=True)
    print(f"  Disclaimer:  {imp_res.disclaimer}", flush=True)
    assert imp_res.improved != imp_res.original
    assert len(imp_res.action_verbs_added) > 0
    assert "disclaimer" in imp_res.model_dump()

    print("\n[SUCCESS] ALL FASTAPI ML-SERVICE COMPONENT TESTS PASSED!", flush=True)

if __name__ == "__main__":
    main()
