import { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, Info } from 'lucide-react';

const TIMEFRAME_DATA = {
  '30D': [
    { name: 'Day 1', score: 62, target: 80 },
    { name: 'Day 5', score: 65, target: 80 },
    { name: 'Day 10', score: 68, target: 80 },
    { name: 'Day 15', score: 71, target: 80 },
    { name: 'Day 20', score: 74, target: 80 },
    { name: 'Day 25', score: 77, target: 80 },
    { name: 'Today', score: 82, target: 80 },
  ],
  '60D': [
    { name: 'W1', score: 50, target: 80 },
    { name: 'W2', score: 55, target: 80 },
    { name: 'W4', score: 63, target: 80 },
    { name: 'W6', score: 72, target: 80 },
    { name: 'W8', score: 82, target: 80 },
  ],
  '90D': [
    { name: 'M1', score: 45, target: 80 },
    { name: 'M2', score: 65, target: 80 },
    { name: 'M3', score: 82, target: 80 },
  ],
  '6M': [
    { name: 'Month 1', score: 38, target: 80 },
    { name: 'Month 2', score: 48, target: 80 },
    { name: 'Month 3', score: 59, target: 80 },
    { name: 'Month 4', score: 68, target: 80 },
    { name: 'Month 5', score: 76, target: 80 },
    { name: 'Month 6', score: 82, target: 80 },
  ],
};

export default function CareerProgressChart({ currentScore = 82 }) {
  const [timeframe, setTimeframe] = useState('30D');
  const baseData = TIMEFRAME_DATA[timeframe] || TIMEFRAME_DATA['30D'];
  const data = baseData.map((pt, idx) =>
    idx === baseData.length - 1 && Number.isFinite(Number(currentScore))
      ? { ...pt, score: Math.round(Number(currentScore)) }
      : pt
  );

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
      {/* Header with Title & Timeframe Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <TrendingUp className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-white tracking-tight">Career Readiness Growth</h3>
          </div>
          <p className="text-xs text-slate-400">
            Trajectory toward industry benchmark readiness (80% goal threshold)
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl p-1">
          {['30D', '60D', '90D', '6M'].map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                timeframe === tf
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-64 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="scoreAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
            <XAxis
              dataKey="name"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '0.75rem',
                color: '#f8fafc',
                fontSize: '12px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
              }}
              formatter={(val) => [`${val}%`, 'Readiness']}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="#6366f1"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#scoreAreaGradient)"
              activeDot={{ r: 6, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Info */}
      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5 font-mono">
          <Info className="w-3.5 h-3.5 text-slate-500" />
          <span>Demo Historical Benchmark Model</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-indigo-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-indigo-500" />
            <span>Readiness Score</span>
          </span>
        </div>
      </div>
    </div>
  );
}
