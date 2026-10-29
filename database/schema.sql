-- CareerPilot AI — Foundational Database Schema
-- Phase 1: Base setup & Extensions

-- Enable UUID extension for unique primary keys
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pg_trgm extension for fast text search and skill matching (Phase 2+)
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Automated updated_at trigger helper
CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Schema note: Domain entity tables (users, profiles, skills, roadmaps, etc.)
-- will be incrementally applied via database/migrations in subsequent phases.
