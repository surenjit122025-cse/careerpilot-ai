import { useState, useEffect, useMemo } from 'react';
import CustomSelect from '../../components/common/CustomSelect';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Search,
  TrendingUp,
  DollarSign,
  ArrowRight,
  Sparkles,
  Layers,
  X,
  CheckCircle2,
} from 'lucide-react';
import { apiClient } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function CareersCatalog() {
  const { user } = useAuth();
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [sortBy, setSortBy] = useState('demand');
  const [activeCareer, setActiveCareer] = useState(null);
  const [activeDetails, setActiveDetails] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function fetchCareers() {
      setLoading(true);
      try {
        const res = await apiClient.get('/careers?limit=50');
        if (!cancelled) {
          setCareers(res.data?.data?.careers || []);
        }
      } catch {
        if (!cancelled) setCareers([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchCareers();
    return () => {
      cancelled = true;
    };
  }, []);

  const domains = useMemo(() => {
    const set = new Set(careers.map((c) => c.domain).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [careers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = careers.filter((c) => {
      if (selectedDomain !== 'All' && c.domain !== selectedDomain) return false;
      if (!q) return true;
      return (
        (c.title || '').toLowerCase().includes(q) ||
        (c.domain || '').toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'demand') {
      list.sort((a, b) => (b.market_demand_index || 0) - (a.market_demand_index || 0));
    } else if (sortBy === 'salary') {
      list.sort((a, b) => (b.salary_max || 0) - (a.salary_max || 0));
    } else {
      list.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }
    return list;
  }, [careers, search, selectedDomain, sortBy]);

  const openCareerDetail = async (career) => {
    setActiveCareer(career);
    setActiveDetails(null);
    setLoadingDetail(true);
    try {
      const res = await apiClient.get(`/careers/${career.id}`);
      setActiveDetails(res.data?.data || null);
    } catch {
      setActiveDetails(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  const formatSalary = (min, max) => {
    if (!min && !max) return 'Competitive';
    const fmt = (n) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);
    if (min && max) return `${fmt(min)} – ${fmt(max)}`;
    return fmt(max || min);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Career Roles Explorer</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Explore Target Career Tracks
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Browse canonical technology &amp; engineering roles, market demand scores, compensation bands, and required skills.
          </p>
        </div>

        <Link
          to={user ? '/careers' : '/register'}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 text-xs font-bold text-white shadow-md transition shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>{user ? 'Go to My Career Matches' : 'Get Personalized Career Matches'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search career roles, domains, or skills..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {domains.map((dom) => (
            <button
              key={dom}
              type="button"
              onClick={() => setSelectedDomain(dom)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                selectedDomain === dom
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              {dom}
            </button>
          ))}

          <div className="min-w-[205px]">
            <CustomSelect
              value={sortBy}
              size="sm"
              ariaLabel="Sort careers"
              onChange={(val) => setSortBy(val)}
              options={[
                { value: 'demand', label: 'Sort: Highest Demand' },
                { value: 'salary', label: 'Sort: Highest Compensation' },
                { value: 'title', label: 'Sort: A → Z' },
              ]}
            />
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-48 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center space-y-3">
          <Layers className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            No career roles match your filter
          </p>
          <p className="text-xs text-slate-500">Try clearing the search query or selecting All domains.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedDomain('All');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((career) => (
            <div
              key={career.id}
              onClick={() => openCareerDetail(career)}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-5 hover:border-indigo-500/50 hover:shadow-lg transition cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                    {career.domain || 'Engineering'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    <TrendingUp className="w-3.5 h-3.5" />
                    {career.market_demand_index || 85}/100 Demand
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                    {career.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {career.description || 'Explore role competencies, benchmarks, and learning roadmap.'}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                  <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                  {formatSalary(career.salary_min, career.salary_max)}
                </span>
                <span className="text-indigo-600 dark:text-indigo-400 font-semibold inline-flex items-center gap-1">
                  Inspect Role
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Role Detail Modal */}
      {activeCareer && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
          onClick={() => setActiveCareer(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-2xl max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {activeCareer.domain}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {activeCareer.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCareer(null)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeCareer.description}
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-slate-500">Global Salary Band</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">
                  {formatSalary(activeCareer.salary_min, activeCareer.salary_max)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                <p className="text-slate-500">Market Demand Index</p>
                <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {activeCareer.market_demand_index || 85} / 100
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Required Core Skills
              </h4>
              {loadingDetail ? (
                <p className="text-xs text-slate-500">Loading required skills...</p>
              ) : (activeDetails?.required_skills || activeDetails?.skills || []).length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {(activeDetails?.required_skills || activeDetails?.skills || []).map((sk, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-2.5 py-1 text-xs font-medium text-slate-800 dark:text-slate-200"
                    >
                      <CheckCircle2 className="w-3 h-3 text-indigo-500" />
                      {sk.name || sk.skill_name}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Sign in to compute your personalized skill gap for {activeCareer.title}.
                </p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
              <Link
                to={user ? '/careers' : '/register'}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-bold text-white transition"
              >
                <span>{user ? 'Open Career AI Match' : 'Start Free & Match Skills'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
