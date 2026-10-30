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
  // Phase 11 Canonical Assessment Skills & Aliases
  { id: 'a0000005-0000-0000-0000-000000000010', name: 'Machine Learning', category: 'Artificial Intelligence', description: 'Supervised, unsupervised algorithms, model evaluation, and feature engineering' },
  { id: 'a0000005-0000-0000-0000-000000000011', name: 'Statistics', category: 'Data & Analytics', description: 'Probability, hypothesis testing, distributions, regression, and inferential statistics' },
  { id: 'a0000004-0000-0000-0000-000000000010', name: 'DBMS', category: 'Database Systems', description: 'Relational design, normalization, ACID properties, indexing, and transaction management' },
  { id: 'a0000009-0000-0000-0000-000000000010', name: 'DSA', category: 'Computer Science', description: 'Data structures, complexity analysis, algorithmic optimization, and recursion' },
  { id: 'a0000009-0000-0000-0000-000000000011', name: 'Git', category: 'Software Engineering', description: 'Version control workflows, commit history, merge conflicts, and branching' },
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


export const SKILL_CURRICULUM_BLUEPRINTS = {
  'Statistical Modeling': {
    difficulty: 'Intermediate',
    estimated_hours: 20,
    learning_objectives: [
      'Master descriptive statistics, probability distributions (Gaussian, Poisson, Binomial), and Bayes theorem',
      'Formulate null and alternative hypotheses, and conduct rigorous two-tailed t-tests, ANOVA, and Chi-square validations',
      'Perform Ordinary Least Squares (OLS) regression, interpret p-values, R-squared, and confidence intervals',
      'Diagnose collinearity, heteroscedasticity, and autocorrelation in regression models',
    ],
    practice_task: 'Write a Python statistical script computing z-scores, confidence intervals, and hypothesis testing on a clinical trial dataset with SciPy and Statsmodels.',
    assessment: {
      title: 'Statistical Inference & Probability Checkpoint',
      type: 'conceptual_and_coding',
      topics: ['Central Limit Theorem', 'p-value interpretation', 'Type I and Type II errors', 'Confidence intervals'],
    },
    project: {
      title: 'A/B Testing Statistical Decision Engine',
      description: 'Build an end-to-end A/B test analysis pipeline evaluating conversion rate uplift between two e-commerce cohorts with statistical significance power analysis.',
      deliverables: ['Hypothesis protocol document', 'Python analysis notebook', 'Executive summary dashboard chart'],
    },
  },
  'PyTorch': {
    difficulty: 'Advanced',
    estimated_hours: 28,
    learning_objectives: [
      'Understand torch.Tensor mechanics, automatic differentiation with autograd, and GPU acceleration with CUDA/MPS',
      'Construct custom neural network modules extending nn.Module with linear, convolutional, and recurrent layers',
      'Implement custom training loops with forward pass, loss calculation, backward propagation, and optimizer step',
      'Apply regularization techniques including Dropout, Batch Normalization, and learning rate schedulers',
    ],
    practice_task: 'Implement a multi-layer feedforward neural network from scratch in PyTorch to classify multi-class tabular data, achieving over 90% validation accuracy.',
    assessment: {
      title: 'Deep Learning & Tensor Operations Checkpoint',
      type: 'practical_implementation',
      topics: ['Backpropagation mathematics', 'Autograd computational graph', 'Vanishing gradients', 'Optimizers (Adam, SGD)'],
    },
    project: {
      title: 'Deep Residual Image Classifier',
      description: 'Design, train, and evaluate a convolutional neural network with residual skip connections on an image dataset, including checkpointing and TensorBoard visualization.',
      deliverables: ['PyTorch model script with nn.Module', 'Training loss & accuracy curves', 'Saved model weights file (.pt)'],
    },
  },
  'Docker': {
    difficulty: 'Intermediate',
    estimated_hours: 18,
    learning_objectives: [
      'Understand containerization concepts, Linux cgroups, namespaces, and union file systems',
      'Write optimized multi-stage Dockerfiles adhering to layer caching and non-root security best practices',
      'Manage multi-container applications with Docker Compose, volume mounts, and custom bridge networks',
      'Inspect, tag, and publish container images to Docker Hub and private container registries',
    ],
    practice_task: 'Containerize a full-stack Node.js and PostgreSQL application using a multi-stage Dockerfile and Docker Compose with health checks.',
    assessment: {
      title: 'Container Architecture & Packaging Checkpoint',
      type: 'practical_exercise',
      topics: ['Docker layer caching', 'Entrypoint vs CMD', 'Volume persistence', 'Port binding and networking'],
    },
    project: {
      title: 'Production Microservice Container Suite',
      description: 'Build and deploy a containerized API microservice suite with an NGINX reverse proxy, Redis cache, and persistent relational database with zero-downtime restarts.',
      deliverables: ['Optimized Dockerfile (<100MB)', 'docker-compose.yml with health checks', 'Container security scan report'],
    },
  },
  'MLOps': {
    difficulty: 'Advanced',
    estimated_hours: 26,
    learning_objectives: [
      'Implement experiment tracking, metric logging, and artifact storage using MLflow or Weights & Biases',
      'Build automated CI/CD machine learning pipelines with data validation and model performance gating',
      'Package trained models with FastAPI and Docker for low-latency inference serving',
      'Monitor production model drift, concept drift, and data schema anomalies in real time',
    ],
    practice_task: 'Set up an MLflow tracking server and log model hyperparameters, evaluation metrics, and model artifacts for three hyperparameter iterations.',
    assessment: {
      title: 'Model Lifecycle & Production Engineering Checkpoint',
      type: 'architecture_case_study',
      topics: ['Data drift detection', 'Feature stores', 'Model registry versioning', 'Canary model deployments'],
    },
    project: {
      title: 'Automated CI/CD Model Deployment Pipeline',
      description: 'Architect a continuous training and continuous delivery pipeline that validates new incoming datasets, trains a model, compares metrics to production, and auto-deploys via Docker.',
      deliverables: ['GitHub Actions pipeline configuration', 'MLflow experiment runs', 'Inference latency monitoring endpoint'],
    },
  },
  'FastAPI': {
    difficulty: 'Intermediate',
    estimated_hours: 16,
    learning_objectives: [
      'Design RESTful API routes with Pydantic type validation, path parameters, and query schemas',
      'Implement asynchronous endpoints with async/await for non-blocking I/O and high concurrency',
      'Integrate dependency injection for authentication, database session management, and rate limiting',
      'Generate automated interactive OpenAPI (Swagger) documentation and handle custom exceptions',
    ],
    practice_task: 'Create an asynchronous FastAPI microservice with input validation, JWT authentication dependency, and global error handling.',
    assessment: {
      title: 'Asynchronous API Engineering Checkpoint',
      type: 'coding_assessment',
      topics: ['Pydantic v2 validation', 'Dependency injection', 'Async event loops', 'HTTP middleware'],
    },
    project: {
      title: 'Real-Time Model Inference REST Gateway',
      description: 'Develop a high-throughput FastAPI inference gateway that accepts audio/image/tabular payloads, validates schemas, runs batched model inference, and returns cached predictions.',
      deliverables: ['main.py and routers', 'OpenAPI documentation JSON', 'Load testing benchmark report with Locust'],
    },
  },
  'Scikit-learn': {
    difficulty: 'Intermediate',
    estimated_hours: 22,
    learning_objectives: [
      'Master data preprocessing with ColumnTransformer, StandardScaler, OneHotEncoder, and iterative imputers',
      'Build composable Scikit-learn Pipelines combining feature transformers and estimators',
      'Train and evaluate classification and regression algorithms (Random Forest, Gradient Boosting, Logistic Regression)',
      'Perform rigorous hyperparameter tuning with GridSearchCV and cross-validation techniques',
    ],
    practice_task: 'Build a Scikit-learn Pipeline that handles missing data, scales numerical features, encodes categories, and trains an ensemble classifier with 5-fold cross validation.',
    assessment: {
      title: 'Applied Machine Learning & Model Evaluation Checkpoint',
      type: 'coding_and_theory',
      topics: ['Bias-variance tradeoff', 'ROC-AUC & F1-score', 'Data leakage prevention', 'Feature importance'],
    },
    project: {
      title: 'Customer Churn Prediction Engine',
      description: 'Develop an end-to-end churn prediction pipeline on enterprise subscription data, evaluating multiple model families and generating feature attribution charts.',
      deliverables: ['Scikit-learn pipeline script', 'Model evaluation comparison matrix', 'Serialized model artifact (.joblib)'],
    },
  },
  'Python': {
    difficulty: 'Beginner',
    estimated_hours: 15,
    learning_objectives: [
      'Master core syntax, primitive types, control flow, functions, and list comprehensions',
      'Implement Object-Oriented Programming (OOP) with classes, inheritance, dunder methods, and dataclasses',
      'Handle exceptions gracefully with custom error classes and context managers',
      'Manage dependencies, virtual environments, and modular package architectures',
    ],
    practice_task: 'Implement a modular Python CLI utility with object-oriented domain models, type annotations, and custom exception hierarchies.',
    assessment: {
      title: 'Python Language Fundamentals Checkpoint',
      type: 'coding_challenges',
      topics: ['Decorators & generators', 'Memory reference semantics', 'Context managers', 'Type hinting'],
    },
    project: {
      title: 'Modular Data ETL Pipeline CLI',
      description: 'Build a robust command-line utility in Python that ingests CSV/JSON data, validates records against schemas, and outputs clean transformed datasets.',
      deliverables: ['CLI entry point with argparse', 'OOP data classes and unit tests', 'pyproject.toml config'],
    },
  },
  'Pandas & NumPy': {
    difficulty: 'Beginner',
    estimated_hours: 16,
    learning_objectives: [
      'Master NumPy ndarray broadcasting, vectorized arithmetic, slicing, and linear algebra operations',
      'Manipulate Pandas DataFrames with boolean indexing, grouping, pivoting, and merging',
      'Handle missing values, date-time parsing, and categorical data efficiently',
      'Optimize memory usage and execution speed using vectorized methods instead of loops',
    ],
    practice_task: 'Perform complex data cleaning and multi-level aggregation on a 100,000-row transactional sales dataset using Pandas and NumPy.',
    assessment: {
      title: 'Numerical Computing & Vectorization Checkpoint',
      type: 'practical_notebook',
      topics: ['NumPy broadcasting rules', 'GroupBy aggregation mechanics', 'Time series resampling', 'Memory optimization'],
    },
    project: {
      title: 'Financial Market Exploratory Analysis Engine',
      description: 'Analyze multi-year historical stock tickers to calculate moving averages, rolling volatilities, Sharpe ratios, and generate correlation heatmaps.',
      deliverables: ['Jupyter notebook analysis', 'Vectorized calculation modules', 'Statistical insight summary'],
    },
  },
  'SQL': {
    difficulty: 'Intermediate',
    estimated_hours: 18,
    learning_objectives: [
      'Write complex multi-table JOINs, subqueries, and Common Table Expressions (CTEs)',
      'Master analytical window functions (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD)',
      'Understand query planning, EXPLAIN ANALYZE, and B-Tree indexing optimization',
      'Design normalized database schemas adhering to 3NF standards with constraints',
    ],
    practice_task: 'Write a SQL script utilizing CTEs and window functions to compute rolling 30-day retention metrics and user cohort rankings.',
    assessment: {
      title: 'Relational Querying & Optimization Checkpoint',
      type: 'sql_coding_exam',
      topics: ['Window partition by', 'Indexing strategies', 'Transaction isolation levels', 'Subquery vs CTE performance'],
    },
    project: {
      title: 'SaaS Analytics Data Warehouse Schema',
      description: 'Design and query a star-schema analytics database for a SaaS platform, generating MRR, churn, and cohort retention metrics using pure SQL.',
      deliverables: ['DDL schema creation script', 'Analytical SQL queries suite', 'Query execution plan optimization report'],
    },
  },
  'PostgreSQL': {
    difficulty: 'Intermediate',
    estimated_hours: 20,
    learning_objectives: [
      'Master ACID transactions, row-level locking, and concurrency control with MVCC',
      'Utilize advanced data types: JSONB, UUID, TIMESTAMPTZ, and full-text search',
      'Implement database triggers, stored procedures, and custom validation functions',
      'Optimize complex queries using partial indexes, composite indexes, and GIN/GiST indexes',
    ],
    practice_task: 'Implement a PostgreSQL migration with JSONB indexing, audit logging triggers, and foreign key cascading rules.',
    assessment: {
      title: 'PostgreSQL Advanced Architecture Checkpoint',
      type: 'system_design_and_sql',
      topics: ['MVCC internal mechanics', 'JSONB GIN indexing', 'Connection pooling with PgBouncer', 'Deadlock resolution'],
    },
    project: {
      title: 'High-Integrity E-Commerce Ledger Database',
      description: 'Architect a transactional order and financial balance ledger in PostgreSQL featuring advisory locks, idempotency keys, and automated audit triggers.',
      deliverables: ['Schema migration script', 'Stress test concurrency script', 'Audit log validation queries'],
    },
  },
  'Kubernetes': {
    difficulty: 'Advanced',
    estimated_hours: 30,
    learning_objectives: [
      'Understand Kubernetes control plane architecture (API server, etcd, scheduler, kubelet)',
      'Deploy applications using Pods, Deployments, ReplicaSets, and StatefulSets',
      'Configure ClusterIP, NodePort, LoadBalancer Services, and Ingress controllers',
      'Manage configuration and secrets with ConfigMaps, Secrets, and Helm package charts',
    ],
    practice_task: 'Deploy a multi-tier web application to a local Kubernetes cluster (Minikube/kind) with Horizontal Pod Autoscaling (HPA) and rolling updates.',
    assessment: {
      title: 'Cluster Orchestration & Cloud Native Checkpoint',
      type: 'hands_on_lab',
      topics: ['Pod lifecycle & probes', 'Service mesh basics', 'HPA metric scaling', 'RBAC and service accounts'],
    },
    project: {
      title: 'Production Kubernetes Microservices Cluster',
      description: 'Package and deploy a microservices application into Kubernetes with ingress TLS termination, persistent volume claims, automated canary rollouts, and Prometheus metrics.',
      deliverables: ['Helm chart package', 'HPA and deployment manifests', 'Zero-downtime rolling update verification log'],
    },
  },
  'AWS': {
    difficulty: 'Intermediate',
    estimated_hours: 24,
    learning_objectives: [
      'Architect highly available compute environments with EC2, Auto Scaling Groups, and ALB',
      'Manage serverless workflows with AWS Lambda, API Gateway, and EventBridge',
      'Implement secure VPC networking with public/private subnets, NAT gateways, and Security Groups',
      'Configure least-privilege identity and access management (IAM) policies and roles',
    ],
    practice_task: 'Configure a secure VPC with public/private subnets and deploy a serverless Lambda function connected to RDS PostgreSQL via private VPC endpoints.',
    assessment: {
      title: 'AWS Cloud Architecture Checkpoint',
      type: 'scenario_architecture',
      topics: ['IAM role policies', 'VPC CIDR subnet design', 'S3 bucket security', 'CloudWatch alarm monitoring'],
    },
    project: {
      title: 'Serverless Scalable Media Processing Architecture',
      description: 'Design and deploy a serverless pipeline on AWS: uploads to S3 trigger an event-driven Lambda function that processes media and stores metadata in DynamoDB.',
      deliverables: ['CloudFormation or Terraform template', 'Lambda function source code', 'Architecture topology diagram'],
    },
  },
  'React': {
    difficulty: 'Intermediate',
    estimated_hours: 22,
    learning_objectives: [
      'Master component composition, JSX semantics, and virtual DOM reconciliation',
      'Leverage modern hooks: useState, useEffect, useMemo, useCallback, useRef, and custom hooks',
      'Manage global application state with React Context API and lightweight stores',
      'Implement client-side routing, route protection, code-splitting, and error boundaries',
    ],
    practice_task: 'Build a responsive single-page application with custom hooks, debounced search filtering, and optimistic UI updates.',
    assessment: {
      title: 'Modern React Architecture Checkpoint',
      type: 'frontend_coding_challenge',
      topics: ['Hook dependency arrays', 'Re-render optimization', 'Context API performance', 'Suspense and lazy loading'],
    },
    project: {
      title: 'Enterprise Analytics Dashboard Platform',
      description: 'Build a full-featured SaaS dashboard featuring dark mode, dynamic chart widgets with Recharts, interactive modals, and real-time data refreshing.',
      deliverables: ['Modular React component tree', 'Custom hooks library', 'Responsive Tailwind UI styling'],
    },
  },
  'Node.js': {
    difficulty: 'Intermediate',
    estimated_hours: 20,
    learning_objectives: [
      'Understand Node.js event loop, libuv thread pool, and non-blocking asynchronous architecture',
      'Utilize Node.js core modules: fs/promises, path, http, crypto, and EventEmitter',
      'Architect robust REST APIs with Express, layered routing, and centralized error handling',
      'Implement stream processing for large files and background job concurrency',
    ],
    practice_task: 'Build an Express.js API featuring structured logging with Winston, centralized exception middleware, and streaming file uploads.',
    assessment: {
      title: 'Asynchronous Runtime Engineering Checkpoint',
      type: 'backend_code_review',
      topics: ['Event loop phases', 'Buffer and stream mechanics', 'Memory leak diagnostics', 'Graceful shutdown handling'],
    },
    project: {
      title: 'Enterprise RESTful Microservice with Authentication',
      description: 'Design a modular Node.js/Express service featuring JWT authentication, rate limiting, request validation with Joi, and connection pooling.',
      deliverables: ['Express app with clean architecture', 'Unit and integration tests', 'Swagger API specification'],
    },
  },
  'Large Language Models (LLMs)': {
    difficulty: 'Advanced',
    estimated_hours: 28,
    learning_objectives: [
      'Understand transformer architecture, self-attention mechanisms, and tokenization dynamics',
      'Implement advanced prompt engineering: few-shot conditioning, chain-of-thought, and system framing',
      'Fine-tune foundation models using parameter-efficient fine-tuning (PEFT/LoRA)',
      'Evaluate model hallucinations, output faithfulness, and safety guardrails',
    ],
    practice_task: 'Build a Python script that conditions an LLM to extract structured JSON data adhering to a strict Pydantic schema with validation retry logic.',
    assessment: {
      title: 'Foundational Generative AI Checkpoint',
      type: 'evaluation_notebook',
      topics: ['Attention mechanism', 'Temperature and top-p sampling', 'LoRA adapter mechanics', 'Context window management'],
    },
    project: {
      title: 'Autonomous Multi-Tool Agentic Assistant',
      description: 'Build an autonomous agent capable of deciding between SQL queries, web searches, and Python execution to answer complex enterprise business questions.',
      deliverables: ['Agent orchestration script', 'Evaluation test suite across 20 complex prompts', 'Latency and token economics report'],
    },
  },
  'System Design & Architecture': {
    difficulty: 'Advanced',
    estimated_hours: 26,
    learning_objectives: [
      'Design horizontally scalable distributed systems applying CAP theorem and PACELC trade-offs',
      'Implement caching layers with Redis/Memcached and cache invalidation patterns (write-through, write-behind, cache-aside)',
      'Apply database sharding, read-replicas, and message queues (Kafka/RabbitMQ) for asynchronous decoupling',
      'Architect fault-tolerant architectures with circuit breakers, rate limiters, and idempotency guarantees',
    ],
    practice_task: 'Draft a comprehensive high-level and low-level system design document for a distributed URL shortener or rate limiter handling 100k requests/sec.',
    assessment: {
      title: 'Distributed System Design Case Study Checkpoint',
      type: 'architecture_interview_rubric',
      topics: ['Consistent hashing', 'Message queue backpressure', 'Data replication topologies', 'Single point of failure analysis'],
    },
    project: {
      title: 'Distributed Event-Driven Order Processing System',
      description: 'Design and document an asynchronous microservices architecture capable of processing 50,000 orders/minute with distributed tracing and transactional outbox pattern.',
      deliverables: ['System architecture diagram', 'Component API specs', 'Failure mode and recovery matrix'],
    },
  },
};
