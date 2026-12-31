import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Briefcase,
  FileText,
  Target,
  Bot,
  Mic,
  Award,
  Map,
  CheckCircle2,
  TrendingUp,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profileService';
import CompanyLogo from '../components/common/CompanyLogo';

const ROLE_SIMULATOR_TRACKS = [
  {
    id: 'fullstack',
    label: 'Full-Stack Engineer',
    salaryBand: '₹18L – ₹38L',
    skills: [
      { name: 'React & TypeScript', keywords: ['react', 'typescript'] },
      { name: 'Node.js & Express', keywords: ['node', 'express', 'javascript'] },
      { name: 'PostgreSQL', keywords: ['postgres', 'sql'] },
      { name: 'System Design', keywords: ['system design', 'architecture', 'docker'] },
    ],
    topCompanies: ['Google', 'Microsoft', 'Flipkart', 'Atlassian'],
    nextAction: { label: 'Verify Skills in 25-Q Test', to: '/assessments' },
  },
  {
    id: 'aiml',
    label: 'AI / ML Engineer',
    salaryBand: '₹22L – ₹48L',
    skills: [
      { name: 'Python & PyTorch', keywords: ['python', 'pytorch', 'tensorflow', 'machine learning'] },
      { name: 'LLM & RAG Systems', keywords: ['llm', 'nlp', 'ai', 'deep learning'] },
      { name: 'SQL & Vector DBs', keywords: ['sql', 'postgres', 'mongodb'] },
      { name: 'MLOps & Docker', keywords: ['docker', 'kubernetes', 'aws'] },
    ],
    topCompanies: ['NVIDIA', 'OpenAI', 'Google', 'Adobe'],
    nextAction: { label: 'Practice AI Mock Interview', to: '/interviews' },
  },
  {
    id: 'data',
    label: 'Data Scientist',
    salaryBand: '₹16L – ₹35L',
    skills: [
      { name: 'Python & Pandas', keywords: ['python', 'pandas', 'data science'] },
      { name: 'Statistical Modeling', keywords: ['statistics', 'machine learning', 'scikit'] },
      { name: 'SQL Analytics', keywords: ['sql', 'postgres'] },
      { name: 'Experimentation', keywords: ['analytics', 'tableau', 'power bi'] },
    ],
    topCompanies: ['Microsoft', 'Amazon', 'Uber', 'Spotify'],
    nextAction: { label: 'Explore Matched Roles', to: '/jobs' },
  },
  {
    id: 'backend',
    label: 'Backend & Cloud',
    salaryBand: '₹17L – ₹40L',
    skills: [
      { name: 'Java / Node.js', keywords: ['java', 'node', 'spring', 'go'] },
      { name: 'REST & Distributed APIs', keywords: ['rest', 'api', 'graphql', 'microservices'] },
      { name: 'Databases & Caching', keywords: ['sql', 'postgres', 'redis', 'mongodb'] },
      { name: 'Kubernetes', keywords: ['kubernetes', 'docker', 'aws'] },
    ],
    topCompanies: ['Amazon', 'Oracle', 'PayPal', 'Zoho'],
    nextAction: { label: 'Analyze Skill Gaps', to: '/skills' },
  },
];

const CORE_MODULES = [
  {
    icon: FileText,
    label: 'Resume Intelligence',
    desc: 'AI-powered resume parsing, ATS keyword scoring, and structured resume creation.',
    to: '/resume',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/8 border-indigo-500/20',
  },
  {
    icon: Award,
    label: 'Adaptive Skill Assessments',
    desc: '25-question dynamic tests that adapt across Easy, Medium, and Hard difficulty.',
    to: '/assessments',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/8 border-emerald-500/20',
  },
  {
    icon: Target,
    label: 'Skill Gap Engine',
    desc: 'Pinpoint exact missing competencies against real target role benchmarks.',
    to: '/skills',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/8 border-indigo-500/20',
  },
  {
    icon: Map,
    label: 'Personalized Roadmaps',
    desc: 'Structured learning milestones and project blueprints tailored to your gaps.',
    to: '/roadmap',
    color: 'text-slate-300',
    bg: 'bg-slate-950 border-slate-800',
  },
  {
    icon: Mic,
    label: 'AI Mock Interviews',
    desc: 'Interactive text & voice interviews with real-time scoring and feedback.',
    to: '/interviews',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/8 border-indigo-500/20',
  },
  {
    icon: Briefcase,
    label: 'Smart Job Matching',
    desc: 'Semantic role matching across 30+ top technology companies across India.',
    to: '/jobs',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/8 border-emerald-500/20',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Benchmark Your Profile',
    summary: 'Upload or build your resume and extract verified skills in seconds.',
    detail:
      'CareerPilot parses your experience, projects, and technical stack to establish your baseline Career Readiness Score and highlight high-impact ATS improvements.',
    ctaLabel: 'Open Resume Workspace',
    to: '/resume',
  },
  {
    step: '02',
    title: 'Verify Skills & Close Gaps',
    summary: 'Pass adaptive 25-question assessments and follow tailored roadmaps.',
    detail:
      'Prove your mastery across languages, frameworks, databases, and AI systems with dynamic difficulty adaptation, then follow guided projects for any missing skills.',
    ctaLabel: 'Launch Skill Assessment',
    to: '/assessments',
  },
  {
    step: '03',
    title: 'Ace Interviews & Match Jobs',
    summary: 'Practice voice mock interviews and apply to high-fit engineering roles.',
    detail:
      'Train with realistic AI technical and behavioral rounds before applying directly to matched openings across top India engineering hubs.',
    ctaLabel: 'Browse Matched Jobs',
    to: '/jobs',
  },
];

const FEATURED_COMPANIES = [
  'Google',
  'Microsoft',
  'Amazon',
  'NVIDIA',
  'OpenAI',
  'Adobe',
  'Flipkart',
  'Zoho',
  'Atlassian',
  'Uber',
  'TCS',
  'Infosys',
];

export default function HomePage() {
  const { user } = useAuth();
  const [selectedTrackId, setSelectedTrackId] = useState(ROLE_SIMULATOR_TRACKS[0].id);
  const [activeWorkflowIdx, setActiveWorkflowIdx] = useState(0);
  const [studentSkillNames, setStudentSkillNames] = useState([]);

  const userRole = (user?.role || '').toUpperCase();
  const showRolePreview = Boolean(user) && userRole === 'STUDENT';

  useEffect(() => {
    if (!showRolePreview) return undefined;
    let cancelled = false;
    profileService
      .getProfile()
      .then((data) => {
        if (cancelled) return;
        const names = (data?.skills || []).map((s) =>
          String(s.name || s.skill_name || '').toLowerCase()
        );
        setStudentSkillNames(names);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [showRolePreview]);

  const selectedTrackBase =
    ROLE_SIMULATOR_TRACKS.find((track) => track.id === selectedTrackId) || ROLE_SIMULATOR_TRACKS[0];

  const evaluatedSkills = selectedTrackBase.skills.map((skill) => {
    const matched = skill.keywords.some((kw) =>
      studentSkillNames.some((userSkill) => userSkill.includes(kw))
    );
    return { name: skill.name, matched };
  });
  const matchedCount = evaluatedSkills.filter((s) => s.matched).length;
  const totalCount = evaluatedSkills.length;
  const computedReadiness = Math.round((matchedCount / totalCount) * 100);

  const selectedTrack = {
    ...selectedTrackBase,
    skills: evaluatedSkills,
    matchedCount,
    totalCount,
    readiness: computedReadiness,
  };

  const activeWorkflow = WORKFLOW_STEPS[activeWorkflowIdx];

  const primaryDashboardPath =
    userRole === 'RECRUITER'
      ? '/recruiter/dashboard'
      : userRole === 'ADMIN'
      ? '/admin/dashboard'
      : '/dashboard';

  return (
    <div className="relative overflow-hidden">
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-20">
        {/* 1. Hero (+ Authenticated Student Role Preview) */}
        <section
          className={
            showRolePreview
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center'
              : 'max-w-3xl mx-auto text-center space-y-6'
          }
        >
          {/* Hero Copy */}
          <div
            className={
              showRolePreview
                ? 'lg:col-span-6 space-y-6 text-center lg:text-left'
                : 'space-y-6 text-center'
            }
          >
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]"
            >
              Accelerate Your Tech Career With{' '}
              <span className="text-indigo-400">
                CareerPilot AI
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className={`text-slate-400 max-w-xl text-sm sm:text-base leading-relaxed ${
                showRolePreview ? 'mx-auto lg:mx-0' : 'mx-auto'
              }`}
            >
              Analyze your resume, verify technical skills with adaptive assessments, close skill gaps
              with structured roadmaps, and practice AI mock interviews in one unified workspace.
            </motion.p>

            {/* Context-Aware Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className={`flex flex-wrap gap-3.5 pt-1 ${
                showRolePreview ? 'justify-center lg:justify-start' : 'justify-center'
              }`}
            >
              {user ? (
                <>
                  <Link
                    to={primaryDashboardPath}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-600/25 hover:-translate-y-0.5"
                  >
                    <span>Open Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to={userRole === 'RECRUITER' ? '/recruiter/jobs' : '/jobs'}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold text-sm border border-slate-700 hover:border-slate-600 transition-all"
                  >
                    <Briefcase className="w-4 h-4 text-indigo-400" />
                    <span>Explore Jobs</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-600/25 hover:-translate-y-0.5"
                  >
                    <span>Get Started Free</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold text-sm border border-slate-700 hover:border-slate-600 transition-all"
                  >
                    <span>Sign In</span>
                  </Link>
                </>
              )}
            </motion.div>

            {/* Quick Highlight Metrics */}
            <div
              className={`pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400 ${
                showRolePreview ? 'justify-center lg:justify-start' : 'justify-center'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                25-Question Adaptive Tests
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                30+ India Tech Employers
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Voice & Text AI Interviews
              </span>
            </div>
          </div>

          {/* Authenticated Student Role Match Preview */}
          {showRolePreview && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="lg:col-span-6 rounded-2xl bg-slate-900/85 border border-slate-800/90 backdrop-blur-xl p-5 sm:p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-indigo-500/15 border border-indigo-500/25 text-indigo-400">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">Your Role Match Preview</h2>
                    <p className="text-[11px] text-slate-400">Calculated from your profile skills</p>
                  </div>
                </div>
                <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-300 font-medium">
                  Your Account
                </span>
              </div>

              {/* Interactive Track Selector Tabs */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-950/80 border border-slate-800">
                {ROLE_SIMULATOR_TRACKS.map((track) => {
                  const active = track.id === selectedTrack.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => setSelectedTrackId(track.id)}
                      className={`relative py-2 px-3 rounded-lg text-xs font-medium transition cursor-pointer ${
                        active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {active && (
                        <motion.div
                          layoutId="homeTrackPill"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 bg-indigo-600 rounded-lg shadow"
                        />
                      )}
                      <span className="relative z-10 truncate block">{track.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Animated Preview Body */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedTrack.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {/* Readiness Progress + Compensation Band */}
                  <div className="p-4 rounded-xl bg-slate-950/75 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[11px] text-slate-400 uppercase tracking-wider font-medium">
                          Your Track Match
                        </p>
                        <p className="text-2xl font-extrabold text-white">{selectedTrack.readiness}%</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] text-slate-400">India Benchmark Range</p>
                        <p className="text-xs font-semibold text-emerald-400">{selectedTrack.salaryBand}</p>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${selectedTrack.readiness}%` }}
                        transition={{ duration: 0.45, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-600"
                      />
                    </div>
                  </div>

                  {/* Skill Pills */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400 font-medium">Core Role Skills</span>
                      <span className="text-indigo-400 font-medium">
                        {selectedTrack.matchedCount}/{selectedTrack.totalCount} in profile
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {selectedTrack.skills.map((skill) => (
                        <div
                          key={skill.name}
                          className={`px-3 py-2 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                            skill.matched
                              ? 'bg-emerald-500/8 border-emerald-500/25 text-slate-200'
                              : 'bg-amber-500/8 border-amber-500/25 text-slate-300'
                          }`}
                        >
                          <span className="truncate font-medium">{skill.name}</span>
                          <span
                            className={`text-[10px] font-semibold shrink-0 ${
                              skill.matched ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                          >
                            {skill.matched ? 'Matched' : 'Gap'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Top Hiring Logos + Action Link */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      {selectedTrack.topCompanies.map((company) => (
                        <CompanyLogo key={company} companyName={company} size="xs" />
                      ))}
                    </div>

                    <Link
                      to={selectedTrack.nextAction.to}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition"
                    >
                      <span>{selectedTrack.nextAction.label}</span>
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </section>

        {/* 2. Top India Employers Strip */}
        <section className="rounded-2xl bg-slate-900/50 border border-slate-800/80 p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-white">Discover Roles Across Top India Engineering Hubs</h2>
              <p className="text-xs text-slate-400">
                Semantic job matching across global product leaders and high-growth Indian tech companies
              </p>
            </div>
            <Link
              to={user ? '/jobs' : '/register'}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition shrink-0"
            >
              <span>Explore All Companies</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div
            className="marquee-wrapper relative overflow-hidden py-1"
            style={{
              maskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
              WebkitMaskImage:
                'linear-gradient(to right, transparent, black 5%, black 95%, transparent)',
            }}
          >
            <div className="flex w-max items-center animate-marquee-ltr">
              {[...FEATURED_COMPANIES, ...FEATURED_COMPANIES].map((company, idx) => (
                <Link
                  key={`${company}-${idx}`}
                  to={user ? '/jobs' : '/register'}
                  className="group mr-3 shrink-0 w-28 flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-950/65 border border-slate-800/80 hover:border-indigo-500/50 hover:bg-slate-900/90 transition-all"
                  title={company}
                >
                  <CompanyLogo companyName={company} size="xs" />
                  <span className="text-[11px] font-medium text-slate-300 group-hover:text-indigo-400 truncate">
                    {company}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Interactive Core Platform Modules */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Everything Needed From Resume to Offer
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-md">
              Jump straight into any module — every tool connects seamlessly to update your Career Readiness score.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CORE_MODULES.map((mod, idx) => {
              const Icon = mod.icon;
              return (
                <motion.div
                  key={mod.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -4, scale: 1.018 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{
                    opacity: { duration: 0.35, delay: 0.05 * idx },
                    y: { type: 'spring', stiffness: 260, damping: 24 },
                    scale: { type: 'spring', stiffness: 260, damping: 24 },
                  }}
                  className="will-change-transform"
                >
                  <Link
                    to={user ? mod.to : '/register'}
                    className="group h-full bg-slate-900/60 hover:bg-slate-900/95 border border-slate-800 hover:border-indigo-500/45 rounded-2xl p-6 flex flex-col justify-between gap-4 transition-[background-color,border-color,box-shadow] duration-300 ease-out shadow-sm hover:shadow-xl hover:shadow-indigo-950/15"
                  >
                    <div className="space-y-3">
                      <div
                        className={`w-10 h-10 rounded-xl border ${mod.bg} flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-105`}
                      >
                        <Icon className={`w-5 h-5 ${mod.color}`} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white text-sm mb-1 group-hover:text-indigo-300 transition-colors duration-300">
                          {mod.label}
                        </h3>
                        <p className="text-xs text-slate-400 leading-relaxed">{mod.desc}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-medium text-indigo-400">
                      <span>{user ? 'Open workspace' : 'Get started'}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* 4. Interactive 3-Step Workflow Explorer */}
        <section className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">How CareerPilot Works</h2>
            <p className="text-xs text-slate-400">Select each stage to explore your step-by-step progression</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-2.5">
              {WORKFLOW_STEPS.map((item, idx) => {
                const isSelected = idx === activeWorkflowIdx;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActiveWorkflowIdx(idx)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600/15 border-indigo-500/70 shadow-md'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}
                      >
                        {item.step}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">{item.title}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{item.summary}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeWorkflow.step}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.22 }}
                  className="p-6 sm:p-7 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4"
                >
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono font-semibold">
                    <span>STAGE {activeWorkflow.step}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white">{activeWorkflow.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{activeWorkflow.detail}</p>
                  <div className="pt-2">
                    <Link
                      to={user ? activeWorkflow.to : '/register'}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition shadow-lg shadow-indigo-600/20"
                    >
                      <span>{activeWorkflow.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* 5. Bottom CTA Banner */}
        <section className="rounded-2xl bg-indigo-500/6 border border-indigo-500/20 p-7 sm:p-9 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center sm:text-left">
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {user ? 'Ready for your next career milestone?' : 'Build your verified career profile today'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              {user
                ? 'Continue practicing with AI mock interviews, skill assessments, and matched engineering openings.'
                : 'Create a free student or recruiter account and get instant AI insights in minutes.'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={user ? '/assistant' : '/register'}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition"
            >
              <Bot className="w-4 h-4" />
              <span>{user ? 'Ask AI Assistant' : 'Create Free Account'}</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
