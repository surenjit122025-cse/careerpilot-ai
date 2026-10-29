import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  Target,
  Award,
  Briefcase,
  FileText,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  AlertCircle,
  Code,
  GraduationCap,
  MapPin
} from 'lucide-react';
import { profileService } from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';

const mockChartData = [
  { name: 'Week 1', score: 35 },
  { name: 'Week 2', score: 45 },
  { name: 'Week 3', score: 58 },
  { name: 'Week 4', score: 65 },
  { name: 'Week 5', score: 74 },
  { name: 'Current', score: 82 },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const data = await profileService.getProfile();
        setProfile(data);
      } catch (err) {
        console.error('Failed to load student dashboard profile', err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse max-w-7xl mx-auto px-4 py-8">
        <div className="h-10 bg-slate-800 rounded-xl w-1/3"></div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-800 rounded-xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-72 bg-slate-800 rounded-xl"></div>
          <div className="h-72 bg-slate-800 rounded-xl"></div>
        </div>
      </div>
    );
  }

  const studentName = profile?.full_name || user?.fullName || 'Student';
  const targetRole = profile?.preferred_roles?.[0] || 'Software Engineer';
  const skillsCount = profile?.skills?.length || 0;
  const isOnboarded = profile?.onboarding_completed;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 max-w-7xl mx-auto px-4 py-8"
    >
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Welcome back, {studentName}!
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-medium">
              Student OS
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-400">
            {profile?.college
              ? `${profile.degree || 'Degree'} • ${profile.college} (Graduating ${profile.graduation_year || 2026})`
              : 'Here is your active career progression overview.'}
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <div className="text-right hidden sm:block">
            <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-semibold">Primary Target</span>
            <span className="text-xs font-semibold text-indigo-300">{targetRole}</span>
          </div>
          <Link
            to="/profile"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium transition border border-slate-700 flex items-center gap-1.5"
          >
            <span>Edit Profile</span>
          </Link>
        </div>
      </div>

      {/* Incomplete Onboarding Banner Prompt */}
      {!isOnboarded && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h3 className="text-xs font-bold text-amber-300">Complete Your 5-Step Career Onboarding</h3>
              <p className="text-[11px] text-slate-400">
                Unlock automated skill gap analysis, personalized roadmaps, and AI mock interviews by completing onboarding.
              </p>
            </div>
          </div>
          <Link
            to="/onboarding"
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl transition flex items-center gap-1 shrink-0 shadow-lg shadow-amber-500/20"
          >
            <span>Finish Onboarding</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Career Readiness"
          value={`${profile?.career_readiness_score || 78}%`}
          subtitle={`Target Role: ${targetRole}`}
          icon={<Target className="w-5 h-5 text-indigo-400" />}
          badge="+6% this month"
          badgeColor="text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
        />
        <StatCard
          title="Skills Mastered"
          value={`${skillsCount}`}
          subtitle={`${skillsCount >= 5 ? 'Strong core foundations' : 'Add 3+ skills in profile'}`}
          icon={<Award className="w-5 h-5 text-purple-400" />}
          badge="Verified"
          badgeColor="text-purple-400 bg-purple-500/10 border-purple-500/20"
        />
        <StatCard
          title="Work Style Match"
          value={profile?.work_preference || 'Flexible'}
          subtitle={`Locations: ${(profile?.preferred_locations || ['Remote']).slice(0, 2).join(', ')}`}
          icon={<Briefcase className="w-5 h-5 text-emerald-400" />}
          badge="Configured"
          badgeColor="text-teal-400 bg-teal-500/10 border-teal-500/20"
        />
        <StatCard
          title="ATS Resume Score"
          value="84 / 100"
          subtitle="Next: Upload PDF for Phase 5"
          icon={<FileText className="w-5 h-5 text-sky-400" />}
          badge="Optimal"
          badgeColor="text-sky-400 bg-sky-500/10 border-sky-500/20"
        />
      </div>

      {/* Main Grid: Readiness Trend & Profile Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Readiness Chart */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <span>Career Readiness Trajectory</span>
              </h2>
              <p className="text-xs text-slate-400">Progression index calibrated to benchmark role: {targetRole}</p>
            </div>
            <span className="text-xs font-semibold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-lg border border-indigo-500/20">
              Live Index
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={mockChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '0.75rem',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ r: 4, strokeWidth: 2, fill: '#6366f1' }}
                  activeDot={{ r: 6, stroke: '#a855f7', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profile Skills Inventory Snapshot */}
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Code className="w-4 h-4 text-emerald-400" />
                <span>Active Skills ({skillsCount})</span>
              </h2>
              <Link to="/profile" className="text-xs text-indigo-400 hover:underline">
                Manage
              </Link>
            </div>

            {skillsCount === 0 ? (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center space-y-2">
                <p className="text-xs text-slate-400">No skills logged yet.</p>
                <Link
                  to="/onboarding"
                  className="inline-block px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg"
                >
                  Add Skills in Onboarding
                </Link>
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {(profile?.skills || []).slice(0, 6).map((skill) => (
                  <div
                    key={skill.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-white block">{skill.name}</span>
                      <span className="text-[10px] text-slate-500">{skill.category}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-300 text-[10px] font-medium border border-indigo-500/20">
                      {skill.proficiencyLevel}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/profile"
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-center text-xs font-semibold rounded-xl transition border border-slate-700 block"
          >
            Update Proficiency & Add Skills
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ title, value, subtitle, icon, badge, badgeColor }) {
  return (
    <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{title}</span>
        <div className="p-2 bg-slate-950 border border-slate-800 rounded-xl">{icon}</div>
      </div>

      <div>
        <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
        <p className="text-[11px] text-slate-500 truncate mt-0.5">{subtitle}</p>
      </div>

      {badge && (
        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border self-start ${badgeColor}`}>
          {badge}
        </span>
      )}
    </div>
  );
}
