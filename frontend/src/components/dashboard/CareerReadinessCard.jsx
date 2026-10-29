import { motion } from 'framer-motion';
import { Target, Sparkles, ChevronRight, Award, FileText, FolderGit2, Mic } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CareerReadinessCard({
  score = 78,
  targetRole = 'Full Stack Developer',
  skillsScore = 75,
  resumeScore = 84,
  projectsScore = 70,
  interviewScore = 88,
}) {
  // Determine tier
  let tier = 'Developing';
  let tierColor = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
  if (score >= 85) {
    tier = 'Industry Ready';
    tierColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
  } else if (score >= 70) {
    tier = 'Competitive Candidate';
    tierColor = 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
  }

  // Circular gauge calculations (radius = 42, circumference = ~264)
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const handleDiagnosticClick = () => {
    toast('Career readiness diagnostic calibrated against 11 industry role benchmarks.', {
      icon: '🎯',
      style: {
        background: '#0f172a',
        color: '#f8fafc',
        border: '1px solid #334155',
        fontSize: '12px',
      },
    });
  };

  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-indigo-950/30 border border-slate-800 shadow-xl relative overflow-hidden flex flex-col justify-between space-y-6">
      {/* Background flare */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between relative z-10">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Target className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-white tracking-tight">Career Readiness Index</h3>
          </div>
          <p className="text-xs text-slate-400">
            Targeting: <strong className="text-indigo-300">{targetRole}</strong>
          </p>
        </div>

        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${tierColor}`}>
          {tier}
        </span>
      </div>

      {/* Circular Progress Gauge & Summary */}
      <div className="flex flex-col sm:flex-row items-center justify-around gap-6 relative z-10">
        <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background Track */}
            <circle
              cx="50"
              cy="50"
              r={radius}
              stroke="currentColor"
              strokeWidth="9"
              className="text-slate-800/80"
              fill="transparent"
            />
            {/* Progress Stroke */}
            <motion.circle
              cx="50"
              cy="50"
              r={radius}
              stroke="url(#readiness-gradient)"
              strokeWidth="9"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              strokeLinecap="round"
              fill="transparent"
            />
            <defs>
              <linearGradient id="readiness-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
          </svg>

          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-black text-white tracking-tight">{score}%</span>
            <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Overall</span>
          </div>
        </div>

        {/* 4-Pillar Breakdown Bars */}
        <div className="w-full space-y-3">
          <PillarProgress
            icon={<Award className="w-3.5 h-3.5 text-purple-400" />}
            label="Skill Match"
            score={skillsScore}
            color="bg-purple-500"
          />
          <PillarProgress
            icon={<FileText className="w-3.5 h-3.5 text-sky-400" />}
            label="ATS Resume Score"
            score={resumeScore}
            color="bg-sky-500"
            isDemo
          />
          <PillarProgress
            icon={<FolderGit2 className="w-3.5 h-3.5 text-emerald-400" />}
            label="Project Blueprints"
            score={projectsScore}
            color="bg-emerald-500"
            isDemo
          />
          <PillarProgress
            icon={<Mic className="w-3.5 h-3.5 text-amber-400" />}
            label="Interview Readiness"
            score={interviewScore}
            color="bg-amber-500"
            isDemo
          />
        </div>
      </div>

      {/* Interactive Footer Action */}
      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs relative z-10">
        <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Calibrated against tech market benchmarks</span>
        </span>

        <button
          onClick={handleDiagnosticClick}
          className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
        >
          <span>Diagnostic</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function PillarProgress({ icon, label, score, color, isDemo = false }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-slate-300 font-medium">
          {icon}
          <span>{label}</span>
          {isDemo && <span className="text-[9px] text-slate-500 font-mono">(Demo)</span>}
        </div>
        <span className="font-bold text-white text-xs">{score}%</span>
      </div>
      <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full ${color} rounded-full`}
        />
      </div>
    </div>
  );
}
