import { useState } from 'react';
import { Briefcase, MapPin, DollarSign, Bookmark, ArrowRight, Check, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function RecommendedJobsCard({ jobs = [] }) {
  const [savedJobs, setSavedJobs] = useState({});
  const [appliedJobs, setAppliedJobs] = useState({});

  const handleToggleSave = (jobId, title) => {
    const next = !savedJobs[jobId];
    setSavedJobs((prev) => ({ ...prev, [jobId]: next }));
    if (next) {
      toast.success(`Saved "${title}" to your job tracker!`, {
        style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '12px' },
      });
    } else {
      toast('Removed from saved jobs.', {
        icon: '📌',
        style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '12px' },
      });
    }
  };

  const handleQuickApply = (jobId, company) => {
    setAppliedJobs((prev) => ({ ...prev, [jobId]: true }));
    toast.success(`Application submitted to ${company}! Track in Applications tab.`, {
      style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '12px' },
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
          const isSaved = savedJobs[job.id];
          const isApplied = appliedJobs[job.id];

          return (
            <div
              key={job.id}
              className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-xl shrink-0">
                  {job.logo}
                </div>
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
                  onClick={() => handleToggleSave(job.id, job.title)}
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
                  onClick={() => handleQuickApply(job.id, job.company)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1 ${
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
    </div>
  );
}
