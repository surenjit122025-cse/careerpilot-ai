import { useState, useEffect, useCallback } from 'react';
import {
  Award,
  Code2,
  Search,
  PlusCircle,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CustomSelect from '../../components/common/CustomSelect';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { adminService } from '../../services/adminService';

const ASSESSMENT_SKILLS = ['All', 'Python', 'SQL', 'JavaScript', 'React', 'Machine Learning', 'Statistics', 'DBMS', 'DSA', 'Git'];

export default function AssessmentsProjects() {
  const [activeTab, setActiveTab] = useState('assessments'); // 'assessments' | 'projects'
  const [assessments, setAssessments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [skillFilter, setSkillFilter] = useState('All');
  const [passedFilter, setPassedFilter] = useState('all');
  const [confirmDialog, setConfirmDialog] = useState(null);

  // New Project Blueprint Modal
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    problem_statement: '',
    difficulty: 'Intermediate',
    skills_learned_text: 'Python, FastAPI, Docker',
    technology_stack_text: 'Python 3.11, Docker, PostgreSQL',
    career_relevance: 'High',
    expected_outcome: 'Deployable service with automated test suite.',
  });

  const loadAssessments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getAssessments({
        search: searchTerm,
        skill: skillFilter !== 'All' ? skillFilter : undefined,
        passed: passedFilter !== 'all' ? passedFilter : undefined,
      });
      setAssessments(res.assessments || []);
    } catch {
      toast.error('Failed to load assessment records');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, skillFilter, passedFilter]);

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getProjects({ search: searchTerm });
      setProjects(res.projects || []);
    } catch {
      toast.error('Failed to load project records');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        if (activeTab === 'assessments') {
          const res = await adminService.getAssessments({
            search: searchTerm,
            skill: skillFilter !== 'All' ? skillFilter : undefined,
            passed: passedFilter !== 'all' ? passedFilter : undefined,
          });
          if (active) setAssessments(res.assessments || []);
        } else {
          const res = await adminService.getProjects({ search: searchTerm });
          if (active) setProjects(res.projects || []);
        }
      } catch {
        if (active) {
          toast.error(activeTab === 'assessments' ? 'Failed to load assessment records' : 'Failed to load project records');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [activeTab, skillFilter, passedFilter, searchTerm]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (activeTab === 'assessments') loadAssessments();
    else loadProjects();
  };

  const handleInvalidateAssessment = (id) => {
    setConfirmDialog({
      title: 'Invalidate Assessment',
      message: 'Invalidate this assessment? The candidate will need to retake this evaluation.',
      confirmLabel: 'Invalidate',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await adminService.invalidateAssessment(id);
          toast.success('Assessment invalidated and purged');
          setAssessments(assessments.filter((a) => a.id !== id));
        } catch {
          toast.error('Failed to invalidate assessment');
        }
      },
    });
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!projectForm.title.trim()) {
      toast.error('Project title is required');
      return;
    }
    try {
      const payload = {
        title: projectForm.title,
        problem_statement: projectForm.problem_statement,
        difficulty: projectForm.difficulty,
        skills_learned: projectForm.skills_learned_text.split(',').map((s) => s.trim()).filter(Boolean),
        technology_stack: projectForm.technology_stack_text.split(',').map((s) => s.trim()).filter(Boolean),
        career_relevance: projectForm.career_relevance,
        expected_outcome: projectForm.expected_outcome,
      };

      await adminService.createProjectTemplate(payload);
      toast.success('Project blueprint published');
      setShowProjectModal(false);
      loadProjects();
    } catch {
      toast.error('Failed to create project blueprint');
    }
  };

  const handleDeleteProject = (id) => {
    setConfirmDialog({
      title: 'Delete Project Blueprint',
      message: 'Delete this project blueprint from governance catalog?',
      confirmLabel: 'Delete Blueprint',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await adminService.deleteProject(id);
          toast.success('Project deleted');
          setProjects(projects.filter((p) => p.id !== id));
        } catch {
          toast.error('Failed to delete project');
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
            <Award className="w-6 h-6 text-rose-400" />
            Skill Assessments & Projects Governance
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Audit candidate skill verification tests and curate platform-wide engineering project blueprints.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-850 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => setActiveTab('assessments')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'assessments'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Skill Assessments ({assessments.length})
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'projects'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Project Blueprints ({projects.length})
            </button>
          </div>

          {activeTab === 'projects' && (
            <button
              onClick={() => setShowProjectModal(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 hover:from-rose-600 hover:to-indigo-700 text-white text-xs font-semibold shadow-lg shadow-rose-500/20 flex items-center gap-1.5 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              Add Project Blueprint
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
            placeholder={activeTab === 'assessments' ? 'Search by candidate name or skill...' : 'Search projects by title or problem statement...'}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-rose-500 transition-colors"
          />
        </form>

        {activeTab === 'assessments' && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-[155px]">
              <CustomSelect
                value={skillFilter}
                size="xs"
                searchable
                ariaLabel="Filter by skill"
                onChange={(val) => setSkillFilter(val)}
                options={ASSESSMENT_SKILLS.map((sk) => ({ value: sk, label: sk }))}
              />
            </div>

            <div className="min-w-[130px]">
              <CustomSelect
                value={passedFilter}
                size="xs"
                ariaLabel="Filter by outcome"
                onChange={(val) => setPassedFilter(val)}
                options={[
                  { value: 'all', label: 'All Outcomes' },
                  { value: 'true', label: 'Passed Only' },
                  { value: 'false', label: 'Failed Only' },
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
      ) : activeTab === 'assessments' ? (
        /* ASSESSMENTS TABLE */
        <div className="bg-slate-850 rounded-2xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Candidate</th>
                  <th className="p-4">Skill Assessed</th>
                  <th className="p-4">Difficulty Reached</th>
                  <th className="p-4">Score & Outcome</th>
                  <th className="p-4">Proficiency Awarded</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300 font-medium">
                {assessments.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500 italic">
                      No assessment records found matching criteria.
                    </td>
                  </tr>
                ) : (
                  assessments.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 font-bold text-white">{a.candidate_name || 'Candidate'}</td>

                      <td className="p-4">
                        <span className="font-semibold text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded text-[11px] border border-rose-500/20">
                          {a.skill_name}
                        </span>
                      </td>

                      <td className="p-4 text-slate-300 font-semibold">{a.current_difficulty || 'Medium'}</td>

                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${
                            a.passed ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {a.score_percentage}% {a.passed ? '✓ Passed' : '✗ Failed'}
                        </span>
                      </td>

                      <td className="p-4 text-slate-200">{a.proficiency_awarded || 'Intermediate'}</td>

                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleInvalidateAssessment(a.id)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/10 border border-rose-500/30 transition-colors"
                          title="Invalidate result"
                        >
                          Invalidate
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* PROJECTS BLUEPRINTS GRID */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              className="p-5 rounded-2xl bg-slate-850 border border-slate-800 hover:border-slate-700 transition-all space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-sm font-bold text-white">{p.title}</h3>
                  <button
                    onClick={() => handleDeleteProject(p.id)}
                    className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete project blueprint"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {p.difficulty || 'Intermediate'}
                  </span>
                  {p.career_relevance && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-300 border border-rose-500/20">
                      {p.career_relevance} Impact
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                  {p.problem_statement || p.description}
                </p>

                {p.technology_stack && p.technology_stack.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {p.technology_stack.slice(0, 4).map((tech, tIdx) => (
                      <span key={tIdx} className="px-1.5 py-0.5 rounded text-[10px] bg-slate-900 text-slate-300 border border-slate-800">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {p.expected_outcome && (
                <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400">
                  <strong className="text-slate-300">Deliverable:</strong> {p.expected_outcome}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Add Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Code2 className="w-5 h-5 text-rose-400" />
                Publish Project Blueprint
              </h3>
              <button onClick={() => setShowProjectModal(false)} className="p-1 rounded text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Project Title *</label>
                <input
                  type="text"
                  required
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  placeholder="e.g. End-to-End LLM Agent Orchestrator"
                  className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Difficulty</label>
                  <CustomSelect
                    value={projectForm.difficulty}
                    size="sm"
                    ariaLabel="Project Difficulty"
                    onChange={(val) => setProjectForm({ ...projectForm, difficulty: val })}
                    options={[
                      { value: 'Beginner', label: 'Beginner' },
                      { value: 'Intermediate', label: 'Intermediate' },
                      { value: 'Advanced', label: 'Advanced' },
                    ]}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Career Impact</label>
                  <CustomSelect
                    value={projectForm.career_relevance}
                    size="sm"
                    ariaLabel="Career Impact"
                    onChange={(val) => setProjectForm({ ...projectForm, career_relevance: val })}
                    options={[
                      { value: 'Critical', label: 'Critical Impact' },
                      { value: 'High', label: 'High Impact' },
                      { value: 'Medium', label: 'Medium Impact' },
                    ]}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Problem Statement</label>
                <textarea
                  rows={3}
                  value={projectForm.problem_statement}
                  onChange={(e) => setProjectForm({ ...projectForm, problem_statement: e.target.value })}
                  placeholder="Engineering challenge, user needs, and system constraints..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Technology Stack (comma-separated)</label>
                <input
                  type="text"
                  value={projectForm.technology_stack_text}
                  onChange={(e) => setProjectForm({ ...projectForm, technology_stack_text: e.target.value })}
                  placeholder="Python, PyTorch, Docker, FastAPI"
                  className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Expected Outcome / Deliverable</label>
                <input
                  type="text"
                  value={projectForm.expected_outcome}
                  onChange={(e) => setProjectForm({ ...projectForm, expected_outcome: e.target.value })}
                  placeholder="Production GitHub repo, containerized deployment, CI/CD pipeline"
                  className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 text-white text-xs font-semibold shadow-lg shadow-rose-500/20"
                >
                  Publish Blueprint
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
