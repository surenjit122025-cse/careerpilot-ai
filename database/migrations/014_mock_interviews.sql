-- Migration 014: AI Mock Interview System
-- Phase 15: AI Mock Interviews with Real-time 7-Dimension Rubric Evaluation

CREATE TABLE IF NOT EXISTS mock_interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
