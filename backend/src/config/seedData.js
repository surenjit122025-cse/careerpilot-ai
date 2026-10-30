// Canonical seed data for CareerPilot AI
// Used by migrations, seeds, and the resilient database adapter

export const SEED_SKILLS = [
  // Programming Languages
  { id: 'a0000001-0000-0000-0000-000000000001', name: 'JavaScript', category: 'Programming Language', description: 'Dynamic programming language of the Web' },
  { id: 'a0000001-0000-0000-0000-000000000002', name: 'TypeScript', category: 'Programming Language', description: 'Typed superset of JavaScript that compiles to plain JavaScript' },
  { id: 'a0000001-0000-0000-0000-000000000003', name: 'Python', category: 'Programming Language', description: 'High-level interpreted language widely used in AI, ML, and Backend' },
  { id: 'a0000001-0000-0000-0000-000000000004', name: 'Java', category: 'Programming Language', description: 'Class-based, object-oriented language for enterprise applications' },
  { id: 'a0000001-0000-0000-0000-000000000005', name: 'C++', category: 'Programming Language', description: 'High-performance systems programming language' },
  { id: 'a0000001-0000-0000-0000-000000000006', name: 'SQL', category: 'Programming Language', description: 'Domain-specific language for managing relational databases' },
  { id: 'a0000001-0000-0000-0000-000000000007', name: 'Go', category: 'Programming Language', description: 'Statically typed language engineered for cloud and distributed systems' },
  { id: 'a0000001-0000-0000-0000-000000000008', name: 'Bash / Shell', category: 'Programming Language', description: 'Unix command language and shell scripting' },

  // Frontend Frameworks
  { id: 'a0000002-0000-0000-0000-000000000001', name: 'React', category: 'Frontend Framework', description: 'Declarative component-based UI library' },
  { id: 'a0000002-0000-0000-0000-000000000002', name: 'HTML5 & CSS3', category: 'Frontend Framework', description: 'Foundational standards for structuring and styling web pages' },
  { id: 'a0000002-0000-0000-0000-000000000003', name: 'Tailwind CSS', category: 'Frontend Framework', description: 'Utility-first CSS framework for rapid modern UI development' },
  { id: 'a0000002-0000-0000-0000-000000000004', name: 'Next.js', category: 'Frontend Framework', description: 'React framework enabling server-side rendering and static export' },
  { id: 'a0000002-0000-0000-0000-000000000005', name: 'Redux / Zustand', category: 'Frontend Framework', description: 'Predictable client state management solutions' },

  // Backend Frameworks & Runtimes
  { id: 'a0000003-0000-0000-0000-000000000001', name: 'Node.js', category: 'Backend Runtime', description: 'Asynchronous event-driven JavaScript runtime environment' },
  { id: 'a0000003-0000-0000-0000-000000000002', name: 'Express.js', category: 'Backend Framework', description: 'Fast, unopinionated minimalist web framework for Node.js' },
  { id: 'a0000003-0000-0000-0000-000000000003', name: 'FastAPI', category: 'Backend Framework', description: 'Modern, fast web framework for building APIs with Python' },
  { id: 'a0000003-0000-0000-0000-000000000004', name: 'RESTful API Design', category: 'Backend Architecture', description: 'Architectural style for network-based hypermedia systems' },
  { id: 'a0000003-0000-0000-0000-000000000005', name: 'GraphQL', category: 'Backend Architecture', description: 'Query language for APIs and runtime for fulfilling queries' },

  // Databases
  { id: 'a0000004-0000-0000-0000-000000000001', name: 'PostgreSQL', category: 'Database', description: 'Powerful, open source object-relational database system' },
  { id: 'a0000004-0000-0000-0000-000000000002', name: 'Redis', category: 'Database', description: 'In-memory data structure store used as a database, cache, and broker' },
  { id: 'a0000004-0000-0000-0000-000000000003', name: 'MongoDB', category: 'Database', description: 'Document-oriented NoSQL database for unstructured data' },
  { id: 'a0000004-0000-0000-0000-000000000004', name: 'Vector Databases', category: 'Database', description: 'Databases optimized for high-dimensional vector embeddings' },

  // Data Science & ML
  { id: 'a0000005-0000-0000-0000-000000000001', name: 'Pandas & NumPy', category: 'Data Science', description: 'Core Python libraries for numerical computing and data manipulation' },
  { id: 'a0000005-0000-0000-0000-000000000002', name: 'Scikit-learn', category: 'Machine Learning', description: 'Machine learning in Python for classification, regression, and clustering' },
  { id: 'a0000005-0000-0000-0000-000000000003', name: 'PyTorch', category: 'Deep Learning', description: 'Deep learning framework for computer vision and NLP' },
  { id: 'a0000005-0000-0000-0000-000000000004', name: 'Power BI / Tableau', category: 'Data Visualization', description: 'Business analytics and interactive dashboard tools' },
  { id: 'a0000005-0000-0000-0000-000000000005', name: 'Exploratory Data Analysis (EDA)', category: 'Data Science', description: 'Analyzing datasets to summarize their main characteristics' },
  { id: 'a0000005-0000-0000-0000-000000000006', name: 'Statistical Modeling', category: 'Data Science', description: 'Hypothesis testing, probability distributions, and regression models' },

  // AI & LLMs
  { id: 'a0000006-0000-0000-0000-000000000001', name: 'Large Language Models (LLMs)', category: 'Artificial Intelligence', description: 'Foundation model fine-tuning, inference, and API orchestration' },
  { id: 'a0000006-0000-0000-0000-000000000002', name: 'LangChain / LlamaIndex', category: 'Artificial Intelligence', description: 'Orchestration frameworks for RAG and agentic LLM workflows' },
  { id: 'a0000006-0000-0000-0000-000000000003', name: 'Prompt Engineering', category: 'Artificial Intelligence', description: 'Techniques for structuring inputs to optimize generative model outputs' },
  { id: 'a0000006-0000-0000-0000-000000000004', name: 'MLOps', category: 'Machine Learning', description: 'Lifecycle management, deployment, and monitoring of ML models' },

  // DevOps & Cloud
  { id: 'a0000007-0000-0000-0000-000000000001', name: 'Docker', category: 'DevOps & Containers', description: 'OS-level virtualization delivering software in containers' },
  { id: 'a0000007-0000-0000-0000-000000000002', name: 'Kubernetes', category: 'DevOps & Containers', description: 'Container orchestration system for automating deployment and scaling' },
  { id: 'a0000007-0000-0000-0000-000000000003', name: 'CI/CD Pipelines', category: 'DevOps & Automation', description: 'Continuous integration and continuous deployment automation' },
  { id: 'a0000007-0000-0000-0000-000000000004', name: 'Terraform', category: 'Infrastructure as Code', description: 'Declarative coding tool to provision multi-cloud infrastructure' },
  { id: 'a0000007-0000-0000-0000-000000000005', name: 'AWS', category: 'Cloud Computing', description: 'Amazon Web Services cloud platform' },
  { id: 'a0000007-0000-0000-0000-000000000006', name: 'Linux Administration', category: 'Operating Systems', description: 'System administration, POSIX permissions, network troubleshooting' },

  // Cybersecurity
  { id: 'a0000008-0000-0000-0000-000000000001', name: 'Network Security', category: 'Cybersecurity', description: 'Firewalls, IDS/IPS, protocol inspection, and secure network design' },
  { id: 'a0000008-0000-0000-0000-000000000002', name: 'Penetration Testing', category: 'Cybersecurity', description: 'Simulating authorized cyberattacks to identify vulnerabilities' },
  { id: 'a0000008-0000-0000-0000-000000000003', name: 'SIEM & Threat Monitoring', category: 'Cybersecurity', description: 'Security Information and Event Management' },
  { id: 'a0000008-0000-0000-0000-000000000004', name: 'Cryptography & PKI', category: 'Cybersecurity', description: 'Encryption algorithms, certificates, hashing, and key management' },
  { id: 'a0000008-0000-0000-0000-000000000005', name: 'Vulnerability Assessment', category: 'Cybersecurity', description: 'Scanning and classifying security holes in IT assets' },

  // Core Software Engineering
  { id: 'a0000009-0000-0000-0000-000000000001', name: 'Data Structures & Algorithms', category: 'Computer Science', description: 'Arrays, Trees, Graphs, Sorting, Dynamic Programming' },
  { id: 'a0000009-0000-0000-0000-000000000002', name: 'Git & Version Control', category: 'Software Engineering', description: 'Branching strategies, code reviews, rebasing, and merge resolutions' },
  { id: 'a0000009-0000-0000-0000-000000000003', name: 'System Design & Architecture', category: 'Software Engineering', description: 'Scalability, microservices, load balancing, caching, and sharding' },

  // Tools & Developer Utilities
  { id: 'a0000010-0000-0000-0000-000000000001', name: 'Postman & API Testing', category: 'Tools', description: 'API endpoint design, mocking, automated test suites, and documentation' },
  { id: 'a0000010-0000-0000-0000-000000000002', name: 'VS Code & IDE Tooling', category: 'Tools', description: 'Extensions, debugging profiles, remote containers, and linters' },
  { id: 'a0000010-0000-0000-0000-000000000003', name: 'JIRA & Agile Workflows', category: 'Tools', description: 'Sprint planning, ticket tracking, Scrum/Kanban methodologies' },
  { id: 'a0000010-0000-0000-0000-000000000004', name: 'Linux Terminal & Shell', category: 'Tools', description: 'Command-line utilities, SSH, cron jobs, process inspection' },

  // Soft Skills
  { id: 'a0000011-0000-0000-0000-000000000001', name: 'Problem Solving', category: 'Soft Skills', description: 'Analytical reasoning, root-cause isolation, and solution synthesis' },
  { id: 'a0000011-0000-0000-0000-000000000002', name: 'Effective Communication', category: 'Soft Skills', description: 'Technical documentation, executive presentations, and concise active listening' },
  { id: 'a0000011-0000-0000-0000-000000000003', name: 'Team Collaboration', category: 'Soft Skills', description: 'Cross-functional teamwork, constructive code reviews, and pair programming' },
  { id: 'a0000011-0000-0000-0000-000000000004', name: 'Critical Thinking', category: 'Soft Skills', description: 'Evaluating trade-offs, questioning assumptions, and stress-testing hypotheses' },
  { id: 'a0000011-0000-0000-0000-000000000005', name: 'Time Management', category: 'Soft Skills', description: 'Prioritization frameworks, deadline discipline, and focus execution' },
];

export const SEED_CAREER_ROLES = [
  {
    id: 'b0000001-0000-0000-0000-000000000001',
    title: 'Software Engineer',
    slug: 'software-engineer',
    domain: 'Software Development',
    description: 'Designs, develops, tests, and maintains robust, scalable software applications and algorithmic systems across the stack.',
    salary_min: 80000,
    salary_max: 145000,
    market_demand_index: 0.95,
  },
  {
    id: 'b0000001-0000-0000-0000-000000000002',
    title: 'Frontend Developer',
    slug: 'frontend-developer',
    domain: 'Web Development',
    description: 'Specializes in building performant, accessible, and responsive user interfaces with modern component frameworks.',
    salary_min: 75000,
    salary_max: 130000,
    market_demand_index: 0.90,
  },
  {
    id: 'b0000001-0000-0000-0000-000000000003',
    title: 'Backend Developer',
    slug: 'backend-developer',
    domain: 'Web Development',
    description: 'Engineers server-side business logic, database architectures, microservices, and secure API gateways.',
    salary_min: 85000,
    salary_max: 150000,
    market_demand_index: 0.93,
  },
  {
    id: 'b0000001-0000-0000-0000-000000000004',
    title: 'Full Stack Developer',
    slug: 'full-stack-developer',
    domain: 'Web Development',
    description: 'Bridges frontend user experience with backend infrastructure, owning end-to-end features from database to browser.',
    salary_min: 90000,
    salary_max: 155000,
    market_demand_index: 0.94,
  },
  {
    id: 'b0000001-0000-0000-0000-000000000005',
    title: 'Data Analyst',
    slug: 'data-analyst',
    domain: 'Data & Analytics',
    description: 'Transforms complex datasets into actionable business intelligence through statistical querying and visual dashboards.',
    salary_min: 65000,
    salary_max: 110000,
    market_demand_index: 0.88,
  },
  {
    id: 'b0000001-0000-0000-0000-000000000006',
    title: 'Data Scientist',
    slug: 'data-scientist',
    domain: 'Data & Analytics',
    description: 'Applies mathematical modeling, statistical theory, and machine learning to extract predictive insights from unstructured data.',
    salary_min: 95000,
    salary_max: 165000,
    market_demand_index: 0.91,
  },
  {
    id: 'b0000001-0000-0000-0000-000000000007',
    title: 'Machine Learning Engineer',
    slug: 'machine-learning-engineer',
    domain: 'AI & Machine Learning',
    description: 'Builds, trains, evaluates, and deploys scalable machine learning models into production distributed environments.',
    salary_min: 110000,
    salary_max: 185000,
    market_demand_index: 0.96,
  },
  {
    id: 'b0000001-0000-0000-0000-000000000008',
    title: 'AI Engineer',
    slug: 'ai-engineer',
    domain: 'AI & Machine Learning',
    description: 'Architects generative AI solutions, agentic workflows, fine-tuned foundational models, and high-performance vector search systems.',
    salary_min: 115000,
    salary_max: 195000,
    market_demand_index: 0.98,
  },
  {
    id: 'b0000001-0000-0000-0000-000000000009',
    title: 'DevOps Engineer',
    slug: 'devops-engineer',
    domain: 'Infrastructure & Operations',
    description: 'Automates build pipelines, ensures system uptime, orchestrates container clusters, and implements monitoring infrastructure.',
    salary_min: 95000,
    salary_max: 160000,
    market_demand_index: 0.92,
  },
  {
    id: 'b0000001-0000-0000-0000-000000000010',
    title: 'Cloud Engineer',
    slug: 'cloud-engineer',
    domain: 'Infrastructure & Operations',
    description: 'Designs, migrates, provisions, and maintains highly available, secure multi-cloud architectures across global regions.',
    salary_min: 95000,
    salary_max: 165000,
    market_demand_index: 0.93,
  },
  {
    id: 'b0000001-0000-0000-0000-000000000011',
    title: 'Cybersecurity Analyst',
    slug: 'cybersecurity-analyst',
    domain: 'Security',
    description: 'Protects networks and data systems against breaches, performs vulnerability analysis, and orchestrates incident response.',
    salary_min: 85000,
    salary_max: 145000,
    market_demand_index: 0.94,
  },
];

export const SEED_ROLE_SKILLS = [
  // Software Engineer
  { career_role_slug: 'software-engineer', skill_name: 'Data Structures & Algorithms', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 1.00 },
  { career_role_slug: 'software-engineer', skill_name: 'Git & Version Control', importance: 'Critical', is_core: true, required_proficiency: 'Intermediate', weight: 0.90 },
  { career_role_slug: 'software-engineer', skill_name: 'System Design & Architecture', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.85 },
  { career_role_slug: 'software-engineer', skill_name: 'Java', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.80 },
  { career_role_slug: 'software-engineer', skill_name: 'PostgreSQL', importance: 'Medium', is_core: false, required_proficiency: 'Intermediate', weight: 0.70 },

  // Frontend Developer
  { career_role_slug: 'frontend-developer', skill_name: 'React', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 1.00 },
  { career_role_slug: 'frontend-developer', skill_name: 'JavaScript', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.95 },
  { career_role_slug: 'frontend-developer', skill_name: 'TypeScript', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.90 },
  { career_role_slug: 'frontend-developer', skill_name: 'HTML5 & CSS3', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.90 },
  { career_role_slug: 'frontend-developer', skill_name: 'Tailwind CSS', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.80 },
  { career_role_slug: 'frontend-developer', skill_name: 'Next.js', importance: 'High', is_core: false, required_proficiency: 'Intermediate', weight: 0.75 },

  // Backend Developer
  { career_role_slug: 'backend-developer', skill_name: 'Node.js', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 1.00 },
  { career_role_slug: 'backend-developer', skill_name: 'PostgreSQL', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.95 },
  { career_role_slug: 'backend-developer', skill_name: 'RESTful API Design', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.90 },
  { career_role_slug: 'backend-developer', skill_name: 'Express.js', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.85 },
  { career_role_slug: 'backend-developer', skill_name: 'Redis', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.80 },
  { career_role_slug: 'backend-developer', skill_name: 'Docker', importance: 'Medium', is_core: false, required_proficiency: 'Intermediate', weight: 0.75 },

  // Full Stack Developer
  { career_role_slug: 'full-stack-developer', skill_name: 'JavaScript', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 1.00 },
  { career_role_slug: 'full-stack-developer', skill_name: 'React', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.95 },
  { career_role_slug: 'full-stack-developer', skill_name: 'Node.js', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.95 },
  { career_role_slug: 'full-stack-developer', skill_name: 'PostgreSQL', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.85 },
  { career_role_slug: 'full-stack-developer', skill_name: 'Docker', importance: 'High', is_core: false, required_proficiency: 'Intermediate', weight: 0.80 },

  // Data Analyst
  { career_role_slug: 'data-analyst', skill_name: 'SQL', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 1.00 },
  { career_role_slug: 'data-analyst', skill_name: 'Power BI / Tableau', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.90 },
  { career_role_slug: 'data-analyst', skill_name: 'Pandas & NumPy', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.85 },
  { career_role_slug: 'data-analyst', skill_name: 'Exploratory Data Analysis (EDA)', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.80 },

  // Data Scientist
  { career_role_slug: 'data-scientist', skill_name: 'Python', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 1.00 },
  { career_role_slug: 'data-scientist', skill_name: 'Scikit-learn', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.95 },
  { career_role_slug: 'data-scientist', skill_name: 'Statistical Modeling', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.90 },
  { career_role_slug: 'data-scientist', skill_name: 'Pandas & NumPy', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.85 },
  { career_role_slug: 'data-scientist', skill_name: 'PyTorch', importance: 'Medium', is_core: false, required_proficiency: 'Intermediate', weight: 0.75 },

  // Machine Learning Engineer
  { career_role_slug: 'machine-learning-engineer', skill_name: 'Python', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 1.00 },
  { career_role_slug: 'machine-learning-engineer', skill_name: 'PyTorch', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.95 },
  { career_role_slug: 'machine-learning-engineer', skill_name: 'MLOps', importance: 'High', is_core: true, required_proficiency: 'Advanced', weight: 0.90 },
  { career_role_slug: 'machine-learning-engineer', skill_name: 'Docker', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.85 },
  { career_role_slug: 'machine-learning-engineer', skill_name: 'FastAPI', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.80 },

  // AI Engineer
  { career_role_slug: 'ai-engineer', skill_name: 'Large Language Models (LLMs)', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 1.00 },
  { career_role_slug: 'ai-engineer', skill_name: 'LangChain / LlamaIndex', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.95 },
  { career_role_slug: 'ai-engineer', skill_name: 'Vector Databases', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.90 },
  { career_role_slug: 'ai-engineer', skill_name: 'Prompt Engineering', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.85 },
  { career_role_slug: 'ai-engineer', skill_name: 'FastAPI', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.80 },

  // DevOps Engineer
  { career_role_slug: 'devops-engineer', skill_name: 'Docker', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 1.00 },
  { career_role_slug: 'devops-engineer', skill_name: 'Kubernetes', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.95 },
  { career_role_slug: 'devops-engineer', skill_name: 'CI/CD Pipelines', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.90 },
  { career_role_slug: 'devops-engineer', skill_name: 'Linux Administration', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.85 },
  { career_role_slug: 'devops-engineer', skill_name: 'Terraform', importance: 'High', is_core: false, required_proficiency: 'Intermediate', weight: 0.80 },

  // Cloud Engineer
  { career_role_slug: 'cloud-engineer', skill_name: 'AWS', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 1.00 },
  { career_role_slug: 'cloud-engineer', skill_name: 'Terraform', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.90 },
  { career_role_slug: 'cloud-engineer', skill_name: 'Docker', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.85 },
  { career_role_slug: 'cloud-engineer', skill_name: 'Linux Administration', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.80 },

  // Cybersecurity Analyst
  { career_role_slug: 'cybersecurity-analyst', skill_name: 'Network Security', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 1.00 },
  { career_role_slug: 'cybersecurity-analyst', skill_name: 'Penetration Testing', importance: 'Critical', is_core: true, required_proficiency: 'Advanced', weight: 0.90 },
  { career_role_slug: 'cybersecurity-analyst', skill_name: 'SIEM & Threat Monitoring', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.85 },
  { career_role_slug: 'cybersecurity-analyst', skill_name: 'Cryptography & PKI', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.80 },
  { career_role_slug: 'cybersecurity-analyst', skill_name: 'Vulnerability Assessment', importance: 'High', is_core: true, required_proficiency: 'Intermediate', weight: 0.80 },
];


export const SEED_SKILL_PREREQUISITES = [
  { skill_name: 'PyTorch', prerequisite_name: 'Python', relationship_type: 'strictly_required', description: 'Python programming required before neural network tensor implementation.' },
  { skill_name: 'PyTorch', prerequisite_name: 'Pandas & NumPy', relationship_type: 'strictly_required', description: 'Vectorized linear algebra and matrix manipulation required for tensor computation.' },
  { skill_name: 'MLOps', prerequisite_name: 'Docker', relationship_type: 'strictly_required', description: 'Containerization is required before building automated model deployment pipelines.' },
  { skill_name: 'MLOps', prerequisite_name: 'CI/CD Pipelines', relationship_type: 'strictly_required', description: 'Automated testing and continuous delivery pipelines are the backbone of MLOps.' },
  { skill_name: 'Kubernetes', prerequisite_name: 'Docker', relationship_type: 'strictly_required', description: 'Container packaging primitives must be mastered before multi-node cluster orchestration.' },
  { skill_name: 'Docker', prerequisite_name: 'Linux Administration', relationship_type: 'strictly_required', description: 'Kernel namespaces, cgroups, and POSIX permissions underwrite container runtimes.' },
  { skill_name: 'React', prerequisite_name: 'JavaScript', relationship_type: 'strictly_required', description: 'JavaScript ES6+ fundamentals required prior to declarative React state management.' },
  { skill_name: 'React', prerequisite_name: 'HTML5 & CSS3', relationship_type: 'strictly_required', description: 'DOM semantics and responsive layout principles are required for component structuring.' },
  { skill_name: 'Next.js', prerequisite_name: 'React', relationship_type: 'strictly_required', description: 'Component lifecycle and virtual DOM fundamentals required before server-side rendering.' },
  { skill_name: 'Next.js', prerequisite_name: 'Node.js', relationship_type: 'strictly_required', description: 'Server-side runtime comprehension required for SSR API routes and edge functions.' },
  { skill_name: 'System Design & Architecture', prerequisite_name: 'Data Structures & Algorithms', relationship_type: 'strictly_required', description: 'Complexity trade-offs and data structures underwrite scalable distributed systems.' },
  { skill_name: 'System Design & Architecture', prerequisite_name: 'PostgreSQL', relationship_type: 'strictly_required', description: 'Database normalization and indexing required for data tier scalability and sharding.' },
  { skill_name: 'Scikit-learn', prerequisite_name: 'Python', relationship_type: 'strictly_required', description: 'Python programming syntax and OOP principles required for Scikit-learn model fitting.' },
  { skill_name: 'Scikit-learn', prerequisite_name: 'Statistical Modeling', relationship_type: 'strictly_required', description: 'Probability, hypothesis testing, and loss functions required to evaluate algorithms.' },
  { skill_name: 'Statistical Modeling', prerequisite_name: 'SQL', relationship_type: 'strictly_required', description: 'Relational querying necessary to aggregate and clean observational cohorts.' },
  { skill_name: 'Large Language Models (LLMs)', prerequisite_name: 'PyTorch', relationship_type: 'strictly_required', description: 'Deep learning foundations required for fine-tuning transformer architectures.' },
  { skill_name: 'Large Language Models (LLMs)', prerequisite_name: 'Prompt Engineering', relationship_type: 'strictly_required', description: 'Prompt structuring and context window strategies required for foundational inference.' },
  { skill_name: 'LangChain / LlamaIndex', prerequisite_name: 'Large Language Models (LLMs)', relationship_type: 'strictly_required', description: 'Model capabilities and token economics required before multi-step agent orchestration.' },
  { skill_name: 'LangChain / LlamaIndex', prerequisite_name: 'Vector Databases', relationship_type: 'strictly_required', description: 'Embedding index retrieval required for building production RAG pipelines.' },
  { skill_name: 'Terraform', prerequisite_name: 'AWS', relationship_type: 'strictly_required', description: 'Cloud service architecture must be understood prior to writing declarative IaC templates.' },
  { skill_name: 'AWS', prerequisite_name: 'Network Security', relationship_type: 'strictly_required', description: 'VPC subnets, security groups, and IAM policies are essential for secure cloud deployment.' },
  { skill_name: 'Penetration Testing', prerequisite_name: 'Network Security', relationship_type: 'strictly_required', description: 'Network protocol inspection and packet analysis required prior to vulnerability exploitation.' },
];

export const SKILL_RECOMMENDATION_REASONS = {
  'PyTorch': 'Essential Deep Learning framework required for designing, training, and deploying neural network architectures into production.',
  'Docker': 'Industry standard containerization engine required for packaging microservices and ML models into portable, immutable artifacts.',
  'Statistical Modeling': 'Mathematical foundation essential for hypothesis testing, probability calculations, regression analysis, and algorithmic validation.',
  'MLOps': 'Critical discipline for automating model tracking, continuous training, CI/CD model delivery, and latency monitoring in distributed environments.',
  'AWS': 'Leading public cloud provider powering scalable compute, managed database clusters, serverless functions, and enterprise infrastructure.',
  'Python': 'Standard language for machine learning, artificial intelligence, data pipelines, and high-performance backend systems.',
  'React': 'Premier declarative UI library required for building responsive, component-based single-page web applications with high user interactivity.',
  'Node.js': 'Event-driven, asynchronous JavaScript runtime engine required for architecting scalable, non-blocking backend microservices.',
  'PostgreSQL': 'Enterprise-grade object-relational database required for high-integrity ACID transactions, relational indexing, and vector embeddings.',
  'SQL': 'Universal language for relational querying, data aggregation, analytical window functions, and business intelligence reporting.',
  'Kubernetes': 'Enterprise-grade orchestrator required for container scaling, automated rollouts, service discovery, and cluster health monitoring.',
  'Terraform': 'Declarative Infrastructure as Code (IaC) tool required for version-controlled, reproducible multi-cloud provisioning.',
  'CI/CD Pipelines': 'Automated workflow standard essential for continuous integration, unit testing, security scanning, and seamless deployments.',
  'Large Language Models (LLMs)': 'Core generative AI capability required for fine-tuning, inference orchestration, and building autonomous agentic applications.',
  'LangChain / LlamaIndex': 'Essential framework for orchestrating LLM agents, retrieval-augmented generation (RAG), and external tool integrations.',
  'Vector Databases': 'High-dimensional indexing store required for semantic similarity search, hybrid retrieval, and enterprise RAG systems.',
  'Prompt Engineering': 'Technique for optimizing LLM system prompts, few-shot conditioning, chain-of-thought reasoning, and output formatting.',
  'Data Structures & Algorithms': 'Core computer science pillar required for algorithmic efficiency, optimal memory management, and technical coding interview mastery.',
  'System Design & Architecture': 'High-level engineering skill required for designing resilient, fault-tolerant, horizontally scalable distributed architectures.',
  'Linux Administration': 'Foundational operating system skill for configuring server nodes, managing POSIX permissions, and troubleshooting cloud workloads.',
  'Network Security': 'Essential defense pillar for configuring firewalls, securing API gateways, managing TLS certificates, and mitigating cyber threats.',
  'Penetration Testing': 'Offensive security practice required for simulating cyberattacks, auditing application defenses, and remediating vulnerabilities.',
  'SIEM & Threat Monitoring': 'Security operations capability required for real-time log ingestion, incident detection, and automated threat response.',
  'FastAPI': 'Modern, high-speed Python web framework with native async support and OpenAPI documentation for AI inference APIs.',
  'Express.js': 'Fast, minimalist Node.js web framework for routing, RESTful API design, and middleware composition.',
  'TypeScript': 'Typed JavaScript superset essential for building type-safe, maintainable large-scale frontend and backend codebases.',
  'HTML5 & CSS3': 'Foundational web standards for structural semantics, accessibility, and modern responsive UI styling.',
  'Tailwind CSS': 'Utility-first CSS framework enabling rapid, responsive, and consistent user interface design.',
  'Next.js': 'Production React framework enabling server-side rendering, static site generation, and optimized client delivery.',
  'Pandas & NumPy': 'Foundational Python numerical libraries for multi-dimensional array operations and exploratory data analysis.',
  'Scikit-learn': 'Comprehensive machine learning library for classification, regression, clustering, and feature preprocessing.',
  'Power BI / Tableau': 'Leading business intelligence platform for creating interactive executive dashboards and visual data insights.',
  'Exploratory Data Analysis (EDA)': 'Systematic methodology for analyzing datasets, uncovering hidden patterns, and validating analytical hypotheses.',
  'Git & Version Control': 'Indispensable collaboration tool for branch management, code reviews, rebasing, and tracking software changes.',
};
