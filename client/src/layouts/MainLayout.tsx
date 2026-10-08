import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Home, User, Target, FileText, Terminal, Briefcase, Video, BookOpen, Settings, LogOut, MessageSquare, ShieldCheck, Menu, X } from 'lucide-react';

export default function MainLayout() {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const navItems = [
    { name: 'Dashboard', icon: Home, path: '/app/dashboard' },
    { name: 'Career Twin', icon: User, path: '/app/twin' },
    { name: 'Skill Gap', icon: Target, path: '/app/skills' },
    { name: 'Roadmap', icon: BookOpen, path: '/app/roadmap' },
    { name: 'Resume', icon: FileText, path: '/app/resume' },
    { name: 'GitHub', icon: Terminal, path: '/app/github' },
    { name: 'Projects', icon: Briefcase, path: '/app/projects' },
    { name: 'Interview', icon: Video, path: '/app/interview' },
    { name: 'AI Mentor', icon: MessageSquare, path: '/app/mentor' },
    { name: 'Admin', icon: ShieldCheck, path: '/app/admin' },
  ];

  return (
    <div className="flex h-screen bg-surface dark:bg-dark-background">
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-dark-surface flex flex-col transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary-600 dark:text-primary-400">
            CareerPilot<span className="text-slate-800 dark:text-white">AI</span>
          </h1>
          <button className="md:hidden text-slate-500" onClick={() => setMobileMenuOpen(false)}>
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <Link to="/app/settings" className="flex items-center gap-3 px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200">
            <Settings className="w-5 h-5" />
            Settings
          </Link>
          <button className="flex items-center gap-3 px-4 py-2 mt-1 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 w-full text-left">
            <LogOut className="w-5 h-5" />
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative w-full">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-dark-surface">
          <h1 className="text-xl font-bold text-primary-600 dark:text-primary-400">
            CareerPilot<span className="text-slate-800 dark:text-white">AI</span>
          </h1>
          <button onClick={() => setMobileMenuOpen(true)} className="p-2 text-slate-600 dark:text-slate-300">
            <Menu className="w-6 h-6" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
