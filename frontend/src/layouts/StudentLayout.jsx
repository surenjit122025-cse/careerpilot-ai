import Logo from '../components/common/Logo';
import UserAvatar from '../components/common/UserAvatar';
import { useState, useEffect, useCallback, useRef } from 'react';
import { NavLink, Outlet, useLocation, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LayoutDashboard,
  FileText,
  PenTool,
  Compass,
  Zap,
  Map,
  ClipboardCheck,
  FolderKanban,
  Briefcase,
  Layers,
  Mic,
  Bot,
  BarChart3,
  UserCircle,
  Settings,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Sparkles,
  Bell,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { notificationService } from '../services/notificationService';
import { useWebSocket } from '../context/WebSocketContext';

const SIDEBAR_LINKS = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
    badgeClass: 'bg-blue-500/15 border-blue-500/35 text-blue-600 dark:text-blue-400',
    activeIconColor: 'text-blue-600',
  },
  {
    name: 'Notifications',
    path: '/notifications',
    icon: Bell,
    badgeClass: 'bg-amber-500/15 border-amber-500/35 text-amber-600 dark:text-amber-400',
    activeIconColor: 'text-amber-600',
  },
  {
    name: 'Resume',
    path: '/resume',
    icon: FileText,
    badgeClass: 'bg-sky-500/15 border-sky-500/35 text-sky-600 dark:text-sky-400',
    activeIconColor: 'text-sky-600',
  },
  {
    name: 'Resume Builder',
    path: '/resume-builder',
    icon: PenTool,
    badgeClass: 'bg-violet-500/15 border-violet-500/35 text-violet-600 dark:text-violet-400',
    activeIconColor: 'text-violet-600',
  },
  {
    name: 'Career',
    path: '/careers',
    icon: Compass,
    badgeClass: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-600 dark:text-emerald-400',
    activeIconColor: 'text-emerald-600',
  },
  {
    name: 'Skills',
    path: '/skills',
    icon: Zap,
    badgeClass: 'bg-cyan-500/15 border-cyan-500/35 text-cyan-600 dark:text-cyan-400',
    activeIconColor: 'text-cyan-600',
  },
  {
    name: 'Roadmap',
    path: '/roadmap',
    icon: Map,
    badgeClass: 'bg-orange-500/15 border-orange-500/35 text-orange-600 dark:text-orange-400',
    activeIconColor: 'text-orange-600',
  },
  {
    name: 'Assessments',
    path: '/assessments',
    icon: ClipboardCheck,
    badgeClass: 'bg-teal-500/15 border-teal-500/35 text-teal-600 dark:text-teal-400',
    activeIconColor: 'text-teal-600',
  },
  {
    name: 'Projects',
    path: '/projects',
    icon: FolderKanban,
    badgeClass: 'bg-indigo-500/15 border-indigo-500/35 text-indigo-600 dark:text-indigo-400',
    activeIconColor: 'text-indigo-600',
  },
  {
    name: 'Jobs',
    path: '/jobs',
    icon: Briefcase,
    badgeClass: 'bg-purple-500/15 border-purple-500/35 text-purple-600 dark:text-purple-400',
    activeIconColor: 'text-purple-600',
  },
  {
    name: 'Applications',
    path: '/applications',
    icon: Layers,
    badgeClass: 'bg-fuchsia-500/15 border-fuchsia-500/35 text-fuchsia-600 dark:text-fuchsia-400',
    activeIconColor: 'text-fuchsia-600',
  },
  {
    name: 'Interviews',
    path: '/interviews',
    icon: Mic,
    badgeClass: 'bg-rose-500/15 border-rose-500/35 text-rose-600 dark:text-rose-400',
    activeIconColor: 'text-rose-600',
  },
  {
    name: 'AI Assistant',
    path: '/assistant',
    icon: Bot,
    badgeClass: 'bg-pink-500/15 border-pink-500/35 text-pink-600 dark:text-pink-400',
    activeIconColor: 'text-pink-600',
  },
  {
    name: 'Analytics',
    path: '/analytics',
    icon: BarChart3,
    badgeClass: 'bg-lime-500/15 border-lime-500/35 text-lime-600 dark:text-lime-400',
    activeIconColor: 'text-lime-600',
  },
  {
    name: 'Profile',
    path: '/profile',
    icon: UserCircle,
    badgeClass: 'bg-blue-500/15 border-blue-500/35 text-blue-700 dark:text-blue-300',
    activeIconColor: 'text-blue-700',
  },
  {
    name: 'Settings',
    path: '/settings',
    icon: Settings,
    badgeClass: 'bg-amber-500/15 border-amber-500/35 text-amber-700 dark:text-amber-300',
    activeIconColor: 'text-amber-700',
  },
];

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const userMenuRef = useRef(null);
  const { unreadCount: wsUnreadCount, connected: wsConnected } = useWebSocket();

  useEffect(() => {
    if (!userMenuOpen) return undefined;
    const handleOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [userMenuOpen]);

  const effectiveUnread =
    wsUnreadCount !== null && wsUnreadCount !== undefined ? wsUnreadCount : unreadCount;

  const fetchUnreadCount = useCallback(async () => {
    try {
      const data = await notificationService.getUnreadCount();
      setUnreadCount(data?.unread_count || 0);
    } catch {
      // Ignore background error
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(fetchUnreadCount, 0);
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [fetchUnreadCount, location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentRoute =
    SIDEBAR_LINKS.find((l) => l.path === location.pathname) || SIDEBAR_LINKS[0];
  const CurrentRouteIcon = currentRoute.icon;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans selection:bg-indigo-500 selection:text-white">
      {/* Toast Notification Container */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: isDark ? '#111827' : '#ffffff',
            color: isDark ? '#f9fafb' : '#0f172a',
            border: isDark ? '1px solid #1f2937' : '1px solid #e2e8f0',
            fontSize: '12px',
            boxShadow: isDark
              ? '0 16px 24px -4px rgba(0, 0, 0, 0.45)'
              : '0 4px 14px -2px rgba(15, 23, 42, 0.08)',
          },
        }}
      />

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 w-64 h-screen bg-slate-950/95 lg:bg-slate-950 border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-300 ease-in-out shrink-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top Header in Sidebar */}
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <Logo className="h-7 w-auto hover:opacity-90 transition-opacity" />
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800">
          {SIDEBAR_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            const isNotif = link.path === '/notifications';

            return (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => setSidebarOpen(false)}
                className={`group flex items-center gap-3 px-2.5 py-2 rounded-xl text-xs font-semibold transition ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-300 hover:text-indigo-400 hover:bg-slate-900'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-transform duration-200 ${
                    isActive
                      ? `bg-white/95 border-white shadow-sm ${link.activeIconColor}`
                      : `${link.badgeClass} group-hover:scale-105`
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span className="flex-1 truncate">{link.name}</span>
                {isNotif && effectiveUnread > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-indigo-500 text-[10px] font-bold text-white shadow-sm">
                    {effectiveUnread > 9 ? '9+' : effectiveUnread}
                  </span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-indigo-200 shrink-0" />}
              </NavLink>
            );
          })}
        </nav>

        {/* User Profile & Logout Dock at Bottom */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950 space-y-2">
          <Link
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 p-2 rounded-xl bg-slate-900/60 hover:bg-slate-900 border border-slate-800 transition group"
          >
            <UserAvatar
              src={user?.avatarUrl || user?.profile?.avatar_url}
              name={user?.fullName}
              email={user?.email}
              size="sm"
            />
            <div className="flex-1 min-w-0">
              <span className="text-xs font-semibold text-white block truncate group-hover:text-indigo-300 transition">
                {user?.fullName || user?.email?.split('@')[0]}
              </span>
              <span className="text-[10px] text-slate-500 block truncate font-mono">
                {user?.email}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 rounded-xl transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main View Area */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0 overflow-y-auto">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Current Section Icon Logo + Title */}
            <div className="flex items-center gap-2.5">
              <span
                className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${currentRoute.badgeClass}`}
              >
                <CurrentRouteIcon className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-bold text-white tracking-tight">{currentRoute.name}</h2>
            </div>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3">
            {/* Notification Bell Badge Button with Real-Time WebSocket Dot */}
            <Link
              to="/notifications"
              title={wsConnected ? 'Notification Center (Real-Time Live)' : 'Notification Center'}
              className="relative p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition group flex items-center justify-center"
            >
              <Bell className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition" />
              {wsConnected && (
                <span
                  className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500"
                  title="WebSocket Live Connected"
                />
              )}
              {effectiveUnread > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white shadow-sm shadow-indigo-500 animate-pulse">
                  {effectiveUnread > 9 ? '9+' : effectiveUnread}
                </span>
              )}
            </Link>

            <Link
              to="/onboarding"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-medium transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>Onboarding Wizard</span>
            </Link>

            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-400" />
              )}
            </button>

            {/* Professional User Account Dropdown */}
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 hover:bg-slate-900 px-2.5 py-1.5 text-xs transition cursor-pointer"
              >
                <UserAvatar
                  src={user?.avatarUrl || user?.profile?.avatar_url}
                  name={user?.fullName}
                  email={user?.email}
                  size="xs"
                />
                <span className="hidden sm:inline font-semibold text-slate-200 max-w-[120px] truncate">
                  {user?.fullName || user?.email?.split('@')[0] || 'Account'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    userMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-slate-900 shadow-xl shadow-slate-900/15 dark:shadow-black/50 overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center gap-2.5">
                    <UserAvatar
                      src={user?.avatarUrl || user?.profile?.avatar_url}
                      name={user?.fullName}
                      email={user?.email}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {user?.fullName || user?.email?.split('@')[0]}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono mt-0.5">
                        {user?.email}
                      </p>
                    </div>
                  </div>

                  <div className="p-1.5 space-y-0.5">
                    <Link
                      to="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                    >
                      <UserCircle className="w-4 h-4 text-blue-500" />
                      <span>My Profile</span>
                    </Link>
                    <Link
                      to="/analytics"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                    >
                      <BarChart3 className="w-4 h-4 text-emerald-500" />
                      <span>Career Analytics</span>
                    </Link>
                    <Link
                      to="/onboarding"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                    >
                      <Sparkles className="w-4 h-4 text-indigo-500" />
                      <span>Career Preferences</span>
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
                    >
                      <Settings className="w-4 h-4 text-amber-500" />
                      <span>Account Settings</span>
                    </Link>
                  </div>

                  <div className="p-1.5 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content Outlet */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
