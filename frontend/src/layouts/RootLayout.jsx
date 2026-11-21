import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { Compass, Sparkles, ArrowUpRight, LogOut, User, Building, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { APP_NAME, APP_TAGLINE } from '../utils/constants';

export default function RootLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const userRole = (user?.role || '').toUpperCase();

  // Navigation sets by role
  const guestNav = [
    { label: 'Overview', to: '/' },
    { label: 'Explore Careers', to: '/careers' },
    { label: 'Skills Catalog', to: '/skills' },
  ];

  const studentNav = [
    { label: 'Overview', to: '/' },
    { label: 'Dashboard', to: '/dashboard' },
    { label: 'Onboarding', to: '/onboarding' },
    { label: 'Profile', to: '/profile' },
    { label: 'Careers', to: '/careers' },
    { label: 'Skills', to: '/skills' },
    { label: 'Resume', to: '/resume' },
    { label: 'Roadmap', to: '/roadmap' },
    { label: 'Jobs', to: '/jobs' },
  ];

  const recruiterNav = [
    { label: 'Overview', to: '/' },
    { label: 'Recruiter Dashboard', to: '/recruiter/dashboard' },
    { label: 'Job Requisitions', to: '/recruiter/jobs' },
    { label: 'Candidate Search', to: '/jobs' },
  ];

  const adminNav = [
    { label: 'Overview', to: '/' },
    { label: 'Admin Dashboard', to: '/admin/dashboard' },
    { label: 'Skills Taxonomy', to: '/skills' },
    { label: 'Career Benchmark', to: '/careers' },
  ];

  const activeNav = !user
    ? guestNav
    : userRole === 'ADMIN'
    ? adminNav
    : userRole === 'RECRUITER'
    ? recruiterNav
    : studentNav;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Primary Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-3 group">
            <img
              src="/logo.png"
              alt="CareerPilot AI"
              className="h-9 w-auto max-w-[160px] rounded-lg object-contain shadow-md shadow-indigo-500/10 group-hover:scale-105 transition-transform duration-200"
            />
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

          {/* Dynamic Role Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2 text-sm">
            {activeNav.map((item) => (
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

          {/* User Auth Action Center */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <Link
                  to={userRole === 'STUDENT' ? '/profile' : '/dashboard'}
                  className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-800/80 border border-slate-800 rounded-xl px-3 py-1.5 text-xs transition"
                >
                  {userRole === 'RECRUITER' ? (
                    <Building className="w-3.5 h-3.5 text-purple-400" />
                  ) : userRole === 'ADMIN' ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-indigo-400" />
                  )}
                  <span className="text-slate-200 font-medium">
                    {user.fullName || user.email.split('@')[0]}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase font-mono font-bold">
                    {userRole}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Sign out"
                  className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-slate-800 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-5 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center">
          <span>🤖 2026 CareerPilot AI © All rights reserved</span>
        </div>
      </footer>
    </div>
  );
}
