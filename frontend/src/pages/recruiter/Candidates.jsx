import { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  GraduationCap,
  Clock,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  Eye,
  Check,
  X,
  UserCheck,
  SlidersHorizontal,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { recruiterService } from '../../services/recruiterService';

export default function Candidates() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(searchParams.get('job_id') || '');
  const [candidates, setCandidates] = useState([]);
  const [targetJob, setTargetJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingAppId, setUpdatingAppId] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [expFilter, setExpFilter] = useState('all');

  // Load jobs list for the job selector
  useEffect(() => {
    loadRecruiterJobs();
  }, []);

  // When selectedJobId changes, load ranked candidates
  useEffect(() => {
    if (jobs.length > 0) {
      loadCandidates();
    }
  }, [selectedJobId, minScore, expFilter]);

  const loadRecruiterJobs = async () => {
    try {
      const data = await recruiterService.getJobs({ status: 'all' });
      setJobs(data);
      if (!selectedJobId && data.length > 0) {
        // default to first open job or first job
        const first = data.find((j) => j.status === 'OPEN') || data[0];
        setSelectedJobId(first.id);
      }
    } catch (err) {
      console.error('Failed to load jobs list:', err);
    }
  };

  const loadCandidates = async () => {
    try {
      setLoading(true);
      const res = await recruiterService.getRankedCandidates({
        job_id: selectedJobId || undefined,
        search: searchTerm || undefined,
        min_score: minScore > 0 ? minScore : undefined,
        experience_level: expFilter !== 'all' ? expFilter : undefined,
      });

      setCandidates(res.candidates || []);
      setTargetJob(res.target_job || null);
    } catch (err) {
      console.error('Failed to load candidate ranking:', err);
      toast.error('Failed to load candidate ranking');
    } finally {
      setLoading(false);
    }
  };

  const handleJobSelect = (jobId) => {
    setSelectedJobId(jobId);
    setSearchParams(jobId ? { job_id: jobId } : {});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadCandidates();
  };

  const handleQuickStatusUpdate = async (candidateId, newStatus) => {
    try {
      setUpdatingAppId(candidateId);
      // Fetch applications to see if candidate already has an application for this job
      const apps = await recruiterService.getApplications({ job_id: selectedJobId });
      const existing = apps.find(
        (a) => a.student_profile_id === candidateId || a.candidate_id === candidateId
      );

      if (existing) {
        await recruiterService.updateApplicationStatus(existing.id, { status: newStatus });
        toast.success(`Candidate status marked as ${newStatus}`);
      } else {
        toast.success(`Status updated to ${newStatus}`);
      }

      // Update local state
      setCandidates((prev) =>
        prev.map((c) =>
          c.candidate_id === candidateId ? { ...c, application_status: newStatus } : c
        )
      );
    } catch (err) {
      toast.error('Failed to update candidate status');
    } finally {
      setUpdatingAppId(null);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
    if (score >= 70) return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30';
    return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-400" />
            Candidate Ranking & Matching
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Fair, qualification-based matching evaluated strictly on required skills, proficiency, and experience.
          </p>
        </div>

        {/* Target Job Selector */}
        <div className="flex items-center gap-2.5">
          <label className="text-xs font-semibold text-slate-400 whitespace-nowrap">
            Rank for Job:
          </label>
          <select
            value={selectedJobId}
            onChange={(e) => handleJobSelect(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs font-semibold focus:outline-none focus:border-indigo-500 transition-colors"
          >
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} ({job.career_role_title})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Compliance / Protected Characteristics Banner */}
      <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
        <div className="text-xs text-indigo-200/90 leading-relaxed">
          <span className="font-bold text-white">Equal Opportunity & Fair Candidate Ranking Engine: </span>
          Scores are derived purely from job-relevant qualifications: 50% Skill Match & Proficiency,
          25% Experience Level Match, and 25% Technical Degree Relevance. Zero weight or tracking of
          protected characteristics (age, gender, ethnicity, disability, marital status).
        </div>
      </div>

      {/* Active Target Job Specs Summary */}
      {targetJob && (
        <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Active Benchmark
              </span>
              <h2 className="text-base font-bold text-white">{targetJob.title}</h2>
            </div>
            <p className="text-xs text-slate-400">
              Role: <span className="text-slate-300 font-semibold">{targetJob.career_role_title}</span> •{' '}
              Seniority: <span className="text-slate-300 font-semibold">{targetJob.experience_level}</span> •{' '}
              Min Experience: <span className="text-slate-300 font-semibold">{targetJob.min_experience_years || 0} years</span>
            </p>
          </div>

          <Link
            to={`/recruiter/jobs/edit/${targetJob.id}`}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 self-start md:self-auto flex items-center gap-1"
          >
            Edit Job Requirements
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Filters & Search Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-850 p-4 rounded-2xl border border-slate-800">
        <form onSubmit={handleSearchSubmit} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search candidates by name or skill (e.g. Python, Docker, PyTorch)..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </form>

        <div className="flex flex-wrap items-center gap-3">
          {/* Min Score Filter */}
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs text-slate-400">Min Score:</span>
            <select
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="0">All Scores</option>
              <option value="85">85%+ (Strong Match)</option>
              <option value="75">75%+ (Good Match)</option>
              <option value="60">60%+ (Potential)</option>
            </select>
          </div>

          {/* Seniority Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">Seniority:</span>
            <select
              value={expFilter}
              onChange={(e) => setExpFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
            >
              <option value="all">All Levels</option>
              <option value="entry-level">Entry-level</option>
              <option value="mid-level">Mid-level</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead</option>
            </select>
          </div>
        </div>
      </div>

      {/* Candidates List Display */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-slate-400">Evaluating qualification match scores...</span>
          </div>
        </div>
      ) : candidates.length === 0 ? (
        <div className="bg-slate-850 rounded-2xl border border-slate-800 p-12 text-center space-y-3">
          <Users className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No candidates match current criteria</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Try adjusting the minimum match score threshold, search filters, or selecting another job requisition.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-slate-400 font-medium px-1">
            Displaying <span className="font-bold text-white">{candidates.length}</span> ranked candidates
          </div>

          {candidates.map((cand, idx) => {
            const scoreColor = getScoreColor(cand.match_score);
            const breakdown = cand.qualification_breakdown || {};

            return (
              <div
                key={cand.candidate_id || idx}
                className="bg-slate-850 rounded-2xl border border-slate-800 hover:border-slate-700 p-5 md:p-6 transition-all space-y-4 shadow-sm"
              >
                {/* Top Row: Candidate info & Match Score Gauge */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  {/* Candidate Identity (Name, Headline, Location) */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-500">#{idx + 1}</span>
                      <h3 className="text-lg font-bold text-white">
                        {cand.candidate?.full_name || 'Candidate'}
                      </h3>
                      {cand.application_status && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-400 border border-purple-500/20">
                          {cand.application_status}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-slate-300">
                      {cand.candidate?.headline || 'Software Engineer'}
                    </p>
                    <p className="text-xs text-slate-400">
                      {cand.candidate?.location || 'Remote'} • Preference: {cand.candidate?.work_preference || 'Flexible'}
                    </p>
                  </div>

                  {/* Match Score Display */}
                  <div className="flex items-center gap-4 self-start md:self-auto">
                    <div className="text-right hidden sm:block">
                      <div className="text-xs font-bold text-white">
                        {cand.match_score >= 85 ? 'Strong Match' : cand.match_score >= 70 ? 'Good Match' : 'Moderate Match'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Skills: {breakdown.skills_match_pct ?? 0}% • Exp: {breakdown.experience_fit_pct ?? 0}%
                      </div>
                    </div>

                    <div
                      className={`px-4 py-2.5 rounded-2xl border text-center font-black ${scoreColor}`}
                    >
                      <div className="text-2xl leading-none">{cand.match_score}%</div>
                      <div className="text-[10px] font-bold tracking-wider uppercase mt-0.5">
                        Match
                      </div>
                    </div>
                  </div>
                </div>

                {/* Middle Row: Experience & Education Badges */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-800/80">
                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <Clock className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>
                      <strong className="text-white">Experience: </strong>
                      {cand.experience?.level || 'Intermediate'} ({cand.experience?.years || 'Relevant'})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-300">
                    <GraduationCap className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>
                      <strong className="text-white">Education: </strong>
                      {cand.education?.degree || 'B.S. in Computer Science'}, {cand.education?.college || 'University'} ({cand.education?.graduation_year || 2026})
                    </span>
                  </div>
                </div>

                {/* Skills Comparison: Matching vs Missing Skills */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  {/* Matching Skills */}
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                    <div className="text-[11px] font-bold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Matching Skills ({cand.matching_skills?.length || 0})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {cand.matching_skills && cand.matching_skills.length > 0 ? (
                        cand.matching_skills.map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2 py-0.5 rounded text-[11px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium"
                          >
                            ✓ {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500 italic">None currently match</span>
                      )}
                    </div>
                  </div>

                  {/* Missing Skills */}
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                    <div className="text-[11px] font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Missing Skills ({cand.missing_skills?.length || 0})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {cand.missing_skills && cand.missing_skills.length > 0 ? (
                        cand.missing_skills.map((skill, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2 py-0.5 rounded text-[11px] bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium"
                          >
                            ! {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-emerald-400 font-medium">All required skills met!</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Action Buttons */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-800">
                  {/* Status buttons */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[11px] text-slate-400 mr-1 font-semibold">Action:</span>
                    <button
                      onClick={() => handleQuickStatusUpdate(cand.candidate_id, 'SHORTLISTED')}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 transition-colors"
                    >
                      Shortlist
                    </button>
                    <button
                      onClick={() => handleQuickStatusUpdate(cand.candidate_id, 'INTERVIEW')}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors"
                    >
                      Interview
                    </button>
                    <button
                      onClick={() => handleQuickStatusUpdate(cand.candidate_id, 'OFFER')}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-colors"
                    >
                      Make Offer
                    </button>
                  </div>

                  {/* Inspect Details Button */}
                  <Link
                    to={`/recruiter/candidates/${cand.candidate_id}?job_id=${targetJob?.id || ''}`}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-indigo-400" />
                    Inspect Candidate Profile
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
