import { api } from '../services/api';

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const data = await api.get('/admin/dashboard');
        setAnalytics(data);
      } catch (error) {
        console.error('Failed to fetch admin analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-600 dark:text-slate-400">Loading cohort analytics...</p>
      </div>
    );
  }

  const skillHeatmap = analytics?.skillHeatmap || [];

  const getColorIntensity = (val: number) => {
    if (val === 0) return 'bg-slate-100 dark:bg-slate-800 text-slate-400';
    if (val < 15) return 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400';
    if (val < 40) return 'bg-primary-300 dark:bg-primary-700/50 text-primary-800 dark:text-primary-100';
    if (val < 60) return 'bg-primary-500 text-white';
    return 'bg-primary-700 text-white';
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 rounded text-xs font-bold uppercase tracking-wide flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              University Admin
            </span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            Cohort Analytics
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Class of 2026 - Computer Science</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search students..." 
              className="pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none w-64"
            />
          </div>
          <button className="p-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <Filter className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </button>
        </div>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Students', value: analytics?.totalStudents || '0', icon: Users, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
          { label: 'Avg Readiness', value: `${analytics?.avgReadiness || 0}%`, icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' },
          { label: 'Placed/Interning', value: Math.floor((analytics?.totalStudents || 0) * 0.4), icon: Briefcase, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
          { label: 'Top Skill', value: analytics?.topSkill || 'N/A', icon: Award, color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/30' },
        ].map((kpi, i) => (
          <div key={i} className="glass-card p-6 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${kpi.bg} ${kpi.color}`}>
              <kpi.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{kpi.label}</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{kpi.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Heatmap Section */}
        <div className="lg:col-span-2 glass-card p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Cohort Skill Heatmap</h2>
            <select className="bg-transparent border border-slate-300 dark:border-slate-600 text-sm rounded-lg px-2 py-1 outline-none text-slate-700 dark:text-slate-300">
              <option>All Engineering</option>
              <option>AI/ML Track</option>
              <option>Web Dev Track</option>
            </select>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="p-3 font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">Skill Domain</th>
                  <th className="p-3 font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 text-center">Beginner (1-20)</th>
                  <th className="p-3 font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 text-center">Novice (21-40)</th>
                  <th className="p-3 font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 text-center">Intermediate (41-60)</th>
                  <th className="p-3 font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 text-center">Advanced (61-80)</th>
                  <th className="p-3 font-medium text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700 text-center">Expert (81-100)</th>
                </tr>
              </thead>
              <tbody>
                {skillHeatmap.map((row, i) => (
                  <tr key={i} className="border-b border-slate-100 dark:border-slate-800/50 last:border-0">
                    <td className="p-3 font-medium text-slate-900 dark:text-white">{row.skill}</td>
                    {row.counts.map((val, j) => (
                      <td key={j} className="p-2 text-center">
                        <div className={`w-full py-2 rounded font-bold text-sm ${getColorIntensity(val)} transition-all hover:scale-105 cursor-pointer`} title={`${val} students`}>
                          {val}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Student Watchlist */}
        <div className="glass-card p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Top Performers</h2>
          <div className="space-y-4">
            {(analytics?.topPerformers || []).map((student: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{student.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{student.role}</p>
                  </div>
                </div>
                <div className="font-bold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-2 py-1 rounded">
                  {student.score}
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-6 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            View All Students
          </button>
        </div>
      </div>
    </div>
  );
}
