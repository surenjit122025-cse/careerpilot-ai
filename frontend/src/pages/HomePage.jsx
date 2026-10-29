import { motion } from 'framer-motion';
import { 
  Server, 
  Cpu, 
  Database, 
  Layers, 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Terminal, 
  ShieldCheck, 
  Sparkles,
  RefreshCw,
  Compass,
  FileText,
  Briefcase,
  Target,
  Bot
} from 'lucide-react';
import { useHealthCheck } from '../hooks/useHealthCheck';
import { SYSTEM_MODULES } from '../utils/constants';
import { Link } from 'react-router-dom';

export default function HomePage() {
  const { backendStatus, mlStatus, refetch } = useHealthCheck();

  const roadmapPhases = [
    { phase: 'Phase 1', title: 'Project Setup & Monorepo Foundation', status: 'Completed', active: true },
    { phase: 'Phase 2', title: 'Authentication, RBAC & Profile Management', status: 'Upcoming' },
    { phase: 'Phase 3', title: 'Resume Parsing & Skills Gap Engine', status: 'Upcoming' },
    { phase: 'Phase 4', title: 'Dynamic Roadmap & Project Recommendations', status: 'Upcoming' },
    { phase: 'Phase 5', title: 'Adaptive Skill Assessments & Verified Badges', status: 'Upcoming' },
    { phase: 'Phase 6', title: 'Semantic Job Matching & Application Tracker', status: 'Upcoming' },
    { phase: 'Phase 7', title: 'AI Mock Interview Arena & Career Mentor', status: 'Upcoming' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Hero Section */}
      <section className="text-center space-y-6 pt-4 pb-2">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Production-Ready Architecture Blueprint
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight"
        >
          CareerPilot AI <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
            Personal AI Career Operating System
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed"
        >
          Empowering students to accelerate their career trajectory through intelligent resume analysis, 
          automated skill gap discovery, personalized learning roadmaps, and adaptive mock interviews.
        </motion.p>

        {/* Live Service Diagnostics */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-wrap justify-center gap-4 pt-2"
        >
          <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2.5 shadow-md">
            <Server className="w-4 h-4 text-emerald-400" />
            <div className="text-left text-xs">
              <div className="font-semibold text-slate-200">Express API Gateway</div>
              <div className="text-[11px] text-slate-400">
                {backendStatus.loading ? (
                  <span className="text-amber-400">Checking...</span>
                ) : backendStatus.online ? (
                  <span className="text-emerald-400">Online (:5000/api/health)</span>
                ) : (
                  <span className="text-slate-400">Configured (node src/server.js)</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2.5 shadow-md">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <div className="text-left text-xs">
              <div className="font-semibold text-slate-200">FastAPI ML Engine</div>
              <div className="text-[11px] text-slate-400">
                {mlStatus.loading ? (
                  <span className="text-amber-400">Checking...</span>
                ) : mlStatus.online ? (
                  <span className="text-emerald-400">Online (:8000/health)</span>
                ) : (
                  <span className="text-slate-400">Configured (uvicorn app.main:app)</span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={refetch}
            className="flex items-center gap-1.5 px-3 py-2 text-xs text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl transition"
            title="Recheck service status"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Poll Health</span>
          </button>
        </motion.div>
      </section>

      {/* Architecture Flow Banner */}
      <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8 backdrop-blur-sm shadow-xl">
        <div className="flex items-center gap-2 mb-6">
          <Layers className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-bold text-white">System Architecture & Service Communication</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">Tier 1</span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300">Vite + React 19</span>
            </div>
            <h3 className="font-semibold text-slate-100 text-sm">Interactive Client (SPA)</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Tailwind CSS, Recharts for readiness analytics, Framer Motion transitions, and React Router navigation.
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Tier 2</span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300">Express Core</span>
            </div>
            <h3 className="font-semibold text-slate-100 text-sm">Core Backend & Auth</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              JWT token rotation, RBAC authorization, Zod validation, Helmet security, and PostgreSQL transactions.
            </p>
          </div>

          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Tier 3</span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-purple-500/10 text-purple-300">FastAPI ML</span>
            </div>
            <h3 className="font-semibold text-slate-100 text-sm">AI / ML Inference Engine</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              PyMuPDF layout-aware parsing, vector embeddings, cosine job match scoring, and LLM roadmap orchestration.
            </p>
          </div>
        </div>
      </section>

      {/* Monorepo Modules Grid */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Terminal className="w-5 h-5 text-indigo-400" />
          Phase 1 Monorepo Structure
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SYSTEM_MODULES.map((mod, idx) => (
            <motion.div
              key={mod.name}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-5 hover:border-indigo-500/40 transition-colors flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-400">:{mod.port}</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {mod.status}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-200 text-sm">{mod.name}</h3>
                <div className="text-[11px] font-mono text-indigo-400">{mod.tech}</div>
                <p className="text-xs text-slate-400 pt-1 leading-relaxed">{mod.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Incremental Roadmap Tracker */}
      <section className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Incremental Delivery Roadmap</h2>
          </div>
          <span className="text-xs text-slate-400">Strict Phase Boundaries Enforced</span>
        </div>

        <div className="space-y-3">
          {roadmapPhases.map((phase) => (
            <div
              key={phase.phase}
              className={`p-3.5 rounded-xl border flex items-center justify-between text-xs transition ${
                phase.active
                  ? 'bg-indigo-950/30 border-indigo-500/40 text-slate-200'
                  : 'bg-slate-950/30 border-slate-800/60 text-slate-400'
              }`}
            >
              <div className="flex items-center space-x-3">
                {phase.status === 'Completed' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
                )}
                <div>
                  <span className="font-semibold text-white mr-2">{phase.phase}:</span>
                  <span>{phase.title}</span>
                </div>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                  phase.status === 'Completed'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {phase.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
