import { useState, useEffect, useCallback } from 'react';
import {
  Building2,
  Search,
  PlusCircle,
  Trash2,
  ExternalLink,
  MapPin,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CustomSelect from '../../components/common/CustomSelect';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { adminService } from '../../services/adminService';
import CompanyLogo from '../../components/common/CompanyLogo';

export default function CompaniesJobs() {
  const [activeTab, setActiveTab] = useState('companies'); // 'companies' | 'jobs'
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [jobStatusFilter, setJobStatusFilter] = useState('all');
  const [confirmDialog, setConfirmDialog] = useState(null);

  // New Company Modal state
  const [showCreateCompanyModal, setShowCreateCompanyModal] = useState(false);
  const [companyForm, setCompanyForm] = useState({
    name: '',
    industry: 'Enterprise Software & AI',
    website: '',
    location: 'San Francisco, CA & Remote',
    company_size: '100-500 employees',
    description: '',
  });

  const loadCompanies = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getCompanies({ search: searchTerm });
      setCompanies(res.companies || []);
    } catch {
      toast.error('Failed to load companies');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getJobs({
        search: searchTerm,
        status: jobStatusFilter,
      });
      setJobs(res.jobs || []);
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, jobStatusFilter]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        if (activeTab === 'companies') {
          const res = await adminService.getCompanies({ search: searchTerm });
          if (active) setCompanies(res.companies || []);
        } else {
          const res = await adminService.getJobs({
            search: searchTerm,
            status: jobStatusFilter,
          });
          if (active) setJobs(res.jobs || []);
        }
      } catch {
        if (active) toast.error(activeTab === 'companies' ? 'Failed to load companies' : 'Failed to load jobs');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [activeTab, jobStatusFilter, searchTerm]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (activeTab === 'companies') loadCompanies();
    else loadJobs();
  };

  const handleCreateCompany = async (e) => {
    e.preventDefault();
    if (!companyForm.name.trim()) {
      toast.error('Company name is required');
      return;
    }
    try {
      await adminService.createCompany(companyForm);
      toast.success('Company added to registry');
      setShowCreateCompanyModal(false);
      setCompanyForm({
        name: '',
        industry: 'Enterprise Software & AI',
        website: '',
        location: 'San Francisco, CA & Remote',
        company_size: '100-500 employees',
        description: '',
      });
      loadCompanies();
    } catch {
      toast.error('Failed to create company');
    }
  };

  const handleDeleteCompany = (companyId) => {
    setConfirmDialog({
      title: 'Delete Company',
      message: 'Delete this company? Associated jobs and recruiter affiliations will be affected.',
      confirmLabel: 'Delete Company',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await adminService.deleteCompany(companyId);
          toast.success('Company deleted');
          setCompanies(companies.filter((c) => c.id !== companyId));
        } catch {
          toast.error('Failed to delete company');
        }
      },
    });
  };

  const handleJobStatusChange = async (jobId, newStatus) => {
    try {
      await adminService.updateJobStatus(jobId, { status: newStatus });
      toast.success(`Job requisition status updated to ${newStatus}`);
      setJobs(jobs.map((j) => (j.id === jobId ? { ...j, status: newStatus } : j)));
    } catch {
      toast.error('Failed to update job status');
    }
  };

  const handleDeleteJob = (jobId) => {
    setConfirmDialog({
      title: 'Delete Job Requisition',
      message: 'Delete this job requisition? Applicants will no longer see this listing.',
      confirmLabel: 'Delete Job',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await adminService.deleteJob(jobId);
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
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Building2 className="w-6 h-6 text-rose-400" />
            Companies & Job Requisitions
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Maintain employer profiles, oversee live requisitions, and audit applicant traffic.
          </p>
        </div>

        {/* Tab Switcher & Action */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-850 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => setActiveTab('companies')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'companies'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Companies ({companies.length})
            </button>
            <button
              onClick={() => setActiveTab('jobs')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'jobs'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Jobs ({jobs.length})
            </button>
          </div>

          {activeTab === 'companies' && (
            <button
              onClick={() => setShowCreateCompanyModal(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 hover:from-rose-600 hover:to-indigo-700 text-white text-xs font-semibold shadow-lg shadow-rose-500/20 flex items-center gap-1.5 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              Add Company
            </button>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-850 p-4 rounded-2xl border border-slate-800">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={activeTab === 'companies' ? 'Search companies by name, industry, or location...' : 'Search jobs by title, company, or location...'}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-rose-500 transition-colors"
          />
        </form>

        {activeTab === 'jobs' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Status:</span>
            <div className="min-w-[130px]">
              <CustomSelect
                value={jobStatusFilter}
                size="xs"
                ariaLabel="Filter jobs by status"
                onChange={(val) => setJobStatusFilter(val)}
                options={[
                  { value: 'all', label: 'All Statuses' },
                  { value: 'OPEN', label: 'OPEN' },
                  { value: 'CLOSED', label: 'CLOSED' },
                  { value: 'DRAFT', label: 'DRAFT' },
                ]}
              />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : activeTab === 'companies' ? (
        /* COMPANIES DIRECTORY */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((c) => (
            <div
              key={c.id}
              className="p-5 rounded-2xl bg-slate-850 border border-slate-800 hover:border-slate-700 transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <CompanyLogo
                      companyName={c.name}
                      logoUrl={c.logo_url}
                      size="sm"
                    />
                    <div>
                      <h3 className="text-base font-bold text-white">{c.name}</h3>
                      <p className="text-xs text-rose-400 font-semibold">{c.industry || 'Technology'}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteCompany(c.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete company"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {c.description && (
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {c.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    {c.location || 'Remote'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-500" />
                    {c.company_size || '100+'}
                  </span>
                </div>
              </div>

              {/* Stats Footer */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400">
                  <strong className="text-white">{c.recruiters_count || 0}</strong> recruiters •{' '}
                  <strong className="text-white">{c.jobs_count || 0}</strong> jobs
                </span>
                {c.website && (
                  <a
                    href={c.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                  >
                    Website
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* JOBS PLATFORM DIRECTORY */
        <div className="bg-slate-850 rounded-2xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Requisition</th>
                  <th className="p-4">Company & Location</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Applicant Volume</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300 font-medium">
                {jobs.map((j) => (
                  <tr key={j.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-white text-sm">{j.title}</div>
                      <div className="text-[11px] text-indigo-400 font-semibold">{j.career_role_title}</div>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2.5">
                        <CompanyLogo
                          companyName={j.company_name}
                          logoUrl={j.company_logo_url}
                          size="xs"
                        />
                        <div>
                          <div className="font-semibold text-white">{j.company_name}</div>
                          <div className="text-[11px] text-slate-400">{j.location} ({j.work_mode})</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="min-w-[105px]">
                        <CustomSelect
                          value={j.status}
                          size="xs"
                          ariaLabel="Job Status"
                          onChange={(val) => handleJobStatusChange(j.id, val)}
                          options={[
                            { value: 'OPEN', label: 'OPEN' },
                            { value: 'CLOSED', label: 'CLOSED' },
                            { value: 'DRAFT', label: 'DRAFT' },
                          ]}
                        />
                      </div>
                    </td>

                    <td className="p-4 font-bold text-slate-200">
                      {j.applicants_count || 0} applicants
                    </td>

                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDeleteJob(j.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Delete job requisition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Company Modal */}
      {showCreateCompanyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Building2 className="w-5 h-5 text-rose-400" />
                Register Employer Organization
              </h3>
              <button
                onClick={() => setShowCreateCompanyModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCompany} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Company Name *</label>
                <input
                  type="text"
                  required
                  value={companyForm.name}
                  onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                  placeholder="e.g. OpenAI, DeepMind, Stripe"
                  className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Industry</label>
                  <input
                    type="text"
                    value={companyForm.industry}
                    onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Location</label>
                  <input
                    type="text"
                    value={companyForm.location}
                    onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Company Size</label>
                  <input
                    type="text"
                    value={companyForm.company_size}
                    onChange={(e) => setCompanyForm({ ...companyForm, company_size: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Website URL</label>
                  <input
                    type="url"
                    value={companyForm.website}
                    onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })}
                    placeholder="https://"
                    className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Description</label>
                <textarea
                  rows={3}
                  value={companyForm.description}
                  onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })}
                  placeholder="Company mission and engineering charter..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateCompanyModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 text-white text-xs font-semibold shadow-lg shadow-rose-500/20"
                >
                  Save Company
                </button>
              </div>
            </form>
          </div>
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
