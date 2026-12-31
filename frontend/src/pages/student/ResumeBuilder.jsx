import { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import {
  FileText,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  CheckCircle2,
  AlertTriangle,
  Briefcase,
  GraduationCap,
  Award,
  Layers,
  Save,
  Printer,
  Wand2,
  Sparkles,
  LayoutTemplate,
  Code2,
  Target
} from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient } from '../../services/api';
import { profileService } from '../../services/profileService';
import { assessmentService } from '../../services/assessmentService';
import { resumeService } from '../../services/resumeService';

const RESUME_TEMPLATES = [
  { id: 'modern', label: 'Modern Tech', desc: 'Cobalt accent & structured layout' },
  { id: 'classic', label: 'Classic Executive', desc: 'Traditional centered ATS style' },
  { id: 'compact', label: 'Compact 1-Page', desc: 'Dense campus placement fit' },
];

function classifySkillBucket(skillName = '', category = '') {
  const n = String(skillName).toLowerCase();
  const c = String(category).toLowerCase();
  if (
    c.includes('language') ||
    ['python', 'javascript', 'typescript', 'java', 'c++', 'go', 'rust', 'sql', 'c#'].some((k) => n.includes(k))
  ) {
    return 'languages';
  }
  if (
    c.includes('framework') ||
    c.includes('runtime') ||
    ['react', 'node', 'next', 'express', 'django', 'flask', 'spring', 'tailwind', 'angular'].some((k) => n.includes(k))
  ) {
    return 'frameworks';
  }
  return 'tools';
}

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
  const location = useLocation();
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [tailorOpen, setTailorOpen] = useState(false);
  const [targetRole, setTargetRole] = useState('Full-Stack Software Engineer');
  const [targetJd, setTargetJd] = useState('');
  const [tailoring, setTailoring] = useState(false);
  const [tailorResult, setTailorResult] = useState(null);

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
    template: 'modern',
  });

  const mergeParsedResumeIntoBuilder = useCallback((parsedInput) => {
    if (!parsedInput) return 0;
    const analysis = parsedInput.analysis || parsedInput;
    const parsedSkills = Array.isArray(analysis.skills) ? analysis.skills : [];
    const parsedExp = Array.isArray(analysis.experience) ? analysis.experience : [];
    const parsedEdu = Array.isArray(analysis.education) ? analysis.education : [];
    const parsedProj = Array.isArray(analysis.projects) ? analysis.projects : [];

    setResume((prev) => {
      const nextSkills = {
        languages: [...(prev.skills.languages || [])],
        frameworks: [...(prev.skills.frameworks || [])],
        tools: [...(prev.skills.tools || [])],
      };

      parsedSkills.forEach((sk) => {
        const name = typeof sk === 'string' ? sk : sk?.name || sk?.skill_name;
        if (!name) return;
        const bucket = classifySkillBucket(name, sk?.category || '');
        if (!nextSkills[bucket].some((x) => x.toLowerCase() === name.toLowerCase())) {
          nextSkills[bucket].push(name);
        }
      });

      const mappedExp =
        prev.experience.length > 0
          ? prev.experience
          : parsedExp.map((e, idx) =>
              typeof e === 'string'
                ? { id: `imp-exp-${idx}`, title: e, company: '', location: '', startDate: '', endDate: '', current: false, bullets: [] }
                : {
                    id: `imp-exp-${idx}`,
                    title: e.role || e.title || 'Software Engineer',
                    company: e.company || e.organization || '',
                    location: e.location || '',
                    startDate: e.start_date || e.duration || '',
                    endDate: e.end_date || 'Present',
                    current: false,
                    bullets: Array.isArray(e.bullets) ? e.bullets : e.description ? [e.description] : [],
                  }
            );

      const mappedEdu =
        prev.education.length > 0
          ? prev.education
          : parsedEdu.map((ed, idx) =>
              typeof ed === 'string'
                ? { id: `imp-edu-${idx}`, school: ed, degree: '', field: '', graduationYear: '', gpa: '' }
                : {
                    id: `imp-edu-${idx}`,
                    school: ed.institution || ed.school || ed.college || '',
                    degree: ed.degree || '',
                    field: ed.field || ed.branch || '',
                    graduationYear: ed.year || ed.graduation_year || '',
                    gpa: ed.gpa || '',
                  }
            );

      const mappedProj =
        prev.projects.length > 0
          ? prev.projects
          : parsedProj.map((p, idx) =>
              typeof p === 'string'
                ? { id: `imp-proj-${idx}`, name: p, techStack: '', link: '', description: '' }
                : {
                    id: `imp-proj-${idx}`,
                    name: p.title || p.name || 'Project',
                    techStack: Array.isArray(p.tech_stack) ? p.tech_stack.join(', ') : p.techStack || '',
                    link: p.url || p.link || '',
                    description: p.description || '',
                  }
            );

      return {
        ...prev,
        personal: {
          ...prev.personal,
          fullName: prev.personal.fullName || analysis.full_name || analysis.name || '',
          email: prev.personal.email || analysis.email || '',
          phone: prev.personal.phone || analysis.phone || '',
        },
        summary: prev.summary || analysis.summary || '',
        skills: nextSkills,
        experience: mappedExp,
        education: mappedEdu,
        projects: mappedProj,
      };
    });

    return parsedSkills.length;
  }, []);

  // Load initial resume draft from backend
  useEffect(() => {
    async function loadDraft() {
      try {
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
        if (location.state?.parsedResume) {
          const count = mergeParsedResumeIntoBuilder(location.state.parsedResume);
          toast.success(`Imported parsed resume details${count > 0 ? ` (${count} skills)` : ''}!`);
        }
      } catch (err) {
        console.error('Failed to load resume draft', err);
      }
    }
    loadDraft();
  }, [location.state?.parsedResume, mergeParsedResumeIntoBuilder]);

  const handleImportVerifiedSkills = async () => {
    try {
      setImporting(true);
      const [profileData, assessData] = await Promise.all([
        profileService.getProfile().catch(() => null),
        assessmentService.getAvailableAssessments().catch(() => null),
      ]);

      const verifiedFromAssessments = (assessData?.assessments || [])
        .filter((a) => a.is_verified || a.status === 'VERIFIED')
        .map((a) => ({ name: a.skill_name, category: a.category }));

      const profileSkills = (profileData?.skills || []).map((s) => ({
        name: s.name || s.skill_name,
        category: s.category || '',
      }));

      const combined = [...verifiedFromAssessments, ...profileSkills].filter((s) => s.name);

      let addedCount = 0;
      setResume((prev) => {
        const nextSkills = {
          languages: [...(prev.skills.languages || [])],
          frameworks: [...(prev.skills.frameworks || [])],
          tools: [...(prev.skills.tools || [])],
        };

        combined.forEach((sk) => {
          const bucket = classifySkillBucket(sk.name, sk.category);
          const alreadyExists = Object.values(nextSkills).some((arr) =>
            arr.some((existing) => existing.toLowerCase() === sk.name.toLowerCase())
          );
          if (!alreadyExists) {
            nextSkills[bucket].push(sk.name);
            addedCount++;
          }
        });

        return {
          ...prev,
          personal: {
            ...prev.personal,
            fullName: prev.personal.fullName || profileData?.full_name || '',
            email: prev.personal.email || profileData?.email || '',
            location: prev.personal.location || profileData?.location || '',
          },
          summary: prev.summary || profileData?.bio || profileData?.headline || '',
          skills: nextSkills,
        };
      });

      if (addedCount > 0) {
        toast.success(`Synced ${addedCount} verified & profile skills into your resume!`);
      } else {
        toast.success('Profile details & verified skills are already up to date.');
      }
    } catch {
      toast.error('Unable to import verified skills.');
    } finally {
      setImporting(false);
    }
  };

  const handleImportLatestResume = async () => {
    try {
      setImporting(true);
      const list = await resumeService.getResumes();
      const resumesArr = Array.isArray(list) ? list : list?.resumes || [];
      if (resumesArr.length === 0) {
        toast.error('No uploaded resume found yet. Upload one on the Resume page first.');
        return;
      }
      const latest = resumesArr[0];
      const count = mergeParsedResumeIntoBuilder(latest);
      toast.success(`Imported sections from "${latest.original_name || latest.file_name || 'Latest Resume'}" (${count} skills)`);
    } catch {
      toast.error('Failed to import parsed resume.');
    } finally {
      setImporting(false);
    }
  };

  // Save current resume draft to backend
  const handleSaveDraft = async () => {
    try {
      setSaving(true);
      await apiClient.post('/resume/builder', { resumeData: resume });
      toast.success('Resume draft saved securely!', { icon: '💾' });
    } catch {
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

  // Skills handlers
  const addSkillKeyword = (keyword) => {
    const clean = String(keyword || '').trim();
    if (!clean) return;
    const bucket = classifySkillBucket(clean);
    setResume((prev) => {
      const exists = Object.values(prev.skills).some((arr) =>
        (arr || []).some((s) => s.toLowerCase() === clean.toLowerCase())
      );
      if (exists) return prev;
      return {
        ...prev,
        skills: {
          ...prev.skills,
          [bucket]: [...(prev.skills[bucket] || []), clean],
        },
      };
    });
    toast.success(`Added "${clean}" to ${bucket}`);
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

  // Projects handlers
  const addProject = () => {
    setResume((prev) => ({
      ...prev,
      projects: [
        {
          id: `proj-${Date.now()}`,
          title: 'New Technical Project',
          tech: 'React, Node.js, PostgreSQL',
          link: '',
          description: 'Built an end-to-end scalable web service with automated testing and CI/CD.',
        },
        ...(prev.projects || []),
      ],
    }));
  };

  const updateProject = (id, field, value) => {
    setResume((prev) => ({
      ...prev,
      projects: (prev.projects || []).map((p) => (p.id === id ? { ...p, [field]: value } : p)),
    }));
  };

  const removeProject = (id) => {
    setResume((prev) => ({
      ...prev,
      projects: (prev.projects || []).filter((p) => p.id !== id),
    }));
  };

  const handleTailorResume = async () => {
    if (!targetRole.trim() && !targetJd.trim()) {
      toast.error('Enter a target role or paste a job description first.');
      return;
    }
    const tid = toast.loading('Tailoring resume with AI...');
    try {
      setTailoring(true);
      const res = await resumeService.tailorResume({
        targetRole,
        jobDescription: targetJd,
        summary: resume.summary,
        skills: resume.skills,
        experience: resume.experience,
      });
      setTailorResult(res);
      toast.success(
        `Tailoring ready (${res?.engine === 'gemini' ? 'Gemini AI' : 'Smart Engine'})!`,
        { id: tid }
      );
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to tailor resume', { id: tid });
    } finally {
      setTailoring(false);
    }
  };

  // Trigger Print to PDF
  const handlePrintPdf = () => {
    window.print();
  };

  // Real-Time ATS Score Calculation
  const atsAnalysis = useMemo(() => {
    let score = 0;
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
      {/* Top Banner & Control Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden print:hidden">
        <div className="space-y-1 relative z-10">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Interactive Resume Builder
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Design an applicant tracking system-optimized resume with real-time scoring, section reordering, and PDF export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 relative z-10 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleImportVerifiedSkills}
            disabled={importing}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold border border-emerald-500/30 transition cursor-pointer disabled:opacity-50"
          >
            <Award className="h-3.5 w-3.5" />
            <span>Import Verified Skills</span>
          </button>

          <button
            type="button"
            onClick={handleImportLatestResume}
            disabled={importing}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition cursor-pointer disabled:opacity-50"
          >
            <FileText className="h-3.5 w-3.5 text-indigo-400" />
            <span>Import Parsed Resume</span>
          </button>

          <button
            type="button"
            onClick={() => setTailorOpen((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-semibold border border-amber-500/30 transition cursor-pointer"
          >
            <Target className="h-3.5 w-3.5" />
            <span>AI Job Tailor</span>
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
          {tailorOpen && (
            <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-950/70 via-slate-900 to-slate-900 border border-indigo-500/30 shadow-lg space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <h3 className="text-sm font-bold text-white">AI Target Role & JD Tailorer</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setTailorOpen(false)}
                  className="text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Target Role</label>
                  <input
                    type="text"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                    placeholder="e.g., Backend Engineer"
                    className="w-full px-3 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Job Description Snippet (optional)</label>
                  <input
                    type="text"
                    value={targetJd}
                    onChange={(e) => setTargetJd(e.target.value)}
                    placeholder="Paste key stack or requirements from the job posting..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-700 bg-slate-950 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={handleTailorResume}
                  disabled={tailoring}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition cursor-pointer disabled:opacity-50"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>{tailoring ? 'Tailoring...' : 'Generate Tailored Summary & Keywords'}</span>
                </button>
              </div>

              {tailorResult && (
                <div className="pt-3 border-t border-slate-800 space-y-3 text-xs">
                  {tailorResult.tailoredSummary && (
                    <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-indigo-300">Suggested Tailored Summary</span>
                        <button
                          type="button"
                          onClick={() => {
                            setResume((prev) => ({ ...prev, summary: tailorResult.tailoredSummary }));
                            toast.success('Applied tailored summary!');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold cursor-pointer"
                        >
                          Apply to Summary
                        </button>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{tailorResult.tailoredSummary}</p>
                    </div>
                  )}
                  {Array.isArray(tailorResult.recommendedKeywords) && tailorResult.recommendedKeywords.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold text-slate-400 block">
                        Click to add missing high-signal ATS keywords:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {tailorResult.recommendedKeywords.map((kw) => (
                          <button
                            key={kw}
                            type="button"
                            onClick={() => addSkillKeyword(kw)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[11px] font-semibold cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                            {kw}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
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
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-500 text-xs">2</span>
                Professional Summary
              </h3>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={!resume.summary.trim()}
                  onClick={async () => {
                    const tid = toast.loading('Enhancing summary with AI...');
                    try {
                      const res = await resumeService.improveResumeText(resume.summary, 'summary');
                      if (res?.improved) {
                        setResume(prev => ({ ...prev, summary: res.improved }));
                        toast.success('Summary enhanced!', { id: tid });
                      } else {
                        toast.dismiss(tid);
                      }
                    } catch {
                      toast.error('Failed to enhance summary', { id: tid });
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 px-2.5 py-1 text-[11px] font-semibold text-indigo-400 transition cursor-pointer disabled:opacity-40"
                >
                  <Wand2 className="h-3 w-3" />
                  <span>Enhance with AI</span>
                </button>
                <span className="text-[11px] text-slate-400">
                  {resume.summary.split(/\s+/).filter(Boolean).length} words
                </span>
              </div>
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
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Impact Bullets (use action verbs and measurable % or metrics)
                      </label>
                      <button
                        type="button"
                        disabled={!(exp.bullets || []).join(' ').trim()}
                        onClick={async () => {
                          const raw = (exp.bullets || []).filter(Boolean).join('\n');
                          if (!raw.trim()) return;
                          const tid = toast.loading('Enhancing bullets with AI...');
                          try {
                            const res = await resumeService.improveResumeText(raw, 'experience');
                            if (res?.improved) {
                              const nextBullets = res.improved
                                .split('\n')
                                .map((l) => l.replace(/^[•\-*]\s*/, '').trim())
                                .filter(Boolean);
                              updateExperience(exp.id, 'bullets', nextBullets);
                              toast.success('Bullets enhanced with AI!', { id: tid });
                            } else {
                              toast.dismiss(tid);
                            }
                          } catch {
                            toast.error('Failed to enhance bullets', { id: tid });
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 px-2 py-0.5 text-[10px] font-semibold text-indigo-400 transition cursor-pointer disabled:opacity-40"
                      >
                        <Wand2 className="h-3 w-3" />
                        <span>Enhance Bullets</span>
                      </button>
                    </div>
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

          {/* Projects Section */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Code2 className="h-4 w-4 text-cyan-500" />
                Technical Projects ({(resume.projects || []).length})
              </h3>
              <button
                type="button"
                onClick={addProject}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-100 transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Project
              </button>
            </div>

            <div className="space-y-3">
              {(resume.projects || []).map((proj, idx) => (
                <div
                  key={proj.id || idx}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400">
                      Project #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeProject(proj.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 transition cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={proj.title || proj.name || ''}
                      onChange={(e) => updateProject(proj.id, 'title', e.target.value)}
                      placeholder="Project Title"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={proj.tech || proj.techStack || ''}
                      onChange={(e) => updateProject(proj.id, 'tech', e.target.value)}
                      placeholder="Tech Stack (e.g. React, FastAPI, Docker)"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[11px] font-medium text-slate-500">Impact Description</label>
                      <button
                        type="button"
                        disabled={!(proj.description || '').trim()}
                        onClick={async () => {
                          const tid = toast.loading('Enhancing project impact with AI...');
                          try {
                            const res = await resumeService.improveResumeText(proj.description, 'project');
                            if (res?.improved) {
                              updateProject(proj.id, 'description', res.improved);
                              toast.success('Project summary enhanced!', { id: tid });
                            } else {
                              toast.dismiss(tid);
                            }
                          } catch {
                            toast.error('Failed to enhance project description', { id: tid });
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 px-2 py-0.5 text-[10px] font-semibold text-indigo-400 transition cursor-pointer disabled:opacity-40"
                      >
                        <Wand2 className="h-3 w-3" />
                        <span>Rewrite with AI</span>
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={proj.description || ''}
                      onChange={(e) => updateProject(proj.id, 'description', e.target.value)}
                      placeholder="Describe architecture, problem solved, and measurable outcomes..."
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

          {/* Template Switcher Bar */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5 print:hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <LayoutTemplate className="h-3.5 w-3.5 text-indigo-500" />
                ATS Resume Template
              </span>
              <span className="text-[11px] text-slate-400 capitalize">{resume.template || 'modern'} layout</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {RESUME_TEMPLATES.map((tpl) => {
                const active = (resume.template || 'modern') === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setResume((prev) => ({ ...prev, template: tpl.id }))}
                    className={`p-2 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <div className="text-[11px] font-bold truncate">{tpl.label}</div>
                    <div className="text-[10px] opacity-75 truncate">{tpl.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clean Printable ATS Resume Preview Document */}
          <div
            className={`rounded-3xl bg-white text-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl print:p-0 print:border-none print:shadow-none ${
              resume.template === 'compact'
                ? 'p-6 space-y-3.5 text-[11px]'
                : resume.template === 'classic'
                ? 'p-8 space-y-5 font-serif'
                : 'p-8 space-y-6'
            }`}
          >
            {/* Document Header */}
            <div
              className={`space-y-1.5 pb-4 ${
                resume.template === 'classic'
                  ? 'text-center border-b-2 border-slate-900'
                  : resume.template === 'compact'
                  ? 'flex flex-col sm:flex-row sm:items-end justify-between border-b-2 border-indigo-600 text-left'
                  : 'text-left border-b border-indigo-200 pl-3 border-l-4 border-l-indigo-600'
              }`}
            >
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  {resume.personal.fullName || 'Candidate Name'}
                </h2>
                <div
                  className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 font-medium ${
                    resume.template === 'classic' ? 'justify-center' : 'justify-start'
                  }`}
                >
                  {resume.personal.location && <span>{resume.personal.location}</span>}
                  {resume.personal.email && <span>• {resume.personal.email}</span>}
                  {resume.personal.phone && <span>• {resume.personal.phone}</span>}
                </div>
              </div>
              <div
                className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium ${
                  resume.template === 'classic'
                    ? 'justify-center text-slate-700'
                    : 'justify-start text-indigo-700'
                }`}
              >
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
                          <span>{proj.title || proj.name}</span>
                          <span className="text-[11px] font-normal text-slate-500">{proj.tech || proj.techStack}</span>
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
