import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Users,
  CheckCircle2,
  Clock,
  Trophy,
  PlusCircle,
  Sparkles,
  Eye,
  ChevronRight,
  Download,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { recruiterService } from '../../services/recruiterService';
import { SkeletonStats, SkeletonList } from '../../components/common/SkeletonLoader';
import { useWebSocket } from '../../context/WebSocketContext';
import { exportRecruiterSummaryCsv } from '../../utils/exportUtils';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { connected: wsConnected, subscribe } = useWebSocket();

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await recruiterService.getDashboard();
      setData(res);
    } catch (err) {
      console.error('Failed to load recruiter dashboard:', err);
      toast.error('Could not load recruiter metrics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await recruiterService.getDashboard();
        if (active) setData(res);
      } catch (err) {
        if (active) {
          console.error('Failed to load recruiter dashboard:', err);
          toast.error('Could not load recruiter metrics');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    const unsubNew = subscribe('applicant:new', () => {
      loadDashboard();
    });
    const unsubStatus = subscribe('applicant:status_change', () => {
      loadDashboard();
    });
    return () => {
      active = false;
      unsubNew();
      unsubStatus();
    };
  }, [subscribe, loadDashboard]);

  const metrics = data?.metrics || {
    active_jobs: 0,
    total_applications: 0,
    shortlisted: 0,
    interviews: 0,
    offers: 0,
  };

  const STATUS_BADGES = {
    APPLIED: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    SHORTLISTED: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    ASSESSMENT: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    INTERVIEW: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    OFFER: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    REJECTED: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Top Banner with Company Identity & Quick Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider">
            <span>{data?.company?.name || 'Apex AI Systems'}</span>
            <span>•</span>
            <span>{data?.recruiter?.designation || 'Talent Acquisition'}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex flex-wrap items-center gap-2.5">
            <span>Recruiter Talent Dashboard</span>
            {wsConnected && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Feed
              </span>
            )}
          </h1>
          <p className="text-sm text-slate-400">
            Monitor requisition pipelines, active applicants, and qualification-ranked candidate matches.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loading || !data}
            onClick={() => {
              exportRecruiterSummaryCsv(data);
              toast.success('Exported Recruiter Pipeline CSV!');
            }}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-sm font-semibold border border-slate-700 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <Link
            to="/recruiter/candidates"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold border border-slate-700 transition-all flex items-center gap-2"
          >
            <Users className="w-4 h-4 text-indigo-400" />
            Ranked Candidates
          </Link>
          <Link
            to="/recruiter/jobs/create"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            Post Requisition
          </Link>
        </div>
      </div>

      {/* 5 KPI Metric Cards */}
      {loading ? (
        <SkeletonStats count={5} />
      ) : (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* 1. Active Jobs */}
        <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Active Jobs</span>
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{metrics.active_jobs}</div>
          <div className="text-[11px] text-slate-400">Open engineering roles</div>
        </div>

        {/* 2. Total Applications */}
        <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Applications</span>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-white">{metrics.total_applications}</div>
          <div className="text-[11px] text-slate-400">Total applicants tracked</div>
        </div>

        {/* 3. Shortlisted */}
        <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Shortlisted</span>
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-purple-400">{metrics.shortlisted}</div>
          <div className="text-[11px] text-slate-400">Review & Assessment</div>
        </div>

        {/* 4. Interviews */}
        <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Interviews</span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-amber-400">{metrics.interviews}</div>
          <div className="text-[11px] text-slate-400">Live technical rounds</div>
        </div>

        {/* 5. Offers */}
        <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Offers</span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-400">{metrics.offers}</div>
          <div className="text-[11px] text-slate-400">Offers extended</div>
        </div>
      </div>
      )}

      {/* Main Grid: Top Ranked Candidate Matches & Recent Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Top Ranked Candidate Matches */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                Top Qualification-Ranked Candidates
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Evaluated strictly on verified skills, experience, and technical degrees.
              </p>
            </div>
            <Link
              to="/recruiter/candidates"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <SkeletonList count={3} />
          ) : data?.top_candidates?.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No candidate matches calculated yet. Post an active requisition to generate rankings.
            </div>
          ) : (
            <div className="space-y-3">
              {data?.top_candidates?.map((item) => (
                <div
                  key={item.candidate_id}
                  className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/60 hover:border-indigo-500/40 transition-all flex items-center justify-between gap-4"
                >
                  <div className="space-y-1 overflow-hidden">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white truncate">
                        {item.candidate.full_name}
                      </span>
                      <span className="text-[11px] text-slate-400 truncate">
                        • {item.experience.level}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1 text-[11px]">
                      {item.matching_skills.slice(0, 3).map((sk, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                        >
                          {sk}
                        </span>
                      ))}
                      {item.missing_skills.length > 0 && (
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                          +{item.missing_skills.length} missing
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-base font-black text-indigo-400">
                        {item.match_score}%
                      </div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">
                        Match
                      </span>
                    </div>

                    <Link
                      to={`/recruiter/candidates/${item.candidate_id}`}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                      title="Inspect Candidate"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Recent Applications Activity Stream */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-400" />
                Recent Applications Activity
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Incoming candidate pipeline across your open requisitions.
              </p>
            </div>
            <Link
              to="/recruiter/jobs"
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              Manage Jobs <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <SkeletonList count={3} />
          ) : data?.recent_applications?.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No applications submitted yet. Candidate applications will appear here in real time.
            </div>
          ) : (
            <div className="space-y-3">
              {data?.recent_applications?.map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/60 hover:border-slate-600 transition-all flex items-center justify-between gap-4"
                >
                  <div className="space-y-1 overflow-hidden">
                    <div className="font-bold text-sm text-white truncate">
                      {app.candidate_name}
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      Applied for: <span className="text-slate-300 font-medium">{app.role_title}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {app.applied_date ? new Date(app.applied_date).toLocaleDateString() : 'Recent'}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
                        STATUS_BADGES[app.status] || STATUS_BADGES.APPLIED
                      }`}
                    >
                      {app.status}
                    </span>

                    <Link
                      to={`/recruiter/candidates/${app.candidate_id}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
                      title="Inspect Profile"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
