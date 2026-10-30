"""
CareerPilot AI — Python Skill Gap Analysis & Graph Engine (Phase 9)
"""

import re
from typing import List, Dict, Any, Optional

PROFICIENCY_RANKS = {
    "none": 0,
    "beginner": 1,
    "intermediate": 2,
    "advanced": 3,
    "expert": 4,
}

CANONICAL_PREREQUISITES = [
    {"skill_name": "PyTorch", "prerequisite_name": "Python", "relationship_type": "strictly_required", "description": "Python programming required before neural network tensor implementation."},
    {"skill_name": "PyTorch", "prerequisite_name": "Pandas & NumPy", "relationship_type": "strictly_required", "description": "Vectorized linear algebra and matrix manipulation required for tensor computation."},
    {"skill_name": "MLOps", "prerequisite_name": "Docker", "relationship_type": "strictly_required", "description": "Containerization is required before building automated model deployment pipelines."},
    {"skill_name": "MLOps", "prerequisite_name": "CI/CD Pipelines", "relationship_type": "strictly_required", "description": "Automated testing and continuous delivery pipelines are the backbone of MLOps."},
    {"skill_name": "Kubernetes", "prerequisite_name": "Docker", "relationship_type": "strictly_required", "description": "Container packaging primitives must be mastered before multi-node cluster orchestration."},
    {"skill_name": "Docker", "prerequisite_name": "Linux Administration", "relationship_type": "strictly_required", "description": "Kernel namespaces, cgroups, and POSIX permissions underwrite container runtimes."},
    {"skill_name": "React", "prerequisite_name": "JavaScript", "relationship_type": "strictly_required", "description": "JavaScript ES6+ fundamentals required prior to declarative React state management."},
    {"skill_name": "Next.js", "prerequisite_name": "React", "relationship_type": "strictly_required", "description": "Component lifecycle and virtual DOM fundamentals required before server-side rendering."},
    {"skill_name": "System Design & Architecture", "prerequisite_name": "Data Structures & Algorithms", "relationship_type": "strictly_required", "description": "Complexity trade-offs and data structures underwrite scalable distributed systems."},
    {"skill_name": "Scikit-learn", "prerequisite_name": "Python", "relationship_type": "strictly_required", "description": "Python programming syntax and OOP principles required for Scikit-learn model fitting."},
    {"skill_name": "Scikit-learn", "prerequisite_name": "Statistical Modeling", "relationship_type": "strictly_required", "description": "Probability, hypothesis testing, and loss functions required to evaluate algorithms."},
    {"skill_name": "Large Language Models (LLMs)", "prerequisite_name": "PyTorch", "relationship_type": "strictly_required", "description": "Deep learning foundations required for fine-tuning transformer architectures."},
    {"skill_name": "LangChain / LlamaIndex", "prerequisite_name": "Large Language Models (LLMs)", "relationship_type": "strictly_required", "description": "Model capabilities and token economics required before multi-step agent orchestration."},
    {"skill_name": "Terraform", "prerequisite_name": "AWS", "relationship_type": "strictly_required", "description": "Cloud service architecture must be understood prior to writing declarative IaC templates."},
]

RECOMMENDATION_REASONS = {
    "PyTorch": "Essential Deep Learning framework required for designing, training, and deploying neural network architectures into production.",
    "Docker": "Industry standard containerization engine required for packaging microservices and ML models into portable, immutable artifacts.",
    "Statistical Modeling": "Mathematical foundation essential for hypothesis testing, probability calculations, regression analysis, and algorithmic validation.",
    "MLOps": "Critical discipline for automating model tracking, continuous training, CI/CD model delivery, and latency monitoring in distributed environments.",
    "AWS": "Leading public cloud provider powering scalable compute, managed database clusters, serverless functions, and enterprise infrastructure.",
    "Python": "Standard language for machine learning, artificial intelligence, data pipelines, and high-performance backend systems.",
    "React": "Premier declarative UI library required for building responsive, component-based single-page web applications with high user interactivity.",
    "Kubernetes": "Enterprise-grade orchestrator required for container scaling, automated rollouts, service discovery, and cluster health monitoring.",
    "Data Structures & Algorithms": "Core computer science pillar required for algorithmic efficiency, optimal memory management, and technical coding interview mastery.",
    "System Design & Architecture": "High-level engineering skill required for designing resilient, fault-tolerant, horizontally scalable distributed architectures.",
    "Large Language Models (LLMs)": "Core generative AI capability required for fine-tuning, inference orchestration, and building autonomous agentic applications.",
}

def normalize_token(text: str) -> str:
    if not text:
        return ""
    return re.sub(r"[^a-z0-9]", "", text.lower())

def slugify(text: str) -> str:
    if not text:
        return ""
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)
    return re.sub(r"[\s_-]+", "-", text).strip("-")

def analyze_skill_gaps(
    target_role: Dict[str, Any],
    candidate_skills: List[Dict[str, Any]],
    required_skills: List[Dict[str, Any]],
    prerequisites: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    prereqs = prerequisites or CANONICAL_PREREQUISITES

    candidate_map = {}
    for cs in candidate_skills:
        name = cs.get("name", "")
        norm = normalize_token(name)
        prof = cs.get("proficiency_level") or cs.get("proficiencyLevel") or "Intermediate"
        rank = PROFICIENCY_RANKS.get(prof.lower(), 2)
        candidate_map[norm] = {"name": name, "proficiency": prof, "rank": rank}

    evaluated_skills = []
    total_weights = 0.0
    weighted_score = 0.0

    for req in required_skills:
        name = req.get("name", "")
        norm = normalize_token(name)
        c_skill = candidate_map.get(norm)

        req_prof = req.get("required_proficiency", "Intermediate")
        req_rank = PROFICIENCY_RANKS.get(req_prof.lower(), 2)
        cur_prof = c_skill["proficiency"] if c_skill else "None"
        cur_rank = c_skill["rank"] if c_skill else 0

        gap_depth = max(0, req_rank - cur_rank)

        if cur_rank >= req_rank:
            status = "MATCHED"
            severity = "None"
        elif cur_rank > 0:
            status = "PROFICIENCY_GAP"
            severity = req.get("importance", "High")
        else:
            status = "MISSING"
            severity = req.get("importance", "Critical")

        why_rec = RECOMMENDATION_REASONS.get(
            name,
            f"{name} is a {req.get('importance', 'key').lower()} skill required for {target_role.get('title', 'this role')} to meet production benchmarks."
        )

        matched_prereqs = []
        for p in prereqs:
            if normalize_token(p.get("skill_name", "")) == norm:
                p_norm = normalize_token(p.get("prerequisite_name", ""))
                has_p = p_norm in candidate_map
                matched_prereqs.append({
                    "name": p.get("prerequisite_name"),
                    "relationship_type": p.get("relationship_type", "strictly_required"),
                    "description": p.get("description", ""),
                    "status": "MATCHED" if has_p else "MISSING",
                    "current_proficiency": candidate_map[p_norm]["proficiency"] if has_p else "None",
                })

        weight = float(req.get("weight", 1.0))
        total_weights += weight
        if status == "MATCHED":
            weighted_score += 1.0 * weight
        elif status == "PROFICIENCY_GAP":
            weighted_score += (cur_rank / req_rank) * weight

        evaluated_skills.append({
            "skill_id": req.get("skill_id", f"skill-{slugify(name)}"),
            "skill_name": name,
            "category": req.get("category", "General"),
            "importance": req.get("importance", "Critical"),
            "is_core": req.get("is_core", True),
            "required_proficiency": req_prof,
            "required_rank": req_rank,
            "current_proficiency": cur_prof,
            "current_rank": cur_rank,
            "gap_depth": gap_depth,
            "status": status,
            "gap_severity": severity,
            "weight": weight,
            "why_recommended": why_rec,
            "prerequisites": matched_prereqs,
        })

    overall_match = round((weighted_score / total_weights) * 100) if total_weights > 0 else 0

    grouped_gaps = {
        "critical": [s for s in evaluated_skills if s["gap_severity"] == "Critical" and s["status"] != "MATCHED"],
        "high": [s for s in evaluated_skills if s["gap_severity"] == "High" and s["status"] != "MATCHED"],
        "medium": [s for s in evaluated_skills if s["gap_severity"] == "Medium" and s["status"] != "MATCHED"],
        "low": [s for s in evaluated_skills if s["gap_severity"] == "Low" and s["status"] != "MATCHED"],
        "matched": [s for s in evaluated_skills if s["status"] == "MATCHED"],
    }

    missing_and_gaps = [s for s in evaluated_skills if s["status"] != "MATCHED"]
    sev_order = {"Critical": 0, "High": 1, "Medium": 2, "Low": 3, "None": 4}
    missing_and_gaps.sort(
        key=lambda x: (
            sev_order.get(x["gap_severity"], 4),
            0 if x["is_core"] else 1,
            -x["gap_depth"],
            -x["weight"],
        )
    )

    prioritized = []
    for idx, item in enumerate(missing_and_gaps):
        adv = (
            f"Start with foundational tutorials in {item['skill_name']} and complete hands-on labs."
            if item["status"] == "MISSING"
            else f"Advance your proficiency in {item['skill_name']} from {item['current_proficiency']} to {item['required_proficiency']} by building production features."
        )
        prioritized.append({
            **item,
            "priority_rank": idx + 1,
            "action_advice": adv,
        })

    stats = {
        "total_required": len(evaluated_skills),
        "matched_count": len(grouped_gaps["matched"]),
        "gap_count": len(missing_and_gaps),
        "missing_count": len([s for s in evaluated_skills if s["status"] == "MISSING"]),
        "critical_gap_count": len(grouped_gaps["critical"]),
        "high_gap_count": len(grouped_gaps["high"]),
        "medium_gap_count": len(grouped_gaps["medium"]),
        "readiness_score": overall_match,
    }

    return {
        "success": True,
        "target_role": target_role,
        "overall_match": overallMatch if (overallMatch := overall_match) is not None else 0,
        "stats": stats,
        "grouped_gaps": grouped_gaps,
        "prioritized_missing_skills": prioritized,
        "comparison_matrix": evaluated_skills,
    }

def build_skill_graph(
    target_role: Dict[str, Any],
    gap_analysis: Dict[str, Any],
    prerequisites: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    prereqs = prerequisites or CANONICAL_PREREQUISITES
    comp_matrix = gap_analysis.get("comparison_matrix", [])

    nodes = []
    edges = []
    node_ids = set()

    # Level 0: Career Role
    root_id = f"role-{slugify(target_role.get('title', 'target-career'))}"
    root_node = {
        "id": root_id,
        "label": target_role.get("title", "Target Role"),
        "category": target_role.get("domain", "Career Track"),
        "level": 0,
        "type": "career",
        "status": "TARGET",
        "importance": "Target Role",
        "why_recommended": f"Target career track in {target_role.get('domain', 'Engineering')}.",
    }
    nodes.append(root_node)
    node_ids.add(root_id)

    # Levels 1 & 2: Core & Advanced
    for skill in comp_matrix:
        is_core = skill.get("is_core", True)
        level = 1 if is_core else 2
        stype = "core" if is_core else "advanced"
        node_id = f"skill-{slugify(skill['skill_name'])}"

        if node_id not in node_ids:
            nodes.append({
                "id": node_id,
                "label": skill["skill_name"],
                "category": skill.get("category", "General"),
                "level": level,
                "type": stype,
                "status": skill.get("status", "MISSING"),
                "current_proficiency": skill.get("current_proficiency", "None"),
                "required_proficiency": skill.get("required_proficiency", "Intermediate"),
                "importance": skill.get("importance", "Critical"),
                "gap_severity": skill.get("gap_severity", "Critical"),
                "why_recommended": skill.get("why_recommended", ""),
            })
            node_ids.add(node_id)

        edges.append({
            "id": f"e-{root_id}-{node_id}",
            "source": root_id,
            "target": node_id,
            "relationship_type": "requires_core" if is_core else "requires_specialization",
            "label": "Core Skill" if is_core else "Specialization",
        })

        # Level 3: Prerequisites
        norm = normalize_token(skill["skill_name"])
        for p in prereqs:
            if normalize_token(p.get("skill_name", "")) == norm:
                p_name = p.get("prerequisite_name", "")
                p_id = f"prereq-{slugify(p_name)}"

                if p_id not in node_ids:
                    p_meta = next((c for c in comp_matrix if normalize_token(c["skill_name"]) == normalize_token(p_name)), None)
                    p_has = p_meta and p_meta.get("status") == "MATCHED"

                    nodes.append({
                        "id": p_id,
                        "label": p_name,
                        "category": "Foundational Prerequisite",
                        "level": 3,
                        "type": "prerequisite",
                        "status": "MATCHED" if p_has else (p_meta.get("status") if p_meta else "MISSING"),
                        "current_proficiency": p_meta.get("current_proficiency") if p_meta else "None",
                        "required_proficiency": "Foundational",
                        "importance": "Prerequisite",
                        "why_recommended": p.get("description", "Foundational prerequisite knowledge."),
                    })
                    node_ids.add(p_id)

                edge_id = f"e-{p_id}-{node_id}"
                if not any(e["id"] == edge_id for e in edges):
                    edges.append({
                        "id": edge_id,
                        "source": p_id,
                        "target": node_id,
                        "relationship_type": "prerequisite_for",
                        "label": "Prerequisite",
                        "description": p.get("description", ""),
                    })

    layers = {
        "level_0": [n for n in nodes if n["level"] == 0],
        "level_1": [n for n in nodes if n["level"] == 1],
        "level_2": [n for n in nodes if n["level"] == 2],
        "level_3": [n for n in nodes if n["level"] == 3],
    }

    summary = {
        "total_nodes": len(nodes),
        "total_edges": len(edges),
        "core_count": len(layers["level_1"]),
        "advanced_count": len(layers["level_2"]),
        "prerequisite_count": len(layers["level_3"]),
        "mastered_nodes_count": len([n for n in nodes if n["status"] == "MATCHED"]),
        "missing_nodes_count": len([n for n in nodes if n["status"] == "MISSING"]),
        "gap_nodes_count": len([n for n in nodes if n["status"] == "PROFICIENCY_GAP"]),
    }

    return {
        "success": True,
        "target_role": target_role,
        "nodes": nodes,
        "edges": edges,
        "layers": layers,
        "summary": summary,
    }
