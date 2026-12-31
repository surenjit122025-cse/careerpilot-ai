import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Target,
  FileText,
  Award,
  Mic,
  Briefcase,
  Layers,
  AlertCircle,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardService } from '../../services/dashboardService';
import { useAuth } from '../../context/AuthContext';
import UserAvatar from '../../components/common/UserAvatar';

// Reusable Dashboard Subcomponents
import StatCard from '../../components/dashboard/StatCard';
import CareerReadinessCard from '../../components/dashboard/CareerReadinessCard';
import SkillGapCard from '../../components/dashboard/SkillGapCard';
import CareerProgressChart from '../../components/dashboard/CareerProgressChart';
import TodaysTasksCard from '../../components/dashboard/TodaysTasksCard';
import NotificationCenterCard from '../../components/dashboard/NotificationCenterCard';
import RecommendedJobsCard from '../../components/dashboard/RecommendedJobsCard';
import LearningProgressCard from '../../components/dashboard/LearningProgressCard';
import RecentActivityCard from '../../components/dashboard/RecentActivityCard';
import WeeklyGoalsCard from '../../components/dashboard/WeeklyGoalsCard';
import DashboardSkeleton from '../../components/dashboard/DashboardSkeleton';
import DashboardError from '../../components/dashboard/DashboardError';

export default function Dashboard() {
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      const dashboardData = await dashboardService.getDashboardData();
      setData(dashboardData);

      if (isManualRefresh) {
        toast.success('Dashboard metrics refreshed!', {
          style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '12px' },
        });
      }
    } catch (err) {
      console.error('Failed to load student dashboard', err);
      setError(err.response?.data?.message || err.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const dashboardData = await dashboardService.getDashboardData();
        if (active) setData(dashboardData);
      } catch (err) {
        if (active) {
          console.error('Failed to load student dashboard', err);
          setError(err.response?.data?.message || err.message || 'Failed to load dashboard metrics.');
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
    return <DashboardSkeleton />;
  }

  if (error) {
    return <DashboardError error={error} onRetry={() => loadDashboard(true)} />;
  }

  const { profile, stats, skillsAnalysis, tasks, activities, recommendedJobs } = data;
  const studentName = profile?.full_name || user?.fullName || 'Student Candidate';
  const isOnboarded = profile?.onboarding_completed;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="max-w-7xl mx-auto space-y-6 pb-12"
    >
      {/* Top Welcome & Target Career Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center gap-3.5 relative z-10">
          <UserAvatar
            src={profile?.avatar_url || user?.avatarUrl}
            name={studentName}
            email={user?.email}
            size="md"
          />
          <div className="space-y-1">
            <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, {studentName}!
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              {profile?.college
                ? `${profile.degree || 'Degree'} in ${profile.branch || 'Engineering'} • ${profile.college} (Graduating ${profile.graduation_year || 2026})`
                : 'Continuous AI career readiness & skill competency tracker.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 relative z-10 self-stretch sm:self-auto justify-between sm:justify-end">
          <div className="text-right hidden sm:block">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">
              Primary Target
            </span>
            <span className="text-xs font-bold text-indigo-300">{stats.targetCareer}</span>
          </div>

          <button
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            title="Refresh metrics"
            className="p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-indigo-400' : ''}`} />
          </button>

          <Link
            to="/profile"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/30 transition flex items-center gap-1.5"
          >
            <span>Edit Profile</span>
          </Link>
        </div>
      </div>

      {/* Incomplete Onboarding Alert Banner */}
      {!isOnboarded && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h3 className="text-xs font-bold text-amber-300">Complete Your 5-Step Career Diagnostic Setup</h3>
              <p className="text-[11px] text-slate-400">
                Calibrate accurate skill gap calculations and tailored project blueprints by finishing onboarding.
              </p>
            </div>
          </div>
          <Link
            to="/onboarding"
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition flex items-center gap-1.5 shrink-0 shadow-lg shadow-amber-500/20"
          >
            <span>Finish Onboarding</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Primary KPI Metrics Grid (All 6 Required Metrics) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* 1. Career Readiness */}
        <StatCard
          title="Readiness"
          value={`${stats.careerReadiness}%`}
          subtitle="Overall index"
          icon={<Target className="w-4 h-4" />}
          variant="indigo"
          trend={{ value: '+6%', direction: 'up' }}
          badgeText="Verified"
        />

        {/* 2. Resume Score */}
        <StatCard
          title="Resume Score"
          value={`${stats.resumeScore}/100`}
          subtitle={stats.resumeCount > 0 ? 'Latest ATS score' : 'Upload resume to score'}
          icon={<FileText className="w-4 h-4" />}
          variant="sky"
          badgeText={stats.resumeCount > 0 ? 'Evaluated' : 'Pending'}
        />

        {/* 3. Skill Match */}
        <StatCard
          title="Skill Match"
          value={`${stats.skillMatch}%`}
          subtitle={`${skillsAnalysis.acquired.length}/${skillsAnalysis.totalRequired || 8} core skills`}
          icon={<Award className="w-4 h-4" />}
          variant="purple"
          badgeText="Live"
        />

        {/* 4. Interview Score */}
        <StatCard
          title="Interview Score"
          value={`${stats.interviewScore}%`}
          subtitle={
            stats.interviewCount > 0
              ? `${stats.interviewCount} mock session${stats.interviewCount === 1 ? '' : 's'}`
              : 'Try a mock interview'
          }
          icon={<Mic className="w-4 h-4" />}
          variant="amber"
          badgeText={stats.interviewCount > 0 ? 'Scored' : 'Ready'}
        />

        {/* 5. Applications */}
        <StatCard
          title="Applications"
          value={`${stats.activeApplications}`}
          subtitle={`${stats.interviewsCount || 0} interview stage`}
          icon={<Layers className="w-4 h-4" />}
          variant="teal"
          badgeText="Pipeline"
        />

        {/* 6. Target Career */}
        <StatCard
          title="Target Role"
          value={stats.targetCareer.split(' ')[0]}
          subtitle={stats.targetCareer}
          icon={<Briefcase className="w-4 h-4" />}
          variant="emerald"
          badgeText="Goal"
        />
      </div>

      {/* Row 2: Career Readiness Card & Skill Gap Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CareerReadinessCard
          score={stats.careerReadiness}
          targetRole={stats.targetCareer}
          skillsScore={stats.skillMatch}
          resumeScore={stats.resumeScore}
          projectsScore={stats.projectsScore ?? 0}
          interviewScore={stats.interviewScore}
        />

        <SkillGapCard
          targetRole={stats.targetCareer}
          skillsAnalysis={skillsAnalysis}
        />
      </div>

      {/* Row 3: Career Progress Chart & Today's Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CareerProgressChart currentScore={stats.careerReadiness} />
        </div>
        <div className="space-y-6">
          <NotificationCenterCard />
          <TodaysTasksCard initialTasks={tasks} />
        </div>
      </div>

      {/* Row 4: Recommended Jobs & Learning Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecommendedJobsCard jobs={recommendedJobs} />
        <LearningProgressCard />
      </div>

      {/* Row 5: Weekly Career Sprint & Recent Platform Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <WeeklyGoalsCard
          skillsCount={skillsAnalysis?.acquired?.length || 0}
          interviewsCount={stats.interviewCount || 0}
          applicationsCount={stats.activeApplications || 0}
          readinessScore={stats.careerReadiness || 0}
          activities={activities}
        />
        <div className="lg:col-span-2">
          <RecentActivityCard activities={activities} />
        </div>
      </div>
    </motion.div>
  );
}
