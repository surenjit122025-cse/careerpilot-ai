"""
AI Career Recommendation Engine for CareerPilot AI
Computes explainable, transparent career role match scores and skill-gap breakdowns.
"""

from typing import List, Dict, Any, Tuple
import re
from app.models.career import (
    CandidateProfileInput,
    CareerRoleBenchmark,
    CareerRoleRecommendation,
    MatchingSkillDetail,
    MissingSkillDetail,
    ScoreBreakdown,
    RoleSkillRequirement,
)

PROFICIENCY_RANKS = {
    "none": 0,
    "beginner": 1,
    "intermediate": 2,
    "advanced": 3,
    "expert": 4,
}

STEM_KEYWORDS = [
    "computer science", "computer engineering", "information technology",
    "data science", "software engineering", "artificial intelligence",
    "electronics", "mathematics", "statistics", "electrical", "b.tech", "bca", "mca", "b.e."
]


def normalize_token(s: str) -> str:
    """Normalize string for fuzzy taxonomy matching."""
    return re.sub(r'[^a-z0-9]', '', (s or '').lower())


def extract_candidate_skills_map(candidate: CandidateProfileInput) -> Dict[str, Dict[str, Any]]:
    """
    Builds a unified map of candidate skills normalized by name,
    incorporating explicit profile skills and parsed resume skills.
    """
    skills_map = {}

    # 1. From profile skills
    for s in candidate.skills:
        name = s.name.strip()
        norm = normalize_token(name)
        if norm:
            skills_map[norm] = {
                "name": name,
                "proficiency": (s.proficiency_level or "Intermediate").title(),
                "source": s.source or "profile",
                "skill_id": s.skill_id or "",
            }

    # 2. From resume analysis skills if present
    if candidate.resume_analysis and isinstance(candidate.resume_analysis, dict):
        resume_skills = candidate.resume_analysis.get("skills", [])
        if isinstance(resume_skills, list):
            for item in resume_skills:
                skill_name = item if isinstance(item, str) else item.get("name", "")
                norm = normalize_token(skill_name)
                if norm and norm not in skills_map:
                    skills_map[norm] = {
                        "name": skill_name,
                        "proficiency": "Intermediate",
                        "source": "resume",
                        "skill_id": "",
                    }

    return skills_map


def compute_skill_match(
    required_skills: List[RoleSkillRequirement],
    candidate_skills: Dict[str, Dict[str, Any]],
) -> Tuple[float, List[MatchingSkillDetail], List[MissingSkillDetail]]:
    """
    Calculates the skill match score and delineates matching vs missing skills.
    """
    if not required_skills:
        return 75.0, [], []

    total_weighted_points = 0.0
    total_possible_weights = 0.0
    matching_list: List[MatchingSkillDetail] = []
    missing_list: List[MissingSkillDetail] = []

    priority_counter = 1

    for req in required_skills:
        req_norm = normalize_token(req.name)
        weight = req.weight or 1.00
        importance = req.importance or "Critical"
        req_prof = req.required_proficiency or "Intermediate"
        req_rank = PROFICIENCY_RANKS.get(req_prof.lower(), 2)

        total_possible_weights += weight

        # Check candidate possession
        matched_candidate_skill = None
        for cand_norm, cand_data in candidate_skills.items():
            if cand_norm == req_norm or (len(cand_norm) > 3 and (cand_norm in req_norm or req_norm in cand_norm)):
                matched_candidate_skill = cand_data
                break

        if matched_candidate_skill:
            cand_prof = matched_candidate_skill["proficiency"]
            cand_rank = PROFICIENCY_RANKS.get(cand_prof.lower(), 2)

            if cand_rank >= req_rank:
                ratio = 1.0
            elif cand_rank == req_rank - 1:
                ratio = 0.75
            else:
                ratio = 0.50

            total_weighted_points += (weight * ratio)

            matching_list.append(
                MatchingSkillDetail(
                    skill_id=req.skill_id,
                    name=req.name,
                    candidate_proficiency=cand_prof,
                    required_proficiency=req_prof,
                    importance=importance,
                    source=matched_candidate_skill["source"],
                )
            )
        else:
            # Missing skill
            # Gap severity mapped from importance
            gap_severity = importance if importance in ["Critical", "High", "Medium", "Low"] else "High"

            missing_list.append(
                MissingSkillDetail(
                    skill_id=req.skill_id,
                    name=req.name,
                    required_proficiency=req_prof,
                    importance=importance,
                    gap_severity=gap_severity,
                    weight=weight,
                    priority=priority_counter,
                )
            )
            priority_counter += 1

    # Sort missing skills so Critical and High weights appear first
    missing_list.sort(key=lambda m: (0 if m.importance == "Critical" else (1 if m.importance == "High" else 2), -m.weight))
    # Re-index priorities
    for idx, item in enumerate(missing_list):
        item.priority = idx + 1

    raw_skill_score = (total_weighted_points / total_possible_weights) * 100.0 if total_possible_weights > 0 else 50.0
    return min(100.0, max(0.0, raw_skill_score)), matching_list, missing_list


def compute_interest_match(role: CareerRoleBenchmark, candidate: CandidateProfileInput) -> float:
    """
    Scores alignment between role and candidate's declared domains and preferred roles.
    """
    if not candidate.interests:
        return 50.0

    pref_roles = [r.lower() for r in (candidate.interests.preferred_roles or [])]
    int_domains = [d.lower() for d in (candidate.interests.interested_domains or [])]

    role_title = role.title.lower()
    role_slug = role.slug.lower().replace("-", " ")
    role_domain = role.domain.lower()

    # Exact or substring match in preferred roles -> 100
    for pr in pref_roles:
        if pr in role_title or role_title in pr or pr in role_slug:
            return 100.0

    # Domain match in interested domains -> 90
    for idom in int_domains:
        if idom in role_domain or role_domain in idom:
            return 90.0

    # Soft domain overlap
    cross_domains = {
        "web development": ["software development", "full stack", "frontend", "backend"],
        "software development": ["web development", "backend developer", "systems engineering"],
        "ai & machine learning": ["data & analytics", "data science", "machine learning"],
        "data & analytics": ["ai & machine learning", "data analyst", "business intelligence"],
        "infrastructure & operations": ["cloud computing", "devops", "systems administration"],
        "security": ["cybersecurity", "infrastructure & operations", "network security"],
    }

    for key, related in cross_domains.items():
        if key in role_domain:
            for idom in int_domains:
                if any(rel in idom for rel in related):
                    return 75.0

    return 40.0


def compute_projects_relevance(role: CareerRoleBenchmark, candidate: CandidateProfileInput) -> float:
    """
    Assesses project portfolio relevancy against the target career role requirements.
    """
    all_projects = []
    if candidate.projects:
        all_projects.extend(candidate.projects)

    # Also check parsed resume projects
    if candidate.resume_analysis and isinstance(candidate.resume_analysis, dict):
        res_projs = candidate.resume_analysis.get("projects", [])
        if isinstance(res_projs, list):
            for rp in res_projs:
                if isinstance(rp, dict):
                    all_projects.append(
                        type("Proj", (), {
                            "title": rp.get("title", rp.get("name", "")),
                            "description": rp.get("description", rp.get("summary", "")),
                            "tech_stack": rp.get("technologies", rp.get("tech_stack", [])),
                        })
                    )

    if not all_projects:
        return 45.0

    # Collect all text from projects
    project_corpus = ""
    for p in all_projects:
        project_corpus += f" {getattr(p, 'title', '')} {getattr(p, 'description', '')} "
        tech_list = getattr(p, "tech_stack", [])
        if isinstance(tech_list, list):
            project_corpus += " ".join(str(t) for t in tech_list)
    project_corpus = project_corpus.lower()

    # Check matches against role skills and domain keywords
    hits = 0
    total_checks = max(len(role.required_skills), 3)

    for req in role.required_skills:
        token = req.name.lower()
        if token in project_corpus or normalize_token(token) in normalize_token(project_corpus):
            hits += 1

    if role.domain.lower() in project_corpus:
        hits += 1

    ratio = min(1.0, hits / total_checks)
    base_score = 50.0 + (ratio * 45.0)
    # Add bonus for multi-project portfolio
    if len(all_projects) >= 2:
        base_score += 5.0

    return min(100.0, max(20.0, base_score))


def compute_experience_match(role: CareerRoleBenchmark, candidate: CandidateProfileInput) -> float:
    """
    Evaluates experience background fit.
    """
    exp_level = (candidate.experience_level or "Entry-level").lower()

    # If student has internships or work experience entries
    work_count = len(candidate.experience_entries or [])
    if candidate.resume_analysis and isinstance(candidate.resume_analysis, dict):
        res_exp = candidate.resume_analysis.get("experience", [])
        if isinstance(res_exp, list):
            work_count = max(work_count, len(res_exp))

    if "mid" in exp_level or "senior" in exp_level or work_count >= 2:
        return 95.0
    elif "junior" in exp_level or "1" in exp_level or work_count >= 1:
        return 85.0
    elif "student" in exp_level or "entry" in exp_level or "fresher" in exp_level:
        return 75.0
    return 70.0


def compute_education_match(candidate: CandidateProfileInput) -> float:
    """
    Scores academic background relevance.
    """
    if not candidate.education:
        return 75.0

    degree_text = f"{candidate.education.degree or ''} {candidate.education.branch or ''}".lower()

    if any(stem in degree_text for stem in STEM_KEYWORDS):
        return 95.0
    elif "bachelor" in degree_text or "master" in degree_text or "engineering" in degree_text:
        return 85.0
    return 70.0


def generate_fit_rationale(
    role: CareerRoleBenchmark,
    matching_skills: List[MatchingSkillDetail],
    score_breakdown: ScoreBreakdown,
    candidate: CandidateProfileInput,
) -> str:
    """
    Generates a personalized, transparent explanation of why this role fits the student.
    """
    matching_names = [m.name for m in matching_skills[:4]]
    skills_phrase = f"matches {len(matching_skills)} of your verified skills including {', '.join(matching_names)}" if matching_names else "builds on your foundational software skills"

    domain_phrase = f"aligns directly with your interest in {role.domain}" if score_breakdown.interest_score >= 80 else "presents an expanding high-demand trajectory in modern tech"

    if score_breakdown.projects_score >= 75:
        project_phrase = "Your hands-on projects demonstrate strong practical application in this domain."
    else:
        project_phrase = "Building one focused capstone in this specialty will rapidly elevate your hiring readiness."

    return f"This role {skills_phrase} and {domain_phrase}. {project_phrase}"


def generate_recommended_next_step(
    role: CareerRoleBenchmark,
    missing_skills: List[MissingSkillDetail],
) -> str:
    """
    Generates a targeted, actionable next step highlighting the most urgent skill gap.
    """
    if not missing_skills:
        return f"Your skill set strongly matches {role.title}! Focus on preparing for technical interviews and polishing system design concepts."

    critical_missing = [m for m in missing_skills if m.importance == "Critical"]
    top_target = critical_missing[0] if critical_missing else missing_skills[0]

    other_targets = [m.name for m in (critical_missing[1:3] if critical_missing else missing_skills[1:3])]
    supplementary = f" alongside {', '.join(other_targets)}" if other_targets else ""

    return f"Prioritize acquiring {top_target.required_proficiency} proficiency in {top_target.name}{supplementary} to eliminate your primary skill gap for this role."


def recommend_careers(
    candidate: CandidateProfileInput,
    benchmark_roles: List[CareerRoleBenchmark],
) -> List[CareerRoleRecommendation]:
    """
    Main orchestration function computing explainable match scores for all roles.
    """
    candidate_skills = extract_candidate_skills_map(candidate)
    recommendations: List[CareerRoleRecommendation] = []

    for role in benchmark_roles:
        # 1. Skill Match Score (50%)
        skill_score, matching_skills, missing_skills = compute_skill_match(
            role.required_skills,
            candidate_skills,
        )

        # 2. Domain & Role Interest (20%)
        interest_score = compute_interest_match(role, candidate)

        # 3. Project Relevance (15%)
        project_score = compute_projects_relevance(role, candidate)

        # 4. Experience Level (10%)
        exp_score = compute_experience_match(role, candidate)

        # 5. Education Relevance (5%)
        edu_score = compute_education_match(candidate)

        # Composite Match Score: 50% Skills + 20% Interests + 15% Projects + 10% Experience + 5% Education
        overall_score = round(
            (0.50 * skill_score) +
            (0.20 * interest_score) +
            (0.15 * project_score) +
            (0.10 * exp_score) +
            (0.05 * edu_score),
            1
        )
        overall_score = min(100.0, max(10.0, overall_score))

        breakdown = ScoreBreakdown(
            skills_score=round(skill_score, 1),
            interest_score=round(interest_score, 1),
            projects_score=round(project_score, 1),
            experience_score=round(exp_score, 1),
            education_score=round(edu_score, 1),
        )

        why_fits = generate_fit_rationale(role, matching_skills, breakdown, candidate)
        next_step = generate_recommended_next_step(role, missing_skills)

        recommendations.append(
            CareerRoleRecommendation(
                role_id=role.id,
                title=role.title,
                slug=role.slug,
                domain=role.domain,
                description=role.description or "",
                salary_min=role.salary_min or 70000,
                salary_max=role.salary_max or 140000,
                market_demand_index=role.market_demand_index or 0.85,
                match_score=overall_score,
                matching_skills=matching_skills,
                missing_skills=missing_skills,
                why_fits=why_fits,
                recommended_next_step=next_step,
                score_breakdown=breakdown,
            )
        )

    # Sort descending by match_score
    recommendations.sort(key=lambda r: r.match_score, reverse=True)
    return recommendations
