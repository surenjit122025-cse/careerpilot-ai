"""
Unit test for Python ML Service Skill Gap Analysis and Interactive Graph (Phase 9)
"""

import sys
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_skill_gap_analysis():
    payload = {
        "target_role_title": "Machine Learning Engineer",
        "candidate_skills": [
            {"name": "Python", "proficiency_level": "Advanced"},
            {"name": "Pandas & NumPy", "proficiency_level": "Intermediate"},
        ]
    }
    response = client.post("/ai/skills/gap-analysis", json=payload)
    assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
    data = response.json()
    assert data["success"] is True
    assert data["target_role"]["title"] == "Machine Learning Engineer"
    assert "grouped_gaps" in data
    assert "critical" in data["grouped_gaps"]
    assert "high" in data["grouped_gaps"]
    assert "matched" in data["grouped_gaps"]
    assert len(data["prioritized_missing_skills"]) > 0

    # Python is Advanced, so it should be in matched
    matched_names = [s["skill_name"] for s in data["grouped_gaps"]["matched"]]
    assert "Python" in matched_names

    # PyTorch is missing and Critical, so it should be in critical
    critical_names = [s["skill_name"] for s in data["grouped_gaps"]["critical"]]
    assert "PyTorch" in critical_names

    print("PASS: /ai/skills/gap-analysis test passed successfully")

def test_skill_graph():
    payload = {
        "target_role_title": "Machine Learning Engineer",
        "candidate_skills": [
            {"name": "Python", "proficiency_level": "Advanced"},
        ]
    }
    response = client.post("/ai/skills/graph", json=payload)
    assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
    data = response.json()
    assert data["success"] is True
    assert "nodes" in data
    assert "edges" in data
    assert "layers" in data
    assert len(data["layers"]["level_0"]) == 1  # Target role
    assert len(data["layers"]["level_1"]) > 0  # Core skills
    assert len(data["layers"]["level_3"]) > 0  # Prerequisites

    print("PASS: /ai/skills/graph test passed successfully")

if __name__ == "__main__":
    test_skill_gap_analysis()
    test_skill_graph()
    print("ALL PYTHON SKILL GAP TESTS PASSED!")
