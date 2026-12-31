import { useState } from 'react';
import { Briefcase, MapPin, Bookmark, ArrowRight, Check, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import CompanyLogo from '../common/CompanyLogo';
import JobApplicationModal from '../jobs/JobApplicationModal';
import { applicationService } from '../../services/applicationService';

export default function RecommendedJobsCard({ jobs = [] }) {
  const [savedJobs, setSavedJobs] = useState({});
  const [appliedJobs, setAppliedJobs] = useState({});
  const [applyModalJob, setApplyModalJob] = useState(null);

  const handleToggleSave = async (job) => {
    const current = savedJobs[job.id] ?? Boolean(job.isSaved);
    const next = !current;
    setSavedJobs((prev) => ({ ...prev, [job.id]: next }));
    if (next) {
      try {
        await applicationService.createApplication({
          job_id: job.id,
          company_name: job.company_name || job.company,
          role_title: job.title,
          location: job.location || 'India',
          salary_range: job.salary || null,
          status: 'SAVED',
        });
      } catch {}
      toast.success(`Saved "${job.title}" to your job tracker!`, {
        style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '12px' },
      });
    } else {
      toast('Removed from saved jobs.', {
        icon: '📌',
        style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '12px' },
      });
    }
  };

  const handleOpenApplyModal = (job) => {
    setApplyModalJob({
      ...job,
      company_name: job.company_name || job.company,
      logo_url: job.logo_url || job.logo,
      work_mode: job.work_mode || job.workStyle || 'Hybrid',
      match: job.match || {
        match_score: job.matchScore,
        matching_skills: (job.skills || []).map((s) => ({ skill_name: s })),
        missing_skills: [],
      },
    });
  };

  return (
    <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-400">
            <Briefcase className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Recommended Opportunities</h3>
            <p className="text-xs text-slate-400">Matched to your verified skill portfolio</p>
          </div>
        </div>

        <Link to="/jobs" className="text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
          <span>Explore All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Jobs List */}
      <div className="space-y-3">
        {jobs.map((job) => {
          const isSaved = savedJobs[job.id] ?? Boolean(job.isSaved);
          const isApplied = appliedJobs[job.id] ?? Boolean(job.isApplied);

          return (
            <div
              key={job.id}
              className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <CompanyLogo
                  companyName={job.company}
                  logoUrl={job.logo}
                  size="sm"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-xs text-white hover:text-indigo-300 transition cursor-pointer">
                      {job.title}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                      {job.matchScore}% Match
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-400 flex items-center gap-2">
                    <span>{job.company}</span>
                    <span>•</span>
                    <span className="flex items-center gap-0.5 text-slate-500">
                      <MapPin className="w-3 h-3" />
                      {job.location} ({job.workStyle})
                    </span>
                    <span>•</span>
                    <span className="text-emerald-400/90 font-medium">{job.salary}</span>
                  </p>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {job.skills.map((s, idx) => (
                      <span key={idx} className="px-1.5 py-0.5 rounded text-[10px] bg-slate-900 text-slate-400 border border-slate-800">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleSave(job)}
                  title={isSaved ? 'Saved' : 'Save Job'}
                  className={`p-2 rounded-xl border text-xs transition ${
                    isSaved
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
                </button>

                <button
                  type="button"
                  disabled={isApplied}
                  onClick={() => handleOpenApplyModal(job)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1 cursor-pointer ${
                    isApplied
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
                  }`}
                >
                  {isApplied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Applied</span>
                    </>
                  ) : (
                    <>
                      <span>Apply</span>
                      <ExternalLink className="w-3 h-3" />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {applyModalJob && (
        <JobApplicationModal
          job={applyModalJob}
          salaryLabel={applyModalJob.salary}
          onClose={() => setApplyModalJob(null)}
          onSubmitted={(submittedJob) => {
            setAppliedJobs((prev) => ({ ...prev, [submittedJob.id]: true }));
          }}
        />
      )}
    </div>
  );
}
