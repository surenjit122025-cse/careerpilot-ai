import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Users,
  Search,
  CheckCircle2,
  AlertCircle,
  GraduationCap,
  Clock,
  ShieldCheck,
  ChevronRight,
  Eye,
  SlidersHorizontal,
  Download,
  Scale,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CustomSelect from '../../components/common/CustomSelect';
import ScheduleInterviewModal from '../../components/recruiter/ScheduleInterviewModal';
import { recruiterService } from '../../services/recruiterService';
import { exportCandidatesCsv } from '../../utils/exportUtils';

export default function Candidates() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(() => searchParams.get('job_id') || '');
  const [candidates, setCandidates] = useState([]);
  const [targetJob, setTargetJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scheduleCandidate, setScheduleCandidate] = useState(null);
  const [scheduling, setScheduling] = useState(false);
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [expFilter, setExpFilter] = useState('all');

  // Load jobs list for the job selector
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await recruiterService.getJobs({ status: 'all' });
        if (!active) return;
        setJobs(data);
        if (data.length > 0) {
          const first = data.find((j) => j.status === 'OPEN') || data[0];
          setSelectedJobId((prev) => prev || first.id);
        }
      } catch (err) {
        console.error('Failed to load jobs list:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const loadCandidates = useCallback(async () => {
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
  }, [selectedJobId, searchTerm, minScore, expFilter]);

  // When selectedJobId changes, load ranked candidates
  useEffect(() => {
    if (jobs.length === 0) return undefined;
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await recruiterService.getRankedCandidates({
          job_id: selectedJobId || undefined,
          search: searchTerm || undefined,
          min_score: minScore > 0 ? minScore : undefined,
          experience_level: expFilter !== 'all' ? expFilter : undefined,
        });
        if (!active) return;
        setCandidates(res.candidates || []);
        setTargetJob(res.target_job || null);
      } catch (err) {
        if (active) {
          console.error('Failed to load candidate ranking:', err);
          toast.error('Failed to load candidate ranking');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [jobs.length, selectedJobId, minScore, expFilter, searchTerm]);

  const handleJobSelect = (jobId) => {
    setSelectedJobId(jobId);
    setSearchParams(jobId ? { job_id: jobId } : {});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadCandidates();
  };

  const handleQuickStatusUpdate = async (candidateId, newStatus, extraPayload = {}) => {
    try {
      // Fetch applications to see if candidate already has an application for this job
      const apps = await recruiterService.getApplications({ job_id: selectedJobId });
      const existing = apps.find(
        (a) => a.student_profile_id === candidateId || a.candidate_id === candidateId
      );

      if (!existing) {
        toast.error('Candidate has not submitted an application for this job yet.');
        return;
      }

      const payload = { status: newStatus, ...extraPayload };

      const updated = await recruiterService.updateApplicationStatus(existing.id, payload);
      if (updated?.student_notified?.email_sent) {
        toast.success(`Marked as ${newStatus} & notified student via email!`);
      } else {
        toast.success(`Candidate status updated to ${newStatus}`);
      }

      // Update local state
      setCandidates((prev) =>
        prev.map((c) =>
          c.candidate_id === candidateId ? { ...c, application_status: newStatus } : c
        )
      );
    } catch {
      toast.error('Failed to update candidate status');
    }
  };

  const handleConfirmSchedule = async (schedulePayload) => {
    if (!scheduleCandidate) return;
    try {
      setScheduling(true);
      await handleQuickStatusUpdate(scheduleCandidate.candidate_id, 'INTERVIEW', schedulePayload);
      setScheduleCandidate(null);
    } finally {
      setScheduling(false);
    }
  };

  const toggleCompareCandidate = (candidateId) => {
    setCompareIds((prev) => {
      if (prev.includes(candidateId)) {
        return prev.filter((id) => id !== candidateId);
      }
      if (prev.length >= 3) {
        toast.error('You can compare up to 3 finalists side-by-side.');
        return prev;
      }
      return [...prev, candidateId];
    });
  };

  const comparedCandidates = candidates.filter((c) => compareIds.includes(c.candidate_id));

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

        {/* Target Job Selector & Shortlist Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="text-xs font-semibold text-slate-400 whitespace-nowrap">
            Rank for Job:
          </label>
          <div className="min-w-[230px]">
            <CustomSelect
              value={selectedJobId}
              size="sm"
              searchable
              ariaLabel="Target Job"
              onChange={(val) => handleJobSelect(val)}
              options={jobs.map((job) => ({
                value: job.id,
                label: `${job.title} (${job.career_role_title})`,
              }))}
            />
          </div>
          <button
            type="button"
            disabled={candidates.length === 0}
            onClick={() => {
              exportCandidatesCsv(candidates, targetJob?.title || 'shortlist');
              toast.success('Candidate shortlist CSV exported!');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            disabled={comparedCandidates.length < 2}
            onClick={() => setCompareOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-xs font-semibold text-indigo-300 transition cursor-pointer disabled:opacity-40"
          >
            <Scale className="w-3.5 h-3.5" />
            <span>Compare ({comparedCandidates.length}/3)</span>
          </button>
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
            <div className="min-w-[160px]">
              <CustomSelect
                value={String(minScore)}
                size="xs"
                ariaLabel="Minimum Match Score"
                onChange={(val) => setMinScore(Number(val))}
                options={[
                  { value: '0', label: 'All Scores' },
                  { value: '85', label: '85%+ (Strong Match)' },
                  { value: '75', label: '75%+ (Good Match)' },
                  { value: '60', label: '60%+ (Potential)' },
                ]}
              />
            </div>
          </div>

          {/* Seniority Filter */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">Seniority:</span>
            <div className="min-w-[130px]">
              <CustomSelect
                value={expFilter}
                size="xs"
                ariaLabel="Seniority Level"
                onChange={(val) => setExpFilter(val)}
                options={[
                  { value: 'all', label: 'All Levels' },
                  { value: 'entry-level', label: 'Entry-level' },
                  { value: 'mid-level', label: 'Mid-level' },
                  { value: 'senior', label: 'Senior' },
                  { value: 'lead', label: 'Lead' },
                ]}
              />
            </div>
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
                      onClick={() => setScheduleCandidate(cand)}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-colors cursor-pointer"
                    >
                      Schedule Interview
                    </button>
                    <button
                      onClick={() => handleQuickStatusUpdate(cand.candidate_id, 'OFFER')}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 transition-colors cursor-pointer"
                    >
                      Make Offer
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompareCandidate(cand.candidate_id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                        compareIds.includes(cand.candidate_id)
                          ? 'bg-indigo-600 text-white border-indigo-500'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                      }`}
                    >
                      <Scale className="w-3 h-3" />
                      <span>{compareIds.includes(cand.candidate_id) ? 'Comparing' : 'Compare'}</span>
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

      <ScheduleInterviewModal
        isOpen={Boolean(scheduleCandidate)}
        candidateName={scheduleCandidate?.candidate?.full_name}
        jobTitle={targetJob?.title}
        submitting={scheduling}
        onClose={() => setScheduleCandidate(null)}
        onConfirm={handleConfirmSchedule}
      />

      {compareOpen && comparedCandidates.length >= 2 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
          onClick={() => setCompareOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Compare Finalist Candidates"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                  Side-by-Side Evaluation
                </span>
                <h3 className="text-lg font-bold text-white">
                  Comparing {comparedCandidates.length} Candidates {targetJob ? `for ${targetJob.title}` : ''}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label="Close comparison"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`grid grid-cols-1 gap-4 ${comparedCandidates.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
              {comparedCandidates.map((cand) => (
                <div
                  key={cand.candidate_id}
                  className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-white">
                        {cand.candidate?.full_name || 'Candidate'}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        {cand.candidate?.headline || 'Software Engineer'}
                      </p>
                    </div>
                    <span className={`px-2.5 py-1 rounded-xl border text-xs font-black ${getScoreColor(cand.match_score)}`}>
                      {cand.match_score}%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                      <span className="text-slate-400 block">Skills Match</span>
                      <span className="font-bold text-emerald-400">
                        {cand.qualification_breakdown?.skills_match_pct ?? 0}%
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                      <span className="text-slate-400 block">Exp Fit</span>
                      <span className="font-bold text-indigo-400">
                        {cand.qualification_breakdown?.experience_fit_pct ?? 0}%
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 space-y-1">
                    <div><strong className="text-slate-400">Status:</strong> {cand.application_status || 'Unapplied'}</div>
                    <div><strong className="text-slate-400">Level:</strong> {cand.experience?.level || 'Intermediate'}</div>
                    <div><strong className="text-slate-400">Degree:</strong> {cand.education?.degree || 'B.S. CS'}</div>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold uppercase text-emerald-400 mb-1">
                      Matching ({cand.matching_skills?.length || 0})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(cand.matching_skills || []).slice(0, 6).map((sk) => (
                        <span key={sk} className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 text-[10px]">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-bold uppercase text-amber-400 mb-1">
                      Missing ({cand.missing_skills?.length || 0})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(cand.missing_skills || []).slice(0, 5).map((sk) => (
                        <span key={sk} className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 text-[10px]">
                          {sk}
                        </span>
                      ))}
                      {(cand.missing_skills || []).length === 0 && (
                        <span className="text-[10px] text-emerald-400">None</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
