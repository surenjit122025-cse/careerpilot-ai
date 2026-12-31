import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  Building2,
  MapPin,
  Sparkles,
  Search,
  CheckCircle2,
  AlertTriangle,
  ArrowUpDown,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  BookmarkCheck,
  X,
  RefreshCw,
  Zap,
  Layers,
  Target,
  Compass,
  Check,
  ArrowRight,
  Info
} from 'lucide-react';
import toast from 'react-hot-toast';
import { jobService } from '../../services/jobService';
import { applicationService } from '../../services/applicationService';
import { assistantService } from '../../services/assistantService';
import { Link } from 'react-router-dom';
import { SkeletonCard } from '../../components/common/SkeletonLoader';
import CompanyLogo from '../../components/common/CompanyLogo';
import CustomSelect from '../../components/common/CustomSelect';
import JobApplicationModal from '../../components/jobs/JobApplicationModal';

const RECOMMENDATION_STYLES = {
  'Strong Match': {
    badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    ring: 'ring-emerald-500/30',
    bar: 'from-emerald-500 to-teal-500',
    text: 'text-emerald-600 dark:text-emerald-400',
  },
  'Good Match': {
    badge: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30',
    ring: 'ring-indigo-500/30',
    bar: 'from-indigo-500 to-blue-500',
    text: 'text-indigo-600 dark:text-indigo-400',
  },
  'Moderate Match': {
    badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    ring: 'ring-amber-500/30',
    bar: 'from-amber-500 to-orange-500',
    text: 'text-amber-600 dark:text-amber-400',
  },
  'Reach': {
    badge: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30',
    ring: 'ring-purple-500/30',
    bar: 'from-purple-500 to-pink-500',
    text: 'text-purple-600 dark:text-purple-400',
  },
};

const WORK_MODE_STYLES = {
  Remote: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
  Hybrid: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  'On-site': 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/20',
};

const IMPORTANCE_STYLES = {
  Critical: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 font-semibold',
  High: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
  Medium: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30',
  Preferred: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/30',
};

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [availableFilters, setAvailableFilters] = useState({
    roles: [],
    locations: [],
    companies: [],
    experienceLevels: ['Entry-level', 'Mid-level', 'Senior', 'Lead'],
    workModes: ['Remote', 'Hybrid', 'On-site'],
  });

  // Filter & Search states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedExperience, setSelectedExperience] = useState('all');
  const [selectedWorkMode, setSelectedWorkMode] = useState('all');
  const [selectedCompany, setSelectedCompany] = useState('all');
  const [sortBy, setSortBy] = useState('match');

  // Interactive states
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'analysis'
  const [bookmarkedJobs, setBookmarkedJobs] = useState([]);
  const [savedAppMap, setSavedAppMap] = useState({});
  const [prepBriefByJob, setPrepBriefByJob] = useState({});
  const [loadingPrepBrief, setLoadingPrepBrief] = useState(false);
  const [appliedJobs, setAppliedJobs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cp_applied_jobs') || '[]');
    } catch {
      return [];
    }
  });

  // Fetch Recommended Top Jobs
  useEffect(() => {
    let active = true;
    const fetchRecommendations = async () => {
      try {
        const data = await jobService.getRecommendedJobs(4);
        if (active) setRecommendedJobs(data);
      } catch (err) {
        if (active) console.error('Failed to load recommended jobs', err);
      }
    };
    fetchRecommendations();
    return () => {
      active = false;
    };
  }, []);

  // Fetch Jobs Catalog with filters
  const fetchJobs = async (page = 1) => {
    try {
      setLoading(true);
      const filters = {
        search: searchTerm,
        role: selectedRole,
        location: selectedLocation,
        experience: selectedExperience,
        workMode: selectedWorkMode,
        company: selectedCompany,
        sort: sortBy,
      };
      const result = await jobService.getJobs(filters, { page, limit: 9 });
      setJobs(result.jobs || []);
      setPagination(result.pagination || { page: 1, limit: 9, total: 0, totalPages: 1 });
      if (result.availableFilters) {
        setAvailableFilters(prev => ({
          ...prev,
          ...result.availableFilters,
        }));
      }
    } catch (err) {
      console.error('Failed to fetch jobs', err);
      toast.error('Unable to fetch job listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const result = await jobService.getJobs(
          {
            search: searchTerm,
            role: selectedRole,
            location: selectedLocation,
            experience: selectedExperience,
            workMode: selectedWorkMode,
            company: selectedCompany,
            sort: sortBy,
          },
          { page: 1, limit: 9 }
        );
        if (!active) return;
        setJobs(result.jobs || []);
        setPagination(result.pagination || { page: 1, limit: 9, total: 0, totalPages: 1 });
        if (result.availableFilters) {
          setAvailableFilters(prev => ({
            ...prev,
            ...result.availableFilters,
          }));
        }
      } catch (err) {
        if (active) {
          console.error('Failed to fetch jobs', err);
          toast.error('Unable to fetch job listings');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [searchTerm, selectedRole, selectedLocation, selectedExperience, selectedWorkMode, selectedCompany, sortBy]);

  const toggleBookmark = async (jobId, e) => {
    if (e) e.stopPropagation();
    const isCurrentlyBookmarked = bookmarkedJobs.includes(jobId);
    const jobObj =
      jobs.find((j) => j.id === jobId) ||
      recommendedJobs.find((j) => j.id === jobId) ||
      (selectedJob?.id === jobId ? selectedJob : null);

    if (isCurrentlyBookmarked) {
      setBookmarkedJobs((prev) => prev.filter((id) => id !== jobId));
      const existingAppId = savedAppMap[jobId];
      if (existingAppId) {
        setSavedAppMap((prev) => {
          const copy = { ...prev };
          delete copy[jobId];
          return copy;
        });
        applicationService.deleteApplication(existingAppId).catch(() => {});
      }
      toast.success('Job removed from saved tracker');
    } else {
      setBookmarkedJobs((prev) => (prev.includes(jobId) ? prev : [...prev, jobId]));
      if (jobObj) {
        try {
          const created = await applicationService.createApplication({
            job_id: jobObj.id,
            company_name: jobObj.company_name || jobObj.company || 'Company',
            role_title: jobObj.title || 'Engineer',
            location: jobObj.location || 'India',
            salary_range: jobObj.salary || null,
            status: 'SAVED',
          });
          if (created?.id) {
            setSavedAppMap((prev) => ({ ...prev, [jobId]: created.id }));
          }
        } catch {}
      }
      toast.success('Job saved to your application tracker!');
    }
  };

  const handleGeneratePrepBrief = async (job) => {
    if (!job?.id) return;
    try {
      setLoadingPrepBrief(true);
      const brief = await assistantService.getJobPrepBrief({
        job_id: job.id,
        company_name: job.company_name,
        role_title: job.title,
        matching_skills: job.match?.matching_skills || [],
        missing_skills: job.match?.missing_skills || [],
        experience_level: job.experience_level || '',
      });
      setPrepBriefByJob((prev) => ({ ...prev, [job.id]: brief }));
      toast.success(`Role prep brief ready (${brief?.engine === 'gemini' ? 'Gemini AI' : 'Smart Engine'})!`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not generate AI prep brief');
    } finally {
      setLoadingPrepBrief(false);
    }
  };

  // Sync applied & saved/bookmarked jobs from backend Applications pipeline on mount
  useEffect(() => {
    applicationService
      .getApplications()
      .then((data) => {
        const list = data?.applications || [];
        const savedMap = {};
        const savedIds = [];
        const appliedIds = [];
        list.forEach((a) => {
          if (!a.job_id) return;
          if (a.status === 'SAVED') {
            savedIds.push(a.job_id);
            savedMap[a.job_id] = a.id;
          } else {
            appliedIds.push(a.job_id);
          }
        });
        setSavedAppMap(savedMap);
        setBookmarkedJobs(Array.from(new Set(savedIds)));
        if (appliedIds.length > 0) {
          setAppliedJobs((prev) => {
            const merged = Array.from(new Set([...prev, ...appliedIds]));
            localStorage.setItem('cp_applied_jobs', JSON.stringify(merged));
            return merged;
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleApply = (job) => {
    if (appliedJobs.includes(job.id)) {
      toast('You have already submitted an application for this position.', { icon: 'ℹ️' });
      return;
    }
    setSelectedJob(null);
    setApplyModalJob(job);
  };

  const handleApplicationSubmitted = (job) => {
    setAppliedJobs((prev) => {
      const updated = prev.includes(job.id) ? prev : [...prev, job.id];
      localStorage.setItem('cp_applied_jobs', JSON.stringify(updated));
      return updated;
    });
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedRole('all');
    setSelectedLocation('all');
    setSelectedExperience('all');
    setSelectedWorkMode('all');
    setSelectedCompany('all');
    setSortBy('match');
  };

  const isAnyFilterActive = useMemo(() => {
    return (
      searchTerm.trim() !== '' ||
      selectedRole !== 'all' ||
      selectedLocation !== 'all' ||
      selectedExperience !== 'all' ||
      selectedWorkMode !== 'all' ||
      selectedCompany !== 'all' ||
      sortBy !== 'match'
    );
  }, [searchTerm, selectedRole, selectedLocation, selectedExperience, selectedWorkMode, selectedCompany, sortBy]);

  const formatSalary = (min, max, currency = 'INR') => {
    if (!min && !max) return 'Competitive Compensation';
    const cur = currency || 'INR';
    const locale = cur === 'INR' ? 'en-IN' : 'en-US';
    const formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: cur,
      maximumFractionDigits: 0,
    });
    return `${formatter.format(min)} - ${formatter.format(max)} / yr`;
  };

  return (
    <div className="space-y-8 pb-16">
      {/* 1. Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-indigo-950 p-8 text-white shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl text-white">
            Job Marketplace & Precision Career Matching
          </h1>
          <p className="text-base text-indigo-200/90 leading-relaxed">
            Discover roles ranked by semantic alignment against your verified skill profile, resume, and career trajectory.
            Review explainable match scores, bridge required skill gaps, and apply with high conviction.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 backdrop-blur-md">
              <Building2 className="h-4 w-4 text-indigo-300" />
              <span className="text-sm font-medium">
                {availableFilters.companies.length || 18}+ Companies Hiring in India
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 backdrop-blur-md">
              <Zap className="h-4 w-4 text-emerald-400" />
              <span className="text-sm font-medium">
                {recommendedJobs[0] ? `Top Fit: ${recommendedJobs[0].match_score}%` : 'Personalized Fit Scoring'}
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 backdrop-blur-md">
              <Compass className="h-4 w-4 text-cyan-400" />
              <span className="text-sm font-medium">Remote & Hybrid Options</span>
            </div>
          </div>
        </div>

        {/* Decorative background gradients */}
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 right-40 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />
      </div>

      {/* 2. High-Conviction Recommended Carousel */}
      {recommendedJobs.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Target className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  High-Conviction Recommendations
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Roles algorithmically optimized for your target career and verified proficiencies
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {recommendedJobs.map((job) => {
              const recStyle = RECOMMENDATION_STYLES[job.recommendation] || RECOMMENDATION_STYLES['Good Match'];
              return (
                <motion.div
                  key={`rec-${job.id}`}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  onClick={() => {
                    setSelectedJob(job);
                    setActiveTab('analysis');
                  }}
                  className="group relative flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:border-indigo-500/50 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <CompanyLogo
                        companyName={job.company_name}
                        logoUrl={job.company_logo_url}
                        size="md"
                      />
                      <div className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${recStyle.badge}`}>
                        <Sparkles className="h-3 w-3" />
                        {job.match_score}% Fit
                      </div>
                    </div>

                    <div>
                      <h3 className="line-clamp-1 text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400 transition-colors">
                        {job.title}
                      </h3>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {job.company_name} • {job.location}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {job.work_mode}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {job.experience_level}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
                    </span>
                    <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 group-hover:translate-x-0.5 transition-transform inline-flex items-center">
                      Analysis <ChevronRight className="h-3 w-3 ml-0.5" />
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Search & Filter Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {/* Keyword Search */}
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, skill, or keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:bg-slate-900"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Role Filter */}
          <CustomSelect
            value={selectedRole}
            onChange={setSelectedRole}
            icon={Briefcase}
            ariaLabel="Filter by career role"
            options={[
              { value: 'all', label: 'All Career Roles' },
              ...availableFilters.roles.map((r) => ({ value: r, label: r })),
            ]}
          />

          {/* Work Mode Filter */}
          <CustomSelect
            value={selectedWorkMode}
            onChange={setSelectedWorkMode}
            icon={Compass}
            searchable={false}
            ariaLabel="Filter by work mode"
            options={[
              { value: 'all', label: 'All Work Modes' },
              ...availableFilters.workModes.map((wm) => ({ value: wm, label: wm })),
            ]}
          />

          {/* Experience Filter */}
          <CustomSelect
            value={selectedExperience}
            onChange={setSelectedExperience}
            icon={Layers}
            searchable={false}
            ariaLabel="Filter by experience level"
            options={[
              { value: 'all', label: 'All Experience Levels' },
              ...availableFilters.experienceLevels.map((exp) => ({ value: exp, label: exp })),
            ]}
          />

          {/* Sort By */}
          <CustomSelect
            value={sortBy}
            onChange={setSortBy}
            icon={ArrowUpDown}
            searchable={false}
            ariaLabel="Sort jobs"
            options={[
              { value: 'match', label: 'Sort: Best AI Match' },
              { value: 'salary', label: 'Sort: Compensation' },
              { value: 'recent', label: 'Sort: Most Recent' },
              { value: 'title', label: 'Sort: Alphabetical' },
            ]}
          />
        </div>

        {/* Secondary Filter Chips & Clear Option */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Work Mode:
              </span>
              {['all', 'Remote', 'Hybrid', 'On-site'].map((mode) => (
                <button
                  key={`pill-${mode}`}
                  onClick={() => setSelectedWorkMode(mode)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                    selectedWorkMode === mode
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {mode === 'all' ? 'All' : mode}
                </button>
              ))}
            </div>

            {availableFilters.locations.length > 0 && (
              <div className="border-l border-slate-200 pl-3 dark:border-slate-700">
                <CustomSelect
                  size="sm"
                  icon={MapPin}
                  value={selectedLocation}
                  onChange={setSelectedLocation}
                  ariaLabel="Filter by India city"
                  className="min-w-[175px]"
                  options={[
                    { value: 'all', label: 'All India Locations' },
                    ...availableFilters.locations.map((loc) => ({ value: loc, label: loc })),
                  ]}
                />
              </div>
            )}

            {availableFilters.companies.length > 0 && (
              <div className="border-l border-slate-200 pl-3 dark:border-slate-700">
                <CustomSelect
                  size="sm"
                  icon={Building2}
                  value={selectedCompany}
                  onChange={setSelectedCompany}
                  ariaLabel="Filter by company"
                  className="min-w-[185px]"
                  options={[
                    {
                      value: 'all',
                      label: `All Companies (${availableFilters.companies.length})`,
                    },
                    ...availableFilters.companies.map((comp) => ({ value: comp, label: comp })),
                  ]}
                />
              </div>
            )}
          </div>

          {isAnyFilterActive && (
            <button
              onClick={clearAllFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-500 hover:text-rose-600 dark:text-rose-400"
            >
              <X className="h-3.5 w-3.5" />
              Reset All Filters
            </button>
          )}
        </div>
      </div>

      {/* 4. Jobs Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={`skel-${i}`} />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
            <Briefcase className="h-8 w-8" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
            No Job Openings Match Your Filters
          </h3>
          <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
            We couldn't find any requisitions matching your current search parameters. Try expanding your location or clearing filters.
          </p>
          <button
            onClick={clearAllFilters}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
          >
            <RefreshCw className="h-4 w-4" />
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job) => {
            const isBookmarked = bookmarkedJobs.includes(job.id);
            const isApplied = appliedJobs.includes(job.id);
            const recStyle = RECOMMENDATION_STYLES[job.recommendation] || RECOMMENDATION_STYLES['Good Match'];
            const wmStyle = WORK_MODE_STYLES[job.work_mode] || WORK_MODE_STYLES['On-site'];

            return (
              <motion.div
                key={job.id}
                whileHover={{ y: -3, transition: { duration: 0.15 } }}
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all hover:border-indigo-500/40 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="space-y-4">
                  {/* Top Bar: Monogram & Match Score */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <CompanyLogo
                        companyName={job.company_name}
                        logoUrl={job.company_logo_url}
                        size="lg"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {job.company_name}
                        </h4>
                        <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <MapPin className="h-3 w-3" />
                          <span>{job.location}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={(e) => toggleBookmark(job.id, e)}
                      aria-label="Bookmark job"
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-slate-800 dark:hover:text-amber-400 transition-colors"
                    >
                      {isBookmarked ? (
                        <BookmarkCheck className="h-5 w-5 fill-amber-500 text-amber-500" />
                      ) : (
                        <Bookmark className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                  {/* Title & Career Tag */}
                  <div>
                    <h3 className="line-clamp-2 text-base font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400 transition-colors">
                      {job.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      {job.career_role_title}
                    </p>
                  </div>

                  {/* Badges: Work mode, Experience, Match Score */}
                  <div className="flex flex-wrap items-center gap-2">
                    {job.match_score !== null && (
                      <div className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${recStyle.badge}`}>
                        <Sparkles className="h-3 w-3" />
                        <span>{job.match_score}%</span>
                        <span className="font-medium">• {job.recommendation}</span>
                      </div>
                    )}
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${wmStyle}`}>
                      {job.work_mode}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {job.experience_level}
                    </span>
                    {isApplied && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Applied
                      </span>
                    )}
                  </div>

                  {/* Required Skills Chips Preview */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Target Stack:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(job.skills || []).slice(0, 4).map((skill, idx) => {
                        const isMatched = (job.match?.matching_skills || []).some(
                          ms => ms.skill_name.toLowerCase() === skill.skill_name.toLowerCase()
                        );
                        return (
                          <span
                            key={`skill-${idx}`}
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium transition-colors ${
                              isMatched
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
                                : 'bg-slate-100 text-slate-600 border border-slate-200/50 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/50'
                            }`}
                          >
                            {isMatched && <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />}
                            {skill.skill_name}
                          </span>
                        );
                      })}
                      {(job.skills || []).length > 4 && (
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                          +{(job.skills || []).length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Footer: Salary and Action Button */}
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-medium text-slate-400">Annual Salary</span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {formatSalary(job.salary_min, job.salary_max, job.salary_currency)}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedJob(job);
                      setActiveTab('overview');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-400 dark:hover:bg-indigo-900/50 transition-colors"
                  >
                    View Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* 5. Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Showing <span className="font-semibold text-slate-900 dark:text-white">{(pagination.page - 1) * pagination.limit + 1}</span> to{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {Math.min(pagination.page * pagination.limit, pagination.total)}
            </span>{' '}
            of <span className="font-semibold text-slate-900 dark:text-white">{pagination.total}</span> jobs
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchJobs(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Page {pagination.page} of {pagination.totalPages}
            </div>
            <button
              onClick={() => fetchJobs(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 6. Job Details & AI Analysis Modal */}
      <AnimatePresence>
        {selectedJob && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedJob(null)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-slate-900 dark:border dark:border-slate-800"
            >
              {/* Modal Header */}
              <div className="border-b border-slate-200 p-6 dark:border-slate-800">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <CompanyLogo
                      companyName={selectedJob.company_name}
                      logoUrl={selectedJob.company_logo_url}
                      size="xl"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                          {selectedJob.company_name}
                        </span>
                        <span className="text-slate-300 dark:text-slate-600">•</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {selectedJob.location}
                        </span>
                      </div>
                      <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                        {selectedJob.title}
                      </h2>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {formatSalary(selectedJob.salary_min, selectedJob.salary_max, selectedJob.salary_currency)}
                        </span>
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
                          {selectedJob.work_mode}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                          {selectedJob.experience_level} ({selectedJob.min_experience_years}+ yrs req)
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedJob(null)}
                    className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Modal Navigation Tabs */}
                <div className="mt-6 flex border-b border-slate-200 dark:border-slate-800">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition-all ${
                      activeTab === 'overview'
                        ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                        : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Briefcase className="h-4 w-4" />
                    Job Overview & Requirements
                  </button>
                  <button
                    onClick={() => setActiveTab('analysis')}
                    className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition-all ${
                      activeTab === 'analysis'
                        ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                        : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <Sparkles className="h-4 w-4" />
                    AI Semantic Match Breakdown
                    {selectedJob.match_score !== null && (
                      <span className="ml-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">
                        {selectedJob.match_score}%
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto p-6 space-y-6">
                {activeTab === 'overview' ? (
                  <div className="space-y-6">
                    {/* Description */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        About the Role
                      </h4>
                      <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        {selectedJob.description}
                      </p>
                    </div>

                    {/* Key Responsibilities */}
                    {selectedJob.responsibilities && selectedJob.responsibilities.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Key Responsibilities
                        </h4>
                        <ul className="mt-2 space-y-2">
                          {selectedJob.responsibilities.map((resp, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                              <span className="mt-1 flex h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                              <span>{resp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Requirements */}
                    {selectedJob.requirements && selectedJob.requirements.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Qualifications & Requirements
                        </h4>
                        <ul className="mt-2 space-y-2">
                          {selectedJob.requirements.map((req, idx) => (
                            <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Benefits */}
                    {selectedJob.benefits && selectedJob.benefits.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                          Perks & Benefits
                        </h4>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {selectedJob.benefits.map((benefit, idx) => (
                            <span
                              key={idx}
                              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300"
                            >
                              🎁 {benefit}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Tab 2: AI Semantic Match Breakdown */
                  <div className="space-y-6">
                    {selectedJob.match ? (
                      <>
                        {/* Match Hero Card */}
                        <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/40 p-6 dark:border-indigo-950 dark:from-indigo-950/20 dark:via-slate-900 dark:to-purple-950/20">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                <Sparkles className="h-3.5 w-3.5" />
                                Multi-Pillar Match Score
                              </div>
                              <div className="flex items-baseline gap-2">
                                <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                                  {selectedJob.match.match_score}%
                                </span>
                                <span className={`rounded-full border px-3 py-0.5 text-xs font-bold ${
                                  RECOMMENDATION_STYLES[selectedJob.match.recommendation]?.badge || ''
                                }`}>
                                  {selectedJob.match.recommendation}
                                </span>
                              </div>
                            </div>

                            <div className="rounded-xl bg-white/80 p-4 backdrop-blur-sm dark:bg-slate-800/80 max-w-md">
                              <p className="text-xs font-medium leading-relaxed text-slate-700 dark:text-slate-300">
                                💡 {selectedJob.match.fit_rationale}
                              </p>
                            </div>
                          </div>

                          {/* 4 Pillars Breakdown Bars */}
                          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                            <div className="space-y-1 rounded-xl bg-white p-3 shadow-xs dark:bg-slate-800">
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-500">Skills (50%)</span>
                                <span className="font-bold text-slate-800 dark:text-slate-200">
                                  {selectedJob.match.breakdown?.skill_alignment}%
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-indigo-500"
                                  style={{ width: `${selectedJob.match.breakdown?.skill_alignment}%` }}
                                />
                              </div>
                            </div>

                            <div className="space-y-1 rounded-xl bg-white p-3 shadow-xs dark:bg-slate-800">
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-500">Role Fit (25%)</span>
                                <span className="font-bold text-slate-800 dark:text-slate-200">
                                  {selectedJob.match.breakdown?.role_alignment}%
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-teal-500"
                                  style={{ width: `${selectedJob.match.breakdown?.role_alignment}%` }}
                                />
                              </div>
                            </div>

                            <div className="space-y-1 rounded-xl bg-white p-3 shadow-xs dark:bg-slate-800">
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-500">Experience (15%)</span>
                                <span className="font-bold text-slate-800 dark:text-slate-200">
                                  {selectedJob.match.breakdown?.experience_fit}%
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-amber-500"
                                  style={{ width: `${selectedJob.match.breakdown?.experience_fit}%` }}
                                />
                              </div>
                            </div>

                            <div className="space-y-1 rounded-xl bg-white p-3 shadow-xs dark:bg-slate-800">
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-500">Work/Loc (10%)</span>
                                <span className="font-bold text-slate-800 dark:text-slate-200">
                                  {selectedJob.match.breakdown?.preference_fit}%
                                </span>
                              </div>
                              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-purple-500"
                                  style={{ width: `${selectedJob.match.breakdown?.preference_fit}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Matching Skills vs Missing Skills */}
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                          {/* Matching Skills */}
                          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/20 p-5 dark:border-emerald-900/40 dark:bg-emerald-950/10 space-y-3">
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                Verified Matching Skills ({selectedJob.match.matching_skills?.length || 0})
                              </h4>
                            </div>

                            {selectedJob.match.matching_skills && selectedJob.match.matching_skills.length > 0 ? (
                              <div className="space-y-2">
                                {selectedJob.match.matching_skills.map((ms, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between rounded-xl bg-white p-2.5 shadow-2xs dark:bg-slate-800"
                                  >
                                    <div>
                                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                                        {ms.skill_name}
                                      </span>
                                      <p className="text-[11px] text-slate-500">
                                        Req: {ms.required_proficiency} • Your: {ms.candidate_proficiency}
                                      </p>
                                    </div>
                                    <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${IMPORTANCE_STYLES[ms.importance] || IMPORTANCE_STYLES.High}`}>
                                      {ms.importance}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                No direct skills matched from your profile yet.
                              </p>
                            )}
                          </div>

                          {/* Missing Skills / Gap Alert */}
                          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/20 p-5 dark:border-amber-900/40 dark:bg-amber-950/10 space-y-3">
                            <div className="flex items-center gap-2">
                              <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                Skill Gaps to Bridge ({selectedJob.match.missing_skills?.length || 0})
                              </h4>
                            </div>

                            {selectedJob.match.missing_skills && selectedJob.match.missing_skills.length > 0 ? (
                              <div className="space-y-2">
                                {selectedJob.match.missing_skills.map((gap, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between rounded-xl bg-white p-2.5 shadow-2xs dark:bg-slate-800"
                                  >
                                    <div>
                                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                                        {gap.skill_name}
                                      </span>
                                      <p className="text-[11px] text-slate-500">
                                        Required Level: {gap.required_proficiency}
                                      </p>
                                    </div>
                                    <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${IMPORTANCE_STYLES[gap.importance] || IMPORTANCE_STYLES.High}`}>
                                      {gap.importance} Gap
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 rounded-xl bg-emerald-100/50 p-3 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                                <Check className="h-4 w-4" />
                                No missing skills! You satisfy all core requirements for this position.
                              </div>
                            )}

                            <div className="pt-2">
                              <Link
                                to="/roadmap"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                              >
                                Upskill in Your Personalized Learning Roadmap <ChevronRight className="h-3.5 w-3.5" />
                              </Link>
                            </div>
                          </div>
                        </div>

                        {/* AI Role Prep Brief */}
                        <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/30 p-5 dark:border-indigo-900/40 dark:bg-indigo-950/20 space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <Sparkles className="h-4 w-4 text-indigo-500" />
                              <div>
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                  AI Role Prep Brief ({selectedJob.company_name})
                                </h4>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  Tailored revision topics, mock questions &amp; ATS keywords for this role
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={loadingPrepBrief}
                              onClick={() => handleGeneratePrepBrief(selectedJob)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-50"
                            >
                              <Sparkles className={`h-3.5 w-3.5 ${loadingPrepBrief ? 'animate-spin' : ''}`} />
                              <span>
                                {loadingPrepBrief
                                  ? 'Generating...'
                                  : prepBriefByJob[selectedJob.id]
                                  ? 'Refresh Prep Brief'
                                  : 'Generate AI Prep Brief'}
                              </span>
                            </button>
                          </div>

                          {prepBriefByJob[selectedJob.id] && (
                            <div className="space-y-4 pt-2 border-t border-indigo-200/50 dark:border-indigo-800/40">
                              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                                {prepBriefByJob[selectedJob.id].role_match_summary}
                              </p>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="rounded-xl bg-white dark:bg-slate-900 p-3.5 border border-slate-200/70 dark:border-slate-800 space-y-2">
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
                                    3 Topics to Revise
                                  </span>
                                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                                    {(prepBriefByJob[selectedJob.id].topics_to_revise || []).map((item, idx) => (
                                      <li key={idx}>
                                        <span className="font-semibold text-slate-900 dark:text-white">{item.topic}:</span>{' '}
                                        <span>{item.focus}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <div className="rounded-xl bg-white dark:bg-slate-900 p-3.5 border border-slate-200/70 dark:border-slate-800 space-y-2">
                                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-500">
                                    2 Likely Interview Questions
                                  </span>
                                  <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                                    {(prepBriefByJob[selectedJob.id].practice_questions || []).map((q, idx) => (
                                      <li key={idx}>{q}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>

                              {prepBriefByJob[selectedJob.id].resume_keywords?.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
                                    ATS Keywords:
                                  </span>
                                  {prepBriefByJob[selectedJob.id].resume_keywords.map((kw) => (
                                    <span
                                      key={kw}
                                      className="px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-[11px] font-medium text-indigo-600 dark:text-indigo-300"
                                    >
                                      {kw}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="p-8 text-center text-slate-500">
                        <Info className="h-6 w-6 mx-auto mb-2 text-indigo-400" />
                        <p className="text-sm font-medium">Log in to view personalized AI match breakdown.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Modal Actions Footer */}
              <div className="border-t border-slate-200 bg-slate-50/50 p-4 px-6 dark:border-slate-800 dark:bg-slate-800/40 flex items-center justify-between">
                <button
                  onClick={(e) => toggleBookmark(selectedJob.id, e)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors"
                >
                  {bookmarkedJobs.includes(selectedJob.id) ? (
                    <>
                      <BookmarkCheck className="h-4 w-4 fill-amber-500 text-amber-500" />
                      Saved in Bookmarks
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-4 w-4" />
                      Save for Later
                    </>
                  )}
                </button>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedJob(null)}
                    className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => handleApply(selectedJob)}
                    disabled={appliedJobs.includes(selectedJob.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-md transition-all ${
                      appliedJobs.includes(selectedJob.id)
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : 'bg-indigo-600 hover:bg-indigo-500 hover:shadow-indigo-500/25'
                    }`}
                  >
                    {appliedJobs.includes(selectedJob.id) ? (
                      <>
                        <Check className="h-4 w-4" />
                        Application Submitted
                      </>
                    ) : (
                      <>
                        <Zap className="h-4 w-4 fill-white" />
                        Submit AI Application
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Detailed AI Application Modal */}
      {applyModalJob && (
        <JobApplicationModal
          job={applyModalJob}
          salaryLabel={formatSalary(
            applyModalJob.salary_min,
            applyModalJob.salary_max,
            applyModalJob.currency
          )}
          onClose={() => setApplyModalJob(null)}
          onSubmitted={handleApplicationSubmitted}
        />
      )}
    </div>
  );
}
