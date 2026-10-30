-- Migration 012: Jobs and AI Job Matching
-- Phase 13: Job Portal and AI Semantic Job Matching

CREATE TABLE IF NOT EXISTS jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recruiter_profile_id UUID REFERENCES recruiter_profiles(id) ON DELETE SET NULL,
    company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
    career_role_id UUID REFERENCES career_roles(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    career_role_title VARCHAR(100) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    company_logo_url VARCHAR(512),
    description TEXT NOT NULL,
    responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
    requirements JSONB NOT NULL DEFAULT '[]'::jsonb,
    location VARCHAR(255) NOT NULL,
    work_mode VARCHAR(50) NOT NULL CHECK (work_mode IN ('Remote', 'Hybrid', 'On-site')),
    experience_level VARCHAR(50) NOT NULL CHECK (experience_level IN ('Entry-level', 'Mid-level', 'Senior', 'Lead')),
    min_experience_years INT NOT NULL DEFAULT 0,
    salary_min NUMERIC(12,2) NOT NULL DEFAULT 0,
    salary_max NUMERIC(12,2) NOT NULL DEFAULT 0,
    salary_currency VARCHAR(10) NOT NULL DEFAULT 'USD',
    benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
    status VARCHAR(50) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED', 'DRAFT')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS job_skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    skill_id UUID REFERENCES skills(id) ON DELETE SET NULL,
    skill_name VARCHAR(100) NOT NULL,
    importance VARCHAR(20) NOT NULL DEFAULT 'High' CHECK (importance IN ('Critical', 'High', 'Medium', 'Preferred')),
    required_proficiency VARCHAR(30) NOT NULL DEFAULT 'Intermediate' CHECK (required_proficiency IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jobs_company_name ON jobs(company_name);
CREATE INDEX IF NOT EXISTS idx_jobs_location ON jobs(location);
CREATE INDEX IF NOT EXISTS idx_jobs_work_mode ON jobs(work_mode);
CREATE INDEX IF NOT EXISTS idx_jobs_experience_level ON jobs(experience_level);
CREATE INDEX IF NOT EXISTS idx_jobs_career_role_title ON jobs(career_role_title);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs(status);
CREATE INDEX IF NOT EXISTS idx_job_skills_job ON job_skills(job_id);
CREATE INDEX IF NOT EXISTS idx_job_skills_skill ON job_skills(skill_name);
