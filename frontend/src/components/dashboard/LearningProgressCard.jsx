import { motion } from 'framer-motion';
import { Map, ArrowRight, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const ACTIVE_MODULES = [
  {
    id: 1,
    title: 'TypeScript Advanced Generics & Utility Types',
    progress: 85,
    status: 'In Progress',
    timeRemaining: '3 hours',
    nextMilestone: 'Build generic type guard utility',
  },
  {
    id: 2,
    title: 'PostgreSQL Indexing & Query Plan Optimization',
    progress: 60,
    status: 'In Progress',
    timeRemaining: '5 hours',
    nextMilestone: 'Analyze EXPLAIN ANALYZE execution trees',
  },
  {
    id: 3,
    title: 'Docker Multi-stage Builds & Microservice Architecture',
    progress: 35,
    status: 'Upcoming',
    timeRemaining: '8 hours',
    nextMilestone: 'Containerize multi-tier Node/Python stack',
  },
];

export default function LearningProgressCard() {
  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Map className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Active Roadmap Progress</h3>
            <p className="text-xs text-slate-400">Milestones dynamically mapped to target career goals</p>
          </div>
        </div>

        <span className="text-[10px] text-slate-500 font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
          Demo Roadmap
        </span>
      </div>

      {/* Module List */}
      <div className="space-y-4">
        {ACTIVE_MODULES.map((module) => (
          <div
            key={module.id}
            className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2 hover:border-slate-700 transition"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-semibold text-xs text-white leading-snug">{module.title}</span>
              <span className="text-xs font-bold text-indigo-400 shrink-0">{module.progress}%</span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${module.progress}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                  module.progress > 70 ? 'bg-emerald-500' : 'bg-indigo-500'
                }`}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span className="flex items-center gap-1 text-slate-500">
                <Clock className="w-3 h-3" />
                <span>{module.timeRemaining} left</span>
              </span>
              <span className="text-slate-400 truncate max-w-[200px]">
                Next: <strong className="text-slate-200">{module.nextMilestone}</strong>
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Footer Navigation Link */}
      <div className="pt-2">
        <Link
          to="/roadmap"
          className="w-full py-2.5 px-4 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2 transition"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Open Full Interactive Roadmap</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
