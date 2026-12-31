/**
 * CareerPilot AI - Canonical Seed Jobs (India Locations)
 * All 30 requested global & Indian tech companies (2 roles each = 60 jobs)
 * plus 6 Indian/remote fintech & developer-platform jobs = 66 India-located jobs.
 */

const ROLE_TEMPLATES = {
  'AI/ML Engineer': {
    career_role_title: 'Machine Learning Engineer',
    responsibilities: [
      'Architect, train, and evaluate machine learning and deep learning models on large-scale production datasets.',
      'Deploy low-latency inference microservices using Python, FastAPI, and Docker with drift monitoring.',
      'Collaborate with research and product teams to turn prototypes into fault-tolerant ML pipelines.',
      'Benchmark model quantization, throughput, and accuracy across distributed GPU clusters.',
    ],
    requirements: [
      'Strong Python expertise with PyTorch, Scikit-learn, and modern ML frameworks.',
      'Hands-on experience building MLOps pipelines, Docker containers, and REST inference APIs.',
      'Solid foundation in linear algebra, probability, statistics, and optimization.',
      'B.Tech / M.Tech in Computer Science, AI, Data Science, or equivalent industry experience.',
    ],
    skills: [
      { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Expert' },
      { skill_name: 'Machine Learning', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'PyTorch', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'MLOps', importance: 'High', required_proficiency: 'Advanced' },
      { skill_name: 'Docker', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'FastAPI', importance: 'Medium', required_proficiency: 'Intermediate' },
    ],
  },
  'ML Engineer': {
    career_role_title: 'Machine Learning Engineer',
    responsibilities: [
      'Design end-to-end training and feature engineering pipelines for personalized product intelligence.',
      'Optimize model inference latency and memory footprints for real-time serving.',
      'Implement automated evaluation harnesses, A/B experiments, and model observability.',
      'Partner with backend engineers to ship scalable ML features safely into production.',
    ],
    requirements: [
      'Proficiency in Python, PyTorch/TensorFlow, and SQL data processing.',
      'Experience deploying containerized ML services with Docker and cloud tooling.',
      'Strong grasp of supervised/unsupervised modeling and feature store patterns.',
      'Bachelor’s or Master’s degree in CS, Engineering, or quantitative discipline.',
    ],
    skills: [
      { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Machine Learning', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'PyTorch', importance: 'High', required_proficiency: 'Advanced' },
      { skill_name: 'SQL', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Docker', importance: 'High', required_proficiency: 'Intermediate' },
    ],
  },
  'Deep Learning Engineer': {
    career_role_title: 'Machine Learning Engineer',
    responsibilities: [
      'Optimize neural network kernels, CUDA/TensorRT inference graphs, and multi-GPU training throughput.',
      'Build scalable computer vision and multimodal deep learning pipelines.',
      'Profile memory bandwidth and compute bottlenecks across distributed hardware accelerators.',
      'Collaborate with systems architects on next-generation AI compute frameworks.',
    ],
    requirements: [
      'Deep experience in Python, C++/CUDA concepts, and PyTorch model optimization.',
      'Strong grasp of transformer/CNN architectures and distributed training strategies.',
      'Hands-on familiarity with Docker, Linux performance tools, and MLOps.',
      'Degree in Computer Science, Electrical Engineering, or related field.',
    ],
    skills: [
      { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Expert' },
      { skill_name: 'PyTorch', importance: 'Critical', required_proficiency: 'Expert' },
      { skill_name: 'Machine Learning', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'DSA', importance: 'High', required_proficiency: 'Advanced' },
      { skill_name: 'Docker', importance: 'High', required_proficiency: 'Intermediate' },
    ],
  },
  'AI Engineer': {
    career_role_title: 'AI Engineer',
    responsibilities: [
      'Build production LLM workflows, Retrieval-Augmented Generation (RAG) pipelines, and evaluation suites.',
      'Integrate vector databases and semantic search into low-latency conversational APIs.',
      'Design guardrail checks, prompt templates, and model routing strategies for reliability.',
      'Ship scalable Python/Node AI services with streaming responses and telemetry.',
    ],
    requirements: [
      'Hands-on proficiency in Python, LLM orchestration, and vector retrieval systems.',
      'Experience building production APIs with FastAPI or Node.js.',
      'Strong software engineering discipline, testing, and system design foundations.',
      'Passion for applied generative AI and measurable product quality.',
    ],
    skills: [
      { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Large Language Models (LLMs)', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Vector Databases', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Prompt Engineering', importance: 'High', required_proficiency: 'Advanced' },
      { skill_name: 'FastAPI', importance: 'Medium', required_proficiency: 'Intermediate' },
    ],
  },
  'Research Engineer': {
    career_role_title: 'AI Engineer',
    responsibilities: [
      'Translate frontier AI research papers into clean, reproducible distributed training runs.',
      'Build synthetic evaluation benchmarks, alignment harnesses, and ablation tooling.',
      'Optimize distributed training stability and inference throughput across GPU clusters.',
      'Collaborate closely with research scientists to iterate rapidly on novel architectures.',
    ],
    requirements: [
      'Expert Python & PyTorch engineering with deep understanding of LLM training dynamics.',
      'Strong algorithmic foundations in DSA, linear algebra, and distributed systems.',
      'Experience running large-scale experiments with Docker and automated MLOps.',
      'Track record shipping high-reliability research infrastructure.',
    ],
    skills: [
      { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Expert' },
      { skill_name: 'PyTorch', importance: 'Critical', required_proficiency: 'Expert' },
      { skill_name: 'Large Language Models (LLMs)', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Machine Learning', importance: 'High', required_proficiency: 'Advanced' },
      { skill_name: 'DSA', importance: 'High', required_proficiency: 'Advanced' },
    ],
  },
  'Applied Scientist': {
    career_role_title: 'Machine Learning Engineer',
    responsibilities: [
      'Invent and deploy statistical, causal, and deep learning models at massive e-commerce scale.',
      'Design online A/B experiments and offline counterfactual evaluation metrics.',
      'Collaborate with engineering squads to deploy sub-30ms ranking and recommendation services.',
      'Publish technical findings internally and mentor applied ML practitioners.',
    ],
    requirements: [
      'Strong background in Machine Learning, Statistics, Python, and PyTorch.',
      'Experience translating ambiguous business problems into mathematical formulations.',
      'Solid coding skills in Python/SQL and scalable data workflows.',
      'Advanced degree or equivalent applied science track record.',
    ],
    skills: [
      { skill_name: 'Machine Learning', importance: 'Critical', required_proficiency: 'Expert' },
      { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Expert' },
      { skill_name: 'Statistics', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'PyTorch', importance: 'High', required_proficiency: 'Advanced' },
      { skill_name: 'SQL', importance: 'High', required_proficiency: 'Intermediate' },
    ],
  },
  'Software Engineer': {
    career_role_title: 'Software Engineer',
    responsibilities: [
      'Design, build, and maintain reliable full-stack or core distributed software systems.',
      'Write clean, modular, well-tested code and participate constructively in design/code reviews.',
      'Optimize algorithmic complexity, database queries, and API latencies.',
      'Monitor production telemetry and partner with cross-functional product teams.',
    ],
    requirements: [
      'Strong command of Data Structures & Algorithms and Object-Oriented / Systems Design.',
      'Proficiency in one or more modern languages: Java, Python, TypeScript, JavaScript, or C++.',
      'Solid familiarity with SQL/DBMS, REST APIs, and Git workflows.',
      'B.Tech / B.E. in Computer Science or equivalent software engineering experience.',
    ],
    skills: [
      { skill_name: 'DSA', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'System Design & Architecture', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Java', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'SQL', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Git', importance: 'High', required_proficiency: 'Intermediate' },
    ],
  },
  'SDE': {
    career_role_title: 'Software Engineer',
    responsibilities: [
      'Build customer-obsessed high-traffic backend microservices and scalable web workflows.',
      'Own end-to-end architecture, implementation, automated testing, and operational excellence.',
      'Solve complex concurrency, caching, and distributed consistency problems.',
      'Participate in on-call rotations and continuous CI/CD delivery.',
    ],
    requirements: [
      'Strong problem-solving skills in DSA and clean software engineering principles.',
      'Hands-on experience with Java, Python, or Node.js and cloud platforms (AWS).',
      'Experience with relational/NoSQL databases and containerized microservices.',
      'Degree in Computer Science or equivalent practical experience.',
    ],
    skills: [
      { skill_name: 'DSA', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Java', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'System Design & Architecture', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'AWS', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Docker', importance: 'Medium', required_proficiency: 'Intermediate' },
    ],
  },
  'Software Developer': {
    career_role_title: 'Full Stack Developer',
    responsibilities: [
      'Develop scalable enterprise software modules across backend services and modern web UIs.',
      'Write unit/integration tests and maintain clean Git branching and CI/CD pipelines.',
      'Optimize relational database queries, schemas, and RESTful service contracts.',
      'Collaborate closely with QA, product, and cloud operations teams.',
    ],
    requirements: [
      'Strong coding foundations in Java, JavaScript/TypeScript, or Python.',
      'Experience with SQL/DBMS, REST APIs, and web frameworks like React.',
      'Familiarity with Docker, Linux, and version control (Git).',
      'Strong analytical and debugging abilities.',
    ],
    skills: [
      { skill_name: 'JavaScript', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'React', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Node.js', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'SQL', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Git', importance: 'High', required_proficiency: 'Intermediate' },
    ],
  },
  'Backend Developer': {
    career_role_title: 'Backend Developer',
    responsibilities: [
      'Design high-availability REST/GraphQL APIs and event-driven microservices.',
      'Tune PostgreSQL queries, indexing strategies, and Redis caching layers for low latency.',
      'Implement secure authentication, idempotency, rate limiting, and observability.',
      'Deploy containerized services cleanly onto cloud infrastructure.',
    ],
    requirements: [
      'Strong backend experience in Node.js, Java, or Python.',
      'Deep knowledge of relational DBMS (PostgreSQL), Redis, and distributed systems.',
      'Hands-on experience with Docker, Git, and AWS/cloud platforms.',
      'Solid grasp of security best practices and API design.',
    ],
    skills: [
      { skill_name: 'Node.js', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'PostgreSQL', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'System Design & Architecture', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Redis', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Docker', importance: 'High', required_proficiency: 'Intermediate' },
    ],
  },
  'Data Scientist': {
    career_role_title: 'Data Scientist',
    responsibilities: [
      'Formulate predictive models, customer segmentation, and propensity scoring pipelines.',
      'Design and analyze statistically rigorous A/B tests and causal inference studies.',
      'Build clean analytical SQL queries and exploratory Python notebooks for leadership insights.',
      'Partner with product and engineering teams to ship models into production.',
    ],
    requirements: [
      'Proven mastery of Python (Pandas, NumPy, Scikit-learn) and advanced SQL.',
      'Strong statistical foundation in hypothesis testing, regression, and experimentation.',
      'Experience visualizing insights and communicating clearly with stakeholders.',
      'Degree in Statistics, Data Science, Computer Science, or related field.',
    ],
    skills: [
      { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'SQL', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Statistics', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Machine Learning', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Pandas & NumPy', importance: 'High', required_proficiency: 'Advanced' },
    ],
  },
  'Data Engineer': {
    career_role_title: 'Data Engineer',
    responsibilities: [
      'Architect scalable batch and streaming ETL/ELT data pipelines handling terabytes daily.',
      'Design dimensional data warehouse schemas, partitioning, and automated data-quality checks.',
      'Optimize distributed SQL queries and cloud storage formats (Parquet/Iceberg).',
      'Collaborate with ML and analytics teams to guarantee reliable data SLAs.',
    ],
    requirements: [
      'Deep expertise in SQL, DBMS internals, and Python data engineering.',
      'Experience with distributed processing, cloud data lakes, and Docker.',
      'Strong understanding of data modeling, CDC pipelines, and lineage tracking.',
      'Bachelor’s degree in Computer Science or equivalent industry experience.',
    ],
    skills: [
      { skill_name: 'SQL', importance: 'Critical', required_proficiency: 'Expert' },
      { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'DBMS', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'AWS', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Docker', importance: 'Medium', required_proficiency: 'Intermediate' },
    ],
  },
  'Embedded Software Engineer': {
    career_role_title: 'Software Engineer',
    responsibilities: [
      'Develop low-level firmware, board support packages, and real-time device drivers.',
      'Optimize memory footprint, power efficiency, and interrupt latency on SoC platforms.',
      'Debug hardware-software interfaces using logic analyzers, JTAG, and Linux kernel tooling.',
      'Collaborate with silicon validation and ML edge-runtime teams.',
    ],
    requirements: [
      'Strong mastery of C/C++, RTOS / Embedded Linux, and computer architecture.',
      'Solid DSA, bit-manipulation, concurrency, and memory management skills.',
      'Familiarity with Python automation, Git, and hardware communication protocols.',
      'B.Tech / M.Tech in ECE, CSE, or related engineering discipline.',
    ],
    skills: [
      { skill_name: 'DSA', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Linux Administration', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Python', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Git', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'System Design & Architecture', importance: 'High', required_proficiency: 'Intermediate' },
    ],
  },
  'Cloud Engineer': {
    career_role_title: 'Cloud Engineer',
    responsibilities: [
      'Architect resilient multi-AZ cloud infrastructure, VPC networking, and IAM governance.',
      'Automate reproducible Infrastructure as Code deployments using Terraform and CI/CD.',
      'Manage containerized workloads with Docker and Kubernetes orchestration.',
      'Lead cloud cost-optimization, security hardening, and disaster-recovery drills.',
    ],
    requirements: [
      'Strong hands-on knowledge of AWS/OCI cloud networking, compute, and storage.',
      'Experience with Docker, Kubernetes, Terraform, and Linux administration.',
      'Scripting proficiency in Python or Bash for operational automation.',
      'Excellent troubleshooting and architectural documentation skills.',
    ],
    skills: [
      { skill_name: 'AWS', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Docker', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Terraform', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Linux Administration', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'CI/CD Pipelines', importance: 'High', required_proficiency: 'Intermediate' },
    ],
  },
  'Network Engineer': {
    career_role_title: 'Cloud Engineer',
    responsibilities: [
      'Engineer high-throughput L2/L3 routing, BGP/OSPF, SD-WAN, and cloud network fabrics.',
      'Automate network telemetry, packet capture diagnostics, and zero-trust firewall policies.',
      'Build Python & REST automation tools for large-scale switch/router fleet management.',
      'Partner with SRE and security teams to maintain 99.999% backbone availability.',
    ],
    requirements: [
      'Deep expertise in TCP/IP, BGP, VLANs, DNS, load balancing, and network security.',
      'Strong Linux networking fundamentals and Python automation scripting.',
      'Experience with Docker, cloud VPC networking, and Git workflows.',
      'B.Tech in CS/ECE or equivalent networking certifications.',
    ],
    skills: [
      { skill_name: 'Network Security', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Linux Administration', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Python', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Docker', importance: 'Medium', required_proficiency: 'Intermediate' },
      { skill_name: 'Git', importance: 'Medium', required_proficiency: 'Intermediate' },
    ],
  },
  'Quantitative Developer': {
    career_role_title: 'Software Engineer',
    responsibilities: [
      'Build ultra-low-latency pricing, risk analytics, and algorithmic execution platforms.',
      'Optimize numerical algorithms, time-series storage, and concurrent compute pipelines.',
      'Collaborate directly with quantitative researchers to productionize stochastic models.',
      'Enforce deterministic testing, profiling, and financial auditability.',
    ],
    requirements: [
      'Exceptional DSA, probability/statistics, and systems engineering fundamentals.',
      'Strong proficiency in Python, Java/C++, and high-performance SQL.',
      'Understanding of numerical optimization and multithreaded architectures.',
      'Degree in Computer Science, Mathematics, Financial Engineering, or Physics.',
    ],
    skills: [
      { skill_name: 'DSA', importance: 'Critical', required_proficiency: 'Expert' },
      { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Expert' },
      { skill_name: 'Statistics', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Java', importance: 'High', required_proficiency: 'Advanced' },
      { skill_name: 'SQL', importance: 'High', required_proficiency: 'Intermediate' },
    ],
  },
  'Application Developer': {
    career_role_title: 'Full Stack Developer',
    responsibilities: [
      'Design and ship cloud-ready enterprise web applications with React and Node.js/Java.',
      'Build secure REST APIs, database schemas, and responsive component libraries.',
      'Write automated unit and end-to-end tests integrated with CI/CD pipelines.',
      'Work in agile cross-functional delivery teams serving global clients.',
    ],
    requirements: [
      'Solid proficiency in JavaScript/TypeScript, React, and backend APIs.',
      'Experience with relational SQL databases and Git version control.',
      'Familiarity with cloud deployment concepts and Docker containers.',
      'Strong problem-solving skills and collaborative mindset.',
    ],
    skills: [
      { skill_name: 'JavaScript', importance: 'Critical', required_proficiency: 'Intermediate' },
      { skill_name: 'React', importance: 'Critical', required_proficiency: 'Intermediate' },
      { skill_name: 'SQL', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Java', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Git', importance: 'High', required_proficiency: 'Intermediate' },
    ],
  },
  'Technology Analyst': {
    career_role_title: 'Data Analyst',
    responsibilities: [
      'Analyze enterprise system telemetry, business KPIs, and cloud modernization metrics.',
      'Develop interactive executive dashboards and clean SQL transformation pipelines.',
      'Translate stakeholder requirements into technical architecture specifications.',
      'Support risk, governance, and automation audits across client engagements.',
    ],
    requirements: [
      'Strong SQL querying, data modeling, and analytical problem-solving abilities.',
      'Proficiency with Python data analysis and BI tools (Power BI / Tableau).',
      'Clear written and verbal stakeholder communication skills.',
      'Bachelor’s degree in Engineering, IT, or Analytics.',
    ],
    skills: [
      { skill_name: 'SQL', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Python', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'DBMS', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Power BI / Tableau', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Statistics', importance: 'Medium', required_proficiency: 'Intermediate' },
    ],
  },
  'AI Consultant': {
    career_role_title: 'AI Engineer',
    responsibilities: [
      'Advise enterprise clients on generative AI, RAG architecture, and MLOps strategy.',
      'Build rapid proof-of-concept LLM & ML solutions tailored to regulated industries.',
      'Evaluate model accuracy, latency, cost, and responsible AI compliance.',
      'Lead client workshops and partner with engineering delivery squads.',
    ],
    requirements: [
      'Hands-on experience with Python, Machine Learning, and LLM/RAG ecosystems.',
      'Strong business acumen combined with solid cloud & API engineering skills.',
      'Ability to communicate technical trade-offs clearly to executive audiences.',
      'Degree in Computer Science, Data Science, or Management + Tech.',
    ],
    skills: [
      { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Machine Learning', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Large Language Models (LLMs)', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'SQL', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'AWS', importance: 'Medium', required_proficiency: 'Intermediate' },
    ],
  },
  'Specialist Programmer': {
    career_role_title: 'Software Engineer',
    responsibilities: [
      'Lead full-stack and microservices engineering for complex digital transformation platforms.',
      'Write high-efficiency algorithmic code and architect resilient cloud-native APIs.',
      'Mentor associate engineers through code reviews, pair programming, and tech talks.',
      'Drive automated testing, containerization, and DevOps excellence.',
    ],
    requirements: [
      'Strong competitive programming / DSA skills and mastery of Java or Python.',
      'Full-stack fluency with React/TypeScript, SQL, and microservices.',
      'Hands-on familiarity with Docker, Git, and cloud ecosystems.',
      'Proven track record delivering complex production systems.',
    ],
    skills: [
      { skill_name: 'DSA', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'Java', importance: 'Critical', required_proficiency: 'Advanced' },
      { skill_name: 'React', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'SQL', importance: 'High', required_proficiency: 'Intermediate' },
      { skill_name: 'Docker', importance: 'Medium', required_proficiency: 'Intermediate' },
    ],
  },
};

function buildJob(num, spec) {
  const tpl = ROLE_TEMPLATES[spec.roleKey];
  const idNum = String(num).padStart(4, '0');
  return {
    id: `d0000001-0000-0000-0000-00000000${idNum}`,
    title: spec.title || `${spec.roleKey} — ${spec.company}`,
    career_role_title: tpl.career_role_title,
    company_name: spec.company,
    company_logo_url: spec.logo,
    location: spec.location,
    work_mode: spec.work_mode,
    experience_level: spec.exp,
    min_experience_years: spec.minYears,
    salary_min: spec.salMin,
    salary_max: spec.salMax,
    salary_currency: 'INR',
    description: `${spec.company} India (${spec.location}) is hiring a ${spec.roleKey} to build high-impact, resilient products and scalable engineering platforms for millions of users globally.`,
    responsibilities: tpl.responsibilities,
    requirements: tpl.requirements,
    benefits: spec.benefits || [
      'Competitive CTC + equity/RSU or performance bonus',
      'Comprehensive family & parental medical insurance',
      'Flexible hybrid / work-from-home support & wellness stipend',
      'Provident Fund, gratuity & continuous learning budget',
    ],
    status: 'OPEN',
    skills: tpl.skills,
  };
}

// Note: Item #1 is Google AI/ML Engineer so ML benchmark checks & moderation seed reference j0000001-...0001 work seamlessly.
const INDIA_JOB_SPECS = [
  // 1. Google
  { company: 'Google', logo: '/logos/google.svg', roleKey: 'AI/ML Engineer', title: 'AI/ML Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 4, salMin: 3800000, salMax: 5600000 },
  { company: 'Google', logo: '/logos/google.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Hyderabad, Telangana, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2800000, salMax: 4200000 },

  // 2. Microsoft
  { company: 'Microsoft', logo: '/logos/microsoft.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Hyderabad, Telangana, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2500000, salMax: 3800000 },
  { company: 'Microsoft', logo: '/logos/microsoft.svg', roleKey: 'Data Scientist', title: 'Data Scientist', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2400000, salMax: 3600000 },

  // 3. Amazon
  { company: 'Amazon', logo: '/logos/amazon.svg', roleKey: 'SDE', title: 'SDE (Software Development Engineer)', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2600000, salMax: 4000000 },
  { company: 'Amazon', logo: '/logos/amazon.svg', roleKey: 'Applied Scientist', title: 'Applied Scientist', location: 'Hyderabad, Telangana, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 3, salMin: 3600000, salMax: 5400000 },

  // 4. Apple
  { company: 'Apple', logo: '/logos/apple.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'On-site', exp: 'Mid-level', minYears: 3, salMin: 3000000, salMax: 4400000 },
  { company: 'Apple', logo: '/logos/apple.svg', roleKey: 'ML Engineer', title: 'ML Engineer', location: 'Hyderabad, Telangana, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 4, salMin: 3600000, salMax: 5200000 },

  // 5. Meta
  { company: 'Meta', logo: '/logos/meta.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 4, salMin: 3800000, salMax: 5500000 },
  { company: 'Meta', logo: '/logos/meta.svg', roleKey: 'AI Engineer', title: 'AI Engineer', location: 'Gurugram, Haryana, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 3200000, salMax: 4600000 },

  // 6. NVIDIA
  { company: 'NVIDIA', logo: '/logos/nvidia.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Pune, Maharashtra, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2600000, salMax: 3900000 },
  { company: 'NVIDIA', logo: '/logos/nvidia.svg', roleKey: 'Deep Learning Engineer', title: 'Deep Learning Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 4, salMin: 3800000, salMax: 5600000 },

  // 7. OpenAI
  { company: 'OpenAI', logo: '/logos/openai.svg', roleKey: 'AI Engineer', title: 'AI Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 3400000, salMax: 5000000 },
  { company: 'OpenAI', logo: '/logos/openai.svg', roleKey: 'Research Engineer', title: 'Research Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'On-site', exp: 'Senior', minYears: 4, salMin: 4200000, salMax: 6200000 },

  // 8. Adobe
  { company: 'Adobe', logo: '/logos/adobe.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Noida, Uttar Pradesh, India', work_mode: 'Hybrid', exp: 'Entry-level', minYears: 1, salMin: 1800000, salMax: 2700000 },
  { company: 'Adobe', logo: '/logos/adobe.svg', roleKey: 'ML Engineer', title: 'ML Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 3, salMin: 2600000, salMax: 3900000 },

  // 9. Netflix
  { company: 'Netflix', logo: '/logos/netflix.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Mumbai, Maharashtra, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 4, salMin: 3600000, salMax: 5200000 },
  { company: 'Netflix', logo: '/logos/netflix.svg', roleKey: 'Data Engineer', title: 'Data Engineer', location: 'Mumbai, Maharashtra, India', work_mode: 'Remote', exp: 'Mid-level', minYears: 3, salMin: 2800000, salMax: 4200000 },

  // 10. Salesforce
  { company: 'Salesforce', logo: '/logos/salesforce.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Hyderabad, Telangana, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2300000, salMax: 3500000 },
  { company: 'Salesforce', logo: '/logos/salesforce.svg', roleKey: 'AI Engineer', title: 'AI Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 4, salMin: 3200000, salMax: 4600000 },

  // 11. IBM
  { company: 'IBM', logo: '/logos/ibm.svg', roleKey: 'AI/ML Engineer', title: 'AI/ML Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 1800000, salMax: 2800000 },
  { company: 'IBM', logo: '/logos/ibm.svg', roleKey: 'Software Developer', title: 'Software Developer', location: 'Pune, Maharashtra, India', work_mode: 'Hybrid', exp: 'Entry-level', minYears: 1, salMin: 1100000, salMax: 1800000 },

  // 12. Intel
  { company: 'Intel', logo: '/logos/intel.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2100000, salMax: 3200000 },
  { company: 'Intel', logo: '/logos/intel.svg', roleKey: 'AI Engineer', title: 'AI Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 4, salMin: 2900000, salMax: 4300000 },

  // 13. Qualcomm
  { company: 'Qualcomm', logo: '/logos/qualcomm.svg', roleKey: 'Embedded Software Engineer', title: 'Embedded Software Engineer', location: 'Hyderabad, Telangana, India', work_mode: 'On-site', exp: 'Mid-level', minYears: 2, salMin: 2000000, salMax: 3100000 },
  { company: 'Qualcomm', logo: '/logos/qualcomm.svg', roleKey: 'ML Engineer', title: 'ML Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 3, salMin: 2800000, salMax: 4100000 },

  // 14. Oracle
  { company: 'Oracle', logo: '/logos/oracle.svg', roleKey: 'Software Developer', title: 'Software Developer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2000000, salMax: 3000000 },
  { company: 'Oracle', logo: '/logos/oracle.svg', roleKey: 'Cloud Engineer', title: 'Cloud Engineer', location: 'Hyderabad, Telangana, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 3, salMin: 2200000, salMax: 3400000 },

  // 15. Cisco
  { company: 'Cisco', logo: '/logos/cisco.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 1900000, salMax: 2900000 },
  { company: 'Cisco', logo: '/logos/cisco.svg', roleKey: 'Network Engineer', title: 'Network Engineer', location: 'Pune, Maharashtra, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 1700000, salMax: 2600000 },

  // 16. Samsung
  { company: 'Samsung', logo: '/logos/samsung.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Noida, Uttar Pradesh, India', work_mode: 'On-site', exp: 'Entry-level', minYears: 1, salMin: 1600000, salMax: 2400000 },
  { company: 'Samsung', logo: '/logos/samsung.svg', roleKey: 'AI Engineer', title: 'AI Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2400000, salMax: 3600000 },

  // 17. Uber
  { company: 'Uber', logo: '/logos/uber.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Hyderabad, Telangana, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 4, salMin: 3600000, salMax: 5400000 },
  { company: 'Uber', logo: '/logos/uber.svg', roleKey: 'Data Scientist', title: 'Data Scientist', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2600000, salMax: 3900000 },

  // 18. Airbnb
  { company: 'Airbnb', logo: '/logos/airbnb.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Gurugram, Haryana, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2500000, salMax: 3700000 },
  { company: 'Airbnb', logo: '/logos/airbnb.svg', roleKey: 'Data Engineer', title: 'Data Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Remote', exp: 'Mid-level', minYears: 3, salMin: 2400000, salMax: 3600000 },

  // 19. LinkedIn
  { company: 'LinkedIn', logo: '/logos/linkedin.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2600000, salMax: 3900000 },
  { company: 'LinkedIn', logo: '/logos/linkedin.svg', roleKey: 'ML Engineer', title: 'ML Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 4, salMin: 3400000, salMax: 5000000 },

  // 20. Atlassian
  { company: 'Atlassian', logo: '/logos/atlassian.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Remote', exp: 'Entry-level', minYears: 1, salMin: 2200000, salMax: 3200000 },
  { company: 'Atlassian', logo: '/logos/atlassian.svg', roleKey: 'Backend Developer', title: 'Backend Developer', location: 'Bengaluru, Karnataka, India', work_mode: 'Remote', exp: 'Mid-level', minYears: 3, salMin: 3000000, salMax: 4400000 },

  // 21. Spotify
  { company: 'Spotify', logo: '/logos/spotify.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Mumbai, Maharashtra, India', work_mode: 'Remote', exp: 'Mid-level', minYears: 2, salMin: 2200000, salMax: 3400000 },
  { company: 'Spotify', logo: '/logos/spotify.svg', roleKey: 'Data Scientist', title: 'Data Scientist', location: 'Mumbai, Maharashtra, India', work_mode: 'Remote', exp: 'Mid-level', minYears: 2, salMin: 2100000, salMax: 3200000 },

  // 22. PayPal
  { company: 'PayPal', logo: '/logos/paypal.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Chennai, Tamil Nadu, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2000000, salMax: 3000000 },
  { company: 'PayPal', logo: '/logos/paypal.svg', roleKey: 'Data Engineer', title: 'Data Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 3, salMin: 2200000, salMax: 3300000 },

  // 23. JPMorgan Chase
  { company: 'JPMorgan Chase', logo: '/logos/jpmorgan.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Mumbai, Maharashtra, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2000000, salMax: 3100000 },
  { company: 'JPMorgan Chase', logo: '/logos/jpmorgan.svg', roleKey: 'Quantitative Developer', title: 'Quantitative Developer', location: 'Bengaluru, Karnataka, India', work_mode: 'On-site', exp: 'Senior', minYears: 3, salMin: 3000000, salMax: 4500000 },

  // 24. Goldman Sachs
  { company: 'Goldman Sachs', logo: '/logos/goldman-sachs.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'On-site', exp: 'Mid-level', minYears: 2, salMin: 2400000, salMax: 3600000 },
  { company: 'Goldman Sachs', logo: '/logos/goldman-sachs.svg', roleKey: 'Data Engineer', title: 'Data Engineer', location: 'Hyderabad, Telangana, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 3, salMin: 2500000, salMax: 3800000 },

  // 25. Accenture
  { company: 'Accenture', logo: '/logos/accenture.svg', roleKey: 'Application Developer', title: 'Application Developer', location: 'Mumbai, Maharashtra, India', work_mode: 'Hybrid', exp: 'Entry-level', minYears: 1, salMin: 800000, salMax: 1400000 },
  { company: 'Accenture', logo: '/logos/accenture.svg', roleKey: 'AI/ML Engineer', title: 'AI/ML Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 1500000, salMax: 2400000 },

  // 26. Deloitte
  { company: 'Deloitte', logo: '/logos/deloitte.svg', roleKey: 'Technology Analyst', title: 'Technology Analyst', location: 'Hyderabad, Telangana, India', work_mode: 'Hybrid', exp: 'Entry-level', minYears: 1, salMin: 900000, salMax: 1500000 },
  { company: 'Deloitte', logo: '/logos/deloitte.svg', roleKey: 'AI Consultant', title: 'AI Consultant', location: 'Gurugram, Haryana, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 3, salMin: 1800000, salMax: 2800000 },

  // 27. TCS
  { company: 'TCS', logo: '/logos/tcs.svg', roleKey: 'Software Engineer', title: 'Software Engineer', location: 'Mumbai, Maharashtra, India', work_mode: 'On-site', exp: 'Entry-level', minYears: 0, salMin: 700000, salMax: 1200000 },
  { company: 'TCS', logo: '/logos/tcs.svg', roleKey: 'Data Scientist', title: 'Data Scientist', location: 'Chennai, Tamil Nadu, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 1200000, salMax: 2000000 },

  // 28. Infosys
  { company: 'Infosys', logo: '/logos/infosys.svg', roleKey: 'Specialist Programmer', title: 'Specialist Programmer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Entry-level', minYears: 1, salMin: 950000, salMax: 1500000 },
  { company: 'Infosys', logo: '/logos/infosys.svg', roleKey: 'AI Engineer', title: 'AI Engineer', location: 'Pune, Maharashtra, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 1400000, salMax: 2200000 },

  // 29. Flipkart
  { company: 'Flipkart', logo: '/logos/flipkart.svg', roleKey: 'SDE', title: 'SDE (Software Development Engineer)', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2400000, salMax: 3600000 },
  { company: 'Flipkart', logo: '/logos/flipkart.svg', roleKey: 'Data Scientist', title: 'Data Scientist', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2300000, salMax: 3500000 },

  // 30. Zoho
  { company: 'Zoho', logo: '/logos/zoho.svg', roleKey: 'Software Developer', title: 'Software Developer', location: 'Chennai, Tamil Nadu, India', work_mode: 'On-site', exp: 'Entry-level', minYears: 1, salMin: 1000000, salMax: 1800000 },
  { company: 'Zoho', logo: '/logos/zoho.svg', roleKey: 'ML Engineer', title: 'ML Engineer', location: 'Chennai, Tamil Nadu, India', work_mode: 'On-site', exp: 'Mid-level', minYears: 2, salMin: 1500000, salMax: 2400000 },

  // Additional India ecosystem companies
  { company: 'Stripe', logo: '/logos/stripe.svg', roleKey: 'Software Developer', title: 'Full Stack Payments Platform Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Remote', exp: 'Mid-level', minYears: 2, salMin: 2600000, salMax: 3800000 },
  { company: 'Razorpay', logo: '/logos/razorpay.svg', roleKey: 'Backend Developer', title: 'Senior Payments Backend Architect', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Senior', minYears: 4, salMin: 3000000, salMax: 4500000 },
  { company: 'Swiggy', logo: '/logos/swiggy.svg', roleKey: 'ML Engineer', title: 'Real-Time Logistics ML & Data Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 2200000, salMax: 3300000 },
  { company: 'PhonePe', logo: '/logos/phonepe.svg', roleKey: 'Software Engineer', title: 'UPI Core Platform Java Engineer', location: 'Pune, Maharashtra, India', work_mode: 'On-site', exp: 'Mid-level', minYears: 2, salMin: 2400000, salMax: 3600000 },
  { company: 'Zerodha', logo: '/logos/zerodha.svg', roleKey: 'Software Developer', title: 'Kite Trading UI & Web Platform Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Hybrid', exp: 'Mid-level', minYears: 2, salMin: 1800000, salMax: 2900000 },
  { company: 'Postman', logo: '/logos/postman.svg', roleKey: 'Backend Developer', title: 'Developer API Platform Engineer', location: 'Bengaluru, Karnataka, India', work_mode: 'Remote', exp: 'Mid-level', minYears: 2, salMin: 2400000, salMax: 3600000 },
];

export const SEED_JOBS = INDIA_JOB_SPECS.map((spec, idx) => buildJob(idx + 1, spec));
