import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Sparkles,
  Send,
  User,
  Mail,
  Phone,
  Link2,
  Clock,
  MapPin,
  Wallet,
  ArrowRight,
  Check,
  Briefcase,
  RefreshCw,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import CompanyLogo from '../common/CompanyLogo';
import CustomSelect from '../common/CustomSelect';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services/profileService';
import { resumeService } from '../../services/resumeService';
import { applicationService } from '../../services/applicationService';
import { assistantService } from '../../services/assistantService';

const TONE_OPTIONS = [
  { id: 'concise', label: 'Concise' },
  { id: 'technical', label: 'Technical' },
  { id: 'enthusiastic', label: 'Enthusiastic' },
];

const AVAILABILITY_OPTIONS = ['Immediate', '15 Days', '30 Days', '60 Days'];
const RELOCATION_OPTIONS = [
  'Ready to Relocate',
  'Already in Job Location',
  'Prefer Hybrid / Remote',
];

function buildTailoredPitch({ job, fullName, headline, matchingSkills, missingSkills, tone }) {
  const company = job?.company_name || 'your team';
  const role = job?.title || 'this role';
  const candidate = fullName?.trim() || 'a motivated software candidate';
  const matchedList = (matchingSkills || [])
    .slice(0, 4)
    .map((s) => s.skill_name)
    .filter(Boolean);
  const gapList = (missingSkills || [])
    .slice(0, 2)
    .map((s) => s.skill_name)
    .filter(Boolean);

  const skillSentence =
    matchedList.length > 0
      ? `My core hands-on background aligns directly with ${matchedList.join(', ')}.`
      : 'I bring a solid foundation in modern software engineering and problem-solving.';

  const growthSentence =
    gapList.length > 0
      ? ` I am actively deepening my practical depth in ${gapList.join(' and ')} to ramp up quickly.`
      : '';

  if (tone === 'technical') {
    return (
      `Dear ${company} Hiring Team,\n\n` +
      `I am writing to apply for the ${role} position${job?.location ? ` (${job.location})` : ''}. ` +
      `${headline ? `Currently ${headline}, ` : `As ${candidate}, `}${skillSentence}${growthSentence}\n\n` +
      `I enjoy building reliable, maintainable systems and collaborating in code-review-driven engineering teams. ` +
      `I have attached my latest resume and would welcome the opportunity to discuss how I can contribute to ${company}.`
    );
  }

  if (tone === 'enthusiastic') {
    return (
      `Hello ${company} Hiring Team,\n\n` +
      `I am excited to submit my application for the ${role} opening at ${company}. ` +
      `${skillSentence}${growthSentence}\n\n` +
      `${company}'s engineering work stands out to me, and I would love the chance to bring energy, ownership, and fast execution to your team. Thank you for reviewing my application!`
    );
  }

  return (
    `Dear ${company} Hiring Team,\n\n` +
    `I am applying for the ${role} role at ${company}. ${skillSentence}${growthSentence}\n\n` +
    `Please find my resume attached for review. Looking forward to connecting with your team.`
  );
}

export default function JobApplicationModal({
  job,
  salaryLabel,
  onClose,
  onSubmitted,
}) {
  const { user } = useAuth();

  const [loadingContext, setLoadingContext] = useState(true);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('profile');
  const [candidateName, setCandidateName] = useState(user?.fullName || '');
  const [candidateEmail, setCandidateEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [headline, setHeadline] = useState('');

  const [pitchTone, setPitchTone] = useState('concise');
  const [coverLetter, setCoverLetter] = useState('');
  const [tailoring, setTailoring] = useState(false);
  const [tailorInsights, setTailorInsights] = useState(null);
  const [availability, setAvailability] = useState('Immediate');
  const [relocation, setRelocation] = useState('Ready to Relocate');
  const [expectedSalary, setExpectedSalary] = useState('');
  const [whyCompany, setWhyCompany] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const matchingSkills = job?.match?.matching_skills || [];
  const missingSkills = job?.match?.missing_skills || [];
  const matchScore = job?.match?.match_score;

  useEffect(() => {
    if (!job) return undefined;
    let cancelled = false;

    async function loadApplicantContext() {
      setLoadingContext(true);
      try {
        const [profileRes, resumeRes] = await Promise.all([
          profileService.getProfile().catch(() => null),
          resumeService.getResumes().catch(() => []),
        ]);
        if (cancelled) return;

        const profile = profileRes?.profile || profileRes || {};
        const resolvedName = profile.full_name || user?.fullName || '';
        const resolvedHeadline = profile.headline || '';
        const resolvedPhone = profile.phone || '';
        const resolvedPortfolio = profile.portfolio_url || profile.github_url || profile.website || '';

        setCandidateName(resolvedName);
        setCandidateEmail(user?.email || '');
        setHeadline(resolvedHeadline);
        setPhone(resolvedPhone);
        setPortfolioUrl(resolvedPortfolio);

        const resumeList = Array.isArray(resumeRes) ? resumeRes : resumeRes?.resumes || [];
        setResumes(resumeList);
        const initialResumeId = resumeList.length > 0 ? resumeList[0].id : 'profile';
        setSelectedResumeId(initialResumeId);

        const aiTailorRes = await assistantService
          .tailorApplication({
            job_id: job.id,
            company_name: job.company_name,
            role_title: job.title,
            matching_skills: job?.match?.matching_skills || [],
            missing_skills: job?.match?.missing_skills || [],
            tone: 'concise',
            resume_id: initialResumeId,
          })
          .catch(() => null);
        if (cancelled) return;

        if (aiTailorRes?.cover_pitch) {
          setCoverLetter(aiTailorRes.cover_pitch);
          setTailorInsights(aiTailorRes);
        } else {
          setCoverLetter(
            buildTailoredPitch({
              job,
              fullName: resolvedName,
              headline: resolvedHeadline,
              matchingSkills: job?.match?.matching_skills || [],
              missingSkills: job?.match?.missing_skills || [],
              tone: 'concise',
            })
          );
          setTailorInsights(null);
        }
      } finally {
        if (!cancelled) setLoadingContext(false);
      }
    }

    loadApplicantContext();
    return () => {
      cancelled = true;
    };
  }, [job, user?.email, user?.fullName]);

  if (!job) return null;

  const handleRegeneratePitch = async (nextTone = pitchTone) => {
    setPitchTone(nextTone);
    setTailoring(true);
    try {
      const aiTailorRes = await assistantService
        .tailorApplication({
          job_id: job.id,
          company_name: job.company_name,
          role_title: job.title,
          matching_skills: matchingSkills,
          missing_skills: missingSkills,
          tone: nextTone,
          resume_id: selectedResumeId,
        })
        .catch(() => null);

      if (aiTailorRes?.cover_pitch) {
        setCoverLetter(aiTailorRes.cover_pitch);
        setTailorInsights(aiTailorRes);
      } else {
        setCoverLetter(
          buildTailoredPitch({
            job,
            fullName: candidateName,
            headline,
            matchingSkills,
            missingSkills,
            tone: nextTone,
          })
        );
      }
      toast.success(`Generated ${nextTone} AI-tailored cover pitch`);
    } finally {
      setTailoring(false);
    }
  };

  const selectedResume = resumes.find((r) => r.id === selectedResumeId) || null;
  const wordCount = coverLetter.trim() ? coverLetter.trim().split(/\s+/).length : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!candidateName.trim() || !candidateEmail.trim()) {
      toast.error('Full name and contact email are required.');
      return;
    }
    if (coverLetter.trim().length < 25) {
      toast.error('Please write or generate a short tailored cover pitch (at least 25 characters).');
      return;
    }

    const attachedResumeLabel = selectedResume
      ? `${selectedResume.original_name || selectedResume.file_name} (ID: ${selectedResume.id})`
      : 'CareerPilot Resume Profile';

    const detailedNotes = [
      `Applicant: ${candidateName.trim()} (${candidateEmail.trim()}${phone.trim() ? `, ${phone.trim()}` : ''})`,
      `Attached Resume: ${attachedResumeLabel}`,
      matchScore !== undefined ? `AI Fit Score: ${matchScore}% (${matchingSkills.length} matched skills, ${missingSkills.length} gaps)` : null,
      `Availability: ${availability} | Work Setup: ${relocation}`,
      expectedSalary.trim() ? `Expected Compensation: ${expectedSalary.trim()}` : null,
      portfolioUrl.trim() ? `Portfolio / GitHub: ${portfolioUrl.trim()}` : null,
      whyCompany.trim() ? `Why ${job.company_name}: ${whyCompany.trim()}` : null,
      `\nCover Note:\n${coverLetter.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    setSubmitting(true);
    try {
      const created = await applicationService.createApplication({
        job_id: job.id,
        company_name: job.company_name,
        role_title: job.title,
        location: job.location || 'India',
        salary_range: salaryLabel || null,
        status: 'APPLIED',
        applied_date: new Date().toISOString().split('T')[0],
        contact_email: candidateEmail.trim(),
        job_url: portfolioUrl.trim() || null,
        notes: detailedNotes,
        applicant_email: candidateEmail.trim(),
        applicant_name: candidateName.trim(),
        work_mode: job.work_mode || null,
        resume_label: attachedResumeLabel,
        match_score: matchScore ?? null,
        availability,
        relocation,
        expected_salary: expectedSalary.trim() || null,
        cover_letter: coverLetter.trim(),
      });

      const record = created?.application || created || { company_name: job.company_name, role_title: job.title };
      setSubmittedRecord(record);
      onSubmitted?.(job, record);
      if (record?.email_notification?.sent) {
        toast.success(
          `Application submitted to ${job.company_name}! Confirmation sent to ${record.email_notification.recipient}.`
        );
      } else {
        toast.success(`Detailed application submitted to ${job.company_name}!`);
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Unable to submit application. Please verify your profile.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl max-h-[92vh] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 flex flex-col"
        >
          {/* Modal Top Header */}
          <div className="border-b border-slate-200 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/90 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <CompanyLogo companyName={job.company_name} logoUrl={job.logo_url} size="md" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
                    Submit Application — {job.title}
                  </h2>
                  {matchScore !== undefined && (
                    <span className="rounded-full bg-indigo-500/10 border border-indigo-500/25 px-2.5 py-0.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                      {matchScore}% AI Match
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {job.company_name} • {job.location} • {job.work_mode || 'Hybrid'}
                  {salaryLabel ? ` • ${salaryLabel}` : ''}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition cursor-pointer shrink-0"
              aria-label="Close application modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {submittedRecord ? (
            /* Confirmation View */
            <div className="p-8 sm:p-10 text-center space-y-5 overflow-y-auto">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Application Submitted to {job.company_name}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Your tailored application for <strong>{job.title}</strong> has been saved to your
                  Applications pipeline with your resume, pitch, and logistics details.
                </p>
              </div>

              <div className="max-w-md mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 text-left space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">APPLIED</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Resume</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[210px]">
                    {selectedResume
                      ? selectedResume.original_name || selectedResume.file_name
                      : 'CareerPilot Profile'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Availability</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{availability}</span>
                </div>
                {submittedRecord?.email_notification?.sent ? (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-emerald-500" />
                      Email Receipt
                    </span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 truncate max-w-[220px]">
                      Sent to {submittedRecord.email_notification.recipient}
                    </span>
                  </div>
                ) : submittedRecord?.email_notification?.attempted ? (
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-amber-500" />
                      Email Receipt
                    </span>
                    <span className="font-medium text-amber-600 dark:text-amber-400">
                      Pending email configuration
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  to="/applications"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-bold text-white shadow-md transition"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Track in Applications Pipeline</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Back to Jobs
                </button>
              </div>
            </div>
          ) : (
            /* Detailed Application Form */
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
              {loadingContext ? (
                <div className="py-12 text-center space-y-2 text-xs text-slate-500">
                  <RefreshCw className="w-5 h-5 animate-spin mx-auto text-indigo-500" />
                  <p>Loading your profile, resumes, and AI fit details...</p>
                </div>
              ) : (
                <>
                  {/* 1. Skill Alignment Snapshot */}
                  {(matchingSkills.length > 0 || missingSkills.length > 0) && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                          Pre-Submission Fit Check
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {matchingSkills.length} matched • {missingSkills.length} gaps
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {matchingSkills.slice(0, 6).map((s, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300"
                          >
                            <Check className="w-3 h-3" />
                            {s.skill_name}
                          </span>
                        ))}
                        {missingSkills.slice(0, 4).map((g, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300"
                          >
                            <AlertTriangle className="w-3 h-3" />
                            Gap: {g.skill_name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2. Candidate Contact Details */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      1. Candidate Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Full Name *
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            required
                            value={candidateName}
                            onChange={(e) => setCandidateName(e.target.value)}
                            placeholder="Your full name"
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Email Address *
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="email"
                            required
                            value={candidateEmail}
                            onChange={(e) => setCandidateEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          Phone Number
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          GitHub / Portfolio URL
                        </label>
                        <div className="relative">
                          <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="url"
                            value={portfolioUrl}
                            onChange={(e) => setPortfolioUrl(e.target.value)}
                            placeholder="https://github.com/username"
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. Resume Attachment Selector */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        2. Select Resume to Attach
                      </h3>
                      <Link
                        to="/resume"
                        className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                      >
                        Upload / Manage Resumes →
                      </Link>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {resumes.map((r) => {
                        const isSelected = selectedResumeId === r.id;
                        const score = r.overall_score ?? r.ats_score;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => setSelectedResumeId(r.id)}
                            className={`flex items-center justify-between gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
                              isSelected
                                ? 'border-indigo-500 bg-indigo-500/10'
                                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FileText className="w-4 h-4 text-indigo-500 shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                  {r.original_name || r.file_name}
                                </p>
                                <p className="text-[10px] text-slate-500">
                                  {score ? `ATS Score: ${score}/100` : 'Uploaded Resume'}
                                </p>
                              </div>
                            </div>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0" />}
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => setSelectedResumeId('profile')}
                        className={`flex items-center justify-between gap-2.5 rounded-xl border p-3 text-left transition cursor-pointer ${
                          selectedResumeId === 'profile'
                            ? 'border-indigo-500 bg-indigo-500/10'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <User className="w-4 h-4 text-emerald-500 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                              CareerPilot Verified Profile
                            </p>
                            <p className="text-[10px] text-slate-500">
                              {resumes.length === 0 ? 'Recommended when no PDF uploaded' : 'Include profile summary'}
                            </p>
                          </div>
                        </div>
                        {selectedResumeId === 'profile' && (
                          <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* 4. Tailored Cover Pitch */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        3. Tailored Cover Pitch *
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {TONE_OPTIONS.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => handleRegeneratePitch(t.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                              pitchTone === t.id
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                        <button
                          type="button"
                          disabled={tailoring}
                          onClick={() => handleRegeneratePitch(pitchTone)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles className={`w-3 h-3 ${tailoring ? 'animate-spin' : ''}`} />
                          <span>{tailoring ? 'Tailoring...' : 'AI Tailor'}</span>
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={6}
                      required
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      placeholder="Write or tailor your cover note for this role..."
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs text-slate-900 dark:text-white leading-relaxed focus:outline-none focus:border-indigo-500"
                    />
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Tailored using your resume, verified skills, and gaps for {job.company_name}</span>
                      <span>{wordCount} words</span>
                    </div>

                    {tailorInsights && (tailorInsights.resume_bullets?.length > 0 || tailorInsights.interview_prep_tips?.length > 0) && (
                      <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                          <span className="flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            AI Resume Emphasis &amp; Prep Suggestions
                          </span>
                          {tailorInsights.why_company_suggestion && !whyCompany.trim() && (
                            <button
                              type="button"
                              onClick={() => setWhyCompany(tailorInsights.why_company_suggestion)}
                              className="rounded-md bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-indigo-500 transition cursor-pointer"
                            >
                              Auto-fill Company Motivation
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-slate-600 dark:text-slate-300">
                          {tailorInsights.resume_bullets?.length > 0 && (
                            <ul className="space-y-1 list-disc list-inside">
                              {tailorInsights.resume_bullets.slice(0, 2).map((b, i) => (
                                <li key={i}>{b}</li>
                              ))}
                            </ul>
                          )}
                          {tailorInsights.interview_prep_tips?.length > 0 && (
                            <ul className="space-y-1 list-disc list-inside">
                              {tailorInsights.interview_prep_tips.slice(0, 2).map((tip, i) => (
                                <li key={i}>{tip}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 5. Role Logistics & Screening */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      4. Availability &amp; Screening Details
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          Notice / Availability
                        </label>
                        <CustomSelect
                          size="sm"
                          searchable={false}
                          value={availability}
                          onChange={setAvailability}
                          ariaLabel="Notice or Availability"
                          options={AVAILABILITY_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          Location Preference
                        </label>
                        <CustomSelect
                          size="sm"
                          searchable={false}
                          value={relocation}
                          onChange={setRelocation}
                          ariaLabel="Location Preference"
                          options={RELOCATION_OPTIONS.map((opt) => ({ value: opt, label: opt }))}
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1">
                          <Wallet className="w-3.5 h-3.5 text-slate-400" />
                          Expected CTC (Optional)
                        </label>
                        <input
                          type="text"
                          value={expectedSalary}
                          onChange={(e) => setExpectedSalary(e.target.value)}
                          placeholder="e.g. ₹14 LPA / Flexible"
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        Why are you interested in {job.company_name}? (Optional)
                      </label>
                      <input
                        type="text"
                        value={whyCompany}
                        onChange={(e) => setWhyCompany(e.target.value)}
                        placeholder={`Share a brief note on why ${job.title} at ${job.company_name} excites you`}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Modal Submit Footer */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500">
                  Saved directly to your Applications tracking pipeline
                </span>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || loadingContext}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 text-xs font-bold text-white shadow-md transition disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Confirm &amp; Submit Application</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
