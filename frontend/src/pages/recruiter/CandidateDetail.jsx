import { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Briefcase,
  GraduationCap,
  CheckCircle2,
  AlertCircle,
  Award,
  Code2,
  Calendar,
  ExternalLink,
  Link2,
  Globe,
  Clock,
  ShieldCheck,
  Send,
  MessageSquare,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { recruiterService } from '../../services/recruiterService';
import CustomSelect from '../../components/common/CustomSelect';

export default function CandidateDetail() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [candidateData, setCandidateData] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(searchParams.get('job_id') || '');
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Application Pipeline state
  const [appStatus, setAppStatus] = useState('SHORTLISTED');
  const [notes, setNotes] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewTime, setInterviewTime] = useState('15:00 IST');
  const [meetingLink, setMeetingLink] = useState('');

  const loadCandidate = useCallback(async () => {
    try {
      setLoading(true);
      const data = await recruiterService.getCandidateDetails(id, selectedJobId || undefined);
      setCandidateData(data);

      const existingApp = (data.applications || []).find((a) => a.job_id === selectedJobId);
      if (existingApp) {
        setAppStatus(existingApp.status);
        setNotes(existingApp.notes || '');
        setInterviewDate(existingApp.interview_date ? existingApp.interview_date.substring(0, 10) : '');
      }
    } catch (err) {
      console.error('Failed to load candidate profile:', err);
      toast.error('Failed to load candidate profile');
    } finally {
      setLoading(false);
    }
  }, [id, selectedJobId]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await recruiterService.getJobs({ status: 'all' });
        if (!active) return;
        setJobs(data);
        if (!selectedJobId && data.length > 0) {
          const first = data.find((j) => j.status === 'OPEN') || data[0];
          setSelectedJobId(first.id);
        }
      } catch (err) {
        console.error('Failed to load recruiter jobs:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, [selectedJobId]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const data = await recruiterService.getCandidateDetails(id, selectedJobId || undefined);
        if (!active) return;
        setCandidateData(data);

        const existingApp = (data.applications || []).find((a) => a.job_id === selectedJobId);
        if (existingApp) {
          setAppStatus(existingApp.status);
          setNotes(existingApp.notes || '');
          setInterviewDate(existingApp.interview_date ? existingApp.interview_date.substring(0, 10) : '');
        }
      } catch (err) {
        if (active) {
          console.error('Failed to load candidate profile:', err);
          toast.error('Failed to load candidate profile');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, selectedJobId]);

  const handleJobChange = (newJobId) => {
    setSelectedJobId(newJobId);
    setSearchParams(newJobId ? { job_id: newJobId } : {});
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      setUpdatingStatus(true);
      const apps = candidateData?.applications || [];
      const existingApp = apps.find((a) => a.job_id === selectedJobId) || apps[0];

      if (!existingApp) {
        toast.error('No direct application record found for this candidate yet');
        return;
      }

      await recruiterService.updateApplicationStatus(existingApp.id, {
        status: appStatus,
        notes,
        interview_date: interviewDate || undefined,
        interview_time: appStatus === 'INTERVIEW' && interviewTime ? interviewTime : undefined,
        meeting_link: appStatus === 'INTERVIEW' && meetingLink ? meetingLink : undefined,
      });

      toast.success(`Candidate status updated to ${appStatus}`);
      loadCandidate();
    } catch {
      toast.error('Failed to update pipeline status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-slate-400">Loading candidate qualification file...</span>
        </div>
      </div>
    );
  }

  if (!candidateData || !candidateData.candidate) {
    return (
      <div className="p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Candidate Not Found</h2>
        <Link
          to="/recruiter/candidates"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Candidate Ranking
        </Link>
      </div>
    );
  }

  const { candidate, projects = [], assessments = [], match_analysis } = candidateData;

  const scoreColor =
    (match_analysis?.match_score || 0) >= 85
      ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
      : (match_analysis?.match_score || 0) >= 70
      ? 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30'
      : 'text-amber-400 bg-amber-500/10 border-amber-500/30';

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-6xl mx-auto">
      {/* Top Breadcrumb & Job Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <Link
            to={selectedJobId ? `/recruiter/candidates?job_id=${selectedJobId}` : '/recruiter/candidates'}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Candidate Ranking
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <User className="w-7 h-7 text-indigo-400" />
              {candidate.full_name}
            </h1>
            {candidate.id && (
              <a
                href={`/portfolio/${candidate.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 text-xs font-semibold transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View Public Portfolio
              </a>
            )}
          </div>
          <p className="text-sm text-slate-400 mt-0.5">
            {candidate.headline || 'Software Engineer'} • {candidate.location || 'Remote'}
          </p>
        </div>

        {/* Evaluate Against Job Dropdown */}
        <div className="flex items-center gap-2.5 bg-slate-850 p-2 rounded-2xl border border-slate-800">
          <label className="text-xs font-semibold text-slate-400 whitespace-nowrap px-2">
            Benchmarking Against:
          </label>
          <div className="min-w-[200px]">
            <CustomSelect
              value={selectedJobId}
              size="sm"
              ariaLabel="Benchmarking Job"
              onChange={(val) => handleJobChange(val)}
              options={jobs.map((j) => ({ value: j.id, label: j.title }))}
            />
          </div>
        </div>
      </div>

      {/* Fair Ranking Compliance Pill */}
      <div className="p-3.5 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 flex items-start gap-3">
        <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <div className="text-xs text-indigo-200/90 leading-relaxed">
          <span className="font-bold text-white">Equal Opportunity Assessment: </span>
          All metrics and rankings below represent job-relevant qualifications: skills verified through assessments,
          portfolio code, relevant project complexity, and engineering degree. Protected characteristics are never used.
        </div>
      </div>

      {/* Main Grid: Left Match & Overview, Right Pipeline Manager */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Match & Candidate Profile (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Match Score Card */}
          {match_analysis && (
            <div className="bg-slate-850 rounded-2xl border border-slate-800 p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                    Qualification Match Evaluation
                  </span>
                  <h2 className="text-lg font-bold text-white">
                    {match_analysis.job_title || 'Target Job Match'}
                  </h2>
                </div>

                <div className={`px-4 py-2 rounded-2xl border text-center font-black ${scoreColor}`}>
                  <div className="text-2xl leading-none">{match_analysis.match_score}%</div>
                  <div className="text-[10px] font-bold tracking-wider uppercase mt-0.5">
                    Match
                  </div>
                </div>
              </div>

              {/* Breakdown Bars */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-base font-bold text-emerald-400">
                    {match_analysis.qualification_breakdown?.skills_match_pct ?? 0}%
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold mt-0.5">
                    Skills Fit (50%)
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-base font-bold text-indigo-400">
                    {match_analysis.qualification_breakdown?.experience_fit_pct ?? 0}%
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold mt-0.5">
                    Experience (25%)
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-base font-bold text-purple-400">
                    {match_analysis.qualification_breakdown?.education_relevance_pct ?? 0}%
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold mt-0.5">
                    Education (25%)
                  </div>
                </div>
              </div>

              {/* Matching & Missing Skills */}
              <div className="space-y-3 pt-2">
                <div>
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider mb-2">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Matching Skills ({match_analysis.matching_skills?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {match_analysis.matching_skills?.map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-2.5 py-1 rounded-lg text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium"
                      >
                        ✓ {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {match_analysis.missing_skills?.length > 0 && (
                  <div>
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 uppercase tracking-wider mb-2">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Missing Skills ({match_analysis.missing_skills?.length || 0})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {match_analysis.missing_skills.map((skill, sIdx) => (
                        <span
                          key={sIdx}
                          className="px-2.5 py-1 rounded-lg text-xs bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium"
                        >
                          ! {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Education & Background Card */}
          <div className="bg-slate-850 rounded-2xl border border-slate-800 p-6 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <GraduationCap className="w-4 h-4 text-indigo-400" />
              Education & Engineering Background
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500">Degree & Major</span>
                <p className="text-sm font-semibold text-white">
                  {candidate.degree || 'B.S. in Computer Science'}
                  {candidate.branch ? ` (${candidate.branch})` : ''}
                </p>
                <p className="text-xs text-slate-400">{candidate.college || 'Accredited University'}</p>
                <p className="text-[11px] text-slate-500">Graduation: {candidate.graduation_year || 2026}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-500">Engineering Seniority</span>
                <p className="text-sm font-semibold text-white">
                  {candidate.experience_level || 'Mid-level'}
                </p>
                <p className="text-xs text-slate-400">Target Role: {candidate.target_career_title || 'Software Engineer'}</p>
                <p className="text-[11px] text-slate-500">Work Preference: {candidate.work_preference || 'Flexible'}</p>
              </div>
            </div>

            {/* Social & Portfolio Links */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {candidate.github_url && (
                <a
                  href={candidate.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 flex items-center gap-1.5 transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5 text-slate-400" />
                  GitHub Code
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              )}
              {candidate.linkedin_url && (
                <a
                  href={candidate.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 flex items-center gap-1.5 transition-colors"
                >
                  <Link2 className="w-3.5 h-3.5 text-blue-400" />
                  LinkedIn Profile
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              )}
              {candidate.portfolio_url && (
                <a
                  href={candidate.portfolio_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 flex items-center gap-1.5 transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-indigo-400" />
                  Live Portfolio
                  <ExternalLink className="w-3 h-3 text-slate-500" />
                </a>
              )}
            </div>
          </div>

          {/* Verified Skill Assessments (Phase 11 Engine) */}
          <div className="bg-slate-850 rounded-2xl border border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-indigo-400" />
                Verified Skill Assessments
              </h2>
              <span className="text-xs font-semibold text-indigo-400">
                {assessments.length} Completed
              </span>
            </div>

            {assessments.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No adaptive skill assessments completed yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {assessments.map((ass, aIdx) => (
                  <div
                    key={aIdx}
                    className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-white">{ass.skill_name}</h4>
                      <p className="text-[11px] text-slate-400">
                        Difficulty reached: <span className="text-indigo-400">{ass.current_difficulty}</span>
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Awarded: {ass.proficiency_awarded} • {ass.time_taken_seconds}s
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="text-sm font-black text-emerald-400">{ass.score_percentage}%</div>
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Verified
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Projects Portfolio (Phase 12 Engine) */}
          <div className="bg-slate-850 rounded-2xl border border-slate-800 p-6 space-y-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <Code2 className="w-4 h-4 text-indigo-400" />
              Engineering Projects & Code Portfolio
            </h2>

            {projects.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No projects recorded in profile.</p>
            ) : (
              <div className="space-y-4">
                {projects.map((proj, pIdx) => (
                  <div
                    key={pIdx}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-white">{proj.title}</h4>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {proj.problem_statement || proj.description}
                        </p>
                      </div>

                      {proj.career_relevance && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 whitespace-nowrap">
                          {proj.career_relevance} Impact
                        </span>
                      )}
                    </div>

                    {/* Tech Stack */}
                    {proj.technology_stack && proj.technology_stack.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {proj.technology_stack.map((tech, tIdx) => (
                          <span
                            key={tIdx}
                            className="px-2 py-0.5 rounded text-[11px] bg-slate-800 text-slate-300 border border-slate-700"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Pipeline Decision & Status Manager (1 col) */}
        <div className="space-y-6">
          <div className="bg-slate-850 rounded-2xl border border-slate-800 p-6 space-y-5 sticky top-6">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Briefcase className="w-4 h-4 text-indigo-400" />
              <h2 className="text-base font-bold text-white">Pipeline Decision</h2>
            </div>

            <form onSubmit={handleStatusUpdate} className="space-y-4">
              {/* Application Status Dropdown */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Application Stage</label>
                <CustomSelect
                  value={appStatus}
                  ariaLabel="Application Stage"
                  onChange={(val) => setAppStatus(val)}
                  options={[
                    { value: 'SHORTLISTED', label: 'SHORTLISTED (Passed Initial Screen)' },
                    { value: 'INTERVIEW', label: 'INTERVIEW (Interview Scheduled)' },
                    { value: 'ASSESSMENT', label: 'ASSESSMENT (Technical Evaluation)' },
                    { value: 'OFFER', label: 'OFFER (Offer Extended)' },
                    { value: 'REJECTED', label: 'REJECTED (Archived)' },
                  ]}
                />
              </div>

              {/* Interview Date, Time & Meeting Link (if status is INTERVIEW) */}
              {appStatus === 'INTERVIEW' && (
                <div className="space-y-3 p-3 rounded-xl bg-slate-900/70 border border-indigo-500/20">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-indigo-400" />
                        Interview Date
                      </label>
                      <input
                        type="date"
                        value={interviewDate}
                        onChange={(e) => setInterviewDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-indigo-400" />
                        Time Slot
                      </label>
                      <input
                        type="text"
                        value={interviewTime}
                        onChange={(e) => setInterviewTime(e.target.value)}
                        placeholder="e.g. 15:00 IST"
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                      <Link2 className="w-3 h-3 text-indigo-400" />
                      Video Meeting Link (sent in email &amp; .ics invite)
                    </label>
                    <input
                      type="url"
                      value={meetingLink}
                      onChange={(e) => setMeetingLink(e.target.value)}
                      placeholder="https://meet.google.com/abc-defg-hij"
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}

              {/* Recruiter Evaluation Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                  Internal Evaluation Notes
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record interview impressions, technical strengths, or qualification notes..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={updatingStatus}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white text-xs font-semibold shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {updatingStatus ? 'Saving...' : 'Update Application Stage'}
              </button>
            </form>

            {/* Candidate Contact Card */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 pt-4">
              <span className="text-[10px] uppercase font-bold text-slate-500">Candidate Email</span>
              <p className="text-xs font-semibold text-slate-200">
                {candidateData.user?.email || candidate.email || 'Contact through platform'}
              </p>
              <p className="text-[11px] text-slate-400">
                Direct inquiries and interview invitations are delivered to the student notification center.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
