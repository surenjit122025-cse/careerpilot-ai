-- ==============================================================================
-- CareerPilot AI — Migration 007: AI Career Recommendations & Skill Gaps
-- Tables: career_recommendations, skill_gaps
-- ==============================================================================

-- 1. Career Recommendations Table
CREATE TABLE IF NOT EXISTS career_recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    career_role_id UUID NOT NULL REFERENCES career_roles(id) ON DELETE CASCADE,
    match_score DECIMAL(5,2) NOT NULL CHECK (match_score >= 0.00 AND match_score <= 100.00),
    matching_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    missing_skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    why_fits TEXT NOT NULL,
    recommended_next_step TEXT NOT NULL,
    score_breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_student_career_recommendation UNIQUE (student_profile_id, career_role_id)
);

CREATE INDEX IF NOT EXISTS idx_career_recs_student ON career_recommendations(student_profile_id);
CREATE INDEX IF NOT EXISTS idx_career_recs_score ON career_recommendations(match_score DESC);

CREATE TRIGGER update_career_recommendations_timestamp
BEFORE UPDATE ON career_recommendations
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- 2. Skill Gaps Table (Detailed analysis for selected target career role)
CREATE TABLE IF NOT EXISTS skill_gaps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    career_role_id UUID NOT NULL REFERENCES career_roles(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    current_proficiency VARCHAR(50) DEFAULT 'None',
    required_proficiency VARCHAR(50) NOT NULL,
    importance VARCHAR(50) NOT NULL DEFAULT 'Critical' CHECK (importance IN ('Critical', 'High', 'Medium', 'Low')),
    gap_severity VARCHAR(50) NOT NULL CHECK (gap_severity IN ('Critical', 'High', 'Medium', 'Low')),
    is_missing BOOLEAN NOT NULL DEFAULT true,
    recommended_priority INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_student_career_skill_gap UNIQUE (student_profile_id, career_role_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_skill_gaps_student_career ON skill_gaps(student_profile_id, career_role_id);
CREATE INDEX IF NOT EXISTS idx_skill_gaps_severity ON skill_gaps(gap_severity);

CREATE TRIGGER update_skill_gaps_timestamp
BEFORE UPDATE ON skill_gaps
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();
