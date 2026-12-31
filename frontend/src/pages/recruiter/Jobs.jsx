import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  PlusCircle,
  Search,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Edit2,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { recruiterService } from '../../services/recruiterService';
import CompanyLogo from '../../components/common/CompanyLogo';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(null);

  const loadJobs = useCallback(async (searchOverride = searchTerm) => {
    try {
      setLoading(true);
      const data = await recruiterService.getJobs({
        status: statusFilter,
        search: searchOverride,
      });
      setJobs(data);
    } catch {
      toast.error('Failed to load job requisitions');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchTerm]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const data = await recruiterService.getJobs({
          status: statusFilter,
          search: searchTerm,
        });
        if (active) setJobs(data);
      } catch {
        if (active) toast.error('Failed to load job requisitions');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [statusFilter, searchTerm]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadJobs(searchTerm);
  };

  const handleDelete = (jobId, e) => {
    e.stopPropagation();
    setConfirmDialog({
      title: 'Delete Job Requisition',
      message: 'Are you sure you want to delete this job requisition? This action cannot be undone.',
      confirmLabel: 'Delete Requisition',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await recruiterService.deleteJob(jobId);
          toast.success('Job requisition deleted');
          setJobs(jobs.filter((j) => j.id !== jobId));
        } catch {
          toast.error('Failed to delete job');
        }
      },
    });
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-indigo-400" />
            Job Requisitions
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your open engineering requisitions, track applicant volume, and inspect candidate rankings.
          </p>
        </div>

        <Link
          to="/recruiter/jobs/create"
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white text-sm font-semibold shadow-lg shadow-indigo-500/20 flex items-center gap-2 transition-all self-start md:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          Create New Job
        </Link>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-850 p-4 rounded-2xl border border-slate-800">
        {/* Status Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {['all', 'OPEN', 'CLOSED', 'DRAFT'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-72">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by role or title..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </form>
      </div>

      {/* Jobs Listing */}
      {loading ? (
        <div className="text-center py-16 text-sm text-slate-400">Loading requisitions...</div>
      ) : jobs.length === 0 ? (
        <div className="bg-slate-800/40 border border-slate-700/60 rounded-2xl p-12 text-center space-y-4">
          <Briefcase className="w-12 h-12 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-white">No Job Requisitions Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You haven't posted any jobs under this filter yet. Create your first engineering opening to begin matching candidates.
          </p>
          <Link
            to="/recruiter/jobs/create"
            className="inline-flex px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-all"
          >
            Post Requisition
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-slate-800/70 border border-slate-700/70 hover:border-indigo-500/50 rounded-2xl p-5 md:p-6 transition-all duration-200 space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <CompanyLogo
                    companyName={job.company_name || 'Company'}
                    logoUrl={job.company_logo_url}
                    size="md"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          job.status === 'OPEN'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-slate-700/50 text-slate-400 border-slate-600'
                        }`}
                      >
                        {job.status}
                      </span>
                      <span className="text-xs font-semibold text-indigo-400">
                        {job.career_role_title}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white">{job.title}</h3>
                  </div>
                </div>

                {/* Pipeline Counts */}
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <div className="text-sm font-bold text-white">{job.applicant_count || 0}</div>
                    <div className="text-[10px] text-slate-400 uppercase">Applicants</div>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <div className="text-sm font-bold text-purple-400">{job.shortlisted_count || 0}</div>
                    <div className="text-[10px] text-slate-400 uppercase">Shortlisted</div>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <div className="text-sm font-bold text-amber-400">{job.interview_count || 0}</div>
                    <div className="text-[10px] text-slate-400 uppercase">Interviews</div>
                  </div>
                </div>
              </div>

              {/* Meta details */}
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  {job.location} ({job.work_mode})
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  {job.experience_level} • {job.min_experience_years > 0 ? `${job.min_experience_years}+ yrs` : 'Entry'}
                </span>
                {job.salary_max > 0 && (
                  <span className="flex items-center gap-1 font-semibold text-slate-300">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    ${(job.salary_min / 1000).toFixed(0)}k - ${(job.salary_max / 1000).toFixed(0)}k
                  </span>
                )}
              </div>

              {/* Required Skills */}
              {job.skills && job.skills.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-semibold text-slate-400 mr-1">Required Skills:</span>
                  {job.skills.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded text-[11px] bg-slate-900 text-slate-300 border border-slate-700"
                    >
                      {s.skill_name}
                      {s.importance === 'Critical' && (
                        <span className="ml-1 text-rose-400 font-bold">*</span>
                      )}
                    </span>
                  ))}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-700/60">
                <Link
                  to={`/recruiter/candidates?job_id=${job.id}`}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-semibold border border-indigo-500/30 flex items-center gap-1.5 transition-all"
                >
                  <Users className="w-3.5 h-3.5" />
                  View Ranked Candidates
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/recruiter/jobs/edit/${job.id}`}
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
                    title="Edit Requisition"
                  >
                    <Edit2 className="w-4 h-4" />
                  </Link>

                  <button
                    onClick={(e) => handleDelete(job.id, e)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                    title="Delete Requisition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmDialog)}
        title={confirmDialog?.title}
        message={confirmDialog?.message}
        confirmLabel={confirmDialog?.confirmLabel}
        onConfirm={confirmDialog?.onConfirm}
        onCancel={() => setConfirmDialog(null)}
      />
    </div>
  );
}
