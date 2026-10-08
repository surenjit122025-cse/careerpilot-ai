import { useState, useEffect } from 'react';
import { Terminal, GitCommit, GitPullRequest, LayoutList, Trophy, Code, Bot } from 'lucide-react';
import { api } from '../services/api';

export default function GithubPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);

  const fetchGithubStats = async () => {
    setLoading(true);
    try {
      const data = await api.get('/github/demo-student'); // Hardcoded username for now, ideally fetched from user profile
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch github stats', error);
      // Fallback
      setStats({
        username: "demo-student",
        totalCommits: 432,
        repositories: 14,
        pullRequests: 28,
        issues: 12,
        topLanguages: ["Python", "TypeScript", "JavaScript"],
        recentActivityScore: 85,
        analysis: "Your GitHub activity shows a strong consistency in Python and TypeScript. You have a healthy open-source contribution rate. To improve for an AI/ML role, try creating more repositories utilizing frameworks like PyTorch or TensorFlow."
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGithubStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="w-16 h-16 border-4 border-slate-200 border-t-slate-800 dark:border-slate-700 dark:border-t-slate-300 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-600 dark:text-slate-400">Analyzing GitHub repositories...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Terminal className="w-8 h-8 text-slate-800 dark:text-white" />
            GitHub Analysis
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Connecting your open-source footprint to your career readiness.</p>
        </div>
        <button onClick={fetchGithubStats} className="px-4 py-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-lg font-medium hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors">
          Refresh Data
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 flex items-center justify-center flex-shrink-0">
            <GitCommit className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Total Commits</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.totalCommits}</p>
          </div>
        </div>
        
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 flex items-center justify-center flex-shrink-0">
            <LayoutList className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Repositories</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.repositories}</p>
          </div>
        </div>

        <div className="glass-card p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 flex items-center justify-center flex-shrink-0">
            <GitPullRequest className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Pull Requests</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.pullRequests}</p>
          </div>
        </div>

        <div className="glass-card p-6 flex items-center gap-4 border-b-4 border-b-amber-500">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Activity Score</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{stats.recentActivityScore}<span className="text-sm font-normal text-slate-400">/100</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-card p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Bot className="w-6 h-6 text-primary-500" />
            AI Career Analysis
          </h2>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-lg mb-6">
            {stats.analysis}
          </p>
          
          <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4">Contribution Graph (Mock)</h3>
            {/* Mock GitHub Contribution Graph visual */}
            <div className="flex flex-col gap-1">
              {[...Array(5)].map((_, r) => (
                <div key={r} className="flex gap-1">
                  {[...Array(30)].map((_, c) => {
                    const opacity = Math.random() > 0.6 ? (Math.random() > 0.5 ? 'bg-green-500' : 'bg-green-300') : 'bg-slate-200 dark:bg-slate-700';
                    return <div key={c} className={`w-3 h-3 rounded-sm ${opacity}`}></div>
                  })}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-end gap-2 mt-2 text-xs text-slate-500">
              <span>Less</span>
              <div className="w-3 h-3 rounded-sm bg-slate-200 dark:bg-slate-700"></div>
              <div className="w-3 h-3 rounded-sm bg-green-300"></div>
              <div className="w-3 h-3 rounded-sm bg-green-500"></div>
              <span>More</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Code className="w-6 h-6 text-slate-800 dark:text-slate-200" />
            Top Languages
          </h2>
          <div className="space-y-4">
            {stats.topLanguages.map((lang: string, i: number) => {
              const colors = ['bg-blue-500', 'bg-yellow-500', 'bg-red-500'];
              const percentages = [65, 25, 10];
              return (
                <div key={lang}>
                  <div className="flex justify-between text-sm font-medium mb-1">
                    <span className="text-slate-700 dark:text-slate-300">{lang}</span>
                    <span className="text-slate-500">{percentages[i]}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className={`${colors[i]} h-full rounded-full`} style={{ width: `${percentages[i]}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
