import { useState, useEffect } from 'react';
import { Target, CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react';
import { api } from '../services/api';

export default function SkillGapPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchSkillGap = async () => {
      try {
        const data = await api.get('/ai/skill-gap');
        setData(data);
      } catch (error) {
        console.error('Failed to fetch skill gap', error);
      } finally {
        setLoading(false);
      }
    };
    fetchSkillGap();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-600 dark:text-slate-400">Analyzing your skills against industry requirements...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Skill Gap Analysis</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Target Role: <span className="font-semibold">{data.targetRole}</span></p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-primary-50 dark:bg-primary-900/20 rounded-full flex items-center justify-center mb-4">
            <Target className="w-10 h-10 text-primary-600 dark:text-primary-400" />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium">Role Match</p>
          <p className="text-4xl font-extrabold text-slate-900 dark:text-white mt-2">{data.overallMatchPercentage}%</p>
        </div>
        
        <div className="glass-card p-6 md:col-span-2">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            Your Strengths
          </h3>
          <div className="flex flex-wrap gap-2">
            {data.strengths.map((s: string) => (
              <span key={s} className="px-3 py-1.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg text-sm font-medium border border-green-200 dark:border-green-800/50">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <AlertCircle className="w-6 h-6 text-amber-500" />
          Critical Skill Gaps Identified
        </h3>
        <div className="space-y-4">
          {data.missingSkills.map((skill: any, i: number) => (
            <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h4 className="font-bold text-slate-900 dark:text-white text-lg">{skill.name}</h4>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${
                    skill.importance === 'Critical' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                    skill.importance === 'High' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                    'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                  }`}>
                    {skill.importance}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">{skill.reason}</p>
              </div>
              <button className="mt-4 sm:mt-0 btn-primary text-sm whitespace-nowrap flex items-center justify-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Add to Roadmap
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
