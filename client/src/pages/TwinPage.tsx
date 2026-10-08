import { useState, useEffect } from 'react';
import { User, Activity, Code, Target, Video, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function TwinPage() {
  const { user } = useAuth();
  const [twinData, setTwinData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTwin = async () => {
      try {
        const data = await api.get('/career/twin');
        setTwinData(data.twin);
      } catch (error) {
        console.error('Failed to fetch twin data', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTwin();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  const score = twinData?.readiness || 82;
  const metricsData = twinData?.metrics || {
    skills: 84, projects: 79, resume: 86, github: 81, interview: 76, communication: 83
  };

  const metrics = [
    { name: 'Technical Skills', score: metricsData.skills, icon: Code, color: 'text-blue-500' },
    { name: 'Projects', score: metricsData.projects, icon: Activity, color: 'text-green-500' },
    { name: 'Communication', score: metricsData.communication, icon: MessageSquare, color: 'text-purple-500' },
    { name: 'Problem Solving', score: metricsData.resume, icon: Target, color: 'text-red-500' },
    { name: 'Interview', score: metricsData.interview, icon: Video, color: 'text-yellow-500' },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">AI Career Twin</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">A continuously updated digital representation of your career readiness.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Core Visualization */}
        <div className="lg:col-span-1 glass-card p-8 flex flex-col items-center justify-center text-center">
          <div className="w-32 h-32 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mb-6">
            <User className="w-16 h-16 text-primary-600 dark:text-primary-400" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{user?.firstName || 'Demo'} {user?.lastName || 'Student'}</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Target: {twinData?.targetRole || 'AI/ML Engineer'}</p>
          
          <div className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-4">
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Overall Readiness</p>
            <div className="flex items-end justify-center gap-2">
              <span className="text-5xl font-extrabold text-slate-900 dark:text-white">{score}</span>
              <span className="text-xl text-slate-400 mb-1">%</span>
            </div>
          </div>
        </div>

        {/* Detailed Metrics */}
        <div className="lg:col-span-2 glass-card p-8">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Career Profile Breakdown</h3>
          <div className="space-y-6">
            {metrics.map((metric) => (
              <div key={metric.name} className="flex items-center gap-4">
                <div className={`p-3 rounded-lg bg-slate-50 dark:bg-slate-800 ${metric.color}`}>
                  <metric.icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-slate-900 dark:text-white">{metric.name}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{metric.score}</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div className="bg-primary-500 h-full rounded-full transition-all duration-1000" style={{ width: `${metric.score}%` }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
