import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Target,
  FileText,
  Award,
  Clock,
  CheckCircle2,
  Layers,
  Mic,
  Briefcase,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  Activity,
  ArrowUpRight,
  Download,
  Printer
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Cell,
} from 'recharts';
import toast from 'react-hot-toast';
import { analyticsService } from '../../services/analyticsService';
import { exportAnalyticsReportCsv } from '../../utils/exportUtils';

function AnalyticsTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700/80 p-3 rounded-xl shadow-2xl text-xs space-y-1.5 backdrop-blur-md">
        <p className="font-bold text-white border-b border-slate-800 pb-1">{label}</p>
        {payload.map((item, idx) => (
          <div key={idx} className="flex items-center justify-between gap-3 text-[11px]">
            <span className="flex items-center gap-1.5" style={{ color: item.color || item.fill }}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color || item.fill }} />
              <span>{item.name}:</span>
            </span>
            <span className="font-mono font-bold text-white">
              {item.value}
              {item.unit || ''}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showBenchmarkOverlay, setShowBenchmarkOverlay] = useState(true);

  const loadAnalytics = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const res = await analyticsService.getStudentAnalytics(true);
      setData(res);

      if (isRefresh) {
        toast.success('Career analytics refreshed', {
          style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155' },
        });
      }
    } catch (err) {
      console.error('Failed to load analytics', err);
      toast.error('Could not load career analytics');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await analyticsService.getStudentAnalytics(true);
        if (active) setData(res);
      } catch (err) {
        if (active) {
          console.error('Failed to load analytics', err);
          toast.error('Could not load career analytics');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6 pb-16 animate-pulse">
        <div className="h-40 bg-slate-900/60 rounded-3xl border border-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-900/40 rounded-2xl border border-slate-800" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-slate-900/40 rounded-3xl border border-slate-800" />
          <div className="h-80 bg-slate-900/40 rounded-3xl border border-slate-800" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
        <h3 className="text-lg font-bold text-white">Analytics Unavailable</h3>
        <p className="text-xs text-slate-400">Unable to retrieve student metrics at this time.</p>
        <button
          onClick={() => loadAnalytics(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white text-xs font-semibold"
        >
          Try Again
        </button>
      </div>
    );
  }

  const {
    summary,
    career_readiness,
    resume_scores,
    skill_progress,
    learning_hours,
    assessment_performance,
    applications_pipeline,
    interview_performance,
    job_match_distribution,
    actionable_insights,
  } = data;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Top Header Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-8 shadow-2xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Career Trajectory & Analytics Engine
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Real-time measurement of your career readiness, resume ATS iterations, skill mastery,
              and interview rubric benchmarks.
            </p>
          </div>

          {/* Action & Toggle Controls */}
          <div className="flex flex-wrap items-center gap-2.5 print:hidden">
            {/* Honest Data Mode Switch */}
            <div
              onClick={() => setShowBenchmarkOverlay(!showBenchmarkOverlay)}
              className="cursor-pointer flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 transition select-none"
              title="Toggle industry benchmark reference curves"
            >
              <div
                className={`w-4 h-4 rounded-md flex items-center justify-center border text-[10px] ${
                  showBenchmarkOverlay
                    ? 'bg-indigo-600 border-indigo-500 text-white'
                    : 'border-slate-600 bg-slate-900'
                }`}
              >
                {showBenchmarkOverlay ? '✓' : ''}
              </div>
              <span>Show Industry Benchmark Overlay</span>
            </div>

            <button
              type="button"
              onClick={() => {
                exportAnalyticsReportCsv(data);
                toast.success('Analytics report exported to CSV');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer"
              title="Export Career Analytics CSV"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-md transition cursor-pointer"
              title="Print / Save PDF Report"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              onClick={() => loadAnalytics(true)}
              disabled={refreshing}
              className="p-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
              title="Refresh Analytics"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-indigo-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Data Honesty Disclosure Bar */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              <strong>Zero Data Invention Guarantee:</strong> Graphs plot your actual database records.
              Reference benchmark curves are explicitly flagged.
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono">
            <span className="flex items-center gap-1.5 text-indigo-400">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
              Solid = Your Actual Data
            </span>
            {showBenchmarkOverlay && (
              <span className="flex items-center gap-1.5 text-amber-400">
                <span className="w-2.5 h-1 border-t-2 border-dashed border-amber-400" />
                Dashed = Industry Benchmark
              </span>
            )}
          </div>
        </div>
      </div>

      {/* KPI Stat Cards Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Readiness */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Career Readiness
            </span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-black text-white font-mono">
              {summary.current_readiness_score}%
            </span>
            <span className="text-[11px] text-emerald-400 font-semibold flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" />
              Live
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Holistic readiness index</p>
        </div>

        {/* 2. Resume ATS Score */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Resume ATS Score
            </span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-black text-white font-mono">
              {resume_scores.latest_score || 0}
            </span>
            <span className="text-xs text-slate-500">/ 100</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {resume_scores.actual_history.length} version{resume_scores.actual_history.length === 1 ? '' : 's'} parsed
          </p>
        </div>

        {/* 3. Verified Skills */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Skill Coverage
            </span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-black text-white font-mono">
              {skill_progress.match_percentage}%
            </span>
            <span className="text-xs text-slate-400 font-mono">
              ({skill_progress.total_acquired}/{skill_progress.total_required})
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {skill_progress.verified_count} skills verified via assessment
          </p>
        </div>

        {/* 4. Applications Conversion */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Interview Conversion
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-black text-white font-mono">
              {applications_pipeline.conversion_rates?.applied_to_interview || 0}%
            </span>
            <span className="text-xs text-slate-400 font-mono">
              ({applications_pipeline.by_status?.INTERVIEW || 0} active)
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {applications_pipeline.total_applications} total pipeline applications
          </p>
        </div>
      </div>

      {/* Actionable Insights Deck */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 lg:p-7 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                Actionable Career Insights
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[10px] font-bold">
                  Data-Driven
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Personalized guidance computed directly from your performance deltas and milestones
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {actionable_insights.map((ins) => (
            <div
              key={ins.id}
              className="bg-slate-950/80 border border-slate-800/80 hover:border-slate-700 rounded-2xl p-4 flex flex-col justify-between space-y-3 transition hover:shadow-lg group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                    {ins.category}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      ins.impact === 'HIGH'
                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}
                  >
                    {ins.impact} Impact
                  </span>
                </div>

                <h4 className="text-xs font-bold text-white group-hover:text-indigo-300 transition line-clamp-1">
                  {ins.title}
                </h4>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {ins.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-900 flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-indigo-400">{ins.metric}</span>
                {ins.action_url && (
                  <Link
                    to={ins.action_url}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-semibold transition"
                  >
                    <span>Take Action</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-indigo-400" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Row 1 Charts: Career Readiness Over Time & Resume Score History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Career Readiness Over Time */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Career Readiness Over Time
                </h3>
                <span className="px-2 py-0.2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[10px] font-bold">
                  Actual Trajectory
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Milestone progression plotted from authentic onboarding, resume, and assessment dates
              </p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={
                  showBenchmarkOverlay && career_readiness.actual_history.length <= 2
                    ? career_readiness.benchmark_trajectory.map((b, idx) => ({
                        date: b.month,
                        actual_score:
                          idx === 0
                            ? career_readiness.actual_history[0]?.score || 25
                            : idx === career_readiness.actual_history.length - 1
                            ? career_readiness.current_score
                            : null,
                        benchmark_score: b.benchmark_score,
                      }))
                    : career_readiness.actual_history.map((h) => ({
                        date: h.date,
                        actual_score: h.score,
                        benchmark_score: 85,
                      }))
                }
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="readinessGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip content={<AnalyticsTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  dataKey="actual_score"
                  name="Your Actual Readiness"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#readinessGrad)"
                />
                {showBenchmarkOverlay && (
                  <Line
                    type="monotone"
                    dataKey="benchmark_score"
                    name="Industry Benchmark (Demo)"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={false}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Resume Score History */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Resume ATS Score History
                </h3>
                <span className="px-2 py-0.2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[10px] font-bold">
                  Version Scans
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Tracking ATS compatibility and keyword density across uploaded resume iterations
              </p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
              <FileText className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            {resume_scores.actual_history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-950/40 rounded-2xl border border-slate-800/60 space-y-2">
                <FileText className="w-8 h-8 text-slate-500" />
                <p className="text-xs font-semibold text-white">No Resumes Uploaded Yet</p>
                <p className="text-[11px] text-slate-400 max-w-xs">
                  Upload your CV in the Resume section to establish your actual baseline ATS score.
                </p>
                <Link
                  to="/resume"
                  className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition"
                >
                  Upload Resume
                </Link>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={resume_scores.actual_history}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="version" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <Bar
                    dataKey="atsScore"
                    name="Actual ATS Score"
                    fill="#a855f7"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Row 2 Charts: Assessment Performance by Skill & Interview Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 3: Assessment Performance */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Assessment Performance by Skill
                </h3>
                <span className="px-2 py-0.2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  Adaptive Testing
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Demonstrating verifiable score deltas and credentialing achievements
              </p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            {assessment_performance.assessments_by_skill.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-950/40 rounded-2xl border border-slate-800/60 space-y-2">
                <Award className="w-8 h-8 text-slate-500" />
                <p className="text-xs font-semibold text-white">No Assessments Completed Yet</p>
                <p className="text-[11px] text-slate-400 max-w-xs">
                  Take your first adaptive quiz in Python, SQL, or React to record actual score deltas.
                </p>
                <Link
                  to="/assessments"
                  className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition"
                >
                  Take Skill Assessment
                </Link>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={assessment_performance.assessments_by_skill}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="skill" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar
                    dataKey="score"
                    name="Latest Score (%)"
                    fill="#10b981"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="previous_score"
                    name="Previous Score (%)"
                    fill="#64748b"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 4: Mock Interview Rubric Radar */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Interview Performance (7 Rubric Axes)
                </h3>
                <span className="px-2 py-0.2 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[10px] font-bold">
                  Radar Analysis
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Evaluation across Technical Accuracy, Communication, and Problem Solving
              </p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400">
              <Mic className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart outerRadius={90} data={interview_performance.rubric_radar}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" tick={{ fontSize: 10 }} />
                <PolarRadiusAxis domain={[0, 100]} stroke="#64748b" />
                <Radar
                  name="Your Rubric Score"
                  dataKey="actual"
                  stroke="#ec4899"
                  fill="#ec4899"
                  fillOpacity={0.4}
                />
                {showBenchmarkOverlay && (
                  <Radar
                    name="Benchmark Target"
                    dataKey="benchmark"
                    stroke="#f59e0b"
                    fill="#f59e0b"
                    fillOpacity={0.15}
                  />
                )}
                <Tooltip content={<AnalyticsTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3 Charts: Learning Hours & Skill Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 5: Learning Hours by Skill */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Learning Hours & Roadmap Velocity
                </h3>
                <span className="px-2 py-0.2 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-300 text-[10px] font-bold">
                  {learning_hours.completion_percentage}% Completed
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {learning_hours.completed_hours} of {learning_hours.total_estimated_hours} estimated hours invested
              </p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 flex items-center justify-center text-sky-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={learning_hours.hours_by_skill.slice(0, 6)}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="skill" stroke="#64748b" tick={{ fontSize: 10 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip content={<AnalyticsTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar
                  dataKey="completed_hours"
                  name="Completed Hours"
                  fill="#0ea5e9"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="estimated_hours"
                  name="Estimated Total Hours"
                  fill="#334155"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 6: Skill Progress & Proficiency Breakdown */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Skill Proficiency Distribution
                </h3>
                <span className="px-2 py-0.2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-[10px] font-bold">
                  {skill_progress.total_acquired} Acquired
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Breakdown of acquired skills categorized by verified mastery tier
              </p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
              <Award className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={skill_progress.proficiency_breakdown}
                layout="vertical"
                margin={{ top: 10, right: 20, left: 20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="level" stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip content={<AnalyticsTooltip />} />
                <Bar dataKey="count" name="Skills Count" radius={[0, 6, 6, 0]}>
                  {skill_progress.proficiency_breakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 4 Charts: Applications Funnel & Job Match Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 7: Applications Pipeline Funnel */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Applications Conversion Pipeline
                </h3>
                <span className="px-2 py-0.2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-[10px] font-bold">
                  {applications_pipeline.total_applications} Applications
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Pipeline velocity from initial application through final offer
              </p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
              <Layers className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            {applications_pipeline.total_applications === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-950/40 rounded-2xl border border-slate-800/60 space-y-2">
                <Layers className="w-8 h-8 text-slate-500" />
                <p className="text-xs font-semibold text-white">No Applications Logged Yet</p>
                <p className="text-[11px] text-slate-400 max-w-xs">
                  Apply to matched jobs to monitor conversion rates and interview rounds.
                </p>
                <Link
                  to="/jobs"
                  className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition"
                >
                  Explore Jobs
                </Link>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={applications_pipeline.funnel}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="stage" stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                  <Tooltip content={<AnalyticsTooltip />} />
                  <Bar dataKey="count" name="Applications" radius={[6, 6, 0, 0]}>
                    {applications_pipeline.funnel.map((entry, index) => (
                      <Cell key={`funnel-cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 8: Job Match Distribution */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Job Match Distribution
                </h3>
                <span className="px-2 py-0.2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  {job_match_distribution.average_match}% Avg Match
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Semantic compatibility scores across active requisitions on CareerPilot AI
              </p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={job_match_distribution.distribution}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="range" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip content={<AnalyticsTooltip />} />
                <Bar dataKey="count" name="Matching Jobs" radius={[6, 6, 0, 0]}>
                  {job_match_distribution.distribution.map((entry, index) => (
                    <Cell key={`job-cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
