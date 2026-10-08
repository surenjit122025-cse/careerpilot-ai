import { useState, useEffect } from 'react';
import { Map, ChevronDown, Rocket } from 'lucide-react';
import { api } from '../services/api';

export default function RoadmapPage() {
  const [loading, setLoading] = useState(true);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [expandedWeek, setExpandedWeek] = useState<number | null>(1);

  const generateRoadmap = async () => {
    setLoading(true);
    try {
      const data = await api.post('/ai/roadmap', { targetRole: 'AI/ML Engineer' });
      setRoadmap(data);
    } catch (error) {
      console.error('Failed to generate roadmap', error);
      // Fallback data in case of mock failure
      setRoadmap({
        roadmapTitle: "12 Week AI/ML Engineer Fast-Track",
        weeks: [
          { week: 1, title: 'Python & Math Foundations', focus: 'NumPy, Pandas, Linear Algebra', tasks: ['Complete Linear Algebra crash course', 'Solve 5 array manipulation problems', 'Build a simple CSV analyzer'] },
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateRoadmap();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-600 dark:text-slate-400">AI is generating your personalized career roadmap...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Map className="w-8 h-8 text-primary-600 dark:text-primary-400" />
            Your Learning Roadmap
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Personalized plan based on your current skills and target role.</p>
        </div>
        <button onClick={generateRoadmap} className="btn-primary flex items-center gap-2">
          <Rocket className="w-4 h-4" />
          Regenerate Roadmap
        </button>
      </header>

      <div className="glass-card p-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 border-b border-slate-200 dark:border-slate-700 pb-4">
          {roadmap.roadmapTitle}
        </h2>

        <div className="space-y-4">
          {roadmap.weeks.map((w: any) => (
            <div key={w.week} className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-800/50">
              <button 
                onClick={() => setExpandedWeek(expandedWeek === w.week ? null : w.week)}
                className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <div className="flex items-center gap-4">
                  <span className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 flex items-center justify-center font-bold text-sm">
                    {w.week}
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-lg">Week {w.week}: {w.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Focus: {w.focus}</p>
                  </div>
                </div>
                <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${expandedWeek === w.week ? 'rotate-180' : ''}`} />
              </button>
              
              {expandedWeek === w.week && (
                <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-700/50">
                  <div className="mt-4 space-y-3 pl-12">
                    {w.tasks.map((task: string, i: number) => (
                      <label key={i} className="flex items-start gap-3 cursor-pointer group">
                        <input type="checkbox" className="mt-1 w-4 h-4 text-primary-600 rounded border-slate-300 focus:ring-primary-500" />
                        <span className="text-slate-700 dark:text-slate-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                          {task}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
