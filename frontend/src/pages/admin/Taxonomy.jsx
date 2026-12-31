import { useState, useEffect, useCallback } from 'react';
import {
  Network,
  Search,
  PlusCircle,
  Trash2,
  DollarSign,
  TrendingUp,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CustomSelect from '../../components/common/CustomSelect';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { adminService } from '../../services/adminService';

const SKILL_CATEGORIES = ['All', 'Language', 'Framework', 'Cloud', 'Database', 'ML/AI', 'DevOps', 'General'];

export default function Taxonomy() {
  const [activeTab, setActiveTab] = useState('skills'); // 'skills' | 'careers'
  const [skills, setSkills] = useState([]);
  const [careerRoles, setCareerRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Modal State
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);

  const [skillForm, setSkillForm] = useState({
    name: '',
    category: 'ML/AI',
    demand_index: 85,
    description: '',
  });

  const [roleForm, setRoleForm] = useState({
    title: '',
    domain: 'Artificial Intelligence',
    min_salary: 110000,
    max_salary: 180000,
    market_demand_index: 90,
    description: '',
  });

  const loadSkills = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getSkills({
        search: searchTerm,
        category: categoryFilter !== 'All' ? categoryFilter : undefined,
      });
      setSkills(res.skills || []);
    } catch {
      toast.error('Failed to load skills taxonomy');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, categoryFilter]);

  const loadCareerRoles = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getCareerRoles({ search: searchTerm });
      setCareerRoles(res.career_roles || []);
    } catch {
      toast.error('Failed to load career roles taxonomy');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        if (activeTab === 'skills') {
          const res = await adminService.getSkills({
            search: searchTerm,
            category: categoryFilter !== 'All' ? categoryFilter : undefined,
          });
          if (active) setSkills(res.skills || []);
        } else {
          const res = await adminService.getCareerRoles({ search: searchTerm });
          if (active) setCareerRoles(res.career_roles || []);
        }
      } catch {
        if (active) {
          toast.error(activeTab === 'skills' ? 'Failed to load skills taxonomy' : 'Failed to load career roles taxonomy');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [activeTab, categoryFilter, searchTerm]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (activeTab === 'skills') loadSkills();
    else loadCareerRoles();
  };

  const handleCreateSkill = async (e) => {
    e.preventDefault();
    if (!skillForm.name.trim()) {
      toast.error('Skill name is required');
      return;
    }
    try {
      await adminService.createSkill(skillForm);
      toast.success('Skill added to canonical taxonomy');
      setShowSkillModal(false);
      setSkillForm({ name: '', category: 'ML/AI', demand_index: 85, description: '' });
      loadSkills();
    } catch {
      toast.error('Failed to create skill');
    }
  };

  const handleDeleteSkill = (skillId) => {
    setConfirmDialog({
      title: 'Delete Canonical Skill',
      message: 'Delete this canonical skill from taxonomy? This cannot be undone.',
      confirmLabel: 'Delete Skill',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await adminService.deleteSkill(skillId);
          toast.success('Skill deleted from taxonomy');
          setSkills(skills.filter((s) => s.id !== skillId));
        } catch {
          toast.error('Failed to delete skill');
        }
      },
    });
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!roleForm.title.trim()) {
      toast.error('Role title is required');
      return;
    }
    try {
      await adminService.createCareerRole(roleForm);
      toast.success('Career role registered in taxonomy');
      setShowRoleModal(false);
      setRoleForm({ title: '', domain: 'Artificial Intelligence', min_salary: 110000, max_salary: 180000, market_demand_index: 90, description: '' });
      loadCareerRoles();
    } catch {
      toast.error('Failed to create career role');
    }
  };

  const handleDeleteRole = (roleId) => {
    setConfirmDialog({
      title: 'Delete Career Role',
      message: 'Delete this career role from taxonomy? This cannot be undone.',
      confirmLabel: 'Delete Role',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await adminService.deleteCareerRole(roleId);
          toast.success('Career role removed from taxonomy');
          setCareerRoles(careerRoles.filter((r) => r.id !== roleId));
        } catch {
          toast.error('Failed to delete career role');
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
            <Network className="w-6 h-6 text-rose-400" />
            Taxonomy & Skill Catalog Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Curate canonical technical skills, assign category ontologies, and maintain career pathways.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-850 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => setActiveTab('skills')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'skills'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Canonical Skills ({skills.length})
            </button>
            <button
              onClick={() => setActiveTab('careers')}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeTab === 'careers'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Career Roles ({careerRoles.length})
            </button>
          </div>

          <button
            onClick={() => (activeTab === 'skills' ? setShowSkillModal(true) : setShowRoleModal(true))}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 hover:from-rose-600 hover:to-indigo-700 text-white text-xs font-semibold shadow-lg shadow-rose-500/20 flex items-center gap-1.5 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            {activeTab === 'skills' ? 'Add Canonical Skill' : 'Add Career Role'}
          </button>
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
            placeholder={activeTab === 'skills' ? 'Search canonical skills...' : 'Search career roles...'}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-rose-500 transition-colors"
          />
        </form>

        {activeTab === 'skills' && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {SKILL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold transition-colors ${
                  categoryFilter === cat
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : activeTab === 'skills' ? (
        /* SKILLS TAXONOMY GRID */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {skills.map((s) => (
            <div
              key={s.id}
              className="p-4 rounded-2xl bg-slate-850 border border-slate-800 hover:border-slate-700 transition-all space-y-2 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-white">{s.name}</h3>
                  <button
                    onClick={() => handleDeleteSkill(s.id)}
                    className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete skill"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-300 border border-rose-500/20">
                  {s.category || 'General'}
                </span>
                {s.description && (
                  <p className="text-[11px] text-slate-400 mt-2 line-clamp-2">{s.description}</p>
                )}
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1 font-semibold text-slate-300">
                  <TrendingUp className="w-3 h-3 text-indigo-400" />
                  Index: {s.demand_index || 75}/100
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* CAREER ROLES DIRECTORY */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {careerRoles.map((r) => (
            <div
              key={r.id}
              className="p-5 rounded-2xl bg-slate-850 border border-slate-800 hover:border-slate-700 transition-all space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white">{r.title}</h3>
                    <p className="text-xs text-rose-400 font-semibold">{r.domain || 'Engineering'}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteRole(r.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Delete career role"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {r.description && (
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {r.description}
                  </p>
                )}

                {r.min_salary && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <DollarSign className="w-3.5 h-3.5" />
                    ${(r.min_salary / 1000).toFixed(0)}k - ${(r.max_salary / 1000).toFixed(0)}k / year
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Market Demand:</span>
                <span className="font-bold text-amber-400">{r.market_demand_index || 85}/100</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Skill Modal */}
      {showSkillModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-rose-400" />
                Add Canonical Skill
              </h3>
              <button onClick={() => setShowSkillModal(false)} className="p-1 rounded text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSkill} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Skill Name *</label>
                <input
                  type="text"
                  required
                  value={skillForm.name}
                  onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                  placeholder="e.g. PyTorch, Rust, Kubernetes"
                  className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Category</label>
                  <CustomSelect
                    value={skillForm.category}
                    size="sm"
                    searchable
                    ariaLabel="Skill Category"
                    onChange={(val) => setSkillForm({ ...skillForm, category: val })}
                    options={SKILL_CATEGORIES.filter((c) => c !== 'All').map((cat) => ({
                      value: cat,
                      label: cat,
                    }))}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Demand Index (0-100)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={skillForm.demand_index}
                    onChange={(e) => setSkillForm({ ...skillForm, demand_index: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Description</label>
                <textarea
                  rows={3}
                  value={skillForm.description}
                  onChange={(e) => setSkillForm({ ...skillForm, description: e.target.value })}
                  placeholder="Describe technical focus and core ecosystem tools..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowSkillModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 text-white text-xs font-semibold shadow-lg shadow-rose-500/20"
                >
                  Add Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Role Modal */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-rose-400" />
                Add Career Role Pathway
              </h3>
              <button onClick={() => setShowRoleModal(false)} className="p-1 rounded text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRole} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Role Title *</label>
                <input
                  type="text"
                  required
                  value={roleForm.title}
                  onChange={(e) => setRoleForm({ ...roleForm, title: e.target.value })}
                  placeholder="e.g. MLOps Engineer, Cloud Architect"
                  className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Domain</label>
                  <input
                    type="text"
                    value={roleForm.domain}
                    onChange={(e) => setRoleForm({ ...roleForm, domain: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Demand Index</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={roleForm.market_demand_index}
                    onChange={(e) => setRoleForm({ ...roleForm, market_demand_index: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Min Salary ($)</label>
                  <input
                    type="number"
                    step="5000"
                    value={roleForm.min_salary}
                    onChange={(e) => setRoleForm({ ...roleForm, min_salary: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Max Salary ($)</label>
                  <input
                    type="number"
                    step="5000"
                    value={roleForm.max_salary}
                    onChange={(e) => setRoleForm({ ...roleForm, max_salary: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Role Charter</label>
                <textarea
                  rows={3}
                  value={roleForm.description}
                  onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                  placeholder="Primary mission and engineering expectations..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 text-white text-xs font-semibold shadow-lg shadow-rose-500/20"
                >
                  Save Career Role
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
