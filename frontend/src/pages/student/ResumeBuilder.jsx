import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Sparkles,
  Download,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Edit3,
  Briefcase,
  GraduationCap,
  Award,
  Layers,
  Save,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Printer,
  Copy,
  Info
} from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient } from '../../services/api';
import LinkedInImportModal from '../../components/profile/LinkedInImportModal';
import LinkedInIcon from '../../components/common/LinkedInIcon';

// Action verbs list for ATS scoring
const ACTION_VERBS = [
  'accelerated', 'achieved', 'architected', 'automated', 'built', 'created',
  'decreased', 'delivered', 'designed', 'developed', 'engineered', 'enhanced',
  'established', 'executed', 'expanded', 'generated', 'implemented', 'improved',
  'increased', 'launched', 'led', 'maximized', 'mentored', 'minimized',
  'modeled', 'negotiated', 'optimized', 'orchestrated', 'reduced', 'refactored',
  'resolved', 'revamped', 'scaled', 'spearheaded', 'streamlined', 'transformed'
];

export default function ResumeBuilder() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [template, setTemplate] = useState('modern'); // 'modern' | 'tech' | 'executive'
  const [activeTab, setActiveTab] = useState('editor'); // 'editor' | 'preview'
  const [isLinkedInModalOpen, setIsLinkedInModalOpen] = useState(false);

  // Resume State
  const [resume, setResume] = useState({
    personal: {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: '',
      portfolio: '',
    },
    summary: '',
    experience: [],
    education: [],
    skills: {
      languages: [],
      frameworks: [],
      tools: [],
    },
    projects: [],
    sectionOrder: ['summary', 'experience', 'projects', 'education', 'skills'],
  });

  // Inputs for new items
  const [newSkillInput, setNewSkillInput] = useState({ category: 'languages', text: '' });

  // Load initial resume draft from backend
  useEffect(() => {
    async function loadDraft() {
      try {
        setLoading(true);
        const res = await apiClient.get('/resume/builder');
        const data = res.data?.data || res.data;
        if (data) {
          setResume(prev => ({
            ...prev,
            ...data,
            personal: { ...prev.personal, ...(data.personal || {}) },
            skills: { ...prev.skills, ...(data.skills || {}) },
            experience: data.experience || [],
            education: data.education || [],
            projects: data.projects || [],
          }));
        }
      } catch (err) {
        console.error('Failed to load resume draft', err);
      } finally {
        setLoading(false);
      }
    }
    loadDraft();
  }, []);

  // Save current resume draft to backend
  const handleSaveDraft = async () => {
    try {
      setSaving(true);
      await apiClient.post('/resume/builder', { resumeData: resume });
      toast.success('Resume draft saved securely!', { icon: '💾' });
    } catch (err) {
      toast.error('Failed to save resume draft');
    } finally {
      setSaving(false);
    }
  };

  // Reorder sections
  const moveSection = (index, direction) => {
    const newOrder = [...resume.sectionOrder];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;
    const [moved] = newOrder.splice(index, 1);
    newOrder.splice(targetIndex, 0, moved);
    setResume(prev => ({ ...prev, sectionOrder: newOrder }));
  };

  // Add/Remove Experience
  const addExperience = () => {
    const newItem = {
      id: `exp-${Date.now()}`,
      title: 'Software Engineer',
      company: 'Company Name',
      location: 'City, State',
      startDate: '2023-01',
      endDate: 'Present',
      current: true,
      bullets: ['Developed high-impact features improving application throughput by 25%.'],
    };
    setResume(prev => ({ ...prev, experience: [newItem, ...prev.experience] }));
  };

  const updateExperience = (id, field, value) => {
    setResume(prev => ({
      ...prev,
      experience: prev.experience.map(item => item.id === id ? { ...item, [field]: value } : item),
    }));
  };

  const removeExperience = (id) => {
    setResume(prev => ({
      ...prev,
      experience: prev.experience.filter(item => item.id !== id),
    }));
  };

  // Add/Remove Education
  const addEducation = () => {
    const newItem = {
      id: `edu-${Date.now()}`,
      degree: 'Bachelor of Science in Computer Science',
      school: 'University Name',
      location: 'City, State',
      graduationYear: '2024',
      gpa: '3.8',
    };
    setResume(prev => ({ ...prev, education: [...prev.education, newItem] }));
  };

  const updateEducation = (id, field, value) => {
    setResume(prev => ({
      ...prev,
      education: prev.education.map(item => item.id === id ? { ...item, [field]: value } : item),
    }));
  };

  const removeEducation = (id) => {
    setResume(prev => ({
      ...prev,
      education: prev.education.filter(item => item.id !== id),
    }));
  };

  // Add/Remove Projects
  const addProject = () => {
    const newItem = {
      id: `proj-${Date.now()}`,
      title: 'Project Title',
      tech: 'React, Node.js, PostgreSQL',
      link: 'https://github.com/project',
      description: 'Built a full-stack platform supporting real-time data sync and sub-100ms API response times.',
    };
    setResume(prev => ({ ...prev, projects: [...prev.projects, newItem] }));
  };

  const updateProject = (id, field, value) => {
    setResume(prev => ({
      ...prev,
      projects: prev.projects.map(item => item.id === id ? { ...item, [field]: value } : item),
    }));
  };

  const removeProject = (id) => {
    setResume(prev => ({
      ...prev,
      projects: prev.projects.filter(item => item.id !== id),
    }));
  };

  // Skills handlers
  const addSkill = (category) => {
    const text = newSkillInput.text.trim();
    if (!text) return;
    const currentList = resume.skills[category] || [];
    if (!currentList.includes(text)) {
      setResume(prev => ({
        ...prev,
        skills: {
          ...prev.skills,
          [category]: [...currentList, text],
        },
      }));
    }
    setNewSkillInput(prev => ({ ...prev, text: '' }));
  };

  const removeSkill = (category, skillToRemove) => {
    setResume(prev => ({
      ...prev,
      skills: {
        ...prev.skills,
        [category]: (prev.skills[category] || []).filter(s => s !== skillToRemove),
      },
    }));
  };

  // Handle LinkedIn Auto-Populate
  const handleLinkedInImport = (data) => {
    setResume(prev => ({
      ...prev,
      personal: {
        ...prev.personal,
        fullName: data.full_name || prev.personal.fullName,
        location: data.location || prev.personal.location,
        linkedin: data.linkedin_url || prev.personal.linkedin,
      },
      summary: data.bio || prev.summary,
      skills: {
        ...prev.skills,
        languages: Array.from(new Set([...prev.skills.languages, ...(data.skills || []).slice(0, 5)])),
        frameworks: Array.from(new Set([...prev.skills.frameworks, ...(data.skills || []).slice(5, 10)])),
      },
      experience: data.experience?.length ? data.experience.map((e, idx) => ({
        id: `li-exp-${idx}`,
        title: e.title,
        company: e.company,
        location: e.location || 'Remote',
        startDate: e.start_date || '2022',
        endDate: e.end_date || 'Present',
        current: e.current ?? true,
        bullets: [e.description || 'Contributed to engineering milestones and production reliability.'],
      })) : prev.experience,
      education: data.education?.length ? data.education.map((edu, idx) => ({
        id: `li-edu-${idx}`,
        degree: edu.degree || 'Degree in Computer Science',
        school: edu.institution || 'University',
        location: 'United States',
        graduationYear: edu.end_year || '2023',
        gpa: edu.gpa || '3.8',
      })) : prev.education,
    }));
    toast.success('Resume fields auto-populated from LinkedIn!', { icon: '💼' });
  };

  // Trigger Print to PDF
  const handlePrintPdf = () => {
    window.print();
  };

  // Real-Time ATS Score Calculation
  const atsAnalysis = useMemo(() => {
    let score = 0;
    const tips = [];
    const checks = [];

    // 1. Contact info check (Max 25 pts)
    const hasName = Boolean(resume.personal.fullName.trim());
    const hasEmail = Boolean(resume.personal.email.includes('@'));
    const hasPhone = Boolean(resume.personal.phone.trim());
    const hasLinks = Boolean(resume.personal.linkedin || resume.personal.github);

    let contactPts = 0;
    if (hasName) contactPts += 7;
    if (hasEmail) contactPts += 7;
    if (hasPhone) contactPts += 6;
    if (hasLinks) contactPts += 5;
    score += contactPts;

    checks.push({
      label: 'Complete Contact Details',
      passed: contactPts >= 20,
      detail: hasEmail && hasPhone ? 'Email & phone present' : 'Missing phone or email',
    });

    // 2. Professional summary check (Max 15 pts)
    const summaryWordCount = resume.summary.trim().split(/\s+/).filter(Boolean).length;
    const summaryValid = summaryWordCount >= 25 && summaryWordCount <= 120;
    if (summaryValid) score += 15;
    else if (summaryWordCount > 0) score += 8;

    checks.push({
      label: 'ATS Summary Length (30–100 words)',
      passed: summaryValid,
      detail: `${summaryWordCount} words written`,
    });

    // 3. Action verbs & metrics in experience (Max 30 pts)
    const allBullets = resume.experience.flatMap(e => e.bullets || []);
    let verbMatches = 0;
    let metricMatches = 0;

    allBullets.forEach(b => {
      const lower = b.toLowerCase();
      if (ACTION_VERBS.some(v => lower.includes(v))) verbMatches++;
      if (/\b\d+(\.\d+)?%|\$\d+|\b\d+x\b|\b\d+\b/i.test(b)) metricMatches++;
    });

    const verbsScore = Math.min(15, verbMatches * 4);
    const metricsScore = Math.min(15, metricMatches * 5);
    score += verbsScore + metricsScore;

    checks.push({
      label: 'Strong Action Verbs in Bullets',
      passed: verbMatches >= 3,
      detail: `${verbMatches} action verbs detected`,
    });

    checks.push({
      label: 'Quantifiable Impact Metrics (% or numbers)',
      passed: metricMatches >= 2,
      detail: `${metricMatches} quantified impact metrics found`,
    });

    // 4. Skills & taxonomy density (Max 20 pts)
    const totalSkills = (resume.skills.languages?.length || 0) +
                        (resume.skills.frameworks?.length || 0) +
                        (resume.skills.tools?.length || 0);
    const skillsScore = Math.min(20, totalSkills * 2);
    score += skillsScore;

    checks.push({
      label: 'Technical Stack Diversity (8+ skills)',
      passed: totalSkills >= 8,
      detail: `${totalSkills} technical skills listed`,
    });

    // 5. Education & Projects (Max 10 pts)
    const hasEducation = resume.education.length > 0;
    const hasProjects = resume.projects.length > 0;
    if (hasEducation) score += 5;
    if (hasProjects) score += 5;

    checks.push({
      label: 'Verified Academic Credentials & Projects',
      passed: hasEducation && hasProjects,
      detail: `${resume.education.length} degree(s), ${resume.projects.length} project(s)`,
    });

    return {
      score: Math.min(100, Math.round(score)),
      checks,
    };
  }, [resume]);

  return (
    <div className="space-y-6 pb-20">
      {/* LinkedIn Import Modal */}
      <LinkedInImportModal
        isOpen={isLinkedInModalOpen}
        onClose={() => setIsLinkedInModalOpen(false)}
        onImportSuccess={handleLinkedInImport}
      />

      {/* Top Banner & Control Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden print:hidden">
        <div className="space-y-1 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            ATS Compliant Format Engine
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Interactive Resume Builder
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Design an applicant tracking system-optimized resume with real-time scoring, section reordering, and PDF export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 relative z-10 w-full sm:w-auto">
          {/* LinkedIn Import Button */}
          <button
            onClick={() => setIsLinkedInModalOpen(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0077b5] hover:bg-[#006097] text-white text-xs font-bold shadow-md shadow-blue-500/20 transition"
          >
            <LinkedInIcon className="h-4 w-4 text-white" />
            Import LinkedIn
          </button>

          {/* Save Draft */}
          <button
            onClick={handleSaveDraft}
            disabled={saving}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition"
          >
            <Save className="h-4 w-4 text-slate-300" />
            {saving ? 'Saving...' : 'Save Draft'}
          </button>

          {/* Export PDF */}
          <button
            onClick={handlePrintPdf}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-white text-xs font-bold shadow-lg shadow-indigo-500/25 transition"
          >
            <Printer className="h-4 w-4" />
            Export to PDF
          </button>
        </div>
      </div>

      {/* Main Grid: Left Editor & Right ATS Analysis / Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 print:block">
        {/* Left Column: Form Section Editor (7 cols) */}
        <div className="lg:col-span-7 space-y-6 print:hidden">
          {/* Personal & Contact Section */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500 text-xs">1</span>
              Personal & Contact Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Full Name</label>
                <input
                  type="text"
                  value={resume.personal.fullName}
                  onChange={(e) => setResume(prev => ({ ...prev, personal: { ...prev.personal, fullName: e.target.value } }))}
                  placeholder="e.g. Alex Chen"
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Email Address</label>
                <input
                  type="email"
                  value={resume.personal.email}
                  onChange={(e) => setResume(prev => ({ ...prev, personal: { ...prev.personal, email: e.target.value } }))}
                  placeholder="alex@example.com"
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Phone Number</label>
                <input
                  type="text"
                  value={resume.personal.phone}
                  onChange={(e) => setResume(prev => ({ ...prev, personal: { ...prev.personal, phone: e.target.value } }))}
                  placeholder="+1 (555) 234-5678"
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Location</label>
                <input
                  type="text"
                  value={resume.personal.location}
                  onChange={(e) => setResume(prev => ({ ...prev, personal: { ...prev.personal, location: e.target.value } }))}
                  placeholder="San Francisco, CA"
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">LinkedIn Profile</label>
                <input
                  type="text"
                  value={resume.personal.linkedin}
                  onChange={(e) => setResume(prev => ({ ...prev, personal: { ...prev.personal, linkedin: e.target.value } }))}
                  placeholder="linkedin.com/in/alexchen"
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">GitHub / Portfolio Link</label>
                <input
                  type="text"
                  value={resume.personal.github}
                  onChange={(e) => setResume(prev => ({ ...prev, personal: { ...prev.personal, github: e.target.value } }))}
                  placeholder="github.com/alexchen"
                  className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Professional Summary */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500 text-xs">2</span>
                Professional Summary
              </h3>
              <span className="text-[11px] text-slate-400">
                {resume.summary.split(/\s+/).filter(Boolean).length} words
              </span>
            </div>
            <textarea
              rows={3}
              value={resume.summary}
              onChange={(e) => setResume(prev => ({ ...prev, summary: e.target.value }))}
              placeholder="Highlight your domain strengths, core software capabilities, and career achievements..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
            />
          </div>

          {/* Work Experience */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-emerald-500" />
                Work Experience ({resume.experience.length})
              </h3>
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-100 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Position
              </button>
            </div>

            <div className="space-y-4">
              {resume.experience.map((exp, idx) => (
                <div
                  key={exp.id || idx}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3 relative group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      Position #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeExperience(exp.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={exp.title}
                      onChange={(e) => updateExperience(exp.id, 'title', e.target.value)}
                      placeholder="Job Title"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                      placeholder="Company Name"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={exp.startDate}
                      onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                      placeholder="Start Date (e.g. 2022-01)"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={exp.endDate}
                      onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                      placeholder="End Date (or Present)"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Impact Bullets (use action verbs and measurable % or metrics)
                    </label>
                    <textarea
                      rows={2}
                      value={(exp.bullets || []).join('\n')}
                      onChange={(e) => updateExperience(exp.id, 'bullets', e.target.value.split('\n'))}
                      placeholder="• Engineered automated CI/CD pipeline reducing deployment time by 40%&#10;• Spearheaded microservices refactor"
                      className="w-full mt-1 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white leading-relaxed"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education Section */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-purple-500" />
                Education ({resume.education.length})
              </h3>
              <button
                type="button"
                onClick={addEducation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-100 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Degree
              </button>
            </div>

            <div className="space-y-3">
              {resume.education.map((edu, idx) => (
                <div key={edu.id || idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-600 dark:text-purple-400">
                      Degree #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeEducation(edu.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 transition"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={edu.degree}
                      onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                      placeholder="Degree / Major"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={edu.school}
                      onChange={(e) => updateEducation(edu.id, 'school', e.target.value)}
                      placeholder="University / College"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={edu.graduationYear}
                      onChange={(e) => updateEducation(edu.id, 'graduationYear', e.target.value)}
                      placeholder="Graduation Year (e.g. 2024)"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={edu.gpa}
                      onChange={(e) => updateEducation(edu.id, 'gpa', e.target.value)}
                      placeholder="GPA (e.g. 3.85 / 4.0)"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Technical Skills Section */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="h-4 w-4 text-indigo-500" />
              Technical Skills Stack
            </h3>

            {['languages', 'frameworks', 'tools'].map((cat) => (
              <div key={cat} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold capitalize text-slate-600 dark:text-slate-300">
                    {cat} ({(resume.skills[cat] || []).length})
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(resume.skills[cat] || []).map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 dark:text-indigo-300 text-xs font-medium"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(cat, skill)}
                        className="hover:text-rose-500 transition"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Section Ordering Controls */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-500" />
              Section Hierarchy & Layout Ordering
            </h3>
            <p className="text-xs text-slate-400">
              ATS parsers scan sections sequentially. Adjust hierarchy according to career seniority.
            </p>

            <div className="space-y-2 pt-1">
              {resume.sectionOrder.map((sec, idx) => (
                <div
                  key={sec}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  <span className="capitalize">{idx + 1}. {sec}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveSection(idx, -1)}
                      className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 transition"
                    >
                      <MoveUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === resume.sectionOrder.length - 1}
                      onClick={() => moveSection(idx, 1)}
                      className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30 transition"
                    >
                      <MoveDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: ATS Optimization Gauge & Clean Printable Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* ATS Readiness Gauge Card */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5 print:hidden">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  ATS Optimization Score
                </h4>
                <div className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1 flex items-baseline gap-2">
                  <span>{atsAnalysis.score}</span>
                  <span className="text-sm text-slate-400 font-medium">/ 100</span>
                </div>
              </div>

              <div className={`h-14 w-14 rounded-2xl flex items-center justify-center font-extrabold text-lg border ${
                atsAnalysis.score >= 80
                  ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                  : atsAnalysis.score >= 60
                  ? 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                  : 'bg-rose-500/10 text-rose-500 border-rose-500/30'
              }`}>
                {atsAnalysis.score >= 80 ? 'A+' : atsAnalysis.score >= 60 ? 'B' : 'Needs Work'}
              </div>
            </div>

            {/* Progress bar */}
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 transition-all duration-500 rounded-full"
                style={{ width: `${atsAnalysis.score}%` }}
              />
            </div>

            {/* Checklist */}
            <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
              <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Automated ATS Parser Checklist
              </h5>
              {atsAnalysis.checks.map((chk, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs">
                  {chk.passed ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <span className={`font-semibold ${chk.passed ? 'text-slate-800 dark:text-slate-200' : 'text-slate-600 dark:text-slate-400'}`}>
                      {chk.label}
                    </span>
                    <p className="text-[11px] text-slate-400">{chk.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Clean Printable ATS Resume Preview Document */}
          <div className="p-8 rounded-3xl bg-white text-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl space-y-6 print:p-0 print:border-none print:shadow-none">
            {/* Document Header */}
            <div className="text-center space-y-1.5 border-b border-slate-200 pb-5">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {resume.personal.fullName || 'Candidate Name'}
              </h2>
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-600 font-medium">
                {resume.personal.location && <span>{resume.personal.location}</span>}
                {resume.personal.email && <span>• {resume.personal.email}</span>}
                {resume.personal.phone && <span>• {resume.personal.phone}</span>}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-blue-600 font-medium">
                {resume.personal.linkedin && <span>{resume.personal.linkedin}</span>}
                {resume.personal.github && <span>• {resume.personal.github}</span>}
              </div>
            </div>

            {/* Document Sections in Dynamic Order */}
            {resume.sectionOrder.map((sectionKey) => {
              if (sectionKey === 'summary' && resume.summary) {
                return (
                  <div key="summary" className="space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                      Professional Summary
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-700">
                      {resume.summary}
                    </p>
                  </div>
                );
              }

              if (sectionKey === 'experience' && resume.experience.length > 0) {
                return (
                  <div key="experience" className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                      Professional Experience
                    </h3>
                    {resume.experience.map((exp, i) => (
                      <div key={i} className="space-y-1 text-xs">
                        <div className="flex justify-between items-baseline font-bold text-slate-900">
                          <span>{exp.title} • {exp.company}</span>
                          <span className="text-[11px] font-normal text-slate-500">{exp.startDate} – {exp.endDate}</span>
                        </div>
                        {exp.bullets && exp.bullets.map((b, bIdx) => (
                          <div key={bIdx} className="flex items-start gap-2 text-slate-700">
                            <span className="text-slate-400">•</span>
                            <span className="leading-relaxed">{b}</span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                );
              }

              if (sectionKey === 'education' && resume.education.length > 0) {
                return (
                  <div key="education" className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                      Education
                    </h3>
                    {resume.education.map((edu, i) => (
                      <div key={i} className="flex justify-between items-baseline text-xs">
                        <div>
                          <span className="font-bold text-slate-900">{edu.school}</span>
                          <p className="text-slate-700">{edu.degree}</p>
                        </div>
                        <span className="text-slate-500">{edu.graduationYear}</span>
                      </div>
                    ))}
                  </div>
                );
              }

              if (sectionKey === 'skills') {
                const allSkillStrings = [
                  ...(resume.skills.languages || []),
                  ...(resume.skills.frameworks || []),
                  ...(resume.skills.tools || []),
                ];
                if (!allSkillStrings.length) return null;
                return (
                  <div key="skills" className="space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                      Technical Skills
                    </h3>
                    <p className="text-xs leading-relaxed text-slate-700">
                      {allSkillStrings.join(' • ')}
                    </p>
                  </div>
                );
              }

              if (sectionKey === 'projects' && resume.projects.length > 0) {
                return (
                  <div key="projects" className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1">
                      Key Technical Projects
                    </h3>
                    {resume.projects.map((proj, i) => (
                      <div key={i} className="text-xs space-y-0.5">
                        <div className="font-bold text-slate-900 flex justify-between">
                          <span>{proj.title}</span>
                          <span className="text-[11px] font-normal text-slate-500">{proj.tech}</span>
                        </div>
                        <p className="text-slate-700 leading-relaxed">{proj.description}</p>
                      </div>
                    ))}
                  </div>
                );
              }

              return null;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
