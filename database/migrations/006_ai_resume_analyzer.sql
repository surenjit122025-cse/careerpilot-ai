-- ============================================================================
-- CareerPilot AI Migration 006: AI Resume Analyzer & Scoring Schema
-- ============================================================================

ALTER TABLE resume_analysis
  ADD COLUMN IF NOT EXISTS overall_score INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS breakdown JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS strengths JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS weaknesses JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS missing_skills JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS recommendations JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS quality_assessment TEXT DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_resume_analysis_score ON resume_analysis(overall_score DESC);
