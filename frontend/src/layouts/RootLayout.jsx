import { Outlet, Link, NavLink } from 'react-router-dom';
import { Compass, Sparkles, Terminal, Activity, Layers, ArrowUpRight } from 'lucide-react';
import { APP_NAME, APP_TAGLINE } from '../utils/constants';

export default function RootLayout() {
  const navItems = [
    { label: 'Overview', to: '/' },
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Resume', to: '/resume' },
    { label: 'Careers', to: '/careers' },
    { label: 'Skills', to: '/skills' },
    { label: 'Roadmap', to: '/roadmap' },
    { label: 'Jobs', to: '/jobs' },
    { label: 'Mock Interview', to: '/interviews' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Notification / Phase Banner */}
      <div className="bg-gradient-to-r from-indigo-900/60 via-purple-900/50 to-slate-900/60 border-b border-indigo-500/20 px-4 py-2 text-xs flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            Phase 1 Active
          </span>
          <span className="text-slate-300">Monorepo & Multi-Tier Foundation Initialized</span>
        </div>
        <div className="hidden sm:flex items-center space-x-4 text-slate-400 text-[11px]">
          <span>Node.js Express (5000)</span>
          <span>•</span>
          <span>FastAPI ML (8000)</span>
          <span>•</span>
          <span>PostgreSQL (5432)</span>
        </div>
      </div>

      {/* Primary Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold tracking-tight text-white flex items-center gap-1.5 text-base sm:text-lg">
                {APP_NAME}
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              </div>
              <div className="text-[11px] text-slate-400 hidden sm:block -mt-1 font-mono">
                {APP_TAGLINE}
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2 text-sm">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center space-x-3">
            <Link
              to="/login"
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 transition"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition flex items-center gap-1"
            >
              Get Started
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Outlet */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>CareerPilot AI Architecture Blueprint & Foundation</span>
          </div>
          <div>
            Built with React, Vite, Express, FastAPI, and PostgreSQL
          </div>
        </div>
      </footer>
    </div>
  );
}
