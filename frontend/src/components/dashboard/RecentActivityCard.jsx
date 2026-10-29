import { Award, User, CheckCircle2, Bot, Clock, History } from 'lucide-react';

const ICON_MAP = {
  Award: <Award className="w-4 h-4 text-purple-400" />,
  User: <User className="w-4 h-4 text-indigo-400" />,
  CheckCircle2: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
  Bot: <Bot className="w-4 h-4 text-sky-400" />,
};

export default function RecentActivityCard({ activities = [] }) {
  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <History className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Recent Activity</h3>
            <p className="text-xs text-slate-400">Chronological history of platform milestones</p>
          </div>
        </div>
      </div>

      {/* Activity Timeline List */}
      {activities.length === 0 ? (
        <div className="p-6 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl space-y-1">
          <Clock className="w-5 h-5 mx-auto text-slate-600" />
          <p className="text-xs font-medium text-slate-400">No activity logged yet.</p>
          <p className="text-[11px] text-slate-500">Activities will appear here as you take assessments and update skills.</p>
        </div>
      ) : (
        <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-800">
          {activities.map((item) => (
            <div key={item.id} className="relative flex items-start gap-3 pl-1">
              <div className="relative z-10 w-7 h-7 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center shadow-sm shrink-0">
                {ICON_MAP[item.icon] || <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />}
              </div>
              <div className="flex-1 space-y-0.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-slate-200">{item.title}</h4>
                  <span className="text-[10px] text-slate-500">{item.time}</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
