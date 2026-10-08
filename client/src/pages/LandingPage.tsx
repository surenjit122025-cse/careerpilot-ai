import { Link } from 'react-router-dom';
import { ArrowRight, Brain, Code, FileText, Target, Video } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-background text-slate-900 dark:text-slate-100 selection:bg-primary-200 dark:selection:bg-primary-900">
      {/* Navigation */}
      <nav className="border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-dark-surface/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              CareerPilot<span className="text-slate-900 dark:text-white">AI</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white">
              Log in
            </Link>
            <Link to="/register" className="btn-primary text-sm">
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-32 px-4 text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm font-medium mb-8 border border-primary-100 dark:border-primary-800/50">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
          </span>
          Generative AI Career Operating System
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6">
          Your AI Career <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-emerald-400">
            Operating System
          </span>
        </h1>
        <p className="text-xl text-slate-600 dark:text-slate-400 mb-10 max-w-3xl mx-auto leading-relaxed">
          Know where you stand. Discover what you're missing. Build the skills employers want. Get interview ready with a personalized AI mentor.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/register" className="btn-primary text-lg px-8 py-4 w-full sm:w-auto inline-flex items-center justify-center gap-2">
            Start Your Career Journey
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="/app/dashboard" className="px-8 py-4 w-full sm:w-auto inline-flex items-center justify-center font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
            Explore Demo
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-white dark:bg-dark-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Build your career with intelligence, not guesswork.</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: 'AI Career Twin', desc: 'A continuously updated digital profile representing your skills and readiness.', icon: Brain },
              { title: 'Skill Gap Analysis', desc: 'Compare your skills against your target role requirements instantly.', icon: Target },
              { title: 'Resume Intelligence', desc: 'AI analyzes your resume for ATS compatibility and missing keywords.', icon: FileText },
              { title: 'GitHub Intelligence', desc: 'Connect your GitHub for deep code quality and activity analysis.', icon: Code },
              { title: 'AI Interview Simulator', desc: 'Adaptive real-time interviews that adjust to your performance.', icon: Video },
            ].map((f, i) => (
              <div key={i} className="glass-card p-6">
                <div className="w-12 h-12 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-lg flex items-center justify-center mb-4">
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-slate-600 dark:text-slate-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
