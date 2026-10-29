import { useState, useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, FileText, Target, Award, Map, 
  FolderOpen, Briefcase, FileInput, Mic, Bot, 
  BarChart, User, Settings, LogOut, Sun, Moon, Menu, X
} from 'lucide-react';
import { Toaster } from 'react-hot-toast';

export default function StudentLayout() {
  const { user, logout } = useAuth();
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Resume', path: '/dashboard/resume', icon: <FileText size={20} /> },
    { name: 'Career', path: '/dashboard/career', icon: <Target size={20} /> },
    { name: 'Skills', path: '/dashboard/skills', icon: <Award size={20} /> },
    { name: 'Assessments', path: '/dashboard/assessments', icon: <Bot size={20} /> },
    { name: 'Roadmap', path: '/dashboard/roadmap', icon: <Map size={20} /> },
    { name: 'Projects', path: '/dashboard/projects', icon: <FolderOpen size={20} /> },
    { name: 'Jobs', path: '/dashboard/jobs', icon: <Briefcase size={20} /> },
    { name: 'Applications', path: '/dashboard/applications', icon: <FileInput size={20} /> },
    { name: 'Interviews', path: '/dashboard/interviews', icon: <Mic size={20} /> },
    { name: 'AI Assistant', path: '/dashboard/assistant', icon: <Bot size={20} /> },
    { name: 'Analytics', path: '/dashboard/analytics', icon: <BarChart size={20} /> },
    { name: 'Profile', path: '/dashboard/profile', icon: <User size={20} /> },
    { name: 'Settings', path: '/dashboard/settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className={`min-h-screen flex ${darkMode ? 'dark bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <Toaster position="top-right" />
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static top-0 left-0 z-50 w-64 h-full bg-white dark:bg-gray-800 border-r dark:border-gray-700 transition-transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400">CareerPilot AI</h1>
          <button className="lg:hidden" onClick={() => setSidebarOpen(false)}>
            <X size={24} className="text-gray-500" />
          </button>
        </div>
        
        <nav className="mt-2 px-4 space-y-1 h-[calc(100vh-160px)] overflow-y-auto custom-scrollbar">
          {links.map((link) => (
            <NavLink
              key={link.name}
              to={link.path}
              end={link.path === '/dashboard'}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive 
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 font-semibold' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                }`
              }
              onClick={() => setSidebarOpen(false)}
            >
              {link.icon}
              <span>{link.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t dark:border-gray-700 bg-white dark:bg-gray-800">
          <button onClick={logout} className="flex items-center gap-3 px-4 py-2 w-full text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen w-full overflow-hidden">
        <header className="h-16 flex items-center justify-between px-6 bg-white dark:bg-gray-800 border-b dark:border-gray-700 sticky top-0 z-30">
          <button className="lg:hidden p-2 -ml-2 text-gray-600 dark:text-gray-300" onClick={() => setSidebarOpen(true)}>
            <Menu size={24} />
          </button>
          
          <div className="flex-1" />

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setDarkMode(!darkMode)} 
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                {user?.email?.[0].toUpperCase() || 'U'}
              </div>
              <span className="hidden sm:block font-medium text-gray-700 dark:text-gray-200">
                {user?.email || 'User'}
              </span>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-gray-900">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
