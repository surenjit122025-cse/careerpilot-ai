import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  FileText,
  Video,
  Trophy,
  ShieldAlert,
  TrendingUp,
  Activity,
  Layers,
  Sparkles,
  RefreshCw,
  Clock,
  ChevronRight,
  AlertTriangle,
  Download,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService';
import { SkeletonStats } from '../../components/common/SkeletonLoader';
import { exportAdminTelemetryCsv } from '../../utils/exportUtils';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const res = await adminService.getDashboardMetrics();
      setData(res);
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await adminService.getDashboardMetrics();
        if (active) setData(res);
      } catch (err) {
        if (active) {
          console.error('Failed to load admin dashboard:', err);
          toast.error('Failed to load dashboard metrics');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const metrics = data?.metrics || {
    total_users: 0,
    active_students: 0,
    recruiters: 0,
    jobs: 0,
    applications: 0,
    interviews: 0,
    offers: 0,
    pending_moderation: 0,
  };

  const charts = data?.charts || {
    user_distribution: { students: 0, recruiters: 0, admins: 0 },
    application_funnel: { applied: 0, shortlisted: 0, assessment: 0, interview: 0, offer: 0, rejected: 0 },
    skill_demand_supply: [],
    career_role_demand: [],
  };

  const recentActivity = data?.recent_activity || [];

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-400 uppercase tracking-wider mb-1">
            <span>CareerPilot AI Control Tower</span>
            <span>•</span>
            <span>Platform Operations</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            Admin Governance Dashboard
            
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time platform metrics, user distribution, talent application funnels, and content moderation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loading || !data}
            onClick={() => {
              exportAdminTelemetryCsv(metrics, charts);
              toast.success('Exported Admin Telemetry CSV!');
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-xs font-semibold border border-slate-700/60 flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            onClick={loadDashboard}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700/60 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Metrics
          </button>
          <Link
            to="/admin/moderation"
            className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-xs font-semibold border border-rose-500/30 flex items-center gap-2 transition-all"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Moderation Queue ({metrics.pending_moderation})
          </Link>
        </div>
      </div>

      {/* Moderation Alert Banner (if pending) */}
      {metrics.pending_moderation > 0 && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="text-xs text-amber-200">
              <strong className="text-white font-bold">{metrics.pending_moderation} Pending Items</strong> in content moderation queue awaiting review.
            </div>
          </div>
          <Link
            to="/admin/moderation"
            className="text-xs font-bold text-amber-300 hover:text-amber-200 flex items-center gap-1 shrink-0"
          >
            Review Now
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 7 KPI Metric Cards */}
      {loading ? (
        <SkeletonStats count={7} />
      ) : null}
      <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3.5 ${loading ? 'hidden' : ''}`}>
        {/* 1. Total Users */}
        <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Users</span>
            <Users className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-black text-white">{metrics.total_users}</div>
          <div className="text-[10px] text-slate-500 font-medium">All registered accounts</div>
        </div>

        {/* 2. Active Students */}
        <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Students</span>
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">{metrics.active_students}</div>
          <div className="text-[10px] text-slate-500 font-medium">Active learners</div>
        </div>

        {/* 3. Recruiters */}
        <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Recruiters</span>
            <Briefcase className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-indigo-400">{metrics.recruiters}</div>
          <div className="text-[10px] text-slate-500 font-medium">Corporate talent teams</div>
        </div>

        {/* 4. Jobs */}
        <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Jobs</span>
            <Layers className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white">{metrics.jobs}</div>
          <div className="text-[10px] text-purple-400 font-medium">{metrics.open_jobs || metrics.jobs} active open</div>
        </div>

        {/* 5. Applications */}
        <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Applications</span>
            <FileText className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">{metrics.applications}</div>
          <div className="text-[10px] text-slate-500 font-medium">Submitted pipeline</div>
        </div>

        {/* 6. Interviews */}
        <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Interviews</span>
            <Video className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-400">{metrics.interviews}</div>
          <div className="text-[10px] text-slate-500 font-medium">Live & AI sessions</div>
        </div>

        {/* 7. Offers */}
        <div className="bg-slate-850 p-4 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Offers</span>
            <Trophy className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">{metrics.offers}</div>
          <div className="text-[10px] text-slate-500 font-medium">Job offers extended</div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Application Funnel */}
        <div className="bg-slate-850 p-6 rounded-2xl border border-slate-800 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                Application Pipeline Funnel
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Stage progression across all candidates</p>
            </div>
            <span className="text-xs font-semibold text-slate-400">{metrics.applications} Total</span>
          </div>

          <div className="space-y-3 pt-1">
            {[
              { label: 'Applied', count: charts.application_funnel.applied, color: 'bg-blue-500' },
              { label: 'Shortlisted', count: charts.application_funnel.shortlisted, color: 'bg-purple-500' },
              { label: 'Assessment', count: charts.application_funnel.assessment, color: 'bg-indigo-500' },
              { label: 'Interview', count: charts.application_funnel.interview, color: 'bg-amber-500' },
              { label: 'Offer Extended', count: charts.application_funnel.offer, color: 'bg-emerald-500' },
              { label: 'Rejected / Archived', count: charts.application_funnel.rejected, color: 'bg-rose-500' },
            ].map((stage) => {
              const total = Math.max(1, metrics.applications);
              const pct = Math.min(100, Math.round((stage.count / total) * 100));
              return (
                <div key={stage.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-300">{stage.label}</span>
                    <span className="font-bold text-slate-400">
                      {stage.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${stage.color} rounded-full transition-all duration-500`}
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Chart 2: User Role Distribution */}
        <div className="bg-slate-850 p-6 rounded-2xl border border-slate-800 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                User Distribution & Roles
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Platform user demographic breakdown</p>
            </div>
            <span className="text-xs font-semibold text-slate-400">{metrics.total_users} Accounts</span>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Students</span>
              <div className="text-2xl font-black text-emerald-400">
                {charts.user_distribution.students}
              </div>
              <p className="text-[11px] text-slate-500">Learner accounts</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Recruiters</span>
              <div className="text-2xl font-black text-indigo-400">
                {charts.user_distribution.recruiters}
              </div>
              <p className="text-[11px] text-slate-500">Hiring managers</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Admins</span>
              <div className="text-2xl font-black text-rose-400">
                {charts.user_distribution.admins}
              </div>
              <p className="text-[11px] text-slate-500">Super administrators</p>
            </div>
          </div>

          {/* Quick Management Shortcuts */}
          <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-3">
            <Link
              to="/admin/users"
              className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 flex items-center justify-between transition-colors"
            >
              <span>Manage User Directory</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </Link>
            <Link
              to="/admin/companies-jobs"
              className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 flex items-center justify-between transition-colors"
            >
              <span>Manage Jobs & Employers</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
            </Link>
          </div>
        </div>

        {/* Chart 3: Skill Demand vs Supply */}
        <div className="bg-slate-850 p-6 rounded-2xl border border-slate-800 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-400" />
                Skill Demand vs Student Supply
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Job requirements vs verified student skills</p>
            </div>
            <Link to="/admin/taxonomy" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
              Edit Taxonomy
            </Link>
          </div>

          <div className="space-y-3 pt-1">
            {charts.skill_demand_supply.map((item) => (
              <div key={item.skill_name} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-200">{item.skill_name}</span>
                  <span className="text-[11px] text-slate-400">
                    <span className="text-rose-400 font-bold">{item.job_demand} req</span> vs{' '}
                    <span className="text-emerald-400 font-bold">{item.student_supply} learners</span>
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-500 rounded-full"
                      style={{ width: `${Math.min(100, item.job_demand * 12)}%` }}
                    />
                  </div>
                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${Math.min(100, item.student_supply * 10)}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 4: Career Role Market Demand */}
        <div className="bg-slate-850 p-6 rounded-2xl border border-slate-800 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                Career Role Market Demand Index
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Macro industry demand index (0-100 scale)</p>
            </div>
            <Link to="/admin/taxonomy" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300">
              Taxonomy
            </Link>
          </div>

          <div className="space-y-3 pt-1">
            {charts.career_role_demand.map((role) => (
              <div key={role.id || role.title} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-slate-200">{role.title}</span>
                  <span className="font-bold text-amber-400">{role.demand_index}/100</span>
                </div>
                <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full"
                    style={{ width: `${role.demand_index}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Platform Activity Stream */}
      <div className="bg-slate-850 p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-indigo-400" />
            Recent Platform Activity
          </h3>
          <span className="text-xs text-slate-400 font-semibold">{recentActivity.length} Events Logged</span>
        </div>

        {recentActivity.length === 0 ? (
          <p className="text-xs text-slate-500 italic py-2">No recent platform activity recorded.</p>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {recentActivity.map((act, idx) => (
              <div key={act.id || idx} className="py-3 flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-white">{act.title}</p>
                  <p className="text-[11px] text-slate-400">{act.detail}</p>
                </div>
                <span className="text-[10px] text-slate-500 whitespace-nowrap">
                  {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
