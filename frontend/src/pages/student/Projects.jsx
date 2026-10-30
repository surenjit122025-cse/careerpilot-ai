import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderOpen,
  Rocket,
  CheckCircle2,
  Clock,
  Target,
  Sparkles,
  Zap,
  TrendingUp,
  ExternalLink,
  GitBranch,
  ChevronRight,
  Layers,
  Code2,
  AlertCircle,
  PlayCircle,
  FileCheck,
  Check,
  RefreshCw,
  Filter,
  X,
  Compass,
  Award
} from 'lucide-react';
import toast from 'react-hot-toast';
import { projectService } from '../../services/projectService';
import { Link } from 'react-router-dom';

const DIFFICULTY_COLORS = {
  Beginner: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
  Intermediate: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
  Advanced: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800',
};

const IMPACT_COLORS = {
  Critical: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
  High: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800',
  Medium: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800',
};

const STATUS_BADGES = {
  RECOMMENDED: { label: 'Recommended', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300 border-indigo-300' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border-amber-300' },
  COMPLETED: { label: 'Completed', color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-300' },
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState(null); // Detail modal

  // Status update modal
  const [editingProject, setEditingProject] = useState(null);
  const [statusForm, setStatusForm] = useState({ status: 'IN_PROGRESS', github_url: '', live_demo_url: '' });
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await projectService.getProjects();
      setProjects(data || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleRecommend = async () => {
    try {
      setRegenerating(true);
      const data = await projectService.recommendProjects();
      setProjects(data || []);
      toast.success('Generated fresh AI project recommendations tailored to your gaps!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to generate recommendations');
    } finally {
      setRegenerating(false);
    }
  };

  const handleOpenStatusModal = (project) => {
    setEditingProject(project);
    setStatusForm({
      status: project.status === 'RECOMMENDED' ? 'IN_PROGRESS' : project.status,
      github_url: project.github_url || '',
      live_demo_url: project.live_demo_url || '',
    });
  };

  const handleSaveStatus = async (e) => {
    e.preventDefault();
    if (!editingProject) return;
    try {
      setUpdating(true);
      const updated = await projectService.updateProjectStatus(editingProject.id, statusForm);
      setProjects((prev) => prev.map((p) => (p.id === editingProject.id ? updated : p)));
      toast.success(`Project updated to ${statusForm.status}!`);
      setEditingProject(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update project status');
    } finally {
      setUpdating(false);
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Recommended') return p.status === 'RECOMMENDED';
    if (activeFilter === 'In Progress') return p.status === 'IN_PROGRESS';
    if (activeFilter === 'Completed') return p.status === 'COMPLETED';
    if (activeFilter === 'Advanced' || activeFilter === 'Intermediate' || activeFilter === 'Beginner') {
      return p.difficulty === activeFilter;
    }
    return true;
  });

  const inProgressCount = projects.filter((p) => p.status === 'IN_PROGRESS').length;
  const completedCount = projects.filter((p) => p.status === 'COMPLETED').length;
  const targetCareer = projects[0]?.career_role_title || 'Target Career';

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* =================================================================== */}
      {/* 1. Header Banner */}
      {/* =================================================================== */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 text-white p-8 sm:p-10 shadow-2xl border border-indigo-800/40">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles size={14} className="text-amber-400" />
            Phase 12 AI Project Recommendation Engine
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Portfolio Project Blueprints
          </h1>

          <p className="text-indigo-100/90 text-sm sm:text-base leading-relaxed">
            AI-curated, production-grade project specifications engineered to close your critical skill gaps
            and demonstrate senior mastery for <span className="text-white font-bold underline decoration-amber-400 decoration-2">{targetCareer}</span> roles.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5 bg-black/30 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
              <Rocket className="text-amber-400" size={18} />
              <div>
                <span className="text-[11px] text-indigo-200 block">In Progress</span>
                <span className="text-base font-bold text-white">{inProgressCount} active</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 bg-black/30 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
              <CheckCircle2 className="text-emerald-400" size={18} />
              <div>
                <span className="text-[11px] text-indigo-200 block">Completed</span>
                <span className="text-base font-bold text-white">{completedCount} projects</span>
              </div>
            </div>

            <button
              onClick={handleRecommend}
              disabled={regenerating}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/30 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={16} className={regenerating ? 'animate-spin' : ''} />
              {regenerating ? 'Generating...' : 'Refresh AI Recommendations'}
            </button>
          </div>
        </div>

        <div className="absolute right-6 -bottom-8 opacity-10 pointer-events-none hidden md:block">
          <FolderOpen size={280} />
        </div>
      </div>

      {/* =================================================================== */}
      {/* 2. Filter Bar */}
      {/* =================================================================== */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1 mr-1">
            <Filter size={13} /> Filter:
          </span>
          {['All', 'Recommended', 'In Progress', 'Completed', 'Advanced', 'Intermediate'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                activeFilter === tab
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-indigo-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="text-xs text-gray-500 font-medium">
          Showing {filteredProjects.length} of {projects.length} projects
        </div>
      </div>

      {/* =================================================================== */}
      {/* 3. Project Cards Grid */}
      {/* =================================================================== */}
      {loading ? (
        <div className="p-16 text-center text-gray-500 animate-pulse space-y-3">
          <Rocket className="mx-auto text-indigo-500 animate-bounce" size={32} />
          <p className="font-medium text-sm">Evaluating skill gaps and matching project blueprints...</p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-12 text-center border border-gray-200 dark:border-gray-700 space-y-4">
          <FolderOpen className="mx-auto text-gray-400" size={48} />
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">No projects found in this filter</h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            Try switching the filter tab or click "Refresh AI Recommendations" to generate project blueprints.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredProjects.map((proj) => {
            const statusMeta = STATUS_BADGES[proj.status] || STATUS_BADGES.RECOMMENDED;
            const impactLevel = proj.career_relevance?.impact_level || 'High';
            const diffClass = DIFFICULTY_COLORS[proj.difficulty] || DIFFICULTY_COLORS.Intermediate;
            const impactClass = IMPACT_COLORS[impactLevel] || IMPACT_COLORS.High;

            return (
              <motion.div
                key={proj.id}
                whileHover={{ y: -4 }}
                className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-7 border border-gray-200/90 dark:border-gray-700 shadow-sm hover:shadow-xl hover:border-indigo-400 dark:hover:border-indigo-500 transition-all flex flex-col justify-between space-y-6"
              >
                {/* Header & Badges */}
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusMeta.color}`}>
                        {statusMeta.label}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${diffClass}`}>
                        {proj.difficulty}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${impactClass}`}>
                        {impactLevel} Impact
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      <Sparkles size={12} className="text-amber-500" />
                      {Math.round(proj.match_score)}% Match
                    </div>
                  </div>

                  {/* Title & Target */}
                  <div>
                    <h3 className="text-xl font-black text-gray-900 dark:text-white leading-tight">
                      {proj.title}
                    </h3>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-1">
                      Designed for {proj.career_role_title || targetCareer}
                    </p>
                  </div>

                  {/* Skill Gap Bridge Callout */}
                  {proj.bridges_gaps && proj.bridges_gaps.length > 0 && (
                    <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/20 border border-amber-200 dark:border-amber-800/50 flex items-start gap-2.5">
                      <Zap size={16} className="text-amber-600 shrink-0 mt-0.5" />
                      <div className="text-xs">
                        <span className="font-bold text-amber-900 dark:text-amber-200 block">
                          Closes Identified Skill Gaps:
                        </span>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {proj.bridges_gaps.map((gap, i) => (
                            <span key={i} className="px-2 py-0.5 rounded-md bg-amber-100/80 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300 font-semibold text-[11px]">
                              {gap}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Problem Statement */}
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-3">
                    {proj.problem_statement}
                  </p>

                  {/* Tech Stack Pills */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                      Technology Stack
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {proj.technology_stack?.slice(0, 5).map((tech, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg text-xs font-mono font-medium bg-gray-100 dark:bg-gray-700/60 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600"
                        >
                          {tech}
                        </span>
                      ))}
                      {proj.technology_stack?.length > 5 && (
                        <span className="px-2 py-1 rounded-lg text-xs font-mono text-gray-400">
                          +{proj.technology_stack.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Milestones Snapshot */}
                  {proj.milestones && proj.milestones.length > 0 && (
                    <div className="bg-gray-50 dark:bg-gray-900/50 p-3.5 rounded-2xl border border-gray-100 dark:border-gray-800 text-xs space-y-2">
                      <div className="flex items-center justify-between text-gray-500 font-semibold">
                        <span className="flex items-center gap-1.5">
                          <Layers size={13} className="text-indigo-500" /> {proj.milestones.length} Architecture Phases
                        </span>
                        <span className="text-gray-400">
                          Est. {proj.milestones.reduce((acc, m) => acc + (m.estimated_days || 5), 0)} days
                        </span>
                      </div>
                      <div className="space-y-1">
                        {proj.milestones.slice(0, 2).map((m, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                            <span className="w-4 h-4 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold flex items-center justify-center shrink-0">
                              {m.phase || idx + 1}
                            </span>
                            <span className="truncate">{m.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Links if available */}
                  {(proj.github_url || proj.live_demo_url) && (
                    <div className="flex items-center gap-3 pt-1 text-xs">
                      {proj.github_url && (
                        <a
                          href={proj.github_url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
                        >
                          <GitBranch size={13} /> Repository
                        </a>
                      )}
                      {proj.live_demo_url && (
                        <a
                          href={proj.live_demo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                        >
                          <ExternalLink size={13} /> Live Demo
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer Action Buttons */}
                <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between gap-3">
                  <button
                    onClick={() => setSelectedProject(proj)}
                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
                  >
                    View Blueprint <ChevronRight size={14} />
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenStatusModal(proj)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        proj.status === 'COMPLETED'
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : proj.status === 'IN_PROGRESS'
                          ? 'bg-amber-600 hover:bg-amber-700 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      {proj.status === 'COMPLETED' ? (
                        <>
                          <Check size={13} /> Completed
                        </>
                      ) : proj.status === 'IN_PROGRESS' ? (
                        <>
                          <PlayCircle size={13} /> Update Status
                        </>
                      ) : (
                        <>
                          <Rocket size={13} /> Start Project
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* =================================================================== */}
      {/* 4. Full Project Blueprint Modal */}
      {/* =================================================================== */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-700">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300">
                      {selectedProject.difficulty}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300">
                      {selectedProject.career_relevance?.impact_level || 'High'} Impact
                    </span>
                  </div>
                  <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                    {selectedProject.title}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedProject(null)}
                  className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Problem Statement & Career Relevance */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Problem Statement & Scope
                  </h4>
                  <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                    {selectedProject.problem_statement}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 space-y-1">
                  <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                    <TrendingUp size={14} className="text-indigo-600" /> Career Relevance & Portfolio Impact
                  </h4>
                  <p className="text-xs text-indigo-800 dark:text-indigo-300 leading-relaxed">
                    {selectedProject.career_relevance?.rationale || 'Demonstrates end-to-end technical mastery highly valued by hiring managers.'}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Full Technology Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.technology_stack?.map((t, idx) => (
                      <span key={idx} className="px-3 py-1 rounded-xl text-xs font-mono font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Milestone Architecture Roadmap */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">
                    Development Phases & Deliverables
                  </h4>
                  <div className="space-y-3">
                    {selectedProject.milestones?.map((m, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 space-y-2"
                      >
                        <div className="flex items-center justify-between text-sm font-bold text-gray-900 dark:text-white">
                          <span className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center">
                              {m.phase || idx + 1}
                            </span>
                            {m.title}
                          </span>
                          <span className="text-xs text-gray-400 font-normal">
                            ~{m.estimated_days || 5} days
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 pl-7">
                          {m.description}
                        </p>
                        {m.deliverables && (
                          <div className="pl-7 pt-1 flex flex-wrap gap-1.5">
                            {m.deliverables.map((del, dIdx) => (
                              <span key={dIdx} className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
                                <Check size={10} className="text-emerald-500" /> {del}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Expected Outcome */}
                <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 space-y-1">
                  <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                    <FileCheck size={14} className="text-emerald-600" /> Expected Outcome & Showcase Deliverable
                  </h4>
                  <p className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                    {selectedProject.expected_outcome}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-end gap-3">
                <button
                  onClick={() => setSelectedProject(null)}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-200 transition cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const p = selectedProject;
                    setSelectedProject(null);
                    handleOpenStatusModal(p);
                  }}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition cursor-pointer"
                >
                  Update Project Status
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* =================================================================== */}
      {/* 5. Status & URL Update Modal */}
      {/* =================================================================== */}
      <AnimatePresence>
        {editingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Rocket className="text-indigo-600" /> Track Project Progress
                </h3>
                <button
                  onClick={() => setEditingProject(null)}
                  className="text-gray-400 hover:text-gray-600 text-sm font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>

              <form onSubmit={handleSaveStatus} className="space-y-4 text-left">
                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 block mb-1">
                    Development Status
                  </label>
                  <select
                    value={statusForm.status}
                    onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-indigo-500 outline-none"
                  >
                    <option value="RECOMMENDED">Recommended (Not Started)</option>
                    <option value="IN_PROGRESS">In Progress (Active Building)</option>
                    <option value="COMPLETED">Completed (Live & Ready)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 block mb-1">
                    GitHub Repository URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://github.com/your-username/project-repo"
                    value={statusForm.github_url}
                    onChange={(e) => setStatusForm({ ...statusForm, github_url: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-600 dark:text-gray-300 block mb-1">
                    Live Demo / Deployment URL (Optional)
                  </label>
                  <input
                    type="url"
                    placeholder="https://your-project.vercel.app"
                    value={statusForm.live_demo_url}
                    onChange={(e) => setStatusForm({ ...statusForm, live_demo_url: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:border-indigo-500 outline-none"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="px-5 py-2.5 rounded-xl font-bold text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={updating}
                    className="px-6 py-2.5 rounded-xl font-bold text-sm bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition cursor-pointer disabled:opacity-50"
                  >
                    {updating ? 'Saving...' : 'Save Progress'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
