import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, CheckCircle2, Target, ArrowUpRight, SlidersHorizontal } from 'lucide-react';

const GOALS_STORAGE_KEY = 'careerpilot_weekly_goals';

function readInitialGoals() {
  try {
    const raw = localStorage.getItem(GOALS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        skillsTarget: Math.max(1, Number(parsed.skillsTarget) || 5),
        interviewsTarget: Math.max(1, Number(parsed.interviewsTarget) || 2),
        applicationsTarget: Math.max(1, Number(parsed.applicationsTarget) || 4),
      };
    }
  } catch {
    // Fallback to defaults if storage unavailable
  }
  return { skillsTarget: 5, interviewsTarget: 2, applicationsTarget: 4 };
}

export default function WeeklyGoalsCard({
  skillsCount = 0,
  interviewsCount = 0,
  applicationsCount = 0,
  readinessScore = 0,
  activities = [],
}) {
  const [goals, setGoals] = useState(readInitialGoals);
  const [editing, setEditing] = useState(false);

  const activeMomentumDays = new Set(
    (activities || [])
      .map((a) => (a?.created_at || a?.timestamp || a?.date || '').toString().slice(0, 10))
      .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
  ).size;

  const updateGoal = (key, value) => {
    const numeric = Math.max(1, Math.min(30, Number(value) || 1));
    setGoals((prev) => {
      const next = { ...prev, [key]: numeric };
      try {
        localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const rows = [
    {
      key: 'skillsTarget',
      label: 'Core Skills Logged',
      current: skillsCount,
      target: goals.skillsTarget,
      to: '/assessments',
      color: 'bg-indigo-500',
    },
    {
      key: 'interviewsTarget',
      label: 'Mock Interviews',
      current: interviewsCount,
      target: goals.interviewsTarget,
      to: '/interviews',
      color: 'bg-amber-500',
    },
    {
      key: 'applicationsTarget',
      label: 'Active Applications',
      current: applicationsCount,
      target: goals.applicationsTarget,
      to: '/jobs',
      color: 'bg-emerald-500',
    },
  ];

  const completedGoals = rows.filter((r) => r.current >= r.target).length;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/25 text-amber-400">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Career Sprint &amp; Momentum</h3>
            <p className="text-[11px] text-slate-400">
              {completedGoals}/{rows.length} milestones • {activeMomentumDays} active day{activeMomentumDays === 1 ? '' : 's'} • Readiness {readinessScore}%
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEditing((prev) => !prev)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-300 transition cursor-pointer"
        >
          <SlidersHorizontal className="w-3 h-3 text-indigo-400" />
          <span>{editing ? 'Done' : 'Targets'}</span>
        </button>
      </div>

      <div className="space-y-3">
        {rows.map((item) => {
          const pct = Math.min(100, Math.round((item.current / item.target) * 100));
          const met = item.current >= item.target;
          return (
            <div key={item.key} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <Link
                  to={item.to}
                  className="font-semibold text-slate-200 hover:text-indigo-300 inline-flex items-center gap-1 transition"
                >
                  {met ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Target className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-3 h-3 text-slate-500" />
                </Link>

                <div className="flex items-center gap-2">
                  {editing ? (
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={item.target}
                      onChange={(e) => updateGoal(item.key, e.target.value)}
                      className="w-14 rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 text-right text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  ) : (
                    <span className={`font-bold ${met ? 'text-emerald-400' : 'text-slate-300'}`}>
                      {item.current} / {item.target}
                    </span>
                  )}
                </div>
              </div>

              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${met ? 'bg-emerald-500' : item.color}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
