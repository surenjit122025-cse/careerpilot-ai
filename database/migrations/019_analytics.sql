-- ============================================================================
-- Migration 019: Career Analytics & Historical Progression Snapshots (Phase 20)
-- ============================================================================

CREATE TABLE IF NOT EXISTS career_readiness_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    score DECIMAL(5,2) NOT NULL CHECK (score >= 0.00 AND score <= 100.00),
    milestone VARCHAR(255) NOT NULL,
    breakdown JSONB DEFAULT '{}'::jsonb,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_career_readiness_history_profile ON career_readiness_history(student_profile_id, recorded_at ASC);
CREATE INDEX IF NOT EXISTS idx_career_readiness_history_score ON career_readiness_history(score);

-- Skill Progression History for granular tracking
CREATE TABLE IF NOT EXISTS skill_progress_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    skill_name VARCHAR(100) NOT NULL,
    old_proficiency VARCHAR(30),
    new_proficiency VARCHAR(30) NOT NULL,
    trigger_event VARCHAR(100) NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_skill_progress_history_profile ON skill_progress_history(student_profile_id, recorded_at ASC);
