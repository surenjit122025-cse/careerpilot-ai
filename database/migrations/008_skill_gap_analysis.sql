-- ==============================================================================
-- CareerPilot AI — Migration 008: Skill Gap Analysis & Prerequisite Graph
-- Tables: skill_prerequisites
-- ==============================================================================

-- 1. Skill Prerequisites Hierarchy Table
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

-- 2. Seed Canonical Skill Prerequisites
INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Foundational programming and numerical computing required prior to Deep Learning framework mastery'
FROM skills s1, skills s2
WHERE s1.name = 'PyTorch' AND s2.name = 'Python'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Data manipulation vectors required for training tensor inputs'
FROM skills s1, skills s2
WHERE s1.name = 'PyTorch' AND s2.name = 'Pandas & NumPy'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Container packaging and lifecycle automation essential before model orchestration'
FROM skills s1, skills s2
WHERE s1.name = 'MLOps' AND s2.name = 'Docker'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'CI/CD pipeline automation is the foundation of production ML deployment'
FROM skills s1, skills s2
WHERE s1.name = 'MLOps' AND s2.name = 'CI/CD Pipelines'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Container primitives required prior to distributed multi-node orchestration'
FROM skills s1, skills s2
WHERE s1.name = 'Kubernetes' AND s2.name = 'Docker'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Unix operating system administration and POSIX networking are mandatory for Docker'
FROM skills s1, skills s2
WHERE s1.name = 'Docker' AND s2.name = 'Linux Administration'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Core JavaScript language mastery required prior to React UI development'
FROM skills s1, skills s2
WHERE s1.name = 'React' AND s2.name = 'JavaScript'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'DOM semantics and responsive CSS styling required for modern components'
FROM skills s1, skills s2
WHERE s1.name = 'React' AND s2.name = 'HTML5 & CSS3'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'React component lifecycle and client state required before full-stack SSR'
FROM skills s1, skills s2
WHERE s1.name = 'Next.js' AND s2.name = 'React'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Algorithmic complexity and data organization mandatory for scalable system architectures'
FROM skills s1, skills s2
WHERE s1.name = 'System Design & Architecture' AND s2.name = 'Data Structures & Algorithms'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Python programming required for Scikit-learn classical ML algorithms'
FROM skills s1, skills s2
WHERE s1.name = 'Scikit-learn' AND s2.name = 'Python'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Probability distributions and hypothesis modeling required for machine learning'
FROM skills s1, skills s2
WHERE s1.name = 'Scikit-learn' AND s2.name = 'Statistical Modeling'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Relational database querying is prerequisite for statistical data extraction'
FROM skills s1, skills s2
WHERE s1.name = 'Statistical Modeling' AND s2.name = 'SQL'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Foundational neural network architectures required prior to fine-tuning LLMs'
FROM skills s1, skills s2
WHERE s1.name = 'Large Language Models (LLMs)' AND s2.name = 'PyTorch'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Prompt formatting and context window optimization required for agent orchestration'
FROM skills s1, skills s2
WHERE s1.name = 'LangChain / LlamaIndex' AND s2.name = 'Prompt Engineering'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;

INSERT INTO skill_prerequisites (id, skill_id, prerequisite_skill_id, relationship_type, description)
SELECT 
    uuid_generate_v4(),
    s1.id,
    s2.id,
    'strictly_required',
    'Cloud security and IAM permissioning essential before provisioning AWS cloud infrastructure'
FROM skills s1, skills s2
WHERE s1.name = 'AWS' AND s2.name = 'Network Security'
ON CONFLICT (skill_id, prerequisite_skill_id) DO NOTHING;
