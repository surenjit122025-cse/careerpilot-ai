-- ==============================================================================
-- CareerPilot AI — Phase 2 Canonical Seed Data
-- 11 Standard Career Roles & Realistic Skills Mappings
-- ==============================================================================

-- -----------------------------------------------------------------------------
-- 1. Insert Skills (Languages, Frameworks, Cloud, Data, Security, Tools)
-- -----------------------------------------------------------------------------
INSERT INTO skills (id, name, category, description) VALUES
    -- Programming Languages
    ('a0000001-0000-0000-0000-000000000001', 'JavaScript', 'Programming Language', 'Dynamic programming language of the Web'),
    ('a0000001-0000-0000-0000-000000000002', 'TypeScript', 'Programming Language', 'Typed superset of JavaScript that compiles to plain JavaScript'),
    ('a0000001-0000-0000-0000-000000000003', 'Python', 'Programming Language', 'High-level interpreted language widely used in AI, ML, and Backend'),
    ('a0000001-0000-0000-0000-000000000004', 'Java', 'Programming Language', 'Class-based, object-oriented language for enterprise applications'),
    ('a0000001-0000-0000-0000-000000000005', 'C++', 'Programming Language', 'High-performance systems programming language'),
    ('a0000001-0000-0000-0000-000000000006', 'SQL', 'Programming Language', 'Domain-specific language for managing relational databases'),
    ('a0000001-0000-0000-0000-000000000007', 'Go', 'Programming Language', 'Statically typed language engineered for cloud and distributed systems'),
    ('a0000001-0000-0000-0000-000000000008', 'Bash / Shell', 'Programming Language', 'Unix command language and shell scripting'),

    -- Frontend Frameworks & Libraries
    ('a0000002-0000-0000-0000-000000000001', 'React', 'Frontend Framework', 'Declarative component-based UI library'),
    ('a0000002-0000-0000-0000-000000000002', 'HTML5 & CSS3', 'Frontend Framework', 'Foundational standards for structuring and styling web pages'),
    ('a0000002-0000-0000-0000-000000000003', 'Tailwind CSS', 'Frontend Framework', 'Utility-first CSS framework for rapid modern UI development'),
    ('a0000002-0000-0000-0000-000000000004', 'Next.js', 'Frontend Framework', 'React framework enabling server-side rendering and static export'),
    ('a0000002-0000-0000-0000-000000000005', 'Redux / Zustand', 'Frontend Framework', 'Predictable client state management solutions'),

    -- Backend Frameworks & Runtimes
    ('a0000003-0000-0000-0000-000000000001', 'Node.js', 'Backend Runtime', 'Asynchronous event-driven JavaScript runtime environment'),
    ('a0000003-0000-0000-0000-000000000002', 'Express.js', 'Backend Framework', 'Fast, unopinionated minimalist web framework for Node.js'),
    ('a0000003-0000-0000-0000-000000000003', 'FastAPI', 'Backend Framework', 'Modern, fast web framework for building APIs with Python 3.8+'),
    ('a0000003-0000-0000-0000-000000000004', 'RESTful API Design', 'Backend Architecture', 'Architectural style for network-based hypermedia systems'),
    ('a0000003-0000-0000-0000-000000000005', 'GraphQL', 'Backend Architecture', 'Query language for APIs and runtime for fulfilling queries'),

    -- Databases & Storage
    ('a0000004-0000-0000-0000-000000000001', 'PostgreSQL', 'Database', 'Powerful, open source object-relational database system'),
    ('a0000004-0000-0000-0000-000000000002', 'Redis', 'Database', 'In-memory data structure store used as a database, cache, and broker'),
    ('a0000004-0000-0000-0000-000000000003', 'MongoDB', 'Database', 'Document-oriented NoSQL database for unstructured data'),
    ('a0000004-0000-0000-0000-000000000004', 'Vector Databases', 'Database', 'Databases optimized for high-dimensional vector embeddings (pgvector, Pinecone)'),

    -- Data Analysis & Machine Learning
    ('a0000005-0000-0000-0000-000000000001', 'Pandas & NumPy', 'Data Science', 'Core Python libraries for numerical computing and data manipulation'),
    ('a0000005-0000-0000-0000-000000000002', 'Scikit-learn', 'Machine Learning', 'Machine learning in Python for classification, regression, and clustering'),
    ('a0000005-0000-0000-0000-000000000003', 'PyTorch', 'Deep Learning', 'Deep learning framework for computer vision and natural language processing'),
    ('a0000005-0000-0000-0000-000000000004', 'Power BI / Tableau', 'Data Visualization', 'Business analytics and interactive dashboard tools'),
    ('a0000005-0000-0000-0000-000000000005', 'Exploratory Data Analysis (EDA)', 'Data Science', 'Analyzing datasets to summarize their main characteristics'),
    ('a0000005-0000-0000-0000-000000000006', 'Statistical Modeling', 'Data Science', 'Hypothesis testing, probability distributions, and regression models'),

    -- AI & LLM Engineering
    ('a0000006-0000-0000-0000-000000000001', 'Large Language Models (LLMs)', 'Artificial Intelligence', 'Foundation model fine-tuning, inference, and API orchestration'),
    ('a0000006-0000-0000-0000-000000000002', 'LangChain / LlamaIndex', 'Artificial Intelligence', 'Orchestration frameworks for RAG and agentic LLM workflows'),
    ('a0000006-0000-0000-0000-000000000003', 'Prompt Engineering', 'Artificial Intelligence', 'Techniques for structuring inputs to optimize generative model outputs'),
    ('a0000006-0000-0000-0000-000000000004', 'MLOps', 'Machine Learning', 'Lifecycle management, deployment, and monitoring of ML models'),

    -- DevOps & Cloud Infrastructure
    ('a0000007-0000-0000-0000-000000000001', 'Docker', 'DevOps & Containers', 'OS-level virtualization delivering software in containers'),
    ('a0000007-0000-0000-0000-000000000002', 'Kubernetes', 'DevOps & Containers', 'Container orchestration system for automating deployment and scaling'),
    ('a0000007-0000-0000-0000-000000000003', 'CI/CD Pipelines', 'DevOps & Automation', 'Continuous integration and continuous deployment automation (GitHub Actions)'),
    ('a0000007-0000-0000-0000-000000000004', 'Terraform', 'Infrastructure as Code', 'Declarative coding tool to provision multi-cloud infrastructure'),
    ('a0000007-0000-0000-0000-000000000005', 'AWS', 'Cloud Computing', 'Amazon Web Services cloud platform (EC2, S3, RDS, Lambda, IAM)'),
    ('a0000007-0000-0000-0000-000000000006', 'Linux Administration', 'Operating Systems', 'System administration, POSIX permissions, network troubleshooting'),

    -- Cybersecurity
    ('a0000008-0000-0000-0000-000000000001', 'Network Security', 'Cybersecurity', 'Firewalls, IDS/IPS, protocol inspection, and secure network design'),
    ('a0000008-0000-0000-0000-000000000002', 'Penetration Testing', 'Cybersecurity', 'Simulating authorized cyberattacks to identify vulnerabilities'),
    ('a0000008-0000-0000-0000-000000000003', 'SIEM & Threat Monitoring', 'Cybersecurity', 'Security Information and Event Management (Splunk, Elastic)'),
    ('a0000008-0000-0000-0000-000000000004', 'Cryptography & PKI', 'Cybersecurity', 'Encryption algorithms, certificates, hashing, and key management'),
    ('a0000008-0000-0000-0000-000000000005', 'Vulnerability Assessment', 'Cybersecurity', 'Scanning and classifying security holes in IT assets'),

    -- Core Software Engineering
    ('a0000009-0000-0000-0000-000000000001', 'Data Structures & Algorithms', 'Computer Science', 'Arrays, Trees, Graphs, Sorting, Dynamic Programming'),
    ('a0000009-0000-0000-0000-000000000002', 'Git & Version Control', 'Software Engineering', 'Branching strategies, code reviews, rebasing, and merge resolutions'),
    ('a0000009-0000-0000-0000-000000000003', 'System Design & Architecture', 'Software Engineering', 'Scalability, microservices, load balancing, caching, and database sharding')
ON CONFLICT (name) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 2. Insert 11 Core Career Roles
-- -----------------------------------------------------------------------------
INSERT INTO career_roles (id, title, slug, domain, description, salary_min, salary_max, market_demand_index) VALUES
    ('b0000001-0000-0000-0000-000000000001', 'Software Engineer', 'software-engineer', 'Software Development', 
     'Designs, develops, tests, and maintains robust, scalable software applications and algorithmic systems across the stack.', 80000, 145000, 0.95),

    ('b0000001-0000-0000-0000-000000000002', 'Frontend Developer', 'frontend-developer', 'Web Development', 
     'Specializes in building performant, accessible, and responsive user interfaces with modern component frameworks.', 75000, 130000, 0.90),

    ('b0000001-0000-0000-0000-000000000003', 'Backend Developer', 'backend-developer', 'Web Development', 
     'Engineers server-side business logic, database architectures, microservices, and secure API gateways.', 85000, 150000, 0.93),

    ('b0000001-0000-0000-0000-000000000004', 'Full Stack Developer', 'full-stack-developer', 'Web Development', 
     'Bridges frontend user experience with backend infrastructure, owning end-to-end features from database to browser.', 90000, 155000, 0.94),

    ('b0000001-0000-0000-0000-000000000005', 'Data Analyst', 'data-analyst', 'Data & Analytics', 
     'Transforms complex datasets into actionable business intelligence through statistical querying and visual dashboards.', 65000, 110000, 0.88),

    ('b0000001-0000-0000-0000-000000000006', 'Data Scientist', 'data-scientist', 'Data & Analytics', 
     'Applies mathematical modeling, statistical theory, and machine learning to extract predictive insights from unstructured data.', 95000, 165000, 0.91),

    ('b0000001-0000-0000-0000-000000000007', 'Machine Learning Engineer', 'machine-learning-engineer', 'AI & Machine Learning', 
     'Builds, trains, evaluates, and deploys scalable machine learning models into production distributed environments.', 110000, 185000, 0.96),

    ('b0000001-0000-0000-0000-000000000008', 'AI Engineer', 'ai-engineer', 'AI & Machine Learning', 
     'Architects generative AI solutions, agentic workflows, fine-tuned foundational models, and high-performance vector search systems.', 115000, 195000, 0.98),

    ('b0000001-0000-0000-0000-000000000009', 'DevOps Engineer', 'devops-engineer', 'Infrastructure & Operations', 
     'Automates build pipelines, ensures system uptime, orchestrates container clusters, and implements monitoring infrastructure.', 95000, 160000, 0.92),

    ('b0000001-0000-0000-0000-000000000010', 'Cloud Engineer', 'cloud-engineer', 'Infrastructure & Operations', 
     'Designs, migrates, provisions, and maintains highly available, secure multi-cloud architectures across global regions.', 95000, 165000, 0.93),

    ('b0000001-0000-0000-0000-000000000011', 'Cybersecurity Analyst', 'cybersecurity-analyst', 'Security', 
     'Protects networks and data systems against breaches, performs vulnerability analysis, and orchestrates incident response.', 85000, 145000, 0.94)
ON CONFLICT (title) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 3. Insert Career Role <-> Skills Relationships (career_role_skills)
-- -----------------------------------------------------------------------------

-- 3.1 Software Engineer
INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 1.00 FROM career_roles cr, skills s WHERE cr.slug = 'software-engineer' AND s.name = 'Data Structures & Algorithms'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Intermediate', 0.90 FROM career_roles cr, skills s WHERE cr.slug = 'software-engineer' AND s.name = 'Git & Version Control'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.85 FROM career_roles cr, skills s WHERE cr.slug = 'software-engineer' AND s.name = 'System Design & Architecture'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.80 FROM career_roles cr, skills s WHERE cr.slug = 'software-engineer' AND s.name = 'Java'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Medium', false, 'Intermediate', 0.70 FROM career_roles cr, skills s WHERE cr.slug = 'software-engineer' AND s.name = 'PostgreSQL'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

-- 3.2 Frontend Developer
INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 1.00 FROM career_roles cr, skills s WHERE cr.slug = 'frontend-developer' AND s.name = 'React'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.95 FROM career_roles cr, skills s WHERE cr.slug = 'frontend-developer' AND s.name = 'JavaScript'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.90 FROM career_roles cr, skills s WHERE cr.slug = 'frontend-developer' AND s.name = 'TypeScript'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.90 FROM career_roles cr, skills s WHERE cr.slug = 'frontend-developer' AND s.name = 'HTML5 & CSS3'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.80 FROM career_roles cr, skills s WHERE cr.slug = 'frontend-developer' AND s.name = 'Tailwind CSS'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', false, 'Intermediate', 0.75 FROM career_roles cr, skills s WHERE cr.slug = 'frontend-developer' AND s.name = 'Next.js'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

-- 3.3 Backend Developer
INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 1.00 FROM career_roles cr, skills s WHERE cr.slug = 'backend-developer' AND s.name = 'Node.js'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.95 FROM career_roles cr, skills s WHERE cr.slug = 'backend-developer' AND s.name = 'PostgreSQL'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.90 FROM career_roles cr, skills s WHERE cr.slug = 'backend-developer' AND s.name = 'RESTful API Design'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.85 FROM career_roles cr, skills s WHERE cr.slug = 'backend-developer' AND s.name = 'Express.js'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.80 FROM career_roles cr, skills s WHERE cr.slug = 'backend-developer' AND s.name = 'Redis'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Medium', false, 'Intermediate', 0.75 FROM career_roles cr, skills s WHERE cr.slug = 'backend-developer' AND s.name = 'Docker'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

-- 3.4 Full Stack Developer
INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 1.00 FROM career_roles cr, skills s WHERE cr.slug = 'full-stack-developer' AND s.name = 'JavaScript'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.95 FROM career_roles cr, skills s WHERE cr.slug = 'full-stack-developer' AND s.name = 'React'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.95 FROM career_roles cr, skills s WHERE cr.slug = 'full-stack-developer' AND s.name = 'Node.js'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.85 FROM career_roles cr, skills s WHERE cr.slug = 'full-stack-developer' AND s.name = 'PostgreSQL'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', false, 'Intermediate', 0.80 FROM career_roles cr, skills s WHERE cr.slug = 'full-stack-developer' AND s.name = 'Docker'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

-- 3.5 Data Analyst
INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 1.00 FROM career_roles cr, skills s WHERE cr.slug = 'data-analyst' AND s.name = 'SQL'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.90 FROM career_roles cr, skills s WHERE cr.slug = 'data-analyst' AND s.name = 'Power BI / Tableau'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.85 FROM career_roles cr, skills s WHERE cr.slug = 'data-analyst' AND s.name = 'Pandas & NumPy'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.80 FROM career_roles cr, skills s WHERE cr.slug = 'data-analyst' AND s.name = 'Exploratory Data Analysis (EDA)'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

-- 3.6 Data Scientist
INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 1.00 FROM career_roles cr, skills s WHERE cr.slug = 'data-scientist' AND s.name = 'Python'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.95 FROM career_roles cr, skills s WHERE cr.slug = 'data-scientist' AND s.name = 'Scikit-learn'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.90 FROM career_roles cr, skills s WHERE cr.slug = 'data-scientist' AND s.name = 'Statistical Modeling'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.85 FROM career_roles cr, skills s WHERE cr.slug = 'data-scientist' AND s.name = 'Pandas & NumPy'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Medium', false, 'Intermediate', 0.75 FROM career_roles cr, skills s WHERE cr.slug = 'data-scientist' AND s.name = 'PyTorch'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

-- 3.7 Machine Learning Engineer
INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 1.00 FROM career_roles cr, skills s WHERE cr.slug = 'machine-learning-engineer' AND s.name = 'Python'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.95 FROM career_roles cr, skills s WHERE cr.slug = 'machine-learning-engineer' AND s.name = 'PyTorch'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Advanced', 0.90 FROM career_roles cr, skills s WHERE cr.slug = 'machine-learning-engineer' AND s.name = 'MLOps'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.85 FROM career_roles cr, skills s WHERE cr.slug = 'machine-learning-engineer' AND s.name = 'Docker'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.80 FROM career_roles cr, skills s WHERE cr.slug = 'machine-learning-engineer' AND s.name = 'FastAPI'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

-- 3.8 AI Engineer
INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 1.00 FROM career_roles cr, skills s WHERE cr.slug = 'ai-engineer' AND s.name = 'Large Language Models (LLMs)'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.95 FROM career_roles cr, skills s WHERE cr.slug = 'ai-engineer' AND s.name = 'LangChain / LlamaIndex'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.90 FROM career_roles cr, skills s WHERE cr.slug = 'ai-engineer' AND s.name = 'Vector Databases'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.85 FROM career_roles cr, skills s WHERE cr.slug = 'ai-engineer' AND s.name = 'Prompt Engineering'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.80 FROM career_roles cr, skills s WHERE cr.slug = 'ai-engineer' AND s.name = 'FastAPI'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

-- 3.9 DevOps Engineer
INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 1.00 FROM career_roles cr, skills s WHERE cr.slug = 'devops-engineer' AND s.name = 'Docker'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.95 FROM career_roles cr, skills s WHERE cr.slug = 'devops-engineer' AND s.name = 'Kubernetes'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.90 FROM career_roles cr, skills s WHERE cr.slug = 'devops-engineer' AND s.name = 'CI/CD Pipelines'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.85 FROM career_roles cr, skills s WHERE cr.slug = 'devops-engineer' AND s.name = 'Linux Administration'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', false, 'Intermediate', 0.80 FROM career_roles cr, skills s WHERE cr.slug = 'devops-engineer' AND s.name = 'Terraform'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

-- 3.10 Cloud Engineer
INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 1.00 FROM career_roles cr, skills s WHERE cr.slug = 'cloud-engineer' AND s.name = 'AWS'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.90 FROM career_roles cr, skills s WHERE cr.slug = 'cloud-engineer' AND s.name = 'Terraform'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.85 FROM career_roles cr, skills s WHERE cr.slug = 'cloud-engineer' AND s.name = 'Docker'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.80 FROM career_roles cr, skills s WHERE cr.slug = 'cloud-engineer' AND s.name = 'Linux Administration'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

-- 3.11 Cybersecurity Analyst
INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 1.00 FROM career_roles cr, skills s WHERE cr.slug = 'cybersecurity-analyst' AND s.name = 'Network Security'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'Critical', true, 'Advanced', 0.90 FROM career_roles cr, skills s WHERE cr.slug = 'cybersecurity-analyst' AND s.name = 'Penetration Testing'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.85 FROM career_roles cr, skills s WHERE cr.slug = 'cybersecurity-analyst' AND s.name = 'SIEM & Threat Monitoring'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.80 FROM career_roles cr, skills s WHERE cr.slug = 'cybersecurity-analyst' AND s.name = 'Cryptography & PKI'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;

INSERT INTO career_role_skills (career_role_id, skill_id, importance, is_core, required_proficiency, weight)
SELECT cr.id, s.id, 'High', true, 'Intermediate', 0.80 FROM career_roles cr, skills s WHERE cr.slug = 'cybersecurity-analyst' AND s.name = 'Vulnerability Assessment'
ON CONFLICT (career_role_id, skill_id) DO NOTHING;
