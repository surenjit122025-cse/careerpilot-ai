import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Target,
  Sparkles,
  TrendingUp,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Compass,
  ArrowRight,
  RefreshCw,
  Search,
  BookOpen,
  Layers,
  Award,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { careerService } from '../../services/careerService';

export default function CareerRecommendations() {
  const [activeTab, setActiveTab] = useState('recommendations'); // 'recommendations' | 'skill_gaps'
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [selectingId, setSelectingId] = useState(null);

  const [recommendations, setRecommendations] = useState([]);
  const [currentTarget, setCurrentTarget] = useState(null);
  const [selectedDomain, setSelectedDomain] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRecalculating(true);
      else setLoading(true);

      const [recsData, currentData] = await Promise.all([
        isRefresh ? careerService.calculateRecommendations() : careerService.getRecommendations(),
        careerService.getCurrentTargetCareer(),
      ]);

      setRecommendations(recsData?.recommendations || []);
      if (currentData?.selected) {
        setCurrentTarget(currentData);
      } else {
        setCurrentTarget(null);
      }

      if (isRefresh) {
        toast.success('AI Career recommendations updated!');
      }
    } catch (err) {
      console.error('Failed to load career data:', err);
      toast.error(err.response?.data?.message || 'Failed to load career recommendations');
    } finally {
      setLoading(false);
      setRecalculating(false);
    }
  };

  // Initial load
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const [recsData, currentData] = await Promise.all([
          careerService.getRecommendations(),
          careerService.getCurrentTargetCareer(),
        ]);
        if (!active) return;
        setRecommendations(recsData?.recommendations || []);
        setCurrentTarget(currentData?.selected ? currentData : null);
      } catch (err) {
        if (active) {
          console.error('Failed to load career data:', err);
          toast.error(err.response?.data?.message || 'Failed to load career recommendations');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleSelectRole = async (roleId, roleTitle) => {
    try {
      setSelectingId(roleId);
      await careerService.selectTargetRole(roleId);
      toast.success(`'${roleTitle}' set as your target career role!`);

      // Refresh current target
      const currentData = await careerService.getCurrentTargetCareer();
      if (currentData?.selected) {
        setCurrentTarget(currentData);
      }
    } catch (err) {
      console.error('Failed to select target career role:', err);
      toast.error(err.response?.data?.message || 'Failed to select target career role');
    } finally {
      setSelectingId(null);
    }
  };

  // Distinct domains
  const availableDomains = useMemo(() => {
    const set = new Set();
    recommendations.forEach((r) => {
      if (r.domain) set.add(r.domain);
    });
    return ['ALL', ...Array.from(set)];
  }, [recommendations]);

  // Filtered recommendations
  const filteredRecs = useMemo(() => {
    return recommendations.filter((r) => {
      const matchesDomain = selectedDomain === 'ALL' || r.domain === selectedDomain;
      const matchesSearch =
        searchQuery === '' ||
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.domain.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesDomain && matchesSearch;
    });
  }, [recommendations, selectedDomain, searchQuery]);

  const getScoreBadge = (score) => {
    if (score >= 80) return 'bg-emerald-500 text-white';
    if (score >= 65) return 'bg-indigo-500 text-white';
    return 'bg-amber-500 text-white';
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* 1. Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-6">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl shadow-lg shadow-indigo-500/20 text-white">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
              AI Career Recommendation Engine
            </h1>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-3xl">
            Explainable, data-driven role matching based on your verified skills, projects, resume analysis, and expressed career interests.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => loadData(true)}
            disabled={recalculating || loading}
            className="inline-flex items-center px-4 py-2.5 border border-gray-300 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-all disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${recalculating ? 'animate-spin text-indigo-500' : ''}`} />
            {recalculating ? 'Recalculating...' : 'Recalculate Matches'}
          </button>
        </div>
      </div>

      {/* 2. Active Target Career Banner */}
      {currentTarget?.selected && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white p-6 shadow-xl border border-indigo-700/50"
        >
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-indigo-200 border border-white/10">
                <Target className="w-3.5 h-3.5 text-indigo-300" />
                <span>ACTIVE TARGET CAREER ROLE</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {currentTarget.target_role.title}
              </h2>
              <p className="text-indigo-200 text-sm max-w-2xl line-clamp-2">
                {currentTarget.target_role.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6 bg-black/20 p-4 rounded-xl border border-white/10">
              <div className="text-center">
                <div className="text-3xl font-black text-emerald-400">
                  {Math.round(currentTarget.readiness_score)}%
                </div>
                <div className="text-xs uppercase font-medium text-indigo-200">
                  Career Readiness
                </div>
              </div>

              <div className="h-10 w-px bg-white/20 hidden sm:block" />

              <div className="text-center">
                <div className="text-2xl font-bold text-amber-300">
                  {currentTarget.summary?.critical_gaps_count ?? currentTarget.skill_gaps?.filter(g => g.gap_severity === 'Critical').length ?? 0}
                </div>
                <div className="text-xs uppercase font-medium text-indigo-200">
                  Critical Gaps
                </div>
              </div>

              <div className="h-10 w-px bg-white/20 hidden sm:block" />

              <button
                onClick={() => setActiveTab('skill_gaps')}
                className="inline-flex items-center px-4 py-2 bg-white text-indigo-900 rounded-lg font-bold text-sm shadow hover:bg-indigo-50 transition-all"
              >
                Inspect Skill Gaps
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* 3. Navigation Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800">
        <button
          onClick={() => setActiveTab('recommendations')}
          className={`pb-4 px-6 text-sm font-semibold border-b-2 transition-all flex items-center space-x-2 ${
            activeTab === 'recommendations'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Role Recommendations</span>
          <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
            {recommendations.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('skill_gaps')}
          className={`pb-4 px-6 text-sm font-semibold border-b-2 transition-all flex items-center space-x-2 ${
            activeTab === 'skill_gaps'
              ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Target Skill-Gap Analysis</span>
          {currentTarget?.selected && (
            <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 font-bold">
              Active
            </span>
          )}
        </button>
      </div>

      {/* 4. Tab Content: Recommendations */}
      {activeTab === 'recommendations' && (
        <div className="space-y-6">
          {/* Domain Filter Pills & Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
              {availableDomains.map((domain) => (
                <button
                  key={domain}
                  onClick={() => setSelectedDomain(domain)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedDomain === domain
                      ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {domain === 'ALL' ? 'All Specializations' : domain}
                </button>
              ))}
            </div>

            <div className="relative min-w-[260px]">
              <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
              <input
                type="text"
                placeholder="Search roles or skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
              />
            </div>
          </div>

          {/* Roles Grid */}
          {loading ? (
            <div className="grid grid-cols-1 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-64 bg-gray-100 dark:bg-gray-800 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : filteredRecs.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-800">
              <Target className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Matching Roles Found</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Try clearing your search query or selecting All Specializations.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {filteredRecs.map((role, idx) => {
                const isSelected = currentTarget?.target_role?.id === role.role_id;
                const isTopMatch = idx === 0 && selectedDomain === 'ALL' && !searchQuery;

                return (
                  <motion.div
                    key={role.role_id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.05 }}
                    className={`relative rounded-2xl p-6 sm:p-7 transition-all border ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20 shadow-lg shadow-indigo-500/5'
                        : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800/80 hover:shadow-md'
                    }`}
                  >
                    {isTopMatch && (
                      <div className="absolute -top-3 left-6 inline-flex items-center space-x-1.5 px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full shadow-md">
                        <Award className="w-3.5 h-3.5" />
                        <span>#1 TOP MATCH</span>
                      </div>
                    )}

                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                      {/* Left: Role Info, Match score & Why it fits */}
                      <div className="space-y-4 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                            {role.title}
                          </h3>

                          <div className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${getScoreBadge(role.match_score)}`}>
                            {Math.round(role.match_score)}% Match
                          </div>

                          <span className="text-xs px-2.5 py-1 bg-gray-100 dark:bg-gray-700/80 rounded-md text-gray-600 dark:text-gray-300 font-medium">
                            {role.domain}
                          </span>
                        </div>

                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          {role.description}
                        </p>

                        {/* Why this role fits */}
                        <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 flex items-start space-x-3">
                          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
                          <div className="text-xs sm:text-sm text-indigo-900 dark:text-indigo-200 leading-relaxed">
                            <span className="font-semibold">Why this fits: </span>
                            {role.why_fits}
                          </div>
                        </div>

                        {/* Matching and Missing Skills */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                          {/* Matching */}
                          <div className="space-y-2">
                            <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Matching Skills ({role.matching_skills.length})</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {role.matching_skills.length > 0 ? (
                                role.matching_skills.map((s) => (
                                  <span
                                    key={s.name}
                                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                  >
                                    {s.name}
                                    <span className="ml-1.5 text-[10px] opacity-75 font-mono">
                                      ({s.candidate_proficiency})
                                    </span>
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-gray-400 italic">No direct skill overlap</span>
                              )}
                            </div>
                          </div>

                          {/* Missing */}
                          <div className="space-y-2">
                            <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-700 dark:text-amber-400">
                              <AlertCircle className="w-4 h-4" />
                              <span>Missing Skills to Acquire ({role.missing_skills.length})</span>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {role.missing_skills.length > 0 ? (
                                role.missing_skills.map((s) => (
                                  <span
                                    key={s.name}
                                    className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border ${
                                      s.importance === 'Critical'
                                        ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                                        : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                                    }`}
                                  >
                                    {s.name}
                                    <span className="ml-1.5 text-[10px] font-mono opacity-80">
                                      [{s.required_proficiency}]
                                    </span>
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                                  All core skills acquired!
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actionable Next Step */}
                        <div className="p-3 bg-gray-50 dark:bg-gray-800/80 rounded-xl border border-gray-200 dark:border-gray-700/80 flex items-start space-x-2.5 text-xs text-gray-700 dark:text-gray-300">
                          <Compass className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-gray-900 dark:text-white">Recommended Next Step: </span>
                            {role.recommended_next_step}
                          </div>
                        </div>
                      </div>

                      {/* Right: Metrics & Select Action */}
                      <div className="lg:w-64 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-gray-100 dark:border-gray-800 pt-4 lg:pt-0 lg:pl-6 space-y-4">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <span className="inline-flex items-center">
                              <DollarSign className="w-3.5 h-3.5 mr-1" />
                              Salary Range
                            </span>
                            <span className="font-bold text-gray-900 dark:text-white font-mono">
                              ${Math.round(role.salary_min / 1000)}k - ${Math.round(role.salary_max / 1000)}k
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <span className="inline-flex items-center">
                              <TrendingUp className="w-3.5 h-3.5 mr-1" />
                              Market Demand
                            </span>
                            <span className="font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                              {Math.round(role.market_demand_index * 100)}% Index
                            </span>
                          </div>

                          <div className="space-y-1.5 pt-2">
                            <div className="flex justify-between text-[11px] font-medium text-gray-500 dark:text-gray-400">
                              <span>Skill Match</span>
                              <span>{role.score_breakdown?.skills_score || 0}%</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                              <div
                                className="bg-indigo-600 h-1.5 rounded-full"
                                style={{ width: `${role.score_breakdown?.skills_score || 0}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        {isSelected ? (
                          <div className="w-full py-2.5 px-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 rounded-xl text-center text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-center space-x-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            <span>Active Target Role</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleSelectRole(role.role_id, role.title)}
                            disabled={selectingId === role.role_id}
                            className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                          >
                            <Target className="w-4 h-4" />
                            <span>
                              {selectingId === role.role_id ? 'Selecting Role...' : 'Select as Target Role'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5. Tab Content: Skill-Gap Analysis */}
      {activeTab === 'skill_gaps' && (
        <div className="space-y-6">
          {!currentTarget?.selected ? (
            <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 p-8 space-y-4">
              <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/50 rounded-full flex items-center justify-center mx-auto text-indigo-600 dark:text-indigo-400">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                No Target Career Role Selected
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                Explore the AI Role Recommendations tab and click <strong>&quot;Select as Target Role&quot;</strong> on any career role to generate your comprehensive skill-gap analysis.
              </p>
              <button
                onClick={() => setActiveTab('recommendations')}
                className="inline-flex items-center px-4 py-2.5 bg-indigo-600 text-white text-sm font-bold rounded-xl shadow hover:bg-indigo-700 transition"
              >
                Browse Recommended Roles
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Skill Gap Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 1. Critical Skill Gaps */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-rose-200 dark:border-rose-900/60 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-rose-600 dark:text-rose-400">
                      <AlertCircle className="w-5 h-5" />
                      <h3 className="font-bold text-base">Critical Gaps (Priority #1)</h3>
                    </div>
                    <span className="text-xs px-2.5 py-0.5 font-bold rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                      {currentTarget.skill_gaps.filter(g => g.gap_severity === 'Critical').length} Skills
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Mandatory requirements for this role. Missing these significantly reduces interview callback probability.
                  </p>

                  <div className="space-y-2.5 pt-1">
                    {currentTarget.skill_gaps.filter(g => g.gap_severity === 'Critical').length === 0 ? (
                      <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold py-4 text-center">
                        ✓ No critical skill gaps! You meet the primary qualifications for this role.
                      </div>
                    ) : (
                      currentTarget.skill_gaps
                        .filter(g => g.gap_severity === 'Critical')
                        .map((gap) => (
                          <div
                            key={gap.skill_name}
                            className="p-3 bg-rose-50/60 dark:bg-rose-950/30 rounded-xl border border-rose-200/80 dark:border-rose-900/40 flex items-center justify-between"
                          >
                            <div>
                              <div className="text-sm font-bold text-gray-900 dark:text-white">
                                {gap.skill_name}
                              </div>
                              <div className="text-xs text-rose-700 dark:text-rose-400 font-medium">
                                Current: <span className="font-mono">{gap.current_proficiency}</span> → Required: <span className="font-mono">{gap.required_proficiency}</span>
                              </div>
                            </div>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-rose-600 text-white">
                              High Urgency
                            </span>
                          </div>
                        ))
                    )}
                  </div>
                </div>

                {/* 2. Secondary & Complementary Gaps */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-amber-200 dark:border-amber-900/60 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400">
                      <Zap className="w-5 h-5" />
                      <h3 className="font-bold text-base">Complementary & Proficiency Gaps</h3>
                    </div>
                    <span className="text-xs px-2.5 py-0.5 font-bold rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                      {currentTarget.skill_gaps.filter(g => g.gap_severity !== 'Critical').length} Skills
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    High-value complementary skills that differentiate strong candidates from median applicants.
                  </p>

                  <div className="space-y-2.5 pt-1">
                    {currentTarget.skill_gaps.filter(g => g.gap_severity !== 'Critical').length === 0 ? (
                      <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold py-4 text-center">
                        ✓ All complementary skills satisfied!
                      </div>
                    ) : (
                      currentTarget.skill_gaps
                        .filter(g => g.gap_severity !== 'Critical')
                        .map((gap) => (
                          <div
                            key={gap.skill_name}
                            className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-200/60 dark:border-amber-900/30 flex items-center justify-between"
                          >
                            <div>
                              <div className="text-sm font-bold text-gray-900 dark:text-white">
                                {gap.skill_name}
                              </div>
                              <div className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                                Current: <span className="font-mono">{gap.current_proficiency}</span> → Required: <span className="font-mono">{gap.required_proficiency}</span>
                              </div>
                            </div>
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-500 text-white">
                              {gap.gap_severity} Priority
                            </span>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              </div>

              {/* Mastered & Matching Skills */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-emerald-200 dark:border-emerald-900/60 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                    <h3 className="font-bold text-base">Verified Matching Skills (Your Strengths)</h3>
                  </div>
                  <span className="text-xs px-2.5 py-0.5 font-bold rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    {currentTarget.matching_skills?.length || 0} Skills
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Skills you already possess at or above the role benchmark level. These form your core competitive advantage.
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {currentTarget.matching_skills && currentTarget.matching_skills.length > 0 ? (
                    currentTarget.matching_skills.map((s) => (
                      <span
                        key={s.name}
                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
                        {s.name}
                        <span className="ml-2 font-mono text-[10px] bg-emerald-200/60 dark:bg-emerald-900 px-1.5 py-0.2 rounded">
                          {s.candidate_proficiency}
                        </span>
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-gray-400 italic">No direct matching skills recorded yet</span>
                  )}
                </div>
              </div>

              {/* Roadmap Milestone Bridge */}
              <div className="rounded-2xl p-6 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-indigo-500/10 border border-indigo-200 dark:border-indigo-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2 text-indigo-700 dark:text-indigo-300 font-bold text-sm">
                    <BookOpen className="w-4 h-4" />
                    <span>Structured Learning Roadmap</span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 max-w-2xl">
                    Turn these exact skill gaps into a sequenced learning curriculum with curated resources and milestone checkpoints.
                  </p>
                </div>
                <Link
                  to="/roadmap"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold whitespace-nowrap transition shadow-sm"
                >
                  Open Learning Roadmap
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
