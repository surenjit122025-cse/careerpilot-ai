import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  Calendar,
  Clock,
  AlertCircle,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  Edit2,
  Trash2,
  ExternalLink,
  TrendingUp,
  Trophy,
  X,
  FileText,
  LayoutGrid,
  List,
  Flame,
  Zap,
  Download,
  Scale
} from 'lucide-react';
import toast from 'react-hot-toast';
import { applicationService } from '../../services/applicationService';
import { useWebSocket } from '../../context/WebSocketContext';
import CustomSelect from '../../components/common/CustomSelect';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import OfferCalculatorModal from '../../components/applications/OfferCalculatorModal';
import { exportApplicationsCsv } from '../../utils/exportUtils';

const COLUMNS = [
  {
    id: 'SAVED',
    title: 'Saved',
    icon: Flame,
    color: 'border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300',
    badge: 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200',
    dot: 'bg-slate-400',
  },
  {
    id: 'APPLIED',
    title: 'Applied',
    icon: Briefcase,
    color: 'border-blue-300 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 text-blue-700 dark:text-blue-300',
    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
    dot: 'bg-blue-500',
  },
  {
    id: 'ASSESSMENT',
    title: 'Assessment',
    icon: FileText,
    color: 'border-amber-300 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  {
    id: 'INTERVIEW',
    title: 'Interview',
    icon: Zap,
    color: 'border-purple-300 dark:border-purple-900/60 bg-purple-50/40 dark:bg-purple-950/20 text-purple-700 dark:text-purple-300',
    badge: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
    dot: 'bg-purple-500',
  },
  {
    id: 'OFFER',
    title: 'Offer',
    icon: Trophy,
    color: 'border-emerald-300 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  {
    id: 'REJECTED',
    title: 'Rejected',
    icon: AlertCircle,
    color: 'border-rose-300 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300',
    badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
];

export default function Applications() {
  const { subscribe } = useWebSocket();
  const [applications, setApplications] = useState([]);
  const [statistics, setStatistics] = useState({
    total_tracked: 0,
    applications: 0,
    interviews: 0,
    offers: 0,
    conversion_rate: 0,
    status_counts: { SAVED: 0, APPLIED: 0, ASSESSMENT: 0, INTERVIEW: 0, REJECTED: 0, OFFER: 0 },
  });
  const [loading, setLoading] = useState(true);

  // Filters & Views
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'table'

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState(null);
  const [viewingApplication, setViewingApplication] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [offerCalcOpen, setOfferCalcOpen] = useState(false);

  // Form State for Create/Edit
  const [formData, setFormData] = useState(() => ({
    company_name: '',
    role_title: '',
    location: '',
    salary_range: '',
    status: 'APPLIED',
    applied_date: new Date().toISOString().split('T')[0],
    deadline: '',
    interview_date: '',
    notes: '',
    job_url: '',
    contact_person: '',
    contact_email: '',
  }));

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      const filters = {
        search: searchTerm,
        status: statusFilter,
        sort: sortBy,
      };
      const result = await applicationService.getApplications(filters);
      setApplications(result.applications || []);
      if (result.statistics) {
        setStatistics(result.statistics);
      }
    } catch (err) {
      console.error('Failed to fetch applications', err);
      toast.error('Unable to fetch job applications');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter, sortBy]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const result = await applicationService.getApplications({
          search: searchTerm,
          status: statusFilter,
          sort: sortBy,
        });
        if (!active) return;
        setApplications(result.applications || []);
        if (result.statistics) {
          setStatistics(result.statistics);
        }
      } catch (err) {
        if (active) {
          console.error('Failed to fetch applications', err);
          toast.error('Unable to fetch job applications');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [searchTerm, statusFilter, sortBy]);

  useEffect(() => {
    const unsub = subscribe('application:status_update', (updated) => {
      if (updated?.company_name && updated?.status) {
        toast.success(`${updated.company_name}: Status updated to ${updated.status}`);
      }
      fetchApplications();
    });
    return () => unsub();
  }, [subscribe, fetchApplications]);

  const openCreateModal = (defaultStatus = 'APPLIED') => {
    setFormData({
      company_name: '',
      role_title: '',
      location: '',
      salary_range: '',
      status: defaultStatus,
      applied_date: defaultStatus === 'SAVED' ? '' : new Date().toISOString().split('T')[0],
      deadline: '',
      interview_date: '',
      notes: '',
      job_url: '',
      contact_person: '',
      contact_email: '',
    });
    setEditingApplication(null);
    setIsCreateModalOpen(true);
  };

  const openEditModal = (app, e) => {
    if (e) e.stopPropagation();
    setFormData({
      company_name: app.company_name || '',
      role_title: app.role_title || '',
      location: app.location || '',
      salary_range: app.salary_range || '',
      status: app.status || 'APPLIED',
      applied_date: app.applied_date ? app.applied_date.split('T')[0] : '',
      deadline: app.deadline ? app.deadline.split('T')[0] : '',
      interview_date: app.interview_date ? app.interview_date.substring(0, 16) : '',
      notes: app.notes || '',
      job_url: app.job_url || '',
      contact_person: app.contact_person || '',
      contact_email: app.contact_email || '',
    });
    setEditingApplication(app);
    setIsCreateModalOpen(true);
  };

  const handleSaveApplication = async (e) => {
    e.preventDefault();
    if (!formData.company_name.trim() || !formData.role_title.trim()) {
      toast.error('Company name and Role title are required');
      return;
    }

    try {
      const payload = {
        ...formData,
        applied_date: formData.applied_date || null,
        deadline: formData.deadline || null,
        interview_date: formData.interview_date ? new Date(formData.interview_date).toISOString() : null,
      };

      if (editingApplication) {
        await applicationService.updateApplication(editingApplication.id, payload);
        toast.success(`Updated application for ${formData.company_name}`);
      } else {
        await applicationService.createApplication(payload);
        toast.success(`Tracked application for ${formData.company_name}`);
      }

      setIsCreateModalOpen(false);
      setEditingApplication(null);
      fetchApplications();
    } catch (err) {
      console.error('Save application error', err);
      toast.error(err.response?.data?.message || 'Failed to save application');
    }
  };

  const handleStatusChange = async (appId, newStatus, e) => {
    if (e) e.stopPropagation();
    try {
      await applicationService.updateApplication(appId, { status: newStatus });
      toast.success(`Moved to ${newStatus}`);
      fetchApplications();
    } catch (err) {
      console.error('Update status error', err);
      toast.error('Failed to change status');
    }
  };

  const handleDelete = (appId, companyName, e) => {
    if (e) e.stopPropagation();
    setConfirmDialog({
      title: 'Remove Application',
      message: `Are you sure you want to remove the application for ${companyName}?`,
      confirmLabel: 'Remove',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await applicationService.deleteApplication(appId);
          toast.success(`Deleted application for ${companyName}`);
          if (viewingApplication && viewingApplication.id === appId) {
            setViewingApplication(null);
          }
          fetchApplications();
        } catch (err) {
          console.error('Delete application error', err);
          toast.error('Failed to delete application');
        }
      },
    });
  };

  // Group applications by status for Kanban columns
  const kanbanGroups = useMemo(() => {
    const groups = {
      SAVED: [],
      APPLIED: [],
      ASSESSMENT: [],
      INTERVIEW: [],
      OFFER: [],
      REJECTED: [],
    };
    applications.forEach((app) => {
      const st = app.status ? app.status.toUpperCase() : 'APPLIED';
      if (groups[st]) {
        groups[st].push(app);
      }
    });
    return groups;
  }, [applications]);

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* 1. Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
              Job Application Tracker
            </h1>
            <p className="text-sm text-indigo-200/90 leading-relaxed">
              Track your recruitment pipeline across stages from saved targets and take-home assessments to final round interviews and signed offers.
            </p>
          </div>

          <div className="flex flex-wrap shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setOfferCalcOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 hover:bg-emerald-500/25 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-200 backdrop-blur-md transition cursor-pointer"
            >
              <Scale className="h-4 w-4" />
              <span>CTC / Offer Calc</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (applications.length === 0) {
                  toast.error('No applications to export yet.');
                  return;
                }
                exportApplicationsCsv(applications);
                toast.success(`Exported ${applications.length} applications to CSV`);
              }}
              className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 hover:bg-white/15 px-4 py-3 text-xs sm:text-sm font-semibold text-white backdrop-blur-md transition cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => openCreateModal('APPLIED')}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 hover:shadow-indigo-500/40 transition-all active:scale-95"
            >
              <Plus className="h-4 w-4" />
              Track Application
            </button>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 right-36 h-56 w-56 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
      </div>

      {/* 2. Pipeline Statistics Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {/* Metric 1: Applications */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Applications
            </span>
            <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
              {statistics.applications}
            </div>
            <p className="text-[11px] text-slate-400">Total submitted</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200/50">
            <Briefcase className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 2: Interviews */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Interviews
            </span>
            <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
              {statistics.interviews}
            </div>
            <p className="text-[11px] text-purple-600 dark:text-purple-400 font-medium">
              {statistics.interview_rate}% interview rate
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-400 border border-purple-200/50">
            <Zap className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 3: Offers */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Offers
            </span>
            <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
              {statistics.offers}
            </div>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">Offers received</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200/50">
            <Trophy className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 4: Conversion Rate */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Conversion Rate
            </span>
            <div className="mt-1 text-2xl font-black text-slate-900 dark:text-white">
              {statistics.conversion_rate}%
            </div>
            <p className="text-[11px] text-slate-400">Applications to offers</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200/50">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* 3. Toolbar: Search, Filters, Sorting & View Toggle */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative min-w-[240px] flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by company, role, or notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-9 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter */}
          <CustomSelect
            size="sm"
            icon={Filter}
            searchable={false}
            value={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="Filter applications by status"
            className="min-w-[175px]"
            options={[
              { value: 'all', label: 'All Statuses', badge: applications.length },
              ...COLUMNS.map((c) => ({
                value: c.id,
                label: c.title,
                badge: statistics.status_counts[c.id] || 0,
              })),
            ]}
          />

          {/* Sorting */}
          <CustomSelect
            size="sm"
            icon={ArrowUpDown}
            searchable={false}
            value={sortBy}
            onChange={setSortBy}
            ariaLabel="Sort applications"
            className="min-w-[215px]"
            options={[
              { value: 'recent', label: 'Sort: Recently Updated' },
              { value: 'applied_desc', label: 'Sort: Applied Date (Newest)' },
              { value: 'applied_asc', label: 'Sort: Applied Date (Oldest)' },
              { value: 'deadline_asc', label: 'Sort: Nearest Deadline' },
              { value: 'interview_asc', label: 'Sort: Upcoming Interview' },
              { value: 'company_asc', label: 'Sort: Company Name (A-Z)' },
            ]}
          />
        </div>

        {/* View Switcher (Kanban vs Table) */}
        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
          <button
            onClick={() => setViewMode('kanban')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              viewMode === 'kanban'
                ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Kanban
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              viewMode === 'table'
                ? 'bg-white text-indigo-600 shadow-xs dark:bg-slate-900 dark:text-indigo-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Table
          </button>
        </div>
      </div>

      {/* 4. Kanban View or Table View */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {COLUMNS.map((col) => (
            <div key={`skel-col-${col.id}`} className="space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="h-6 w-24 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
              <div className="h-32 bg-slate-100 dark:bg-slate-800/50 rounded-xl animate-pulse" />
              <div className="h-28 bg-slate-100 dark:bg-slate-800/50 rounded-xl animate-pulse" />
            </div>
          ))}
        </div>
      ) : viewMode === 'kanban' ? (
        /* Kanban Interface */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-start">
          {COLUMNS.map((col) => {
            const columnApps = kanbanGroups[col.id] || [];
            return (
              <div
                key={col.id}
                className={`flex flex-col rounded-2xl border ${col.color} p-3.5 shadow-2xs min-h-[500px]`}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      {col.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${col.badge}`}>
                      {columnApps.length}
                    </span>
                    <button
                      onClick={() => openCreateModal(col.id)}
                      title={`Add ${col.title} application`}
                      className="rounded-lg p-1 text-slate-400 hover:bg-white hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Column Cards */}
                <div className="mt-3 flex flex-col gap-3 flex-1">
                  {columnApps.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-slate-400">
                      <p className="text-xs font-medium">No applications</p>
                      <button
                        onClick={() => openCreateModal(col.id)}
                        className="mt-2 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        + Add application
                      </button>
                    </div>
                  ) : (
                    columnApps.map((app) => (
                      <motion.div
                        key={app.id}
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        onClick={() => setViewingApplication(app)}
                        className="group relative cursor-pointer rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-xs transition-all hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {app.company_name}
                            </span>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => openEditModal(app, e)}
                                title="Edit application"
                                className="rounded p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                              >
                                <Edit2 className="h-3 w-3" />
                              </button>
                              <button
                                onClick={(e) => handleDelete(app.id, app.company_name, e)}
                                title="Delete"
                                className="rounded p-1 text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>

                          <h4 className="text-xs font-medium text-slate-600 dark:text-slate-300 line-clamp-1">
                            {app.role_title}
                          </h4>

                          {/* Metadata row */}
                          <div className="space-y-1 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                            {app.applied_date && (
                              <div className="flex items-center gap-1.5">
                                <Calendar className="h-3 w-3 text-slate-400" />
                                <span>Applied: {formatDate(app.applied_date)}</span>
                              </div>
                            )}

                            {app.deadline && (
                              <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
                                <Clock className="h-3 w-3" />
                                <span>Deadline: {formatDate(app.deadline)}</span>
                              </div>
                            )}

                            {app.interview_date && (
                              <div className="flex items-center gap-1.5 rounded-md bg-purple-50 px-2 py-0.5 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 font-bold">
                                <Zap className="h-3 w-3" />
                                <span>Interview: {formatDate(app.interview_date)}</span>
                              </div>
                            )}
                          </div>

                          {/* Notes snippet */}
                          {app.notes && (
                            <p className="line-clamp-2 text-[11px] italic text-slate-400 dark:text-slate-500 border-t border-slate-100 pt-1.5 dark:border-slate-800">
                              "{app.notes}"
                            </p>
                          )}

                          {/* Quick Status Advance Dropdown */}
                          <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                            <span className="text-[10px] uppercase font-semibold text-slate-400">
                              Status:
                            </span>
                            <div className="min-w-[120px]" onClick={(e) => e.stopPropagation()}>
                              <CustomSelect
                                value={app.status}
                                size="xs"
                                ariaLabel="Application Status"
                                onChange={(val) => handleStatusChange(app.id, val)}
                                options={COLUMNS.map((c) => ({ value: c.id, label: c.title }))}
                              />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 dark:bg-slate-800/60 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3.5 px-4">Company</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Applied Date</th>
                <th className="py-3.5 px-4">Deadline</th>
                <th className="py-3.5 px-4">Interview Date</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {applications.map((app) => {
                const col = COLUMNS.find(c => c.id === app.status) || COLUMNS[1];
                return (
                  <tr
                    key={app.id}
                    onClick={() => setViewingApplication(app)}
                    className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      {app.company_name}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700 dark:text-slate-300">
                      {app.role_title}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${col.badge}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${col.dot}`} />
                        {col.title}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {formatDate(app.applied_date) || '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {formatDate(app.deadline) || '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">
                      {app.interview_date ? (
                        <span className="font-bold text-purple-600 dark:text-purple-400">
                          {formatDate(app.interview_date)}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => openEditModal(app, e)}
                          className="rounded p-1 text-slate-400 hover:text-indigo-600"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(app.id, app.company_name, e)}
                          className="rounded p-1 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. Create / Edit Application Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateModalOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <div className="border-b border-slate-200 p-6 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {editingApplication ? 'Edit Job Application' : 'Track New Application'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Record recruitment milestones, upcoming deadlines, and interview notes
                  </p>
                </div>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveApplication} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                {/* Company and Role */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Google, Stripe"
                      value={formData.company_name}
                      onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Role Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Software Engineer"
                      value={formData.role_title}
                      onChange={(e) => setFormData({ ...formData, role_title: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                {/* Location and Salary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Location / Work Mode
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. San Francisco, CA (Hybrid)"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Salary Range
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. $160,000 - $210,000"
                      value={formData.salary_range}
                      onChange={(e) => setFormData({ ...formData, salary_range: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                {/* Status Selection */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Application Stage *
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {COLUMNS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, status: c.id })}
                        className={`rounded-xl border p-2 text-center text-xs font-bold transition-all ${
                          formData.status === c.id
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-xs dark:bg-indigo-950/40 dark:text-indigo-300'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {c.title}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dates: Applied, Deadline, Interview */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Applied Date
                    </label>
                    <input
                      type="date"
                      value={formData.applied_date}
                      onChange={(e) => setFormData({ ...formData, applied_date: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2 text-xs text-slate-900 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Deadline / Expiration
                    </label>
                    <input
                      type="date"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2 text-xs text-slate-900 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Interview Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.interview_date}
                      onChange={(e) => setFormData({ ...formData, interview_date: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2 text-xs text-slate-900 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                {/* Contacts & URL */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Job Posting URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={formData.job_url}
                      onChange={(e) => setFormData({ ...formData, job_url: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Recruiter / Contact Person
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sarah Jenkins"
                      value={formData.contact_person}
                      onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Interview Preparation & Notes
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Log recruiter feedback, technical round questions, compensation discussions..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="rounded-xl px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-indigo-500"
                  >
                    {editingApplication ? 'Save Changes' : 'Record Application'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. View Details Modal */}
      <AnimatePresence>
        {viewingApplication && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setViewingApplication(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <div className="border-b border-slate-200 p-6 dark:border-slate-800 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                      {viewingApplication.company_name}
                    </span>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {viewingApplication.location || 'Remote'}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {viewingApplication.role_title}
                  </h3>
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                      COLUMNS.find(c => c.id === viewingApplication.status)?.badge || ''
                    }`}>
                      {viewingApplication.status}
                    </span>
                    {viewingApplication.salary_range && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {viewingApplication.salary_range}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setViewingApplication(null)}
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
                {/* Timeline */}
                <div className="grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">Applied</span>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                      {formatDate(viewingApplication.applied_date) || 'Not set'}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">Deadline</span>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                      {formatDate(viewingApplication.deadline) || 'None'}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">Interview</span>
                    <p className="text-xs font-bold text-purple-600 dark:text-purple-400 mt-0.5">
                      {formatDate(viewingApplication.interview_date) || 'None scheduled'}
                    </p>
                  </div>
                </div>

                {/* Notes */}
                {viewingApplication.notes && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Candidate Notes & Strategy
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/40">
                      {viewingApplication.notes}
                    </p>
                  </div>
                )}

                {/* Job Link */}
                {viewingApplication.job_url && (
                  <div>
                    <a
                      href={viewingApplication.job_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open Job Requisition Page
                    </a>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 p-4 px-6 dark:border-slate-800 flex items-center justify-between">
                <button
                  onClick={(e) => handleDelete(viewingApplication.id, viewingApplication.company_name, e)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove Application
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      const app = viewingApplication;
                      setViewingApplication(null);
                      openEditModal(app, e);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit Details
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={Boolean(confirmDialog)}
        title={confirmDialog?.title}
        message={confirmDialog?.message}
        confirmLabel={confirmDialog?.confirmLabel}
        onConfirm={confirmDialog?.onConfirm}
        onCancel={() => setConfirmDialog(null)}
      />

      <OfferCalculatorModal
        isOpen={offerCalcOpen}
        onClose={() => setOfferCalcOpen(false)}
        initialOffers={applications.filter((a) => a.status === 'OFFER')}
      />
    </div>
  );
}
