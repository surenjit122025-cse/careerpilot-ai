import { useState } from 'react';
import Logo from '../components/common/Logo';
import UserAvatar from '../components/common/UserAvatar';
import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowUpRight, LogOut, User, Building, ShieldCheck, Sun, Moon, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const CURRENT_YEAR = new Date().getFullYear();

export default function RootLayout() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const userRole = (user?.role || '').toUpperCase();

  // Navigation sets by role
  const guestNav = [
    { label: 'Overview', to: '/' },
    { label: 'Explore Careers', to: '/catalog/careers' },
    { label: 'Skills Catalog', to: '/catalog/skills' },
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
            <Logo className="h-7 sm:h-8 w-auto hover:opacity-90 transition-opacity" />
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
          <div className="flex items-center space-x-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl text-slate-400 hover:text-indigo-400 hover:bg-slate-900 border border-slate-800/80 transition cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
            </button>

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
                  ) : user?.avatarUrl || user?.profile?.avatar_url ? (
                    <UserAvatar
                      src={user?.avatarUrl || user?.profile?.avatar_url}
                      name={user?.fullName}
                      email={user?.email}
                      size="xs"
                    />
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
                  className="hidden sm:flex px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition items-center gap-1"
                >
                  Get Started
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}

            {/* Mobile Nav Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800/80 transition cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-800/80 bg-slate-950/95 backdrop-blur-md px-4 py-3 space-y-1.5">
            {activeNav.map((item) => (
              <NavLink
                key={`mobile-${item.to}`}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {!user && (
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="sm:hidden mt-2 flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                <span>Get Started Free</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Real-World Structured Footer */}
      <footer className="border-t border-slate-800 bg-slate-900/70 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-slate-800/80">
            {/* Brand Summary */}
            <div className="lg:col-span-5 space-y-3">
              <Link to="/" className="inline-flex items-center">
                <Logo className="h-7 w-auto" />
              </Link>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                Career intelligence workspace for resume optimization, adaptive skill verification,
                structured learning roadmaps, mock interviews, and semantic job matching.
              </p>
            </div>

            {/* Platform Links */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                Platform
              </h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/careers" className="hover:text-indigo-400 transition-colors">
                    Explore Careers
                  </Link>
                </li>
                <li>
                  <Link to="/skills" className="hover:text-indigo-400 transition-colors">
                    Skill Gap Analysis
                  </Link>
                </li>
                <li>
                  <Link to="/assessments" className="hover:text-indigo-400 transition-colors">
                    Skill Assessments
                  </Link>
                </li>
                <li>
                  <Link to="/roadmap" className="hover:text-indigo-400 transition-colors">
                    Learning Roadmaps
                  </Link>
                </li>
              </ul>
            </div>

            {/* Tools Links */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                Career Tools
              </h3>
              <ul className="space-y-2">
                <li>
                  <Link to="/resume" className="hover:text-indigo-400 transition-colors">
                    Resume Analysis
                  </Link>
                </li>
                <li>
                  <Link to="/resume-builder" className="hover:text-indigo-400 transition-colors">
                    Resume Builder
                  </Link>
                </li>
                <li>
                  <Link to="/interviews" className="hover:text-indigo-400 transition-colors">
                    Mock Interviews
                  </Link>
                </li>
                <li>
                  <Link to="/jobs" className="hover:text-indigo-400 transition-colors">
                    Matched Tech Jobs
                  </Link>
                </li>
              </ul>
            </div>

            {/* Account Links */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold text-slate-100 uppercase tracking-wider">
                Account
              </h3>
              <ul className="space-y-2">
                {user ? (
                  <>
                    <li>
                      <Link
                        to={
                          userRole === 'RECRUITER'
                            ? '/recruiter/dashboard'
                            : userRole === 'ADMIN'
                            ? '/admin/dashboard'
                            : '/dashboard'
                        }
                        className="hover:text-indigo-400 transition-colors"
                      >
                        Dashboard
                      </Link>
                    </li>
                    <li>
                      <Link to="/profile" className="hover:text-indigo-400 transition-colors">
                        My Profile
                      </Link>
                    </li>
                    <li>
                      <Link to="/settings" className="hover:text-indigo-400 transition-colors">
                        Settings
                      </Link>
                    </li>
                    <li>
                      <Link to="/assistant" className="hover:text-indigo-400 transition-colors">
                        Career Assistant
                      </Link>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link to="/register" className="hover:text-indigo-400 transition-colors">
                        Create Account
                      </Link>
                    </li>
                    <li>
                      <Link to="/login" className="hover:text-indigo-400 transition-colors">
                        Sign In
                      </Link>
                    </li>
                    <li>
                      <Link to="/forgot-password" className="hover:text-indigo-400 transition-colors">
                        Reset Password
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </div>

          {/* Bottom Legal & Location Bar */}
          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
            <span>© {CURRENT_YEAR} CareerPilot AI. All rights reserved.</span>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/privacy" className="hover:text-indigo-400 transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-indigo-400 transition-colors">
                Terms of Service
              </Link>
              <span>Built for Software, Data &amp; AI Careers across India</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
