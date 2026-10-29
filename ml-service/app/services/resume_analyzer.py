import re
from typing import List, Dict, Any, Tuple
from app.models.resume import ResumeAnalysisRequest, ResumeAnalysisResponse, ScoreBreakdown

# High-demand industry baseline competencies for tech roles
CORE_INDUSTRY_SKILLS = [
    "Python", "JavaScript", "TypeScript", "React", "Node.js", "Express.js",
    "FastAPI", "SQL", "PostgreSQL", "MongoDB", "Redis", "Docker",
    "Kubernetes", "AWS", "Git", "CI/CD", "Linux", "REST APIs",
    "Unit Testing", "Microservices", "Data Structures", "Algorithms"
]

ACTION_VERBS = {
    "built", "developed", "designed", "implemented", "architected", "optimized",
    "spearheaded", "engineered", "created", "deployed", "scaled", "automated",
    "integrated", "authored", "accelerated", "resolved", "maintained", "orchestrated"
}

QUANTIFIABLE_PATTERN = re.compile(
    r'(\b\d+(\.\d+)?%|\b\d+k\b|\b\d+m\b|\b\d+x\b|\b\$\d+|\b\d+\s*(ms|s|seconds|minutes|hours|days|requests|users|records|queries|endpoints))',
    re.IGNORECASE
)

def evaluate_ats_compatibility(data: ResumeAnalysisRequest) -> Tuple[float, List[str], List[str]]:
    """Evaluates ATS readability, contact clarity, and section hygiene."""
    score = 0.0
    strengths = []
    weaknesses = []

    # 1. Contact Information Hygiene (Max 40 pts)
    if data.email:
        score += 15.0
    else:
        weaknesses.append("Missing contact email address in standard header")

    if data.phone:
        score += 15.0
    else:
        weaknesses.append("Missing telephone contact number")

    if data.name:
        score += 10.0

    # 2. Online Portfolios / Links (Max 20 pts)
    if len(data.links) >= 2:
        score += 20.0
        strengths.append("Strong online presence with verified portfolio & professional links")
    elif len(data.links) == 1:
        score += 12.0
    else:
        weaknesses.append("No GitHub, LinkedIn, or portfolio links detected for engineering verification")

    # 3. Standard Section Architecture (Max 30 pts)
    sections_present = sum([
        1 for sec in [data.skills, data.experience, data.education, data.projects] if len(sec) > 0
    ])
    score += (sections_present / 4.0) * 30.0
    if sections_present == 4:
        strengths.append("High ATS compliance with complete standard section demarcations")

    # 4. Text Readability & Density (Max 10 pts)
    raw = data.raw_text or ""
    word_count = len(raw.split())
    if 250 <= word_count <= 1200:
        score += 10.0
    elif word_count > 0:
        score += 5.0

    return min(100.0, score), strengths, weaknesses

def evaluate_technical_skills(skills: List[str]) -> Tuple[float, List[str], List[str], List[str]]:
    """Evaluates volume, category diversity, and depth of technical skills."""
    score = 0.0
    strengths = []
    weaknesses = []
    missing_skills = []

    unique_skills = set(s.strip() for s in skills if s.strip())
    skill_count = len(unique_skills)

    # 1. Skill Volume (Max 40 pts)
    if skill_count >= 15:
        score += 40.0
        strengths.append(f"Extensive technical vocabulary with {skill_count} identified competencies")
    elif skill_count >= 10:
        score += 32.0
        strengths.append(f"Solid technical breadth with {skill_count} identified skills")
    elif skill_count >= 5:
        score += 20.0
    else:
        score += max(5.0, skill_count * 3.0)
        weaknesses.append("Limited technical skill keywords detected (recommend expanding languages & frameworks)")

    # 2. Modern Stack Coverage (Max 40 pts)
    lower_skills = {s.lower() for s in unique_skills}
    categories = {
        "Languages": {"python", "javascript", "typescript", "go", "java", "c++", "rust", "c#", "sql"},
        "Frameworks": {"react", "angular", "vue", "next.js", "node.js", "express.js", "fastapi", "django", "spring"},
        "Databases": {"postgresql", "mysql", "mongodb", "redis", "elasticsearch", "sqlite"},
        "Cloud & DevOps": {"docker", "kubernetes", "aws", "gcp", "azure", "git", "ci/cd", "linux"},
    }

    covered_categories = 0
    for cat_name, cat_set in categories.items():
        if lower_skills.intersection(cat_set):
            covered_categories += 1
            score += 10.0

    if covered_categories >= 3:
        strengths.append("Full-stack diversity spanning languages, frameworks, databases, and infrastructure")
    elif covered_categories < 2:
        weaknesses.append("Narrow technical scope (missing cloud infrastructure or database competencies)")

    # 3. Core Baseline Gap Analysis (Max 20 pts)
    for core in CORE_INDUSTRY_SKILLS:
        if core.lower() not in lower_skills:
            missing_skills.append(core)

    matched_core = len(CORE_INDUSTRY_SKILLS) - len(missing_skills)
    score += (matched_core / len(CORE_INDUSTRY_SKILLS)) * 20.0

    return min(100.0, score), strengths, weaknesses, missing_skills[:8]

def evaluate_projects(projects: List[str]) -> Tuple[float, List[str], List[str]]:
    """Evaluates hands-on project deliverables and technical articulation."""
    score = 0.0
    strengths = []
    weaknesses = []

    count = len(projects)
    if count >= 3:
        score += 40.0
        strengths.append(f"Rich project portfolio featuring {count} distinct technical milestones")
    elif count >= 1:
        score += 25.0
    else:
        weaknesses.append("No technical projects found (recommend showcasing 2-3 end-to-end applications)")
        return 20.0, strengths, weaknesses

    # Action verbs in projects (Max 30 pts)
    action_verb_hits = 0
    for proj in projects:
        words = set(re.findall(r'\b[a-zA-Z]+\b', proj.lower()))
        if words.intersection(ACTION_VERBS):
            action_verb_hits += 1

    if action_verb_hits >= 2:
        score += 30.0
        strengths.append("Project statements use strong action verbs demonstrating engineering initiative")
    elif action_verb_hits >= 1:
        score += 18.0
    else:
        weaknesses.append("Project descriptions rely on passive phrasing rather than strong impact verbs")

    # Technological specificity (Max 30 pts)
    tech_hits = 0
    for proj in projects:
        if any(tech.lower() in proj.lower() for tech in ["react", "node", "api", "database", "sql", "python", "model", "cloud"]):
            tech_hits += 1

    if tech_hits >= 2:
        score += 30.0
    else:
        score += 15.0

    return min(100.0, score), strengths, weaknesses

def evaluate_experience(experience: List[str]) -> Tuple[float, List[str], List[str]]:
    """Evaluates work history, internships, research, and quantifiable impact."""
    score = 0.0
    strengths = []
    weaknesses = []

    count = len(experience)
    if count >= 3:
        score += 40.0
        strengths.append("Demonstrated professional or research track record with multiple contributions")
    elif count >= 1:
        score += 25.0
    else:
        weaknesses.append("No work or internship history detected (highlight academic research or open-source roles)")
        return 25.0, strengths, weaknesses

    # Quantifiable metrics check (Max 40 pts)
    quantifiable_hits = sum(1 for exp in experience if QUANTIFIABLE_PATTERN.search(exp))
    if quantifiable_hits >= 2:
        score += 40.0
        strengths.append("Experience bullets effectively showcase quantified achievements and scale metrics")
    elif quantifiable_hits == 1:
        score += 22.0
    else:
        weaknesses.append("Experience bullets lack quantifiable business/technical impact metrics (e.g., latency, throughput, users)")

    # Action verb kickoff (Max 20 pts)
    action_hits = sum(1 for exp in experience if any(v in exp.lower() for v in ACTION_VERBS))
    score += min(20.0, action_hits * 10.0)

    return min(100.0, score), strengths, weaknesses

def evaluate_education(education: List[str]) -> Tuple[float, List[str], List[str]]:
    """Evaluates academic credentials, degree, and relevant coursework."""
    score = 0.0
    strengths = []
    weaknesses = []

    if not education:
        weaknesses.append("No education credentials found")
        return 30.0, strengths, weaknesses

    full_edu_text = " ".join(education).lower()

    # Degree recognized (Max 50 pts)
    degrees = ["bachelor", "b.s", "b.tech", "master", "m.s", "ph.d", "associate", "b.e", "computer science", "engineering"]
    if any(d in full_edu_text for d in degrees):
        score += 50.0
        strengths.append("Relevant STEM degree credentials explicitly highlighted")
    else:
        score += 25.0

    # University / Institution recognized (Max 30 pts)
    institutions = ["university", "institute", "college", "school", "mit", "polytechnic", "academy"]
    if any(inst in full_edu_text for inst in institutions):
        score += 30.0
    else:
        score += 15.0

    # Coursework or graduation year (Max 20 pts)
    if "coursework" in full_edu_text or re.search(r'\b202[0-9]\b', full_edu_text):
        score += 20.0
    else:
        score += 10.0

    return min(100.0, score), strengths, weaknesses

def evaluate_achievements(certifications: List[str], achievements: List[str]) -> Tuple[float, List[str], List[str]]:
    """Evaluates extracurricular validation: certifications, hackathons, and honors."""
    score = 0.0
    strengths = []
    weaknesses = []

    cert_count = len(certifications)
    achieve_count = len(achievements)

    if cert_count > 0:
        score += min(50.0, cert_count * 25.0)
        strengths.append(f"Industry certifications verified ({cert_count} credentials detected)")
    else:
        weaknesses.append("No recognized cloud or engineering certifications listed")

    if achieve_count > 0:
        score += min(50.0, achieve_count * 25.0)
        strengths.append("Competitive honors or hackathon achievements demonstrate initiative")
    else:
        weaknesses.append("Extracurricular competitive awards or hackathon participation not mentioned")

    return max(20.0, min(100.0, score)), strengths, weaknesses

def evaluate_formatting(data: ResumeAnalysisRequest) -> Tuple[float, List[str], List[str]]:
    """Evaluates formatting quality, section balance, and text density."""
    score = 70.0
    strengths = []
    weaknesses = []

    # Check for empty sections
    empty_sections = []
    if not data.skills: empty_sections.append("Skills")
    if not data.experience: empty_sections.append("Experience")
    if not data.projects: empty_sections.append("Projects")
    if not data.education: empty_sections.append("Education")

    if not empty_sections:
        score += 30.0
        strengths.append("Well-balanced document density with zero empty core sections")
    else:
        score -= len(empty_sections) * 10.0
        weaknesses.append(f"Incomplete document structure missing: {', '.join(empty_sections)}")

    return max(30.0, min(100.0, score)), strengths, weaknesses

def analyze_resume_data(data: ResumeAnalysisRequest) -> ResumeAnalysisResponse:
    """Orchestrates comprehensive multi-dimensional scoring and analysis."""
    ats_score, ats_str, ats_wk = evaluate_ats_compatibility(data)
    skills_score, skills_str, skills_wk, missing_skills = evaluate_technical_skills(data.skills)
    projects_score, proj_str, proj_wk = evaluate_projects(data.projects)
    exp_score, exp_str, exp_wk = evaluate_experience(data.experience)
    edu_score, edu_str, edu_wk = evaluate_education(data.education)
    achieve_score, ach_str, ach_wk = evaluate_achievements(data.certifications, data.achievements)
    format_score, fmt_str, fmt_wk = evaluate_formatting(data)

    # Weighted transparent score formula
    weighted_total = (
        ats_score * 0.20 +
        skills_score * 0.25 +
        projects_score * 0.20 +
        exp_score * 0.15 +
        edu_score * 0.10 +
        achieve_score * 0.05 +
        format_score * 0.05
    )
    overall_score = int(round(weighted_total))

    # Aggregate strengths & weaknesses
    all_strengths = ats_str + skills_str + proj_str + exp_str + ach_str + fmt_str
    all_weaknesses = ats_wk + skills_wk + proj_wk + exp_wk + ach_wk + fmt_wk

    # Generate targeted recommendations based on weaknesses
    recommendations = []
    if any("quantifiable" in w.lower() for w in all_weaknesses):
        recommendations.append("Apply the Google XYZ Formula: 'Accomplished [X], as measured by [Y], by doing [Z]' to experience bullets.")
    if any("links" in w.lower() or "github" in w.lower() for w in all_weaknesses):
        recommendations.append("Add clickable links to your GitHub profile and live deployed demo URLs for each major project.")
    if missing_skills:
        top_missing = ", ".join(missing_skills[:3])
        recommendations.append(f"Strengthen tech stack market readiness by building familiarity with high-demand keywords: {top_missing}.")
    if any("certifications" in w.lower() for w in all_weaknesses):
        recommendations.append("Consider earning foundational certifications (e.g. AWS Certified Cloud Practitioner) to boost recruiter search ranking.")
    if any("passive" in w.lower() for w in all_weaknesses):
        recommendations.append("Begin every project and experience bullet point with a high-impact past-tense action verb (e.g. Architected, Engineered, Optimized).")

    if not recommendations:
        recommendations.append("Maintain resume freshness by appending newly mastered frameworks and performance optimization metrics.")

    # Quality classification
    if overall_score >= 85:
        quality = "Tier 1 — High ATS Competitive (Top 10% of applicants)"
    elif overall_score >= 70:
        quality = "Tier 2 — Solid Competence (Ready for competitive tech applications)"
    elif overall_score >= 50:
        quality = "Tier 3 — Moderate Foundation (Requires metric quantification & skill additions)"
    else:
        quality = "Tier 4 — Emerging Draft (Requires substantial structural & technical enrichment)"

    breakdown = ScoreBreakdown(
        ats_compatibility=round(ats_score, 1),
        technical_skills=round(skills_score, 1),
        projects=round(projects_score, 1),
        experience=round(exp_score, 1),
        education=round(edu_score, 1),
        achievements=round(achieve_score, 1),
        formatting=round(format_score, 1)
    )

    return ResumeAnalysisResponse(
        overall_score=overall_score,
        breakdown=breakdown,
        strengths=all_strengths[:5],
        weaknesses=all_weaknesses[:5],
        missing_skills=missing_skills,
        recommendations=recommendations[:5],
        quality_assessment=quality
    )
