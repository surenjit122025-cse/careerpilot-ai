import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Briefcase, FileText, Target, Bot } from 'lucide-react';
import { Link } from 'react-router-dom';

const features = [
  { icon: FileText,  label: 'Resume Analysis',        desc: 'AI-powered resume parsing and ATS scoring.',           color: 'text-indigo-400',  bg: 'bg-indigo-500/10'  },
  { icon: Target,    label: 'Skill Gap Engine',        desc: 'Identify gaps between your skills and target roles.',  color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { icon: Briefcase, label: 'Smart Job Matching',      desc: 'Semantic matching across thousands of live jobs.',     color: 'text-purple-400',  bg: 'bg-purple-500/10'  },
  { icon: Bot,       label: 'AI Career Assistant',     desc: 'Your personal AI mentor for every career question.',  color: 'text-pink-400',    bg: 'bg-pink-500/10'    },
];

export default function HomePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">

      {/* Hero */}
      <section className="text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium"
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI-Powered Career Navigation
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight"
        >
          CareerPilot AI
          <br />
          <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
            Your Personal Career OS
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-slate-400 max-w-2xl mx-auto text-sm sm:text-base leading-relaxed"
        >
          Accelerate your career with intelligent resume analysis, automated skill gap discovery,
          personalized learning roadmaps, and adaptive mock interviews — all in one place.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-wrap justify-center gap-4 pt-2"
        >
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-colors shadow-lg shadow-indigo-500/20"
          >
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm border border-slate-700 hover:border-slate-600 transition-colors"
          >
            Sign In
          </Link>
        </motion.div>
      </section>

      {/* Feature Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {features.map((f, idx) => (
          <motion.div
            key={f.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 * idx }}
            className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 flex items-start gap-4 hover:border-slate-700 transition-colors"
          >
            <div className={`w-10 h-10 rounded-xl ${f.bg} flex items-center justify-center shrink-0`}>
              <f.icon className={`w-5 h-5 ${f.color}`} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-sm mb-1">{f.label}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          </motion.div>
        ))}
      </section>

    </div>
  );
}
