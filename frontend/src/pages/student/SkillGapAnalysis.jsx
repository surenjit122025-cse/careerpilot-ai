import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target,
  AlertCircle,
  CheckCircle2,
  Layers,
  RefreshCw,
  Search,
  Filter,
  ArrowRight,
  Info,
  GitBranch,
  ListOrdered,
  BarChart2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { skillService } from '../../services/skillService';
import CustomSelect from '../../components/common/CustomSelect';

const PROFICIENCY_COLORS = {
  None: 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400',
  Beginner: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200',
  Intermediate: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200',
  Advanced: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200',
  Expert: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200',
};

export default function SkillGapAnalysis() {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'graph' | 'priority' | 'matrix'
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);

  const [gapData, setGapData] = useState(null);
  const [graphData, setGraphData] = useState(null);
  const [careerRoles, setCareerRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedNode, setSelectedNode] = useState(null); // Node inspector modal

  // Initial load
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const [gaps, graph, careers] = await Promise.all([
          skillService.getSkillGaps(null),
          skillService.getSkillGraph(null),
          skillService.getCareersList(),
        ]);
        if (!active) return;
        setGapData(gaps);
        setGraphData(graph);
        if (careers && careers.length > 0) setCareerRoles(careers);
        if (gaps?.target_role?.id) setSelectedRoleId(gaps.target_role.id);
      } catch (err) {
        if (active) {
          console.error('Failed to load skill gap data:', err);
          toast.error('Unable to compute skill gaps. Please check your network connection.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const loadData = async (roleId = null, isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const [gaps, graph, careers] = await Promise.all([
        skillService.getSkillGaps(roleId),
        skillService.getSkillGraph(roleId),
        careerRoles.length === 0 ? skillService.getCareersList() : Promise.resolve(careerRoles),
      ]);

      setGapData(gaps);
      setGraphData(graph);
      if (careers && careers.length > 0) {
        setCareerRoles(careers);
      }
      if (gaps?.target_role?.id) {
        setSelectedRoleId(gaps.target_role.id);
      }

      if (isRefresh) {
        toast.success('Skill gap analysis re-computed against latest profile!');
      }
    } catch (err) {
      console.error('Failed to load skill gap data:', err);
      toast.error('Unable to compute skill gaps. Please check your network connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
      setSwitchingRole(false);
    }
  };

  const handleRoleChange = async (newRoleId) => {
    if (!newRoleId || newRoleId === selectedRoleId) return;
    setSwitchingRole(true);
    setSelectedRoleId(newRoleId);
    await loadData(newRoleId, false);
    toast.success('Evaluated skill gaps for selected career role');
  };

  // Filter categories extracted from comparison matrix
  const categories = useMemo(() => {
    if (!gapData?.comparison_matrix) return ['ALL'];
    const set = new Set(gapData.comparison_matrix.map((s) => s.category).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [gapData]);

  // Filtered comparison matrix
  const filteredMatrix = useMemo(() => {
    if (!gapData?.comparison_matrix) return [];
    return gapData.comparison_matrix.filter((item) => {
      const matchesSearch =
        searchQuery === '' ||
        item.skill_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [gapData, searchQuery, selectedCategory]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
          Analyzing Skill Taxonomy & Dependencies...
        </h3>
        <p className="text-sm text-gray-500 max-w-md text-center">
          Comparing candidate proficiencies with canonical benchmarks and calculating 4-tier DAG paths.
        </p>
      </div>
    );
  }

  if (!gapData) {
    return (
      <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 max-w-xl mx-auto p-8">
        <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          No Target Career Selected
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
          Select a target career role to compare your skills against industry requirements.
        </p>
        <button
          onClick={() => loadData(null, true)}
          className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition"
        >
          Initialize Default Role
        </button>
      </div>
    );
  }

  const { target_role, overall_match, stats, grouped_gaps, prioritized_missing_skills } = gapData;

  return (
    <div className="space-y-8 pb-16">
      {/* 1. Header & Role Switcher */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-gradient-to-l from-blue-500/10 to-transparent pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Skill Gap & Dependency Architecture
            </h1>
            <p className="text-blue-200/80 text-sm max-w-2xl">
              Deterministic comparison of your verified competencies against industry benchmarks for{' '}
              <span className="font-semibold text-white underline decoration-blue-400">
                {target_role?.title || 'Target Role'}
              </span>
              .
            </p>
          </div>

          {/* Quick Target Role Switcher & Refresh */}
          <div className="flex flex-wrap items-center gap-3">
            <CustomSelect
              variant="glass"
              icon={Target}
              disabled={switchingRole}
              value={selectedRoleId}
              onChange={handleRoleChange}
              placeholder="Select target career role"
              ariaLabel="Switch target career role"
              className="min-w-[240px]"
              menuClassName="right-0"
              options={careerRoles.map((role) => ({
                value: role.id,
                label: role.title,
                description: role.domain,
              }))}
            />

            <button
              onClick={() => loadData(selectedRoleId, true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-sm font-medium rounded-xl border border-white/20 transition active:scale-95 disabled:opacity-50"
              title="Refresh analysis against latest profile data"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* 2. Key Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-5 gap-3 mt-8 pt-6 border-t border-white/10">
          {/* Readiness Score */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-3 col-span-2 sm:col-span-1">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-300 font-bold text-lg">
              {overall_match}%
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-blue-200/60 font-semibold">Skill Match</p>
              <p className="text-sm font-bold text-white">
                {overall_match >= 75 ? 'Ready to Excel' : overall_match >= 50 ? 'Strong Progress' : 'Foundational'}
              </p>
            </div>
          </div>

          {/* Critical Gaps (Red) */}
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center text-red-400 font-bold text-base">
              🔴
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-red-200/60 font-semibold">Critical</p>
              <p className="text-lg font-bold text-white">{stats.critical_gap_count || 0}</p>
            </div>
          </div>

          {/* High Gaps (Orange) */}
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center text-orange-400 font-bold text-base">
              🟠
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-orange-200/60 font-semibold">High</p>
              <p className="text-lg font-bold text-white">{stats.high_gap_count || 0}</p>
            </div>
          </div>

          {/* Medium Gaps (Yellow) */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold text-base">
              🟡
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-amber-200/60 font-semibold">Medium</p>
              <p className="text-lg font-bold text-white">{stats.medium_gap_count || 0}</p>
            </div>
          </div>

          {/* Matched (Green) */}
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-base">
              🟢
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-emerald-200/60 font-semibold">Matched</p>
              <p className="text-lg font-bold text-white">{stats.matched_count || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 overflow-x-auto">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`py-3 px-5 font-semibold text-sm border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'dashboard'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <Layers size={18} />
          <span>Skill Gap Dashboard</span>
        </button>

        <button
          onClick={() => setActiveTab('graph')}
          className={`py-3 px-5 font-semibold text-sm border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'graph'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <GitBranch size={18} />
          <span>Interactive Skill Graph</span>
        </button>

        <button
          onClick={() => setActiveTab('priority')}
          className={`py-3 px-5 font-semibold text-sm border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'priority'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <ListOrdered size={18} />
          <span>Priority Gap List ({prioritized_missing_skills?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('matrix')}
          className={`py-3 px-5 font-semibold text-sm border-b-2 transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'matrix'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
          }`}
        >
          <BarChart2 size={18} />
          <span>Proficiency Matrix</span>
        </button>
      </div>

      {/* 4. Tab Contents */}
      <AnimatePresence mode="wait">
        {/* TAB 1: Skill Gap Dashboard (Grouped by Critical 🔴, High 🟠, Medium 🟡, Matched 🟢) */}
        {activeTab === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Critical Priority 🔴 */}
              <GapGroupCard
                title="Critical Priority"
                severity="Critical"
                icon="🔴"
                skills={grouped_gaps?.critical || []}
                description="Must-have competencies. These are strictly required for day-to-day duties."
                colorClasses={{
                  cardBg: 'bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-900/40',
                  badge: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
                }}
              />

              {/* High Priority 🟠 */}
              <GapGroupCard
                title="High Priority"
                severity="High"
                icon="🟠"
                skills={grouped_gaps?.high || []}
                description="Core industry differentiators that elevate candidates in technical evaluations."
                colorClasses={{
                  cardBg: 'bg-orange-50/50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-900/40',
                  badge: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
                }}
              />

              {/* Medium Priority 🟡 */}
              <GapGroupCard
                title="Medium Priority"
                severity="Medium"
                icon="🟡"
                skills={grouped_gaps?.medium || []}
                description="Valuable specialized skills that enhance versatility and architectural depth."
                colorClasses={{
                  cardBg: 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40',
                  badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300',
                }}
              />
            </div>

            {/* Matched Skills Banner (🟢) */}
            <div className="bg-emerald-50/40 dark:bg-emerald-950/20 rounded-2xl p-6 border border-emerald-200 dark:border-emerald-900/40">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-xl">🟢</span>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg">
                    Matched Competencies ({grouped_gaps?.matched?.length || 0})
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Skills where your verified proficiency meets or surpasses benchmark expectations.
                  </p>
                </div>
              </div>

              {grouped_gaps?.matched?.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {grouped_gaps.matched.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-emerald-100 dark:border-emerald-800/30 shadow-sm flex items-start justify-between"
                    >
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                          {item.skill_name}
                        </h4>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{item.category}</span>
                      </div>
                      <span className="text-xs font-bold px-2 py-1 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                        {item.current_proficiency}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">No matched skills recorded yet for this role.</p>
              )}
            </div>
          </motion.div>
        )}

        {/* TAB 2: Interactive Skill Graph (4-tier DAG: Career -> Core -> Advanced -> Prerequisites) */}
        {activeTab === 'graph' && (
          <motion.div
            key="graph"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="bg-gray-900 rounded-2xl p-6 md:p-8 text-white shadow-xl overflow-hidden border border-gray-800">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <GitBranch className="text-blue-400" size={20} />
                    <h3 className="text-lg font-bold">4-Tier Skill Dependency DAG</h3>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Career (L0) → Core Skills (L1) → Advanced (L2) → Prerequisites (L3). Click any node to inspect details.
                  </p>
                </div>

                {/* Graph Legend */}
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-500" />
                    <span>Matched (🟢)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-orange-500" />
                    <span>Gap (🟠)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-red-500" />
                    <span>Missing (🔴)</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-indigo-500" />
                    <span>Prerequisite</span>
                  </div>
                </div>
              </div>

              {/* Visual Multi-Layer Container */}
              <div className="space-y-10 py-4 overflow-x-auto min-w-[720px]">
                {/* Level 0: Target Career Role (Root) */}
                <div className="flex flex-col items-center">
                  <span className="text-[11px] uppercase tracking-widest text-blue-400 font-bold mb-2">
                    Level 0 — Target Career
                  </span>
                  <div
                    onClick={() =>
                      setSelectedNode({
                        label: target_role.title,
                        type: 'career',
                        category: target_role.domain,
                        why_recommended: target_role.description,
                        status: 'TARGET',
                      })
                    }
                    className="cursor-pointer bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3.5 rounded-2xl font-bold text-lg shadow-lg border-2 border-blue-400/50 hover:scale-105 transition-transform"
                  >
                    🎯 {target_role.title}
                  </div>
                  <div className="w-0.5 h-8 bg-blue-500/40 my-1" />
                </div>

                {/* Level 1: Core Skills */}
                <div className="flex flex-col items-center">
                  <span className="text-[11px] uppercase tracking-widest text-emerald-400 font-bold mb-3">
                    Level 1 — Core Demanded Skills
                  </span>
                  <div className="flex flex-wrap justify-center gap-4 max-w-4xl">
                    {graphData?.layers?.level_1?.map((node) => (
                      <GraphNodeChip
                        key={node.id}
                        node={node}
                        onClick={() => setSelectedNode(node)}
                      />
                    ))}
                  </div>
                  <div className="w-0.5 h-8 bg-purple-500/40 my-1" />
                </div>

                {/* Level 2: Advanced Specializations */}
                <div className="flex flex-col items-center">
                  <span className="text-[11px] uppercase tracking-widest text-purple-400 font-bold mb-3">
                    Level 2 — Advanced Specializations
                  </span>
                  <div className="flex flex-wrap justify-center gap-4 max-w-4xl">
                    {graphData?.layers?.level_2?.length > 0 ? (
                      graphData.layers.level_2.map((node) => (
                        <GraphNodeChip
                          key={node.id}
                          node={node}
                          onClick={() => setSelectedNode(node)}
                        />
                      ))
                    ) : (
                      <span className="text-xs text-gray-500 italic">
                        All demanded skills for this role are categorized as core competencies.
                      </span>
                    )}
                  </div>
                  <div className="w-0.5 h-8 bg-amber-500/40 my-1" />
                </div>

                {/* Level 3: Foundational Prerequisites */}
                <div className="flex flex-col items-center">
                  <span className="text-[11px] uppercase tracking-widest text-amber-400 font-bold mb-3">
                    Level 3 — Foundational Prerequisites
                  </span>
                  <div className="flex flex-wrap justify-center gap-4 max-w-5xl">
                    {graphData?.layers?.level_3?.map((node) => (
                      <GraphNodeChip
                        key={node.id}
                        node={node}
                        isPrerequisite
                        onClick={() => setSelectedNode(node)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 3: Prioritized Missing Skills List (Ranked 1..N) */}
        {activeTab === 'priority' && (
          <motion.div
            key="priority"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <ListOrdered className="text-blue-600" />
                    <span>Prioritized Learning Sequence (1 to {prioritized_missing_skills.length})</span>
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Ranked by severity (Critical &gt; High &gt; Medium), core status, and depth of gap.
                  </p>
                </div>
                <span className="text-xs font-semibold px-3 py-1 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded-full">
                  {prioritized_missing_skills.length} Gaps to Close
                </span>
              </div>

              <div className="space-y-4">
                {prioritized_missing_skills.map((item) => (
                  <div
                    key={item.skill_id}
                    className="p-5 rounded-xl border border-gray-100 dark:border-gray-700/80 bg-gray-50/50 dark:bg-gray-900/30 hover:border-blue-200 dark:hover:border-blue-800 transition"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      {/* Left: Rank, Name, Category */}
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center text-sm shadow-sm flex-shrink-0">
                          #{item.priority_rank}
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-bold text-gray-900 dark:text-white text-base">
                              {item.skill_name}
                            </h4>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                                item.gap_severity === 'Critical'
                                  ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                                  : item.gap_severity === 'High'
                                  ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                              }`}
                            >
                              {item.gap_severity === 'Critical' ? '🔴 Critical' : item.gap_severity === 'High' ? '🟠 High' : '🟡 Medium'}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 px-2 py-0.5 rounded border border-gray-200 dark:border-gray-700">
                              {item.category}
                            </span>
                          </div>

                          {/* Industry Rationale */}
                          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed pt-1">
                            <strong className="text-gray-900 dark:text-white">Why Recommended:</strong>{' '}
                            {item.why_recommended}
                          </p>

                          {/* Action Advice */}
                          <p className="text-xs text-blue-600 dark:text-blue-400 font-medium pt-1 flex items-center gap-1.5">
                            <ArrowRight size={13} />
                            <span>{item.action_advice}</span>
                          </p>
                        </div>
                      </div>

                      {/* Right: Proficiency Step & Prerequisites */}
                      <div className="flex flex-col items-start md:items-end gap-2 flex-shrink-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-gray-500">Current:</span>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">
                            {item.current_proficiency}
                          </span>
                          <ArrowRight size={12} className="text-gray-400" />
                          <span className="text-gray-500">Required:</span>
                          <span className="font-bold text-blue-600 dark:text-blue-400">
                            {item.required_proficiency}
                          </span>
                        </div>

                        {/* Prerequisites badge */}
                        {item.prerequisites && item.prerequisites.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1 mt-1">
                            <span className="text-[11px] text-gray-400 mr-1">Prereqs:</span>
                            {item.prerequisites.map((p, pIdx) => (
                              <span
                                key={pIdx}
                                className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                  p.status === 'MATCHED'
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                                    : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                }`}
                              >
                                {p.name} {p.status === 'MATCHED' ? '✓' : '✗'}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 4: Skill Comparison Matrix (Detailed side-by-side) */}
        {activeTab === 'matrix' && (
          <motion.div
            key="matrix"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Filter & Search Bar */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search size={16} className="absolute left-3.5 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search required skills or categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center gap-2 overflow-x-auto">
                <Filter size={16} className="text-gray-400 flex-shrink-0" />
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition ${
                      selectedCategory === cat
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Matrix Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                    <tr>
                      <th className="py-3.5 px-6 font-semibold">Skill & Category</th>
                      <th className="py-3.5 px-4 font-semibold">Importance</th>
                      <th className="py-3.5 px-4 font-semibold">Your Proficiency</th>
                      <th className="py-3.5 px-4 font-semibold">Required Benchmark</th>
                      <th className="py-3.5 px-4 font-semibold">Gap Status</th>
                      <th className="py-3.5 px-4 font-semibold">Rationale</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {filteredMatrix.map((item) => {
                      const curRank = item.current_rank;

                      return (
                        <tr
                          key={item.skill_id}
                          className="hover:bg-gray-50/70 dark:hover:bg-gray-900/30 transition"
                        >
                          <td className="py-4 px-6">
                            <div className="font-semibold text-gray-900 dark:text-white">
                              {item.skill_name}
                            </div>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {item.category}
                            </span>
                          </td>

                          <td className="py-4 px-4">
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded uppercase ${
                                item.importance === 'Critical'
                                  ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                  : item.importance === 'High'
                                  ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                              }`}
                            >
                              {item.importance}
                            </span>
                          </td>

                          {/* Stepped meter for Your Proficiency */}
                          <td className="py-4 px-4">
                            <div className="space-y-1">
                              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                {item.current_proficiency}
                              </span>
                              <div className="flex gap-1 w-24">
                                {[1, 2, 3, 4].map((step) => (
                                  <div
                                    key={step}
                                    className={`h-1.5 flex-1 rounded-full ${
                                      curRank >= step
                                        ? 'bg-emerald-500'
                                        : 'bg-gray-200 dark:bg-gray-700'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                          </td>

                          {/* Required Benchmark */}
                          <td className="py-4 px-4">
                            <span
                              className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${
                                PROFICIENCY_COLORS[item.required_proficiency] ||
                                'bg-gray-100 text-gray-800'
                              }`}
                            >
                              {item.required_proficiency}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="py-4 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${
                                item.status === 'MATCHED'
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                  : item.status === 'PROFICIENCY_GAP'
                                  ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300'
                                  : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                              }`}
                            >
                              {item.status === 'MATCHED'
                                ? '🟢 Matched'
                                : item.status === 'PROFICIENCY_GAP'
                                ? '🟠 Gap'
                                : '🔴 Missing'}
                            </span>
                          </td>

                          {/* Rationale Popover Trigger */}
                          <td className="py-4 px-4">
                            <button
                              onClick={() => setSelectedNode(item)}
                              className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                            >
                              <Info size={14} />
                              <span>View Details</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Node / Skill Inspector Modal Drawer */}
      <AnimatePresence>
        {selectedNode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 relative"
            >
              <button
                onClick={() => setSelectedNode(null)}
                className="absolute right-4 top-4 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 transition"
              >
                <X size={20} />
              </button>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                      selectedNode.status === 'MATCHED'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : selectedNode.status === 'TARGET'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                    }`}
                  >
                    {selectedNode.type ? selectedNode.type.toUpperCase() : 'SKILL'}
                  </span>
                  <span className="text-xs text-gray-500">{selectedNode.category}</span>
                </div>

                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedNode.label || selectedNode.skill_name}
                </h3>

                {/* Proficiency Levels */}
                {selectedNode.required_proficiency && (
                  <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-xl text-xs">
                    <div>
                      <p className="text-gray-500">Your Current Level</p>
                      <p className="font-bold text-gray-900 dark:text-white mt-0.5">
                        {selectedNode.current_proficiency || 'None'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">Benchmark Requirement</p>
                      <p className="font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                        {selectedNode.required_proficiency}
                      </p>
                    </div>
                  </div>
                )}

                {/* Rationale */}
                <div className="space-y-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Industry Rationale
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {selectedNode.why_recommended ||
                      selectedNode.description ||
                      'Standard foundational requirement.'}
                  </p>
                </div>

                {/* Prerequisites */}
                {selectedNode.prerequisites && selectedNode.prerequisites.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Prerequisite Skills
                    </h4>
                    <div className="space-y-1.5">
                      {selectedNode.prerequisites.map((p, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs p-2 rounded-lg bg-gray-50 dark:bg-gray-900"
                        >
                          <span className="font-medium text-gray-800 dark:text-gray-200">{p.name}</span>
                          <span
                            className={`px-2 py-0.5 rounded font-bold ${
                              p.status === 'MATCHED'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                            }`}
                          >
                            {p.status === 'MATCHED' ? 'Mastered ✓' : 'Missing ✗'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="w-full py-2 bg-gray-900 text-white dark:bg-gray-700 hover:bg-gray-800 dark:hover:bg-gray-600 rounded-xl text-sm font-semibold transition"
                  >
                    Close Inspector
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Subcomponent: Skill Gap Group Card (for Critical 🔴, High 🟠, Medium 🟡)
 */
function GapGroupCard({ title, icon, skills, description, colorClasses }) {
  return (
    <div className={`p-6 rounded-2xl border ${colorClasses.cardBg} flex flex-col h-full shadow-sm`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{icon}</span>
        <h3 className="font-bold text-lg text-gray-900 dark:text-white">{title}</h3>
        <span className={`ml-auto text-xs font-bold px-2.5 py-0.5 rounded-full ${colorClasses.badge}`}>
          {skills.length}
        </span>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">{description}</p>

      <div className="flex-1">
        {skills && skills.length > 0 ? (
          <div className="space-y-3">
            {skills.map((s, i) => (
              <div
                key={i}
                className="bg-white dark:bg-gray-800/80 p-3.5 rounded-xl border border-gray-100 dark:border-gray-700/60 shadow-xs"
              >
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-sm text-gray-900 dark:text-white">
                    {s.skill_name}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    {s.category}
                  </span>
                </div>

                <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-gray-100 dark:border-gray-700/50">
                  <span className="text-[11px] text-gray-500">
                    Current: <strong className="text-gray-700 dark:text-gray-300">{s.current_proficiency}</strong>
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${colorClasses.badge}`}>
                    Req: {s.required_proficiency}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center py-8 text-gray-400">
            <CheckCircle2 size={32} className="text-emerald-500 mb-2 opacity-80" />
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Zero Gaps!</p>
            <p className="text-xs text-gray-500">All competencies met.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Subcomponent: Graph Node Chip in 4-tier DAG Visualizer
 */
function GraphNodeChip({ node, isPrerequisite = false, onClick }) {
  const isMatched = node.status === 'MATCHED';
  const isGap = node.status === 'PROFICIENCY_GAP';

  let borderStyle = 'border-red-500/60 bg-red-950/30 text-red-200';
  let indicator = '🔴';

  if (isMatched) {
    borderStyle = 'border-emerald-500/60 bg-emerald-950/30 text-emerald-200';
    indicator = '🟢';
  } else if (isGap) {
    borderStyle = 'border-orange-500/60 bg-orange-950/30 text-orange-200';
    indicator = '🟠';
  } else if (isPrerequisite) {
    borderStyle = 'border-indigo-500/50 bg-indigo-950/40 text-indigo-200';
    indicator = '🔷';
  }

  return (
    <div
      onClick={onClick}
      className={`px-4 py-2.5 rounded-xl text-xs font-semibold border shadow-sm transition cursor-pointer hover:scale-105 active:scale-95 flex items-center gap-2 ${borderStyle}`}
    >
      <span>{indicator}</span>
      <span>{node.label}</span>
      {node.required_proficiency && (
        <span className="text-[10px] opacity-70 ml-1">({node.required_proficiency[0]})</span>
      )}
    </div>
  );
}
