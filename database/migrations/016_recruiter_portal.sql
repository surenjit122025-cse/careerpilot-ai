-- Migration 016: Recruiter Portal & Candidate Matching
-- Phase 17: Recruiter Dashboard, Job Management, and Qualification-based Candidate Ranking

-- Allow SHORTLISTED status in job_applications
ALTER TABLE job_applications DROP CONSTRAINT IF EXISTS job_applications_status_check;
ALTER TABLE job_applications ADD CONSTRAINT job_applications_status_check 
    CHECK (status IN ('SAVED', 'APPLIED', 'SHORTLISTED', 'ASSESSMENT', 'INTERVIEW', 'REJECTED', 'OFFER'));

-- Add company metadata fields if missing
ALTER TABLE companies ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS company_size VARCHAR(50);
ALTER TABLE companies ADD COLUMN IF NOT EXISTS location VARCHAR(255);

CREATE INDEX IF NOT EXISTS idx_jobs_recruiter_profile ON jobs(recruiter_profile_id);
CREATE INDEX IF NOT EXISTS idx_job_applications_job_id ON job_applications(job_id);
