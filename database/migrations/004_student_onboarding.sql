-- Migration: 004_student_onboarding.sql
-- Description: Expand student_profiles schema for onboarding & create normalized student_skills table

-- 1. Add onboarding and preference fields to student_profiles
ALTER TABLE student_profiles
    ADD COLUMN IF NOT EXISTS location VARCHAR(255),
    ADD COLUMN IF NOT EXISTS current_year VARCHAR(50),
    ADD COLUMN IF NOT EXISTS experience_level VARCHAR(50),
    ADD COLUMN IF NOT EXISTS interested_domains JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS preferred_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS preferred_locations JSONB NOT NULL DEFAULT '[]'::jsonb,
    ADD COLUMN IF NOT EXISTS work_preference VARCHAR(50) DEFAULT 'Flexible',
    ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT false;

-- Create index for onboarding status checks
CREATE INDEX IF NOT EXISTS idx_student_profiles_onboarding ON student_profiles(onboarding_completed);

-- 2. Create student_skills table (Normalized many-to-many relationship)
CREATE TABLE IF NOT EXISTS student_skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    proficiency_level VARCHAR(50) NOT NULL CHECK (proficiency_level IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
    verified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_student_skill UNIQUE (student_profile_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_student_skills_profile_id ON student_skills(student_profile_id);
CREATE INDEX IF NOT EXISTS idx_student_skills_skill_id ON student_skills(skill_id);

-- 3. Trigger for updated_at on student_skills
DROP TRIGGER IF EXISTS update_student_skills_timestamp ON student_skills;
CREATE TRIGGER update_student_skills_timestamp
BEFORE UPDATE ON student_skills
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();
