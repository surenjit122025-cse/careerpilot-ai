import { useState, useEffect } from 'react';
import { Activity, BookOpen, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const [twinData, setTwinData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await api.get('/career/twin');
        setTwinData(data.twin);
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  const score = twinData?.readiness || 82;
  const metrics = twinData?.metrics || {
    skills: 84, projects: 79, resume: 86, github: 81, interview: 76, communication: 83
  };

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Good morning, {user?.firstName || 'Student'} 👋</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Here is your daily career intelligence briefing.</p>
      </header>

      {/* Top section: Score & AI Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex flex-col items-center justify-center col-span-1">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">Career Readiness Score</h2>
          <div className="relative w-40 h-40 flex items-center justify-center">
            {/* Simple circular progress visualization placeholder */}
            <div className="absolute inset-0 rounded-full border-8 border-slate-100 dark:border-slate-800"></div>
            <div className="absolute inset-0 rounded-full border-8 border-primary-500 border-t-transparent rotate-45"></div>
            <div className="text-center">
              <span className="text-4xl font-bold text-slate-900 dark:text-white">{score}</span>
              <span className="text-slate-500 block text-sm">/100</span>
            </div>
          </div>
          <p className="mt-4 text-green-600 dark:text-green-400 font-medium text-sm px-3 py-1 bg-green-50 dark:bg-green-900/20 rounded-full">
            Strong Progress
          </p>
        </div>

        <div className="glass-card p-6 col-span-1 lg:col-span-2 flex flex-col">
          <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">AI Recommendation</h2>
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-5 flex-1 border border-slate-100 dark:border-slate-700">
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              "Your recent mock interviews show strong Python fundamentals, but your system design and ML deployment skills need improvement. I recommend starting the <span className="font-semibold text-primary-600 dark:text-primary-400">7-Day ML Deployment Sprint</span>."
            </p>
            <div className="mt-6 flex gap-3">
              <button className="btn-primary">View Recommended Plan</button>
              <button className="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-slate-700 dark:text-slate-300 font-medium">
                Ask Mentor
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category Scores */}
      <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-10 mb-4">Career Twin Metrics</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { name: 'Skills', score: metrics.skills },
          { name: 'Projects', score: metrics.projects },
          { name: 'Resume', score: metrics.resume },
          { name: 'GitHub', score: metrics.github },
          { name: 'Interview', score: metrics.interview },
          { name: 'Comm.', score: metrics.communication },
        ].map(stat => (
          <div key={stat.name} className="glass-card p-4 text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-2 font-medium">{stat.name}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stat.score}%</p>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
              <div className="bg-primary-500 h-full rounded-full" style={{ width: `${stat.score}%` }}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Today's Tasks */}
      <div className="mt-10">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Today's Career Tasks</h3>
        <div className="grid gap-3">
          {[
            { title: 'Complete Transformer fundamentals', type: 'Learn', icon: BookOpen, time: '45 min' },
            { title: 'Solve 3 Python problem on LeetCode', type: 'Practice', icon: Activity, time: '60 min' },
            { title: 'Improve AI Resume Generator README', type: 'Build', icon: CheckCircle, time: '30 min' },
            { title: 'Complete mock technical interview', type: 'Interview', icon: Clock, time: '45 min' },
          ].map((task, i) => (
            <div key={i} className="glass-card p-4 flex items-center gap-4 hover:border-primary-300 dark:hover:border-primary-700 transition-colors cursor-pointer group">
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                <task.icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{task.title}</h4>
                <div className="flex items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-medium">{task.type}</span>
                  <span>• {task.time}</span>
                </div>
              </div>
              <button className="w-6 h-6 rounded border border-slate-300 dark:border-slate-600 flex items-center justify-center text-transparent hover:border-primary-500 hover:text-primary-500 transition-colors">
                <CheckCircle className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
