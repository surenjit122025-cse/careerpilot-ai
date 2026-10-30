-- Migration 011: AI Project Recommendations Engine
-- Phase 12: Comprehensive AI Project Recommendation Engine

CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    problem_statement TEXT NOT NULL,
    difficulty VARCHAR(50) NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    skills_learned JSONB NOT NULL DEFAULT '[]'::jsonb,
    technology_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
    milestones JSONB NOT NULL DEFAULT '[]'::jsonb,
    expected_outcome TEXT NOT NULL,
    career_relevance JSONB NOT NULL DEFAULT '{}'::jsonb,
    career_role_title VARCHAR(100) DEFAULT '',
    match_score NUMERIC(5,2) DEFAULT 85.00,
    bridges_gaps JSONB DEFAULT '[]'::jsonb,
    status VARCHAR(50) NOT NULL DEFAULT 'RECOMMENDED' CHECK (status IN ('RECOMMENDED', 'IN_PROGRESS', 'COMPLETED')),
    github_url VARCHAR(500),
    live_demo_url VARCHAR(500),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_projects_student_profile ON projects(student_profile_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_difficulty ON projects(difficulty);
