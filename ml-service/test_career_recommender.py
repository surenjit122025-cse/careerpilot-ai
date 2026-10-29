import sys
from app.models.career import (
    CandidateProfileInput,
    CandidateSkill,
    CandidateEducation,
    CandidateProject,
    CandidateInterests,
)
from app.services.career_recommender import recommend_careers
from app.api.career import DEFAULT_BENCHMARK_ROLES

print("Testing ML Service Career Recommendation Engine...")

candidate = CandidateProfileInput(
    skills=[
        CandidateSkill(name="Python", proficiency_level="Advanced"),
        CandidateSkill(name="Scikit-learn", proficiency_level="Advanced"),
        CandidateSkill(name="Statistical Modeling", proficiency_level="Advanced"),
        CandidateSkill(name="Pandas & NumPy", proficiency_level="Advanced"),
        CandidateSkill(name="SQL", proficiency_level="Intermediate"),
    ],
    education=CandidateEducation(
        degree="B.Tech",
        branch="Computer Science & Engineering",
        college="National Institute of Technology",
        graduation_year=2026,
    ),
    projects=[
        CandidateProject(
            title="Customer Churn Prediction",
            description="Built predictive machine learning models using Scikit-learn, Statistical Modeling, Pandas, and exploratory data analysis.",
            tech_stack=["Python", "Scikit-learn", "Pandas & NumPy", "SQL"],
        )
    ],
    interests=CandidateInterests(
        interested_domains=["AI & Machine Learning", "Data & Analytics"],
        preferred_roles=["Data Scientist", "Machine Learning Engineer"],
        work_preference="Flexible",
    ),
    experience_level="Student / Entry-level",
)

results = recommend_careers(candidate, DEFAULT_BENCHMARK_ROLES)

print(f"[PASS] Total evaluated roles: {len(results)}")
for r in results[:4]:
    print(f"[PASS] {r.title} — {r.match_score}% (Skills: {r.score_breakdown.skills_score}%, Int: {r.score_breakdown.interest_score}%)")
    print(f"       Matching: {[m.name for m in r.matching_skills]}")
    print(f"       Missing: {[m.name for m in r.missing_skills[:3]]}")
    print(f"       Why fits: {r.why_fits}")
    print(f"       Next step: {r.recommended_next_step}\n")

# Assertions
assert len(results) == len(DEFAULT_BENCHMARK_ROLES)
top_role = results[0]
assert top_role.title in ["Data Scientist", "Machine Learning Engineer", "Data Analyst"]
assert top_role.match_score >= 80.0
assert len(top_role.matching_skills) >= 3
assert top_role.why_fits != ""
assert top_role.recommended_next_step != ""

print("[SUCCESS] ALL ML SERVICE CAREER RECOMMENDATION TESTS PASSED!")
