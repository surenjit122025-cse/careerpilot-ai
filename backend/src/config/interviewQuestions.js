/**
 * CareerPilot AI - Phase 15 Question Bank & Rubric Standards
 * Industry-standard interview questions across 6 core interview types and roles
 */

export const INTERVIEW_TYPES = [
  'HR',
  'Technical',
  'Behavioral',
  'Project',
  'DSA',
  'System Design',
];

export const QUESTION_TEMPLATES = {
  HR: [
    {
      question: "Tell me about yourself, your technical background, and what drives your passion for this role.",
      expected_concepts: ['career trajectory', 'core motivations', 'alignment with engineering standards', 'growth mindset'],
      improvement_tip: "Keep your response structured (Present, Past, Future) in 90-120 seconds without repeating your resume verbatim.",
      rubric_weights: { technical: 0.1, communication: 0.25, completeness: 0.15, clarity: 0.2, relevance: 0.15, confidence: 0.15 },
    },
    {
      question: "Where do you see yourself evolving technically over the next 2 to 3 years, and what steps are you actively taking toward that vision?",
      expected_concepts: ['continuous learning', 'depth vs breadth', 'mentorship/leadership goals', 'measurable progress'],
      improvement_tip: "Anchor your goals to specific technical milestones rather than generic titles.",
      rubric_weights: { technical: 0.1, communication: 0.2, completeness: 0.2, clarity: 0.2, relevance: 0.15, confidence: 0.15 },
    },
    {
      question: "How do you handle situations where business requirements change rapidly or project priorities shift unexpectedly midway through a sprint?",
      expected_concepts: ['agile adaptation', 'stakeholder communication', 're-prioritization', 'resilience'],
      improvement_tip: "Provide a concrete past example demonstrating empathy for business context alongside engineering pragmatism.",
      rubric_weights: { technical: 0.1, communication: 0.25, completeness: 0.2, clarity: 0.15, relevance: 0.15, confidence: 0.15 },
    },
    {
      question: "Describe your ideal engineering culture and the environment where you do your most impactful work.",
      expected_concepts: ['psychological safety', 'code quality standards', 'constructive code reviews', 'autonomy'],
      improvement_tip: "Highlight collaborative accountability and mutual feedback rather than only what you want to receive.",
      rubric_weights: { technical: 0.1, communication: 0.25, completeness: 0.15, clarity: 0.2, relevance: 0.15, confidence: 0.15 },
    },
  ],

  Behavioral: [
    {
      question: "Tell me about a time you had a technical disagreement with a teammate or lead. How did you resolve it?",
      expected_concepts: ['STAR framework', 'objective data/benchmarks', 'active listening', 'disagree and commit'],
      improvement_tip: "Focus on separating personal ego from architectural decisions and how you reached consensus with evidence.",
      rubric_weights: { technical: 0.15, communication: 0.25, completeness: 0.2, clarity: 0.15, relevance: 0.15, confidence: 0.1 },
    },
    {
      question: "Describe a situation where a critical bug or production incident occurred under your watch. What actions did you take?",
      expected_concepts: ['immediate containment', 'blameless postmortem', 'root cause analysis', 'preventative regression tests'],
      improvement_tip: "Emphasize transparency, blast-radius mitigation, and permanent system safeguards over quick temporary patches.",
      rubric_weights: { technical: 0.2, communication: 0.2, completeness: 0.2, clarity: 0.15, relevance: 0.15, confidence: 0.1 },
    },
    {
      question: "Give an example of a project where you had to meet a tight deadline with incomplete requirements. How did you deliver?",
      expected_concepts: ['MVP scoping', 'assumptions documentation', 'proactive stakeholder check-ins', 'iterative delivery'],
      improvement_tip: "Explain how you cut scope intelligently without compromising architectural integrity or security.",
      rubric_weights: { technical: 0.15, communication: 0.2, completeness: 0.2, clarity: 0.15, relevance: 0.15, confidence: 0.15 },
    },
    {
      question: "Tell me about a time you received difficult constructive feedback on your code or architecture. How did you respond?",
      expected_concepts: ['receptiveness', 'reflection', 'measurable behavior change', 'peer appreciation'],
      improvement_tip: "Frame feedback as high-leverage growth and explain the specific before-and-after improvement in your practice.",
      rubric_weights: { technical: 0.1, communication: 0.25, completeness: 0.2, clarity: 0.2, relevance: 0.15, confidence: 0.1 },
    },
  ],

  Project: [
    {
      question: "Walk me through the architecture of your most technically complex project. What key technical trade-offs did you make?",
      expected_concepts: ['system topology', 'component boundaries', 'trade-off rationale', 'scalability/latency considerations'],
      improvement_tip: "Avoid just listing features; explain *why* you chose technology X over Y and what you would do differently in hindsight.",
      rubric_weights: { technical: 0.3, communication: 0.15, completeness: 0.2, clarity: 0.15, problem_solving: 0.1, confidence: 0.1 },
    },
    {
      question: "In your project, what was the most challenging bug or performance bottleneck you encountered, and how did you diagnose and resolve it?",
      expected_concepts: ['profiling/observability', 'hypothesis formulation', 'benchmarks', 'solution verification'],
      improvement_tip: "Detail your scientific debugging workflow: metrics gathered, tools used (profiler, query explain), and quantified latency/throughput gains.",
      rubric_weights: { technical: 0.3, communication: 0.15, completeness: 0.2, clarity: 0.15, problem_solving: 0.1, confidence: 0.1 },
    },
    {
      question: "How did you design the data persistence layer and data flow in your application to ensure consistency and reliability?",
      expected_concepts: ['schema normalization/indexes', 'transaction guarantees (ACID)', 'caching strategy', 'data integrity'],
      improvement_tip: "Discuss read vs write patterns and how your schema handles concurrent operations or edge case states.",
      rubric_weights: { technical: 0.3, communication: 0.15, completeness: 0.2, clarity: 0.15, problem_solving: 0.1, confidence: 0.1 },
    },
    {
      question: "If your project saw a 100x increase in concurrent users overnight, what component would break first and how would you re-architect it?",
      expected_concepts: ['single point of failure', 'stateless compute', 'read-replicas / sharding', 'asynchronous job queues'],
      improvement_tip: "Pinpoint exact database or network bottlenecks and outline horizontal scaling with caching and async workers.",
      rubric_weights: { technical: 0.3, communication: 0.15, completeness: 0.2, clarity: 0.15, problem_solving: 0.1, confidence: 0.1 },
    },
  ],

  DSA: [
    {
      question: "How would you design an algorithm to find the longest substring without repeating characters? Walk through your approach and analyze the time and space complexity.",
      expected_concepts: ['sliding window', 'hash set or map for indices', 'O(N) time complexity', 'O(min(N, M)) space complexity'],
      improvement_tip: "Explicitly state brute force O(N^2) first, then transition to two-pointer sliding window with index jumps for optimal linear time.",
      rubric_weights: { technical: 0.35, problem_solving: 0.25, communication: 0.15, completeness: 0.15, clarity: 0.1 },
    },
    {
      question: "Explain the difference between Dijkstra's algorithm and the Bellman-Ford algorithm for shortest path finding. When is each appropriate?",
      expected_concepts: ['greedy vs dynamic programming', 'negative weight cycles', 'priority queue / min-heap', 'O((V+E)logV) vs O(VE) complexity'],
      improvement_tip: "Highlight that Dijkstra assumes non-negative edges, while Bellman-Ford detects negative weight cycles with relaxations.",
      rubric_weights: { technical: 0.35, problem_solving: 0.25, communication: 0.15, completeness: 0.15, clarity: 0.1 },
    },
    {
      question: "How would you implement an LRU (Least Recently Used) cache with O(1) time complexity for both get and put operations?",
      expected_concepts: ['hash map for O(1) lookups', 'doubly linked list for O(1) removals and head insertions', 'capacity eviction', 'pointer manipulation'],
      improvement_tip: "Draw or describe the synchronization between hash map keys pointing directly to doubly linked list nodes.",
      rubric_weights: { technical: 0.35, problem_solving: 0.25, communication: 0.15, completeness: 0.15, clarity: 0.1 },
    },
    {
      question: "Given a binary tree, how would you verify whether it is a valid Binary Search Tree (BST)? What are the common subtle pitfalls?",
      expected_concepts: ['in-order traversal monotonic check', 'recursive range passing (min, max)', 'O(N) time O(H) space', 'duplicate handling'],
      improvement_tip: "Avoid checking only immediate left and right children; ensure the entire subtree satisfies ancestor min/max bounds.",
      rubric_weights: { technical: 0.35, problem_solving: 0.25, communication: 0.15, completeness: 0.15, clarity: 0.1 },
    },
  ],

  SystemDesign: [
    {
      question: "Design a URL shortening service like Bit.ly capable of handling 500 million new URLs per month and 10 billion reads. How do you partition and scale the system?",
      expected_concepts: ['base62 encoding / hash collision handling', 'distributed ID generation (Snowflake)', 'cache-aside with Redis', 'database sharding by hash', 'high read/write ratio'],
      improvement_tip: "Start with capacity estimation (QPS, storage, bandwidth), define API contracts, then step through data model and caching tiers.",
      rubric_weights: { technical: 0.3, problem_solving: 0.25, communication: 0.15, completeness: 0.15, clarity: 0.15 },
    },
    {
      question: "Design a real-time rate limiter for an API gateway. Compare token bucket, leaking bucket, and sliding window log algorithms.",
      expected_concepts: ['Token Bucket vs Sliding Window Counter', 'distributed rate limiting with Redis & Lua scripts', 'race condition handling', 'HTTP 429 Retry-After'],
      improvement_tip: "Discuss memory footprint tradeoffs between atomic sliding window counters and token buckets in a multi-region cluster.",
      rubric_weights: { technical: 0.3, problem_solving: 0.25, communication: 0.15, completeness: 0.15, clarity: 0.15 },
    },
    {
      question: "Design a notification system that delivers millions of push notifications, SMS, and emails reliably without dropping messages during peak events.",
      expected_concepts: ['message queues (Kafka / RabbitMQ)', 'worker pools / consumers', 'rate limiting third-party APIs', 'idempotency keys / deduplication', 'dead letter queues (DLQ)'],
      improvement_tip: "Ensure your design handles third-party vendor downtime gracefully using backoff retries and DLQs.",
      rubric_weights: { technical: 0.3, problem_solving: 0.25, communication: 0.15, completeness: 0.15, clarity: 0.15 },
    },
    {
      question: "Explain the CAP theorem and discuss how you would design a globally distributed e-commerce shopping cart. Would you prioritize consistency or availability?",
      expected_concepts: ['Consistency vs Availability during Partitioning', 'eventual consistency / CRDTs', 'sticky sessions vs distributed cache', 'session reconciliation'],
      improvement_tip: "Argue for high availability on cart additions (never block a buyer) with eventual reconciliation during checkout lock-in.",
      rubric_weights: { technical: 0.3, problem_solving: 0.25, communication: 0.15, completeness: 0.15, clarity: 0.15 },
    },
  ],
};

export const ROLE_SPECIFIC_TECHNICAL_QUESTIONS = {
  'machine learning engineer': [
    {
      question: "How do you detect and mitigate data drift and concept drift in a production machine learning pipeline?",
      expected_concepts: ['KS-test / PSI (Population Stability Index)', 'feature distribution monitoring', 'ground truth lag', 'automated re-training triggers', 'Evidently / Prometheus'],
      improvement_tip: "Distinguish between covariant shift (input distribution changes) and concept shift (relationship P(Y|X) changes).",
    },
    {
      question: "Explain the vanishing and exploding gradient problem in deep neural networks. How do architectures like ResNet and Transformers address it?",
      expected_concepts: ['chain rule derivative decay', 'residual / skip connections', 'layer normalization', 'gradient clipping', 'He/Xavier initialization'],
      improvement_tip: "Show how identity skip connections allow gradients to flow unimpeded directly to earlier layers during backpropagation.",
    },
    {
      question: "How would you optimize a deep learning model for low-latency real-time inference on edge or cloud servers?",
      expected_concepts: ['quantization (INT8 / FP16)', 'model pruning & distillation', 'ONNX Runtime / TensorRT', 'batching strategies', 'kernel fusion'],
      improvement_tip: "Differentiate between model compression before compilation and runtime inference engine optimizations.",
    },
  ],

  'software engineer': [
    {
      question: "Explain how memory management and garbage collection work in modern runtime environments. What causes memory leaks in managed languages?",
      expected_concepts: ['mark-and-sweep', 'generational GC', 'unclosed resources / closures', 'heap vs stack', 'event listener leaks'],
      improvement_tip: "Explain retention trees and root references that prevent the garbage collector from reclaiming unreachable objects.",
    },
    {
      question: "How do you ensure database idempotency in asynchronous distributed event processing?",
      expected_concepts: ['idempotency key / transaction token', 'unique constraint in DB', 'two-phase commit vs Outbox pattern', 'distributed locking'],
      improvement_tip: "Illustrate the Transactional Outbox pattern with change data capture (CDC) to prevent ghost writes.",
    },
    {
      question: "What is the difference between optimistic locking and pessimistic locking? In what scenario would you choose each?",
      expected_concepts: ['version column / timestamp', 'row-level locks (SELECT FOR UPDATE)', 'lock contention overhead', 'high vs low collision probability'],
      improvement_tip: "Choose optimistic locking for read-heavy low-conflict flows, and pessimistic for high-contention flash sales.",
    },
  ],

  'frontend developer': [
    {
      question: "Explain the Virtual DOM and reconciliation process in React. How does the Fiber architecture improve UI responsiveness?",
      expected_concepts: ['tree diffing O(N) heuristic', 'keys stability', 'cooperative scheduling / time slicing', 'requestIdleCallback / concurrent mode'],
      improvement_tip: "Clarify how Fiber allows React to pause, abort, and resume high-priority user interactions over background rendering.",
    },
    {
      question: "How do you optimize Core Web Vitals (LCP, FID/INP, CLS) for high-traffic web applications?",
      expected_concepts: ['asset preloading / critical CSS', 'code-splitting with dynamic import', 'aspect ratio reservations', 'font display swap', 'CDN edge caching'],
      improvement_tip: "Connect specific metric degradation to developer causes: unoptimized hero images for LCP, main-thread blocking for INP, and un-dimensioned elements for CLS.",
    },
    {
      question: "Compare different state management paradigms (local state, Context API, Redux/Zustand, React Query/Server State). When is each appropriate?",
      expected_concepts: ['server state vs client state', 're-render optimization / selectors', 'prop drilling', 'cache invalidation'],
      improvement_tip: "Emphasize separating async server state (caching, deduplication) from transient client UI state.",
    },
  ],

  'backend developer': [
    {
      question: "How do database indexes work under the hood? Explain why B-Tree indexes are preferred over Hash indexes for relational databases.",
      expected_concepts: ['B+ Tree node branching', 'range scan capability', 'cache locality', 'index selectivity', 'composite index leftmost prefix rule'],
      improvement_tip: "Explain that Hash indexes provide O(1) equality lookups but cannot support range queries (<, >, BETWEEN) or sorted scans.",
    },
    {
      question: "How do you implement secure user authentication and authorization using JWTs and refresh tokens while guarding against token revocation and XSS/CSRF?",
      expected_concepts: ['httpOnly SameSite cookies', 'short-lived access token in memory', 'refresh token rotation in DB', 'blacklist / revocation list'],
      improvement_tip: "Never store JWTs in localStorage due to XSS vulnerability; explain rotating refresh tokens in httpOnly cookies.",
    },
    {
      question: "How does connection pooling work in database drivers, and what factors determine the optimal pool size?",
      expected_concepts: ['TCP handshake overhead', 'idle timeout / max connections', 'thread-to-core ratio', 'Little’s Law / queueing theory'],
      improvement_tip: "Mention that larger pool sizes can degrade database performance due to CPU context switching and disk I/O thrashing.",
    },
  ],

  'data scientist': [
    {
      question: "Explain the bias-variance tradeoff and how regularization techniques (L1 Lasso vs L2 Ridge) affect model complexity.",
      expected_concepts: ['underfitting vs overfitting', 'L1 sparsity / feature selection', 'L2 coefficient shrinkage', 'Lagrangian constraint contours'],
      improvement_tip: "Visualize the L1 diamond constraint vs L2 circular constraint touching loss ellipses at axes for sparsity.",
    },
    {
      question: "How do you evaluate binary classification models when dealing with severely imbalanced datasets (e.g. 99:1 class ratio)?",
      expected_concepts: ['accuracy paradox', 'Precision-Recall AUC vs ROC-AUC', 'F1-score / F-beta', 'cost-sensitive learning', 'SMOTE / undersampling'],
      improvement_tip: "Explain why ROC-AUC can be deceptively optimistic with large true negative numbers, whereas PR-AUC accurately reflects minority class precision.",
    },
    {
      question: "How does an A/B test work statistically? How do you determine sample size, statistical power, and guard against p-hacking?",
      expected_concepts: ['Type I (alpha) and Type II (beta) errors', 'minimum detectable effect (MDE)', 'sample size calculation', 'Bonferroni correction for multiple hypothesis'],
      improvement_tip: "Discuss stopping rules and pre-committing sample sizes to prevent peek-and-stop false discoveries.",
    },
  ],
};
