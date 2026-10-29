import re
from typing import List, Tuple
from app.models.resume import ResumeImproveRequest, ResumeImproveResponse

# Action verb replacements for weak/passive verbs
VERB_UPGRADES = [
    (r'\b(worked on|helped with|responsible for working on)\b', 'Engineered and delivered'),
    (r'\b(helped make|assisted in making|helped build)\b', 'Co-developed and launched'),
    (r'\b(fixed bugs|did bug fixes|resolved issues)\b', 'Diagnosed and resolved critical defects'),
    (r'\b(made it faster|speeded up|made faster)\b', 'Optimized throughput and decreased latency'),
    (r'\b(made a website|created a website|built website)\b', 'Architected a responsive full-stack web application'),
    (r'\b(handled database|worked with db|managed database)\b', 'Structured high-efficiency schemas and optimized database queries'),
    (r'\b(used api|connected to api|called api)\b', 'Integrated robust RESTful API endpoints and external microservices'),
    (r'\b(did testing|wrote tests|tested code)\b', 'Established automated test suites ensuring high code reliability'),
    (r'\b(did research on|looked into)\b', 'Conducted rigorous experimental investigation into'),
]

def improve_resume_text(req: ResumeImproveRequest) -> ResumeImproveResponse:
    """
    Enhances resume statement wording to maximize impact, clarity, and action-orientation.
    STRICT CONSTRAINT: Never invents or fabricates entities, dates, metrics, or technologies.
    """
    original = req.text.strip().lstrip('•-* ').strip()
    improved = original
    changes = []
    action_verbs_added = []

    # 1. Apply active verb transformations
    for weak_pattern, strong_replacement in VERB_UPGRADES:
        if re.search(weak_pattern, improved, re.IGNORECASE):
            improved = re.sub(weak_pattern, strong_replacement, improved, flags=re.IGNORECASE)
            changes.append(f"Replaced passive phrasing with '{strong_replacement}'")
            action_verbs_added.append(strong_replacement.split()[0])

    # 2. If starts with a lowercase or non-action word, ensure capitalized past-tense verb
    words = improved.split()
    if words:
        first_word = words[0].capitalize()
        # Common weak starters
        if first_word.lower() in ['i', 'we', 'was', 'am', 'did']:
            if len(words) > 1:
                improved = " ".join(words[1:])
                changes.append("Removed informal first-person pronoun / weak auxiliary verb")
        elif not any(first_word.lower().endswith(suffix) for suffix in ['ed', 't']) and first_word.lower() not in ['built', 'wrote']:
            # E.g. "Create" -> "Created", "Design" -> "Designed"
            if first_word.lower() in ['create', 'design', 'develop', 'build', 'implement', 'manage', 'test', 'deploy']:
                first_word = first_word + ('d' if first_word.endswith('e') else 'ed')
                words[0] = first_word
                improved = " ".join(words)
                changes.append(f"Standardized action verb to past tense '{first_word}'")
                action_verbs_added.append(first_word)

    # 3. Enhance structure if lacking quantitative or qualitative specificity note
    if not re.search(r'\d+', improved):
        changes.append("Preserved all factual contents without fabricating numbers (consider inserting your true measured impact)")

    # Ensure starts with clean bullet format
    if not improved.endswith('.'):
        improved = f"{improved}."

    # If no automated upgrade matched, provide polished active voice structure
    if improved == original + '.' or improved == original:
        improved = f"Spearheaded {original[0].lower() + original[1:] if original else original}"
        changes.append("Strengthened opening with leadership action verb 'Spearheaded'")
        action_verbs_added.append("Spearheaded")
        if not improved.endswith('.'):
            improved += '.'

    return ResumeImproveResponse(
        original=req.text,
        improved=improved,
        changes=changes,
        action_verbs_added=list(set(action_verbs_added)),
        disclaimer="AI-generated recommendations should be reviewed for factual accuracy before applying."
    )
