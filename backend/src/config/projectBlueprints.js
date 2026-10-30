/**
 * CareerPilot AI - Phase 12 Canonical Project Blueprints Catalog
 * Spans all 11 Career Roles with authentic industry problems, architectures, and deliverables
 */

export const PROJECT_BLUEPRINTS = [
  // ==========================================================================
  // 1. AI & Machine Learning Projects
  // ==========================================================================
  {
    id: 'proj-ml-001',
    career_roles: ['Machine Learning Engineer', 'AI Engineer', 'Data Scientist'],
    title: 'AI Resume Analyzer & ATS Scoring Engine',
    difficulty: 'Advanced',
    problem_statement: 'Modern talent acquisition systems screen thousands of resumes daily with opaque keyword filters. Job seekers lack transparent, actionable diagnostics on ATS parseability, semantic skill coverage, and quantifiable impact. This project engineers an automated parsing and benchmarking pipeline that delivers multi-dimensional scores, keyword gap isolation, and non-hallucinated active-voice sentence improvements.',
    skills_learned: ['Python', 'FastAPI', 'React', 'PostgreSQL', 'Docker', 'NLP', 'Scikit-learn', 'RESTful API Design'],
    technology_stack: ['Python 3.11', 'FastAPI', 'React 18', 'Tailwind CSS', 'PostgreSQL 16', 'spaCy / NLTK', 'Docker', 'PyPDF2 / python-docx'],
    milestones: [
      {
        phase: 1,
        title: 'Document Ingestion & Multi-Format Parsing Engine',
        description: 'Build safe file validation and regex-guided section segmentation for PDF and DOCX uploads.',
        deliverables: ['MIME-type validator', 'Text extraction pipeline', 'Entity normalizer'],
        estimated_days: 5,
      },
      {
        phase: 2,
        title: 'Semantic Skill Matching & ATS Scoring Matrix',
        description: 'Implement TF-IDF/embeddings similarity scoring against standard tech job descriptions.',
        deliverables: ['Scoring algorithms', 'Strengths & weaknesses classifier', 'Keyword gap extractor'],
        estimated_days: 7,
      },
      {
        phase: 3,
        title: 'Interactive Diagnostics Dashboard & Containerization',
        description: 'Create real-time score visualization, animated breakdowns, and Docker Compose orchestration.',
        deliverables: ['React frontend interface', 'RESTful API endpoints', 'Dockerfile & compose manifests'],
        estimated_days: 6,
      },
    ],
    expected_outcome: 'A production-ready full-stack AI platform capable of parsing resumes in < 2 seconds, generating explainable ATS radar scores across 7 dimensions, and recommending verifiable bullet-point enhancements.',
    career_relevance: {
      impact_level: 'High',
      rationale: 'Demonstrates end-to-end full-stack AI engineering, combining natural language text processing, microservice architecture, and clean React UX for high-demand tech roles.',
    },
  },
  {
    id: 'proj-ml-002',
    career_roles: ['Machine Learning Engineer', 'Data Scientist', 'AI Engineer'],
    title: 'End-to-End MLOps Customer Churn Prediction & Drift Detection Platform',
    difficulty: 'Advanced',
    problem_statement: 'SaaS companies lose millions in ARR due to undetected customer attrition. Standalone Jupyter models frequently fail in production due to concept drift, unmonitored feature shifts, and lack of reproducible deployment pipelines. This project establishes an automated ML lifecycle from feature store engineering to live inference serving and data drift alerts.',
    skills_learned: ['Machine Learning', 'Python', 'MLOps', 'Docker', 'CI/CD Pipelines', 'Pandas & NumPy', 'FastAPI', 'Scikit-learn'],
    technology_stack: ['Python 3.11', 'Scikit-learn', 'FastAPI', 'MLflow', 'Docker', 'Prometheus', 'Evidently AI', 'GitHub Actions'],
    milestones: [
      {
        phase: 1,
        title: 'Feature Engineering & Imbalanced Model Optimization',
        description: 'Develop data preprocessing pipelines, handle class imbalance via SMOTE, and tune ensemble models.',
        deliverables: ['Preprocessing scripts', 'XGBoost / Random Forest baseline', 'ROC-AUC & PR-AUC evaluation'],
        estimated_days: 6,
      },
      {
        phase: 2,
        title: 'Model Tracking & Containerized REST Inference Service',
        description: 'Log hyperparameters and artifacts with MLflow; wrap trained models in high-throughput FastAPI containers.',
        deliverables: ['MLflow registry', 'FastAPI /predict endpoint', 'Pydantic request validators'],
        estimated_days: 5,
      },
      {
        phase: 3,
        title: 'Automated CI/CD Retraining & Drift Monitoring',
        description: 'Setup GitHub Actions CI/CD to automate testing, build Docker images, and detect covariate data drift.',
        deliverables: ['GitHub Actions pipeline', 'Evidently drift report generator', 'Docker Compose deployment'],
        estimated_days: 7,
      },
    ],
    expected_outcome: 'A fully operational MLOps ecosystem with continuous training pipelines, live prediction endpoints serving sub-50ms latencies, and automated data drift alert webhooks.',
    career_relevance: {
      impact_level: 'Critical',
      rationale: 'Bridges the gap between raw data science modeling and enterprise DevOps/MLOps practices—a primary requirement for Senior Machine Learning and AI Engineers.',
    },
  },
  {
    id: 'proj-ml-003',
    career_roles: ['AI Engineer', 'Machine Learning Engineer', 'Software Engineer'],
    title: 'RAG-Powered Technical Knowledge Base with Hybrid Vector Search',
    difficulty: 'Advanced',
    problem_statement: 'Engineering teams struggle with siloed technical documentation, API specifications, and troubleshooting runbooks. Conventional keyword searches fail on semantic intent and complex troubleshooting questions. This project creates a Retrieval-Augmented Generation (RAG) assistant with hybrid vector-lexical search and source citation verification.',
    skills_learned: ['Large Language Models (LLMs)', 'Python', 'FastAPI', 'Vector Databases', 'Prompt Engineering', 'LangChain / LlamaIndex', 'React'],
    technology_stack: ['Python 3.11', 'LangChain', 'ChromaDB / Qdrant', 'FastAPI', 'React', 'OpenAI / HuggingFace API', 'Docker'],
    milestones: [
      {
        phase: 1,
        title: 'Document Ingestion, Chunking & Vector Embedding Pipeline',
        description: 'Ingest markdown and PDF documentation, split into semantic chunks, and generate dense embeddings.',
        deliverables: ['Chunking scripts', 'Embedding generator', 'Vector database integration'],
        estimated_days: 5,
      },
      {
        phase: 2,
        title: 'Hybrid Retrieval Engine with Re-Ranking',
        description: 'Implement BM25 lexical search combined with dense cosine similarity and Cross-Encoder re-ranking.',
        deliverables: ['Reciprocal Rank Fusion algorithm', 'Context window assembler', 'Grounding checks'],
        estimated_days: 6,
      },
      {
        phase: 3,
        title: 'Conversational Streaming UI & Hallucination Guardrails',
        description: 'Build Server-Sent Events (SSE) streaming chat interface with source document deep-links.',
        deliverables: ['React chat client', 'Factuality guardrails', 'Benchmarking test harness'],
        estimated_days: 6,
      },
    ],
    expected_outcome: 'A production-grade conversational technical documentation search engine providing streaming answers backed by direct clickable document citations with near-zero hallucination rates.',
    career_relevance: {
      impact_level: 'High',
      rationale: 'RAG and LLM agent orchestration are the fastest-growing hiring requirements for AI Engineers and modern Software Engineers in 2026.',
    },
  },

  // ==========================================================================
  // 2. Data Science & Analytics Projects
  // ==========================================================================
  {
    id: 'proj-ds-001',
    career_roles: ['Data Analyst', 'Data Scientist'],
    title: 'Executive Financial & E-Commerce Business Intelligence Suite',
    difficulty: 'Intermediate',
    problem_statement: 'Executive leadership lacks a consolidated, real-time pulse on revenue churn, cohort retention curves, and customer lifetime value across multi-channel retail operations. This project establishes an automated analytics pipeline transforming raw transactional databases into interactive cohort heatmaps and executive forecasting dashboards.',
    skills_learned: ['SQL', 'Python', 'Pandas & NumPy', 'Exploratory Data Analysis (EDA)', 'Statistics', 'Power BI / Tableau'],
    technology_stack: ['PostgreSQL 16', 'Python 3.11', 'Pandas', 'Plotly / Streamlit', 'Tableau / Power BI', 'Statsmodels'],
    milestones: [
      {
        phase: 1,
        title: 'Complex Relational Modeling & Analytical SQL Views',
        description: 'Design normalized star-schema data models and query cohort retention rates using advanced window functions.',
        deliverables: ['Star-schema ERD', 'Cohort retention SQL queries', 'Aggregated monthly revenue views'],
        estimated_days: 4,
      },
      {
        phase: 2,
        title: 'Customer Lifetime Value (CLV) & Churn Statistical Modeling',
        description: 'Calculate RFM (Recency, Frequency, Monetary) segmentation and estimate forward-looking CLV distributions.',
        deliverables: ['RFM segmentation script', 'Survival analysis retention curve', 'EDA Jupyter notebook'],
        estimated_days: 5,
      },
      {
        phase: 3,
        title: 'Interactive Executive Dashboard & Anomaly Alerts',
        description: 'Construct visual dashboards with dynamic drill-down filters and automated revenue anomaly alerts.',
        deliverables: ['Streamlit/Tableau dashboard', 'Automated anomaly detection script', 'Executive summary presentation'],
        estimated_days: 5,
      },
    ],
    expected_outcome: 'An end-to-end business intelligence engine capable of segmenting 500,000+ historical transactions into actionable retention insights with interactive cohort decay visualizations.',
    career_relevance: {
      impact_level: 'High',
      rationale: 'Directly validates senior SQL mastery, cohort analysis, and statistical business storytelling needed by leading technology and e-commerce companies.',
    },
  },
  {
    id: 'proj-ds-002',
    career_roles: ['Data Scientist', 'Machine Learning Engineer', 'Data Analyst'],
    title: 'Algorithmic Trading Backtester & Quantitative Risk Modeler',
    difficulty: 'Advanced',
    problem_statement: 'Quantitative trading strategies frequently fail due to lookahead bias, unmodeled transaction slippage, and inadequate risk management. This project creates an event-driven backtesting platform that evaluates momentum, mean-reversion, and statistical arbitrage strategies against historical market data with full Sharpe/Sortino/Drawdown risk reporting.',
    skills_learned: ['Python', 'Pandas & NumPy', 'Statistical Modeling', 'Machine Learning', 'Data Structures & Algorithms'],
    technology_stack: ['Python 3.11', 'NumPy', 'Pandas', 'Matplotlib / Seaborn', 'yfinance API', 'SciPy'],
    milestones: [
      {
        phase: 1,
        title: 'Event-Driven Market Data Ingestion & Signal Generator',
        description: 'Build historical price data cleaners, compute moving average crossovers and Bollinger Bands.',
        deliverables: ['Data cleaner module', 'Technical indicator pipeline', 'Signal generation logic'],
        estimated_days: 5,
      },
      {
        phase: 2,
        title: 'Execution Simulator with Slippage & Transaction Fees',
        description: 'Simulate realistic order fulfillment with limit orders, slippage penalties, and portfolio position tracking.',
        deliverables: ['Order execution engine', 'Cash balance ledger', 'Trade log recorder'],
        estimated_days: 6,
      },
      {
        phase: 3,
        title: 'Comprehensive Quantitative Performance & Risk Analytics',
        description: 'Compute Sharpe Ratio, Sortino Ratio, Maximum Drawdown duration, and Monte Carlo stress tests.',
        deliverables: ['Risk report generator', 'Cumulative returns teardown visual', 'Strategy comparison benchmark'],
        estimated_days: 6,
      },
    ],
    expected_outcome: 'An institutional-grade algorithmic backtester that benchmarks multiple quantitative strategies against S&P 500 benchmarks with exhaustive drawdown, alpha, and beta metrics.',
    career_relevance: {
      impact_level: 'High',
      rationale: 'Demonstrates sophisticated statistical modeling, performance profiling, and algorithmic discipline highly valued in fintech, hedge funds, and data science teams.',
    },
  },

  // ==========================================================================
  // 3. Backend & Distributed Systems Projects
  // ==========================================================================
  {
    id: 'proj-be-001',
    career_roles: ['Backend Developer', 'Software Engineer', 'Full Stack Developer'],
    title: 'Distributed High-Throughput URL Shortener & Analytics Gateway',
    difficulty: 'Intermediate',
    problem_statement: 'Modern URL shorteners must handle millions of concurrent redirection queries with sub-10 millisecond latency while providing real-time geographic and referrer analytics. Inadequate caching, lock contention, and naive auto-increment IDs lead to catastrophic latency spikes under heavy load. This project engineers a horizontally scalable redirection gateway using Base62 encoding, Redis caching, and async event queues.',
    skills_learned: ['Node.js', 'Express.js', 'PostgreSQL', 'Redis', 'Docker', 'RESTful API Design', 'System Design & Architecture'],
    technology_stack: ['Node.js', 'Express.js', 'PostgreSQL 16', 'Redis 7', 'Docker', 'K6 Load Tester', 'Tailwind CSS'],
    milestones: [
      {
        phase: 1,
        title: 'ID Generation, Base62 Hashing & Relational Persistence',
        description: 'Design distributed unique snowflake ID generation and Base62 encoding with collision prevention.',
        deliverables: ['Base62 encoder', 'PostgreSQL schema with composite index', 'CRUD API endpoints'],
        estimated_days: 4,
      },
      {
        phase: 2,
        title: 'Sub-Millisecond Redis Caching & Rate Limiting Guardrails',
        description: 'Implement cache-aside pattern with Redis TTL eviction and sliding-window rate limiting.',
        deliverables: ['Redis caching layer', 'Sliding window rate limiter', 'Benchmark suite (<10ms target)'],
        estimated_days: 5,
      },
      {
        phase: 3,
        title: 'Asynchronous Analytics Collector & Load Testing Stress Test',
        description: 'Queue visit events asynchronously via Redis pub/sub and stress-test the cluster with K6 at 10,000 req/sec.',
        deliverables: ['Async analytics logger', 'K6 performance load test scripts', 'Docker Compose cluster'],
        estimated_days: 5,
      },
    ],
    expected_outcome: 'A microservice capable of resolving short links in < 5 milliseconds under 10,000 concurrent requests per second, supported by complete test suites and real-time click analytics.',
    career_relevance: {
      impact_level: 'High',
      rationale: 'Classic FAANG/Tier-1 backend system design interview project that proves mastery over caching strategies, data modeling, concurrency, and rate-limiting.',
    },
  },
  {
    id: 'proj-be-002',
    career_roles: ['Backend Developer', 'Software Engineer', 'DevOps Engineer'],
    title: 'High-Concurrency E-Commerce Order Fulfillment & Payment Microservices',
    difficulty: 'Advanced',
    problem_statement: 'High-velocity flash sales cause severe database deadlocks, race conditions, and double-spending when thousands of users attempt to purchase scarce inventory simultaneously. This project implements a transactional order processing system with optimistic concurrency control, distributed locking, idempotent payment gateways, and compensation transactions (Saga pattern).',
    skills_learned: ['Node.js', 'Express.js', 'PostgreSQL', 'Redis', 'Docker', 'CI/CD Pipelines', 'System Design & Architecture'],
    technology_stack: ['Node.js', 'Express.js', 'PostgreSQL 16', 'Redis (Redlock)', 'Docker', 'Jest / Supertest', 'Stripe Mock API'],
    milestones: [
      {
        phase: 1,
        title: 'ACID Transactional Ledger & Inventory Concurrency Control',
        description: 'Implement atomic checkout transactions with pessimistic row locking and optimistic versioning.',
        deliverables: ['Inventory decrement transaction', 'Database migrations', 'Race condition unit tests'],
        estimated_days: 6,
      },
      {
        phase: 2,
        title: 'Distributed Locking & Idempotent Payment Webhooks',
        description: 'Prevent duplicate charges and orders via cryptographic idempotency keys and Redis distributed locks.',
        deliverables: ['Idempotency middleware', 'Stripe webhook verification handler', 'Payment state machine'],
        estimated_days: 6,
      },
      {
        phase: 3,
        title: 'Saga Orchestration & Containerized Resiliency Testing',
        description: 'Implement compensating transactions for payment failures and chaos test under sudden service dropouts.',
        deliverables: ['Saga coordinator', 'Automated chaos test script', 'Production deployment blueprint'],
        estimated_days: 7,
      },
    ],
    expected_outcome: 'A fault-tolerant order engine with zero inventory overselling across 5,000 concurrent checkout attempts, guaranteed payment idempotency, and automated compensatory rollbacks.',
    career_relevance: {
      impact_level: 'Critical',
      rationale: 'Demonstrates senior-level distributed transaction management, financial accuracy, and concurrency handling—the #1 skills tested in fintech and enterprise backend hiring.',
    },
  },

  // ==========================================================================
  // 4. Frontend & Full Stack Projects
  // ==========================================================================
  {
    id: 'proj-fe-001',
    career_roles: ['Frontend Developer', 'Full Stack Developer', 'Software Engineer'],
    title: 'High-Performance Stock & Crypto Trading Terminal with WebSockets',
    difficulty: 'Advanced',
    problem_statement: 'Financial trading interfaces must render thousands of streaming tick prices and order book changes per second without dropping frames or triggering full-page DOM layout thrashing. Standard React rendering bottlenecks when state updates occur at 60Hz. This project builds a high-frequency trading terminal with WebSockets, virtualized order book tables, and hardware-accelerated charting.',
    skills_learned: ['React', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'RESTful API Design', 'Data Structures & Algorithms'],
    technology_stack: ['React 18', 'TypeScript', 'Tailwind CSS', 'Recharts / Lightweight Charts', 'WebSockets', 'Vite', 'react-window'],
    milestones: [
      {
        phase: 1,
        title: 'Live WebSocket Client & Throttled State Buffer',
        description: 'Establish resilient WebSocket auto-reconnects and throttle 100Hz ticker feeds to 60fps animation frames.',
        deliverables: ['WebSocket manager hook', 'RAF batching buffer', 'Ticker display component'],
        estimated_days: 5,
      },
      {
        phase: 2,
        title: 'Virtualized Real-Time Order Book & Market Depth Visualizer',
        description: 'Render thousands of bid/ask levels using virtualized lists with zero layout shifts.',
        deliverables: ['react-window order book', 'Bid/ask depth visualization', 'Memory leak audit'],
        estimated_days: 6,
      },
      {
        phase: 3,
        title: 'Interactive Candlestick Charting & Portfolio Analytics',
        description: 'Implement multi-timeframe candlestick chart with indicators (SMA, EMA, RSI) and local persistence.',
        deliverables: ['Candlestick chart component', 'Technical indicators calculator', 'Dark mode theme system'],
        estimated_days: 6,
      },
    ],
    expected_outcome: 'A zero-lag streaming financial terminal maintaining a solid 60 FPS under continuous market volatility, featuring interactive technical charting and virtualized order books.',
    career_relevance: {
      impact_level: 'High',
      rationale: 'Proves advanced React optimization techniques (virtualization, batching, memoization, WebSockets) critical for modern SaaS and trading platforms.',
    },
  },
  {
    id: 'proj-fs-001',
    career_roles: ['Full Stack Developer', 'Software Engineer', 'Frontend Developer'],
    title: 'Real-Time Collaborative Agile Workspace & Whiteboard Canvas',
    difficulty: 'Advanced',
    problem_statement: 'Remote engineering teams require synchronized collaborative canvases where multiple engineers can plan sprints, diagram architecture, and edit markdown notes simultaneously. Building real-time multi-cursor collaboration requires solving conflicting edits without overwriting peer inputs. This project engineers a full-stack collaborative workspace using Operational Transformation / CRDT concepts.',
    skills_learned: ['React', 'Node.js', 'Express.js', 'PostgreSQL', 'Redis', 'Tailwind CSS', 'RESTful API Design'],
    technology_stack: ['React 18', 'Node.js', 'Express.js', 'PostgreSQL 16', 'Redis WebSockets', 'HTML5 Canvas API', 'Tailwind CSS'],
    milestones: [
      {
        phase: 1,
        title: 'Canvas Rendering & Geometric Object Manipulation',
        description: 'Build HTML5 Canvas rendering for sticky notes, flowchart nodes, and directional connector arrows.',
        deliverables: ['Canvas state manager', 'Drag-and-drop mechanics', 'Zoom/pan coordinate math'],
        estimated_days: 6,
      },
      {
        phase: 2,
        title: 'Multi-User WebSocket Synchronization & Live Cursors',
        description: 'Stream remote user cursor positions and synchronize board elements in real time using Redis channels.',
        deliverables: ['Multi-cursor overlay', 'WebSocket presence tracker', 'Room isolation gateway'],
        estimated_days: 6,
      },
      {
        phase: 3,
        title: 'Relational Workspace Persistence & Role Permissions',
        description: 'Save board state snapshots in PostgreSQL with workspace invitation links and role-based editing controls.',
        deliverables: ['PostgreSQL board schema', 'Export to PNG/SVG feature', 'JWT workspace authorization'],
        estimated_days: 6,
      },
    ],
    expected_outcome: 'A real-time collaborative workspace supporting simultaneous multi-user diagramming, low-latency live cursor tracking, and instant board state persistence.',
    career_relevance: {
      impact_level: 'High',
      rationale: 'Demonstrates mastery of full-stack bidirectional communications, complex Canvas DOM mechanics, and state synchronization—standing out in any portfolio.',
    },
  },

  // ==========================================================================
  // 5. DevOps & Cloud Infrastructure Projects
  // ==========================================================================
  {
    id: 'proj-ops-001',
    career_roles: ['DevOps Engineer', 'Cloud Engineer', 'Backend Developer'],
    title: 'Automated Multi-Stage GitOps CI/CD Platform with Kubernetes & Monitoring',
    difficulty: 'Advanced',
    problem_statement: 'Modern software organizations deploy code tens of times per day. Manual server provisioning, ad-hoc SSH deploys, and lack of automated rollback cause catastrophic production outages. This project architects a declarative GitOps infrastructure with Terraform, automated GitHub Actions testing and container builds, zero-downtime Kubernetes rolling updates, and full Prometheus/Grafana observability.',
    skills_learned: ['Docker', 'Kubernetes', 'CI/CD Pipelines', 'Terraform', 'AWS', 'Linux Administration'],
    technology_stack: ['Docker', 'Kubernetes (minikube/EKS)', 'Terraform', 'GitHub Actions', 'Helm', 'Prometheus', 'Grafana'],
    milestones: [
      {
        phase: 1,
        title: 'Infrastructure as Code (IaC) Multi-Tier Provisioning',
        description: 'Write declarative Terraform modules to spin up VPCs, subnets, security groups, and container clusters.',
        deliverables: ['Terraform VPC module', 'Cluster security policies', 'IaC validation pipeline'],
        estimated_days: 6,
      },
      {
        phase: 2,
        title: 'Multi-Stage Containerized CI/CD Delivery Pipeline',
        description: 'Configure GitHub Actions workflow for linting, security scanning with Trivy, Docker multi-stage builds, and Helm chart packaging.',
        deliverables: ['GitHub Actions YAML', 'Container vulnerability scan reports', 'Helm deployment charts'],
        estimated_days: 6,
      },
      {
        phase: 3,
        title: 'Observability Stack & Automated Canary Rollback',
        description: 'Deploy Prometheus metrics scrapers, Grafana dashboards, and automated rollback upon elevated HTTP 5xx error rates.',
        deliverables: ['Grafana dashboard configuration', 'Prometheus AlertManager rules', 'Canary deployment verification'],
        estimated_days: 6,
      },
    ],
    expected_outcome: 'A declarative cloud deployment ecosystem where pushing to git automatically tests, packages, scans, and rolls out containerized microservices to Kubernetes with zero downtime and automated rollbacks.',
    career_relevance: {
      impact_level: 'Critical',
      rationale: 'Core industry standard for DevOps and Cloud Engineers. Shows prospective employers that you can automate enterprise infrastructure and safeguard production reliability.',
    },
  },

  // ==========================================================================
  // 6. Cybersecurity Projects
  // ==========================================================================
  {
    id: 'proj-sec-001',
    career_roles: ['Cybersecurity Analyst', 'DevOps Engineer', 'Software Engineer'],
    title: 'Automated Cloud Security Auditing & Vulnerability Management Pipeline',
    difficulty: 'Advanced',
    problem_statement: 'Organizations deploying cloud-native workloads frequently introduce misconfigurations (public S3 buckets, overly permissive IAM roles, exposed secrets in git, and outdated OS packages). This project builds an automated DevSecOps security auditing pipeline that scans infrastructure as code, containers, and web endpoints for CVEs, generating prioritized CVSS risk remediation roadmaps.',
    skills_learned: ['Network Security', 'Vulnerability Assessment', 'Cryptography & PKI', 'Linux Administration', 'Python', 'CI/CD Pipelines'],
    technology_stack: ['Python 3.11', 'Trivy / Bandit', 'OWASP ZAP', 'Docker', 'Linux Bash', 'FastAPI', 'PostgreSQL'],
    milestones: [
      {
        phase: 1,
        title: 'Static Code & Container Image Vulnerability Scanning',
        description: 'Integrate automated static analysis for hardcoded secrets, insecure deserialization, and OS package CVEs.',
        deliverables: ['Static scan harness', 'Trivy JSON parser', 'CVSS vulnerability ranker'],
        estimated_days: 5,
      },
      {
        phase: 2,
        title: 'Dynamic Web Application Security & Port Inspection',
        description: 'Automate OWASP Top 10 web scans for SQL injection, XSS, and misconfigured TLS/SSL cipher suites.',
        deliverables: ['DAST scanning script', 'TLS/SSL certificate auditor', 'Vulnerability database schema'],
        estimated_days: 6,
      },
      {
        phase: 3,
        title: 'Executive Compliance Dashboard & Security Webhook Alerts',
        description: 'Aggregate findings into an interactive risk score dashboard with automated Slack/Jira notification webhooks.',
        deliverables: ['FastAPI dashboard API', 'Executive risk report generator', 'Automated webhook notifier'],
        estimated_days: 6,
      },
    ],
    expected_outcome: 'An enterprise security platform that automatically intercepts pull requests, scans container images, and generates actionable, prioritized remediation reports before code reaches production.',
    career_relevance: {
      impact_level: 'Critical',
      rationale: 'Demonstrates practical DevSecOps competency, threat modeling, and regulatory compliance understanding essential for cybersecurity and security operations hiring.',
    },
  },
];
