-- ==============================================================================
-- CareerPilot AI — Phase 2 & 3 Normalized PostgreSQL Schema
-- Tables: users, companies, student_profiles, recruiter_profiles,
--         skills, career_roles, career_role_skills, password_resets
-- ==============================================================================

-- 1. Enable Required PostgreSQL Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 2. Automated updated_at Trigger Function
CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- -----------------------------------------------------------------------------
-- 3. Users Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (UPPER(role) IN ('STUDENT', 'RECRUITER', 'ADMIN')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    is_verified BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER update_users_timestamp
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- -----------------------------------------------------------------------------
-- 4. Password Resets Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS password_resets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_password_resets_token ON password_resets(token);
CREATE INDEX IF NOT EXISTS idx_password_resets_email ON password_resets(email);

-- -----------------------------------------------------------------------------
-- 5. Companies Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    industry VARCHAR(150),
    website VARCHAR(255),
    logo_url VARCHAR(512),
    description TEXT,
    company_size VARCHAR(100),
    location VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TRIGGER update_companies_timestamp
BEFORE UPDATE ON companies
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- -----------------------------------------------------------------------------
-- 6. Skills Taxonomy Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(100) NOT NULL,
    demand_index INTEGER DEFAULT 80,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_skills_name ON skills(name);
CREATE INDEX IF NOT EXISTS idx_skills_category ON skills(category);

CREATE TRIGGER update_skills_timestamp
BEFORE UPDATE ON skills
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- -----------------------------------------------------------------------------
-- 7. Career Roles Benchmark Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS career_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(150) NOT NULL UNIQUE,
    slug VARCHAR(150) NOT NULL UNIQUE,
    domain VARCHAR(100) NOT NULL,
    description TEXT,
    salary_min INTEGER,
    salary_max INTEGER,
    market_demand_index DECIMAL(3,2) NOT NULL DEFAULT 0.85 CHECK (market_demand_index >= 0.00 AND market_demand_index <= 1.00),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_career_roles_slug ON career_roles(slug);
CREATE INDEX IF NOT EXISTS idx_career_roles_domain ON career_roles(domain);

CREATE TRIGGER update_career_roles_timestamp
BEFORE UPDATE ON career_roles
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- -----------------------------------------------------------------------------
-- 8. Career Role Skills (Many-to-Many Junction Table)
-- Normalized relationship mapping required skills and weights to career roles
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS career_role_skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    career_role_id UUID NOT NULL REFERENCES career_roles(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    importance VARCHAR(50) NOT NULL DEFAULT 'Critical' CHECK (importance IN ('Critical', 'High', 'Medium', 'Low')),
    is_core BOOLEAN NOT NULL DEFAULT true,
    required_proficiency VARCHAR(50) NOT NULL DEFAULT 'Intermediate' CHECK (required_proficiency IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
    weight DECIMAL(3,2) NOT NULL DEFAULT 1.00 CHECK (weight >= 0.00 AND weight <= 1.00),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_career_role_skill UNIQUE (career_role_id, skill_id)
);

CREATE INDEX IF NOT EXISTS idx_crs_career_role_id ON career_role_skills(career_role_id);
CREATE INDEX IF NOT EXISTS idx_crs_skill_id ON career_role_skills(skill_id);

CREATE TRIGGER update_crs_timestamp
BEFORE UPDATE ON career_role_skills
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- -----------------------------------------------------------------------------
-- 9. Student Profiles Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    headline VARCHAR(255),
    bio TEXT,
    avatar_url TEXT,
    education_level VARCHAR(100),
    college VARCHAR(255),
    degree VARCHAR(100),
    branch VARCHAR(100),
    graduation_year INT,
    location VARCHAR(255),
    current_year VARCHAR(50),
    experience_level VARCHAR(50),
    interested_domains JSONB NOT NULL DEFAULT '[]'::jsonb,
    preferred_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
    preferred_locations JSONB NOT NULL DEFAULT '[]'::jsonb,
    work_preference VARCHAR(50) DEFAULT 'Flexible',
    onboarding_completed BOOLEAN NOT NULL DEFAULT false,
    target_career_id UUID REFERENCES career_roles(id) ON DELETE SET NULL,
    career_readiness_score DECIMAL(5,2) NOT NULL DEFAULT 0.00 CHECK (career_readiness_score >= 0.00 AND career_readiness_score <= 100.00),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_student_profiles_user_id ON student_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_student_profiles_target_career ON student_profiles(target_career_id);
CREATE INDEX IF NOT EXISTS idx_student_profiles_onboarding ON student_profiles(onboarding_completed);

CREATE TRIGGER update_student_profiles_timestamp
BEFORE UPDATE ON student_profiles
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- -----------------------------------------------------------------------------
-- -----------------------------------------------------------------------------
-- 10. Student Skills Table (Normalized Many-to-Many Relationship)
-- -----------------------------------------------------------------------------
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

CREATE TRIGGER update_student_skills_timestamp
BEFORE UPDATE ON student_skills
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- -----------------------------------------------------------------------------
-- 11. Recruiter Profiles Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS recruiter_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
    designation VARCHAR(150),
    department VARCHAR(150),
    verification_status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_recruiter_profiles_user_id ON recruiter_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_recruiter_profiles_company_id ON recruiter_profiles(company_id);

CREATE TRIGGER update_recruiter_profiles_timestamp
BEFORE UPDATE ON recruiter_profiles
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();


-- -----------------------------------------------------------------------------
-- 12. Resumes Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS resumes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(512) NOT NULL,
    file_type VARCHAR(100) NOT NULL,
    file_size INTEGER NOT NULL,
    raw_text TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'parsing', 'parsed', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_resumes_student_profile ON resumes(student_profile_id);
CREATE INDEX IF NOT EXISTS idx_resumes_status ON resumes(status);

CREATE TRIGGER update_resumes_timestamp
BEFORE UPDATE ON resumes
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- -----------------------------------------------------------------------------
-- 13. Resume Analysis Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS resume_analysis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    resume_id UUID NOT NULL UNIQUE REFERENCES resumes(id) ON DELETE CASCADE,
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    education JSONB NOT NULL DEFAULT '[]'::jsonb,
    skills JSONB NOT NULL DEFAULT '[]'::jsonb,
    experience JSONB NOT NULL DEFAULT '[]'::jsonb,
    projects JSONB NOT NULL DEFAULT '[]'::jsonb,
    certifications JSONB NOT NULL DEFAULT '[]'::jsonb,
    achievements JSONB NOT NULL DEFAULT '[]'::jsonb,
    links JSONB NOT NULL DEFAULT '[]'::jsonb,
    raw_parsed_data JSONB,
    overall_score INTEGER DEFAULT 0,
    breakdown JSONB DEFAULT '{}'::jsonb,
    strengths JSONB DEFAULT '[]'::jsonb,
    weaknesses JSONB DEFAULT '[]'::jsonb,
    missing_skills JSONB DEFAULT '[]'::jsonb,
    recommendations JSONB DEFAULT '[]'::jsonb,
    quality_assessment TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_resume_analysis_resume_id ON resume_analysis(resume_id);
CREATE INDEX IF NOT EXISTS idx_resume_analysis_student ON resume_analysis(student_profile_id);
CREATE INDEX IF NOT EXISTS idx_resume_analysis_score ON resume_analysis(overall_score DESC);

CREATE TRIGGER update_resume_analysis_timestamp
BEFORE UPDATE ON resume_analysis
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();


-- -----------------------------------------------------------------------------
-- 14. Career Recommendations Table
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- 15. Skill Gaps Table
-- -----------------------------------------------------------------------------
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


-- -----------------------------------------------------------------------------
-- 16. Skill Prerequisites Hierarchy Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS skill_prerequisites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    prerequisite_skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    relationship_type VARCHAR(50) NOT NULL DEFAULT 'strictly_required' CHECK (relationship_type IN ('strictly_required', 'recommended', 'foundational')),
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_skill_prerequisite UNIQUE (skill_id, prerequisite_skill_id)
);

CREATE INDEX IF NOT EXISTS idx_skill_prereq_skill ON skill_prerequisites(skill_id);
CREATE INDEX IF NOT EXISTS idx_skill_prereq_target ON skill_prerequisites(prerequisite_skill_id);


-- -----------------------------------------------------------------------------
-- 17. Personalized Learning Roadmaps (Phase 10)
-- -----------------------------------------------------------------------------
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

-- ============================================================================
-- 18. Skill Assessments & Adaptive Testing Engine
-- ============================================================================

CREATE TABLE IF NOT EXISTS skill_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    skill_id UUID REFERENCES skills(id) ON DELETE SET NULL,
    skill_name VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'COMPLETED', 'ABANDONED')),
    current_difficulty VARCHAR(20) NOT NULL DEFAULT 'Medium' CHECK (current_difficulty IN ('Easy', 'Medium', 'Hard')),
    score_percentage NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    total_questions INT NOT NULL DEFAULT 0,
    correct_answers INT NOT NULL DEFAULT 0,
    passed BOOLEAN NOT NULL DEFAULT FALSE,
    proficiency_awarded VARCHAR(30) CHECK (proficiency_awarded IS NULL OR proficiency_awarded IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
    time_taken_seconds INT NOT NULL DEFAULT 0,
    difficulty_progression JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assessment_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    skill_name VARCHAR(100) NOT NULL,
    question_type VARCHAR(50) NOT NULL CHECK (question_type IN ('MCQ', 'MULTIPLE_CHOICE', 'OUTPUT_PREDICTION', 'CODING', 'SCENARIO')),
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    question_text TEXT NOT NULL,
    code_snippet TEXT DEFAULT '',
    options JSONB NOT NULL DEFAULT '[]'::jsonb,
    correct_answer JSONB NOT NULL,
    explanation TEXT DEFAULT '',
    points INT NOT NULL DEFAULT 10,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assessment_answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    assessment_id UUID NOT NULL REFERENCES skill_assessments(id) ON DELETE CASCADE,
    question_id UUID REFERENCES assessment_questions(id) ON DELETE SET NULL,
    question_text TEXT NOT NULL,
    question_type VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    user_answer JSONB NOT NULL,
    correct_answer JSONB NOT NULL,
    is_correct BOOLEAN NOT NULL DEFAULT FALSE,
    points_earned INT NOT NULL DEFAULT 0,
    time_spent_seconds INT NOT NULL DEFAULT 0,
    explanation TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_skill_assessments_profile ON skill_assessments(student_profile_id);
CREATE INDEX IF NOT EXISTS idx_skill_assessments_skill ON skill_assessments(skill_name);
CREATE INDEX IF NOT EXISTS idx_assessment_questions_skill_diff ON assessment_questions(skill_name, difficulty);
CREATE INDEX IF NOT EXISTS idx_assessment_answers_assessment ON assessment_answers(assessment_id);

CREATE TRIGGER update_skill_assessments_timestamp
BEFORE UPDATE ON skill_assessments
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- ============================================================================
-- 19. AI Project Recommendation Engine
-- ============================================================================

CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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

CREATE TRIGGER update_projects_timestamp
BEFORE UPDATE ON projects
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

-- ============================================================================
-- 20. Job Portal & AI Job Matching Engine
-- ============================================================================

CREATE TABLE IF NOT EXISTS jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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

CREATE TRIGGER update_jobs_timestamp
BEFORE UPDATE ON jobs
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();


-- ============================================================================
-- 21. JOB APPLICATIONS (Phase 14)
-- ============================================================================

CREATE TABLE IF NOT EXISTS job_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
    company_name VARCHAR(255) NOT NULL,
    role_title VARCHAR(255) NOT NULL,
    location VARCHAR(255),
    salary_range VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'APPLIED' CHECK (status IN ('SAVED', 'APPLIED', 'ASSESSMENT', 'INTERVIEW', 'REJECTED', 'OFFER')),
    applied_date DATE,
    deadline DATE,
    interview_date TIMESTAMPTZ,
    notes TEXT,
    job_url VARCHAR(512),
    contact_person VARCHAR(255),
    contact_email VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_job_applications_student ON job_applications(student_profile_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_status ON job_applications(status);
CREATE INDEX IF NOT EXISTS idx_job_applications_company ON job_applications(company_name);
CREATE INDEX IF NOT EXISTS idx_job_applications_applied_date ON job_applications(applied_date);
CREATE INDEX IF NOT EXISTS idx_job_applications_deadline ON job_applications(deadline);
CREATE INDEX IF NOT EXISTS idx_job_applications_interview_date ON job_applications(interview_date);

CREATE TRIGGER update_job_applications_timestamp
BEFORE UPDATE ON job_applications
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();


-- ============================================================================
-- 22. AI MOCK INTERVIEWS (Phase 15)
-- ============================================================================

CREATE TABLE IF NOT EXISTS mock_interviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    role_title VARCHAR(100) NOT NULL,
    experience_level VARCHAR(50) NOT NULL DEFAULT 'Intermediate',
    interview_type VARCHAR(50) NOT NULL CHECK (interview_type IN ('HR', 'Technical', 'Behavioral', 'Project', 'DSA', 'System Design')),
    total_questions INT NOT NULL DEFAULT 5,
    current_question_index INT NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'COMPLETED', 'ABANDONED')),
    overall_score NUMERIC(5,2),
    evaluation_summary JSONB DEFAULT '{}'::jsonb,
    started_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS interview_qa_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mock_interview_id UUID NOT NULL REFERENCES mock_interviews(id) ON DELETE CASCADE,
    question_index INT NOT NULL,
    question TEXT NOT NULL,
    question_type VARCHAR(50) NOT NULL,
    expected_concepts JSONB NOT NULL DEFAULT '[]'::jsonb,
    student_answer TEXT,
    student_answered_at TIMESTAMPTZ,
    duration_seconds INT DEFAULT 0,
    evaluation JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_mock_interviews_student ON mock_interviews(student_profile_id);
CREATE INDEX IF NOT EXISTS idx_mock_interviews_status ON mock_interviews(status);
CREATE INDEX IF NOT EXISTS idx_mock_interviews_type ON mock_interviews(interview_type);
CREATE INDEX IF NOT EXISTS idx_interview_qa_interview_id ON interview_qa_records(mock_interview_id);
CREATE INDEX IF NOT EXISTS idx_interview_qa_index ON interview_qa_records(mock_interview_id, question_index);

CREATE TRIGGER update_mock_interviews_timestamp
BEFORE UPDATE ON mock_interviews
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();


-- ============================================================================
-- 23. PERSONALIZED AI CAREER ASSISTANT (Phase 16)
-- ============================================================================

CREATE TABLE IF NOT EXISTS ai_conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL DEFAULT 'Career Advisory Chat',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ai_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
    sender VARCHAR(20) NOT NULL CHECK (sender IN ('user', 'assistant', 'system')),
    message TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_student ON ai_conversations(student_profile_id);
CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation ON ai_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_ai_messages_created_at ON ai_messages(created_at);

CREATE TRIGGER update_ai_conversations_timestamp
BEFORE UPDATE ON ai_conversations
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();


-- ============================================================================
-- 24. RECRUITER PORTAL & QUALIFICATION-BASED CANDIDATE RANKING (Phase 17)
-- ============================================================================

ALTER TABLE job_applications DROP CONSTRAINT IF EXISTS job_applications_status_check;
ALTER TABLE job_applications ADD CONSTRAINT job_applications_status_check 
    CHECK (status IN ('SAVED', 'APPLIED', 'SHORTLISTED', 'ASSESSMENT', 'INTERVIEW', 'REJECTED', 'OFFER'));

ALTER TABLE companies ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS company_size VARCHAR(50);
ALTER TABLE companies ADD COLUMN IF NOT EXISTS location VARCHAR(255);

CREATE INDEX IF NOT EXISTS idx_jobs_recruiter_profile ON jobs(recruiter_profile_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_job_id ON job_applications(job_id);


-- ============================================================================
-- 25. ADMIN DASHBOARD & CONTENT MODERATION (Phase 18)
-- ============================================================================

CREATE TABLE IF NOT EXISTS content_moderation (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(50) NOT NULL, -- 'JOB', 'PROJECT', 'RESUME', 'USER'
    entity_id VARCHAR(100) NOT NULL,
    reported_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reason VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'RESOLVED')),
    moderation_notes TEXT,
    moderated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_content_moderation_status ON content_moderation(status);
CREATE INDEX IF NOT EXISTS idx_content_moderation_entity ON content_moderation(entity_type, entity_id);

CREATE TRIGGER update_content_moderation_timestamp
BEFORE UPDATE ON content_moderation
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();


-- ============================================================================
-- 26. NOTIFICATION SYSTEM & PREFERENCES (Phase 19)
-- ============================================================================

CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN (
        'APPLICATION_DEADLINE',
        'INTERVIEW_REMINDER',
        'JOB_MATCH',
        'ROADMAP_TASK',
        'ASSESSMENT_RESULT',
        'SKILL_MILESTONE',
        'SYSTEM'
    )),
    delivery_channel VARCHAR(20) NOT NULL DEFAULT 'IN_APP' CHECK (delivery_channel IN ('IN_APP', 'EMAIL', 'BOTH')),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMPTZ NULL,
    action_url VARCHAR(255) NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);

CREATE TRIGGER update_notifications_timestamp
BEFORE UPDATE ON notifications
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();

CREATE TABLE IF NOT EXISTS notification_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    in_app_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    application_deadlines BOOLEAN NOT NULL DEFAULT TRUE,
    interview_reminders BOOLEAN NOT NULL DEFAULT TRUE,
    job_matches BOOLEAN NOT NULL DEFAULT TRUE,
    roadmap_tasks BOOLEAN NOT NULL DEFAULT TRUE,
    assessment_results BOOLEAN NOT NULL DEFAULT TRUE,
    skill_milestones BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notification_preferences_user ON notification_preferences(user_id);

CREATE TRIGGER update_notification_preferences_timestamp
BEFORE UPDATE ON notification_preferences
FOR EACH ROW
EXECUTE FUNCTION update_timestamp_column();


-- ============================================================================
-- 27. CAREER ANALYTICS & HISTORICAL PROGRESSION (Phase 20)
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
