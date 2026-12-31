import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Map,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Target,
  ChevronDown,
  ChevronUp,
  BookOpen,
  Code2,
  FolderGit2,
  Award,
  Calendar,
  RefreshCw,
  Search,
  Sliders,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { roadmapService } from '../../services/roadmapService';
import { skillService } from '../../services/skillService';
import CustomSelect from '../../components/common/CustomSelect';

const DIFFICULTY_COLORS = {
  Beginner: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  Intermediate: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  Advanced: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  Expert: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800',
};

export default function Roadmap() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [updatingItemId, setUpdatingItemId] = useState(null);

  const [careerRoles, setCareerRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [weeklyPace, setWeeklyPace] = useState(15); // 10, 15, or 25 hrs/week

  const [expandedItems, setExpandedItems] = useState({});
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [readinessBoostBanner, setReadinessBoostBanner] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const [roadmapData, careersList] = await Promise.all([
          roadmapService.getActiveRoadmap(),
          skillService.getCareersList(),
        ]);
        if (!active) return;

        setRoadmap(roadmapData);
        setCareerRoles(careersList || []);
        if (roadmapData?.career_role_id) {
          setSelectedRoleId(roadmapData.career_role_id);
        }

        if (roadmapData?.items?.length > 0) {
          const activeItem =
            roadmapData.items.find((i) => i.status === 'IN_PROGRESS') ||
            roadmapData.items.find((i) => i.status === 'NOT_STARTED') ||
            roadmapData.items[0];
          setExpandedItems({ [activeItem.id]: true });
        }
      } catch (err) {
        if (active) console.error(err);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleGenerateRoadmap = async (roleId = null) => {
    try {
      setGenerating(true);
      const targetId = roleId || selectedRoleId || null;
      const newRoadmap = await roadmapService.generateRoadmap(targetId);
      setRoadmap(newRoadmap);

      if (newRoadmap?.items?.length > 0) {
        setExpandedItems({ [newRoadmap.items[0].id]: true });
      }

      toast.success('Generated personalized learning roadmap!');
    } catch (err) {
      console.error('Failed to generate roadmap:', err);
      toast.error(err.response?.data?.message || 'Failed to generate roadmap');
    } finally {
      setGenerating(false);
    }
  };

  const handleStatusChange = async (itemId, newStatus) => {
    try {
      setUpdatingItemId(itemId);
      const result = await roadmapService.updateItemStatus(itemId, newStatus);

      // Update local roadmap items & progress
      setRoadmap((prev) => {
        if (!prev) return prev;
        const oldReadiness = parseFloat(prev.career_readiness_score) || 0;
        const newReadiness = result.career_readiness_score;

        if (newStatus === 'COMPLETED' && newReadiness > oldReadiness) {
          setReadinessBoostBanner({
            diff: Math.round(newReadiness - oldReadiness),
            newScore: newReadiness,
          });
          setTimeout(() => setReadinessBoostBanner(null), 7000);
        }

        const updatedItems = prev.items.map((i) =>
          i.id === itemId ? { ...i, ...result.item } : i
        );

        return {
          ...prev,
          items: updatedItems,
          completed_items: result.roadmap_progress.completed_items,
          in_progress_items: result.roadmap_progress.in_progress_items,
          completed_hours: result.roadmap_progress.completed_hours,
          progress_percentage: result.roadmap_progress.progress_percentage,
          career_readiness_score: newReadiness,
        };
      });

      if (newStatus === 'COMPLETED') {
        toast.success(
          `Milestone marked Completed! Career readiness increased to ${result.career_readiness_score}%.`
        );
      } else if (newStatus === 'IN_PROGRESS') {
        toast.success('Milestone set to In Progress.');
      } else {
        toast.success('Milestone reset to Not Started.');
      }
    } catch (err) {
      console.error('Failed to update status:', err);
      toast.error(err.response?.data?.message || 'Failed to update milestone status');
    } finally {
      setUpdatingItemId(null);
    }
  };

  const toggleExpand = (id) => {
    setExpandedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Filtered Items
  const filteredItems = useMemo(() => {
    if (!roadmap?.items) return [];
    return roadmap.items.filter((item) => {
      const matchesStatus =
        statusFilter === 'ALL' || item.status === statusFilter;
      const matchesSearch =
        searchQuery === '' ||
        item.skill_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [roadmap, statusFilter, searchQuery]);

  // Estimated Completion Time dynamically calculated based on weekly pace
  const calculatedWeeksRemaining = useMemo(() => {
    if (!roadmap) return 0;
    const hoursRemaining = Math.max(
      0,
      (roadmap.total_estimated_hours || 0) - (roadmap.completed_hours || 0)
    );
    return Math.max(1, Math.ceil(hoursRemaining / weeklyPace));
  }, [roadmap, weeklyPace]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
          Synthesizing Personalized Roadmap...
        </h3>
        <p className="text-sm text-gray-500 max-w-md text-center">
          Sequencing prerequisite dependencies and tailoring milestone hours to your skill gaps.
        </p>
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 max-w-xl mx-auto p-8">
        <Map className="w-16 h-16 text-indigo-500 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Ready to Chart Your Career Path
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
          Generate an explainable, step-by-step roadmap specifically sequenced to close your skill gaps.
        </p>
        <button
          onClick={() => handleGenerateRoadmap()}
          disabled={generating}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition flex items-center gap-2 mx-auto disabled:opacity-50"
        >
          {generating ? <RefreshCw className="animate-spin" size={18} /> : <Sparkles size={18} />}
          <span>{generating ? 'Generating Blueprint...' : 'Generate Personalized Roadmap'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-blue-950 rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-96 bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {roadmap.title}
              </h1>
              {roadmap.ai_engine === 'gemini' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-[11px] font-semibold text-indigo-200">
                  <Sparkles className="w-3 h-3" />
                  Gemini Personalized
                </span>
              )}
            </div>
            <p className="text-indigo-200/80 text-sm max-w-2xl">
              Sequenced milestone progression bridging your verified competencies to industry benchmarks for{' '}
              <span className="font-semibold text-white underline decoration-indigo-400">
                {roadmap.target_role_title}
              </span>
              .
            </p>
          </div>

          {/* Role Switcher & Regenerate Action */}
          <div className="flex flex-wrap items-center gap-3">
            {careerRoles.length > 0 && (
              <CustomSelect
                variant="glass"
                icon={Target}
                disabled={generating}
                value={selectedRoleId}
                onChange={(val) => {
                  setSelectedRoleId(val);
                  handleGenerateRoadmap(val);
                }}
                placeholder="Select career roadmap"
                ariaLabel="Select target career roadmap"
                className="min-w-[240px]"
                menuClassName="right-0"
                options={careerRoles.map((role) => ({
                  value: role.id,
                  label: role.title,
                  description: role.domain,
                }))}
              />
            )}

            <button
              onClick={() => handleGenerateRoadmap(selectedRoleId)}
              disabled={generating}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl shadow-md transition active:scale-95 disabled:opacity-50"
            >
              <RefreshCw size={16} className={generating ? 'animate-spin' : ''} />
              <span>{generating ? 'Re-sequencing...' : 'Regenerate'}</span>
            </button>
          </div>
        </div>

        {/* 2. Key Metrics & Progress Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/10">
          {/* Progress Percentage */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2">
            <div className="flex justify-between items-center text-xs text-indigo-200/70 font-semibold uppercase tracking-wider">
              <span>Roadmap Progress</span>
              <span className="text-white font-bold">{roadmap.progress_percentage}%</span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-400 to-indigo-400 h-full rounded-full transition-all duration-700"
                style={{ width: `${roadmap.progress_percentage}%` }}
              />
            </div>
            <p className="text-[11px] text-indigo-200/60">
              {roadmap.completed_items || 0} of {roadmap.total_items} phases finished
            </p>
          </div>

          {/* Career Readiness Score (Dynamically updated!) */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300 font-extrabold text-lg">
              {roadmap.career_readiness_score}%
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-indigo-200/70 font-semibold flex items-center gap-1">
                <Target size={12} />
                <span>Career Readiness</span>
              </p>
              <p className="text-xs text-indigo-200/60 mt-0.5">
                Updates dynamically on milestone completion
              </p>
            </div>
          </div>

          {/* Hours Logged vs Remaining */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-300 font-bold">
              <Clock size={18} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-blue-200/70 font-semibold">Total Hours</p>
              <p className="text-sm font-bold text-white">
                {roadmap.completed_hours || 0}h / {roadmap.total_estimated_hours}h
              </p>
            </div>
          </div>

          {/* Estimated Completion Time */}
          <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-300 font-bold">
              <Calendar size={18} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-emerald-200/70 font-semibold">Est. Completion</p>
              <p className="text-sm font-bold text-white">
                ~{calculatedWeeksRemaining} weeks ({weeklyPace}h/wk)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Live Career Readiness Boost Notification Banner */}
      <AnimatePresence>
        {readinessBoostBanner && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-xl bg-gradient-to-r from-emerald-500/20 to-blue-500/20 border border-emerald-400/40 text-emerald-900 dark:text-emerald-200 flex items-center justify-between shadow-lg"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold">
                +{readinessBoostBanner.diff}%
              </div>
              <div>
                <p className="font-bold text-sm">Career Readiness Recalculated!</p>
                <p className="text-xs opacity-80">
                  Your profile has advanced to <strong>{readinessBoostBanner.newScore}% readiness</strong> for {roadmap.target_role_title}.
                </p>
              </div>
            </div>
            <button
              onClick={() => setReadinessBoostBanner(null)}
              className="text-xs font-semibold px-3 py-1 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 transition"
            >
              Dismiss
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Controls Bar: Filter, Pace Selector & Search */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3.5 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search milestone skills or topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {['ALL', 'NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200'
              }`}
            >
              {st === 'ALL'
                ? 'All Phases'
                : st === 'NOT_STARTED'
                ? 'Not Started'
                : st === 'IN_PROGRESS'
                ? 'In Progress'
                : 'Completed'}
            </button>
          ))}
        </div>

        {/* Weekly Pace Calculator Selector */}
        <div className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-300">
          <Sliders size={14} className="text-indigo-500" />
          <span>Pace:</span>
          {[10, 15, 25].map((pace) => (
            <button
              key={pace}
              onClick={() => setWeeklyPace(pace)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                weeklyPace === pace
                  ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {pace}h/wk
            </button>
          ))}
        </div>
      </div>

      {/* 5. Roadmap Timeline (Vertical progressive flow) */}
      <div className="relative pl-6 md:pl-8 space-y-6 before:absolute before:left-3 before:top-4 before:bottom-4 before:w-0.5 before:bg-gradient-to-b before:from-indigo-500 before:via-blue-400 before:to-gray-300 dark:before:to-gray-700">
        {filteredItems.map((item, index) => {
          const isExpanded = expandedItems[item.id];
          const isCompleted = item.status === 'COMPLETED';
          const isInProgress = item.status === 'IN_PROGRESS';
          const isNotStarted = item.status === 'NOT_STARTED';

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="relative"
            >
              {/* Stepped Timeline Node Indicator */}
              <div
                className={`absolute -left-[30px] md:-left-[38px] top-4 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-md transition-all ${
                  isCompleted
                    ? 'bg-emerald-500 text-white ring-4 ring-emerald-100 dark:ring-emerald-950'
                    : isInProgress
                    ? 'bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-950 animate-pulse'
                    : 'bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 text-gray-500'
                }`}
              >
                {isCompleted ? <Check size={14} /> : item.phase_number}
              </div>

              {/* Milestone Card */}
              <div
                className={`rounded-2xl border transition-all duration-300 overflow-hidden shadow-sm ${
                  isCompleted
                    ? 'bg-white/90 dark:bg-gray-800/90 border-emerald-200 dark:border-emerald-900/40'
                    : isInProgress
                    ? 'bg-white dark:bg-gray-800 border-blue-300 dark:border-blue-700 shadow-md ring-1 ring-blue-500/20'
                    : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                }`}
              >
                {/* Milestone Card Header */}
                <div
                  onClick={() => toggleExpand(item.id)}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-gray-50/50 dark:hover:bg-gray-750/50 transition"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        Phase {item.phase_number}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                        {item.category}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                          DIFFICULTY_COLORS[item.difficulty] || DIFFICULTY_COLORS.Intermediate
                        }`}
                      >
                        {item.difficulty}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <span>{item.skill_name}</span>
                      {isCompleted && (
                        <CheckCircle2 size={18} className="text-emerald-500 flex-shrink-0" />
                      )}
                    </h3>

                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  {/* Actions & Status Pill in Header */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="flex flex-wrap items-center gap-3"
                  >
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center gap-1">
                      <Clock size={13} />
                      <span>{item.estimated_hours}h</span>
                    </span>

                    {/* Status Pill Toggle */}
                    <div className="inline-flex rounded-lg border border-gray-200 dark:border-gray-700 p-0.5 bg-gray-50 dark:bg-gray-900">
                      <button
                        onClick={() => handleStatusChange(item.id, 'NOT_STARTED')}
                        disabled={updatingItemId === item.id}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition ${
                          isNotStarted
                            ? 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 shadow-xs'
                            : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                        }`}
                      >
                        Not Started
                      </button>
                      <button
                        onClick={() => handleStatusChange(item.id, 'IN_PROGRESS')}
                        disabled={updatingItemId === item.id}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition ${
                          isInProgress
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                        }`}
                      >
                        In Progress
                      </button>
                      <button
                        onClick={() => handleStatusChange(item.id, 'COMPLETED')}
                        disabled={updatingItemId === item.id}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition ${
                          isCompleted
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                        }`}
                      >
                        Completed ✓
                      </button>
                    </div>

                    <button
                      onClick={() => toggleExpand(item.id)}
                      className="p-1 rounded-lg text-gray-400 hover:text-gray-600 transition"
                      aria-label="Expand milestone details"
                    >
                      {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                  </div>
                </div>

                {/* Milestone Detailed Drawer */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-5 pb-6 pt-2 border-t border-gray-100 dark:border-gray-700/60 space-y-6"
                    >
                      {/* Prerequisites Section */}
                      {item.prerequisites && item.prerequisites.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                            <ArrowRight size={13} className="text-indigo-500" />
                            <span>Prerequisites</span>
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {item.prerequisites.map((p, pIdx) => (
                              <span
                                key={pIdx}
                                className={`text-xs px-2.5 py-1 rounded-lg font-medium border ${
                                  p.status === 'COMPLETED'
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800'
                                    : 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600'
                                }`}
                              >
                                {p.name} {p.status === 'COMPLETED' ? '✓' : ''}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Learning Objectives */}
                      {item.learning_objectives && item.learning_objectives.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                            <BookOpen size={13} className="text-blue-500" />
                            <span>Learning Objectives</span>
                          </h4>
                          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-700 dark:text-gray-300">
                            {item.learning_objectives.map((obj, oIdx) => (
                              <li key={oIdx} className="flex items-start gap-2 bg-gray-50/80 dark:bg-gray-900/40 p-2.5 rounded-lg border border-gray-100 dark:border-gray-800">
                                <span className="text-indigo-500 font-bold">•</span>
                                <span>{obj}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Practice Task & Mini-Project Showcase */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Practice Task */}
                        <div className="bg-blue-50/40 dark:bg-blue-950/20 rounded-xl p-4 border border-blue-100 dark:border-blue-900/30 space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 flex items-center gap-1.5">
                            <Code2 size={14} />
                            <span>Hands-On Practice Task</span>
                          </h4>
                          <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                            {item.practice_task}
                          </p>
                        </div>

                        {/* Project Blueprint */}
                        <div className="bg-purple-50/40 dark:bg-purple-950/20 rounded-xl p-4 border border-purple-100 dark:border-purple-900/30 space-y-2">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
                            <FolderGit2 size={14} />
                            <span>Capstone Mini-Project: {item.project?.title}</span>
                          </h4>
                          <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                            {item.project?.description}
                          </p>
                          {item.project?.deliverables && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {item.project.deliverables.map((deliv, dIdx) => (
                                <span
                                  key={dIdx}
                                  className="text-[10px] bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-200 px-2 py-0.5 rounded-md"
                                >
                                  {deliv}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Assessment Overview Outline (Notice: full testing arena arrives in Phase 11) */}
                      {item.assessment && item.assessment.title && (
                        <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 border border-gray-200 dark:border-gray-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Award size={14} className="text-amber-500" />
                              <span className="font-bold text-gray-900 dark:text-white">
                                {item.assessment.title}
                              </span>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 font-semibold uppercase">
                                Checkpoint Outline
                              </span>
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 text-[11px]">
                              Key review topics:{' '}
                              {item.assessment.topics?.join(', ') || 'Core principles'}
                            </p>
                          </div>
                          <span className="text-[11px] text-gray-400 italic">
                            Skill assessment tests available in Assessments arena
                          </span>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
