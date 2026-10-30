import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  Briefcase,
  PlusCircle,
  Trash2,
  ArrowLeft,
  Save,
  Sparkles,
  ShieldCheck,
  DollarSign,
  MapPin,
  Clock,
  Layers,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { recruiterService } from '../../services/recruiterService';

const COMMON_CAREER_ROLES = [
  'Machine Learning Engineer',
  'Data Scientist',
  'Data Analyst',
  'Backend Developer',
  'Frontend Developer',
  'Full Stack Developer',
  'DevOps Engineer',
  'Cloud Solutions Architect',
  'AI Research Scientist',
  'Cybersecurity Analyst',
];

const SKILL_SUGGESTIONS = [
  { name: 'Python', importance: 'Critical', proficiency: 'Advanced' },
  { name: 'Machine Learning', importance: 'Critical', proficiency: 'Advanced' },
  { name: 'PyTorch', importance: 'High', proficiency: 'Intermediate' },
  { name: 'TensorFlow', importance: 'High', proficiency: 'Intermediate' },
  { name: 'Docker', importance: 'High', proficiency: 'Intermediate' },
  { name: 'Kubernetes', importance: 'Medium', proficiency: 'Intermediate' },
  { name: 'AWS', importance: 'High', proficiency: 'Intermediate' },
  { name: 'PostgreSQL', importance: 'Medium', proficiency: 'Intermediate' },
  { name: 'SQL', importance: 'High', proficiency: 'Advanced' },
  { name: 'FastAPI', importance: 'Medium', proficiency: 'Intermediate' },
  { name: 'React', importance: 'Medium', proficiency: 'Intermediate' },
  { name: 'TypeScript', importance: 'Medium', proficiency: 'Intermediate' },
];

export default function JobCreate() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    career_role_title: 'Machine Learning Engineer',
    location: 'San Francisco, CA',
    work_mode: 'Hybrid',
    experience_level: 'Mid-level',
    min_experience_years: 2,
    salary_min: 120000,
    salary_max: 170000,
    salary_currency: 'USD',
    status: 'OPEN',
    description: '',
  });

  const [responsibilities, setResponsibilities] = useState([
    'Design, develop, and deploy production-grade software applications and services.',
    'Collaborate with product and cross-functional engineering teams to deliver high-impact features.',
    'Write clean, maintainable, and well-tested code following best engineering practices.',
  ]);

  const [requirements, setRequirements] = useState([
    "Bachelor's or Master's degree in Computer Science, Data Science, or related technical field.",
    'Demonstrated experience building and maintaining modern scalable systems.',
    'Strong analytical, problem-solving, and collaboration capabilities.',
  ]);

  const [benefits, setBenefits] = useState([
    'Competitive base salary and comprehensive equity package.',
    'Health, dental, vision coverage with full premium support.',
    'Flexible remote working stipend and annual learning & conference budget.',
  ]);

  const [skills, setSkills] = useState([
    { skill_name: 'Python', importance: 'Critical', required_proficiency: 'Advanced' },
    { skill_name: 'Machine Learning', importance: 'Critical', required_proficiency: 'Advanced' },
    { skill_name: 'Docker', importance: 'High', required_proficiency: 'Intermediate' },
    { skill_name: 'PostgreSQL', importance: 'Medium', required_proficiency: 'Intermediate' },
  ]);

  // Load Existing Job in Edit Mode
  useEffect(() => {
    if (isEditMode) {
      loadJobToEdit();
    }
  }, [id]);

  const loadJobToEdit = async () => {
    try {
      setFetching(true);
      const job = await recruiterService.getJobById(id);
      if (!job) {
        toast.error('Job requisition not found');
        navigate('/recruiter/jobs');
        return;
      }

      setFormData({
        title: job.title || '',
        career_role_title: job.career_role_title || 'Machine Learning Engineer',
        location: job.location || 'Remote',
        work_mode: job.work_mode || 'Hybrid',
        experience_level: job.experience_level || 'Mid-level',
        min_experience_years: job.min_experience_years ?? 2,
        salary_min: job.salary_min ?? 0,
        salary_max: job.salary_max ?? 0,
        salary_currency: job.salary_currency || 'USD',
        status: job.status || 'OPEN',
        description: job.description || '',
      });

      if (Array.isArray(job.responsibilities) && job.responsibilities.length > 0) {
        setResponsibilities(job.responsibilities);
      }
      if (Array.isArray(job.requirements) && job.requirements.length > 0) {
        setRequirements(job.requirements);
      }
      if (Array.isArray(job.benefits) && job.benefits.length > 0) {
        setBenefits(job.benefits);
      }
      if (Array.isArray(job.skills) && job.skills.length > 0) {
        setSkills(
          job.skills.map((s) => ({
            skill_name: s.skill_name,
            importance: s.importance || 'High',
            required_proficiency: s.required_proficiency || 'Intermediate',
          }))
        );
      }
    } catch (err) {
      toast.error('Failed to load job requisition details');
      navigate('/recruiter/jobs');
    } finally {
      setFetching(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? 0 : Number(value)) : value,
    }));
  };

  // Dynamic Array Handlers
  const handleArrayChange = (setter, list, index, value) => {
    const updated = [...list];
    updated[index] = value;
    setter(updated);
  };

  const handleAddArrayItem = (setter, list, placeholder = '') => {
    setter([...list, placeholder]);
  };

  const handleRemoveArrayItem = (setter, list, index) => {
    if (list.length <= 1) {
      toast.error('At least one item is recommended');
      return;
    }
    setter(list.filter((_, i) => i !== index));
  };

  // Skill Handlers
  const handleSkillChange = (index, field, value) => {
    const updated = [...skills];
    updated[index] = { ...updated[index], [field]: value };
    setSkills(updated);
  };

  const handleAddSkill = () => {
    setSkills([
      ...skills,
      { skill_name: '', importance: 'High', required_proficiency: 'Intermediate' },
    ]);
  };

  const handleRemoveSkill = (index) => {
    if (skills.length <= 1) {
      toast.error('At least one required skill is required for candidate ranking');
      return;
    }
    setSkills(skills.filter((_, i) => i !== index));
  };

  const handleAddSuggestedSkill = (sug) => {
    const exists = skills.some(
      (s) => s.skill_name.toLowerCase() === sug.name.toLowerCase()
    );
    if (exists) {
      toast('Skill is already added to requirements', { icon: 'ℹ️' });
      return;
    }
    setSkills([
      ...skills,
      {
        skill_name: sug.name,
        importance: sug.importance,
        required_proficiency: sug.proficiency,
      },
    ]);
    toast.success(`Added ${sug.name}`);
  };

  // Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error('Please enter a job title');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Please enter a job description');
      return;
    }
    if (!formData.location.trim()) {
      toast.error('Please specify a location or Remote');
      return;
    }

    const validSkills = skills.filter((s) => s.skill_name && s.skill_name.trim().length > 0);
    if (validSkills.length === 0) {
      toast.error('Please provide at least one required skill for ranking');
      return;
    }

    const payload = {
      ...formData,
      responsibilities: responsibilities.filter((r) => r && r.trim().length > 0),
      requirements: requirements.filter((r) => r && r.trim().length > 0),
      benefits: benefits.filter((b) => b && b.trim().length > 0),
      skills: validSkills,
    };

    try {
      setLoading(true);
      if (isEditMode) {
        await recruiterService.updateJob(id, payload);
        toast.success('Job requisition updated successfully');
      } else {
        await recruiterService.createJob(payload);
        toast.success('Job requisition published successfully');
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Failed to save job requisition';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-slate-400">Loading requisition details...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <Link
            to="/recruiter/jobs"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Job Requisitions
          </Link>
          <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Briefcase className="w-7 h-7 text-indigo-400" />
            {isEditMode ? 'Edit Requisition' : 'Post New Job Requisition'}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Configure job specifications, demanded skill proficiencies, and qualification criteria.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/recruiter/jobs')}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white text-xs font-semibold shadow-lg shadow-indigo-500/20 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Saving...' : isEditMode ? 'Update Requisition' : 'Publish Requisition'}
          </button>
        </div>
      </div>

      {/* Fair Qualifications Guarantee Notice */}
      <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
        <div className="text-xs text-indigo-200/90 leading-relaxed">
          <span className="font-bold text-white">Fair & Job-Relevant Candidate Ranking: </span>
          The platform evaluates candidate suitability strictly using declared job qualifications:
          required skills, importance weighting, technical proficiency, and relevant engineering experience.
          Protected characteristics (age, gender, race, religion, disability) are never collected or factored.
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Role Overview */}
        <div className="bg-slate-850 p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Layers className="w-4 h-4 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Requisition Overview</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Job Title */}
            <div className="md:col-span-2 space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Job Title <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g. Senior Machine Learning Engineer"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Canonical Career Role */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Target Career Role <span className="text-rose-400">*</span>
              </label>
              <select
                name="career_role_title"
                value={formData.career_role_title}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {COMMON_CAREER_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            {/* Requisition Status */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Requisition Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="OPEN">OPEN (Accepting Applications & AI Ranking)</option>
                <option value="DRAFT">DRAFT (Internal Review Only)</option>
                <option value="CLOSED">CLOSED (Archived)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Logistics, Experience & Compensation */}
        <div className="bg-slate-850 p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Clock className="w-4 h-4 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Logistics & Compensation</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Location */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                Location <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="e.g. San Francisco, CA or Remote"
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Work Mode */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Work Mode</label>
              <select
                name="work_mode"
                value={formData.work_mode}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>

            {/* Experience Level */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Target Seniority</label>
              <select
                name="experience_level"
                value={formData.experience_level}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="Entry-level">Entry-level (0-2 years)</option>
                <option value="Mid-level">Mid-level (2-5 years)</option>
                <option value="Senior">Senior (5-8 years)</option>
                <option value="Lead">Lead / Principal (8+ years)</option>
              </select>
            </div>

            {/* Min Experience Years */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Min. Relevant Years</label>
              <input
                type="number"
                name="min_experience_years"
                min="0"
                max="20"
                value={formData.min_experience_years}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Salary Min */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                Minimum Salary ({formData.salary_currency})
              </label>
              <input
                type="number"
                name="salary_min"
                step="1000"
                value={formData.salary_min}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Salary Max */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                Maximum Salary ({formData.salary_currency})
              </label>
              <input
                type="number"
                name="salary_max"
                step="1000"
                value={formData.salary_max}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Job Description & Narrative */}
        <div className="bg-slate-850 p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Briefcase className="w-4 h-4 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Job Description</h2>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Role Summary & Mission <span className="text-rose-400">*</span>
            </label>
            <textarea
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe the mission of this engineering role, the team's charter, and key technical challenges..."
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Key Responsibilities */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Key Responsibilities
              </label>
              <button
                type="button"
                onClick={() => handleAddArrayItem(setResponsibilities, responsibilities)}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Add Item
              </button>
            </div>
            {responsibilities.map((resp, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={resp}
                  onChange={(e) =>
                    handleArrayChange(setResponsibilities, responsibilities, idx, e.target.value)
                  }
                  placeholder={`Responsibility #${idx + 1}`}
                  className="flex-1 px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveArrayItem(setResponsibilities, responsibilities, idx)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Core Requirements */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Qualifications & Requirements
              </label>
              <button
                type="button"
                onClick={() => handleAddArrayItem(setRequirements, requirements)}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Add Item
              </button>
            </div>
            {requirements.map((req, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={req}
                  onChange={(e) =>
                    handleArrayChange(setRequirements, requirements, idx, e.target.value)
                  }
                  placeholder={`Requirement #${idx + 1}`}
                  className="flex-1 px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveArrayItem(setRequirements, requirements, idx)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Benefits & Perks */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">
                Benefits & Perks
              </label>
              <button
                type="button"
                onClick={() => handleAddArrayItem(setBenefits, benefits)}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                Add Item
              </button>
            </div>
            {benefits.map((ben, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={ben}
                  onChange={(e) =>
                    handleArrayChange(setBenefits, benefits, idx, e.target.value)
                  }
                  placeholder={`Perk #${idx + 1}`}
                  className="flex-1 px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveArrayItem(setBenefits, benefits, idx)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Required Skills & Proficiency Weighting (Used for Ranking) */}
        <div className="bg-slate-850 p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h2 className="text-base font-bold text-white">
                  Required Skills & Ranking Weighting
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                These skills directly drive the AI Candidate Ranking score (50% skill match, 25% experience, 25% degree).
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddSkill}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-semibold border border-indigo-500/30 flex items-center gap-1.5 transition-all self-start md:self-auto"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Add Custom Skill
            </button>
          </div>

          {/* Quick Suggestions */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold text-slate-400">Quick Skill Suggestions:</span>
            <div className="flex flex-wrap gap-1.5">
              {SKILL_SUGGESTIONS.map((sug) => (
                <button
                  key={sug.name}
                  type="button"
                  onClick={() => handleAddSuggestedSkill(sug)}
                  className="px-2.5 py-1 rounded-lg text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 transition-colors flex items-center gap-1"
                >
                  <PlusCircle className="w-3 h-3 text-indigo-400" />
                  {sug.name}
                </button>
              ))}
            </div>
          </div>

          {/* Skills Table */}
          <div className="space-y-3">
            {skills.map((skill, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 p-3.5 rounded-xl bg-slate-900 border border-slate-800 items-center"
              >
                <div className="md:col-span-5">
                  <label className="text-[10px] text-slate-500 font-semibold uppercase block mb-1">
                    Skill Name
                  </label>
                  <input
                    type="text"
                    value={skill.skill_name}
                    onChange={(e) => handleSkillChange(idx, 'skill_name', e.target.value)}
                    placeholder="e.g. PyTorch, Docker, React"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="text-[10px] text-slate-500 font-semibold uppercase block mb-1">
                    Importance
                  </label>
                  <select
                    value={skill.importance}
                    onChange={(e) => handleSkillChange(idx, 'importance', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Critical">🔴 Critical (3x Weight)</option>
                    <option value="High">🟠 High (2x Weight)</option>
                    <option value="Medium">🟡 Medium (1x Weight)</option>
                    <option value="Preferred">⚪ Preferred (0.5x Weight)</option>
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label className="text-[10px] text-slate-500 font-semibold uppercase block mb-1">
                    Min. Proficiency
                  </label>
                  <select
                    value={skill.required_proficiency}
                    onChange={(e) =>
                      handleSkillChange(idx, 'required_proficiency', e.target.value)
                    }
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Expert">Expert</option>
                  </select>
                </div>

                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(idx)}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                    title="Remove Skill"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={() => navigate('/recruiter/jobs')}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-all"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white text-sm font-semibold shadow-lg shadow-indigo-500/20 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Saving Requisition...' : isEditMode ? 'Update Requisition' : 'Publish Requisition'}
          </button>
        </div>
      </form>
    </div>
  );
}
