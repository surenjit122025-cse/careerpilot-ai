-- ==============================================================================
-- CareerPilot AI — Migration 009: Personalized Learning Roadmap Generator
-- Tables: learning_roadmaps, roadmap_items
-- ==============================================================================

-- 1. Learning Roadmaps Master Table
CREATE TABLE IF NOT EXISTS learning_roadmaps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    career_role_id UUID NOT NULL REFERENCES career_roles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    target_role_title VARCHAR(255) NOT NULL,
    target_role_domain VARCHAR(255) NOT NULL,
    total_items INT NOT NULL DEFAULT 0,
    completed_items INT NOT NULL DEFAULT 0,
    in_progress_items INT NOT NULL DEFAULT 0,
    total_estimated_hours INT NOT NULL DEFAULT 0,
    completed_hours INT NOT NULL DEFAULT 0,
    progress_percentage DECIMAL(5,2) NOT NULL DEFAULT 0.00 CHECK (progress_percentage >= 0.00 AND progress_percentage <= 100.00),
    career_readiness_score DECIMAL(5,2) NOT NULL DEFAULT 0.00 CHECK (career_readiness_score >= 0.00 AND career_readiness_score <= 100.00),
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'COMPLETED', 'ARCHIVED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_roadmaps_student ON learning_roadmaps(student_profile_id);
CREATE INDEX IF NOT EXISTS idx_roadmaps_career ON learning_roadmaps(career_role_id);
CREATE INDEX IF NOT EXISTS idx_roadmaps_status ON learning_roadmaps(status);

CREATE TRIGGER update_learning_roadmaps_timestamp
BEFORE UPDATE ON learning_roadmaps
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- 2. Roadmap Items / Phases Table
CREATE TABLE IF NOT EXISTS roadmap_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    roadmap_id UUID NOT NULL REFERENCES learning_roadmaps(id) ON DELETE CASCADE,
    skill_id UUID REFERENCES skills(id) ON DELETE SET NULL,
    phase_number INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    skill_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'Core',
    description TEXT NOT NULL,
    prerequisites JSONB NOT NULL DEFAULT '[]'::jsonb,
    difficulty VARCHAR(50) NOT NULL DEFAULT 'Intermediate' CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
    estimated_hours INT NOT NULL DEFAULT 20,
    learning_objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
    practice_task TEXT NOT NULL,
    assessment JSONB NOT NULL DEFAULT '{}'::jsonb,
    project JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(50) NOT NULL DEFAULT 'NOT_STARTED' CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_roadmap_phase UNIQUE (roadmap_id, phase_number)
);

CREATE INDEX IF NOT EXISTS idx_roadmap_items_roadmap ON roadmap_items(roadmap_id);
CREATE INDEX IF NOT EXISTS idx_roadmap_items_phase ON roadmap_items(roadmap_id, phase_number ASC);
CREATE INDEX IF NOT EXISTS idx_roadmap_items_status ON roadmap_items(status);

CREATE TRIGGER update_roadmap_items_timestamp
BEFORE UPDATE ON roadmap_items
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();
