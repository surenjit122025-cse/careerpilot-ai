import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  GraduationCap,
  Briefcase,
  Code,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Save,
  Search,
  Sparkles,
  AlertCircle,
  X,
  Plus,
  Compass,
  MapPin,
  Building,
  Award,
  Layers
} from 'lucide-react';
import { profileService } from '../services/profileService';
import { useAuth } from '../context/AuthContext';

const STEPS = [
  { id: 1, title: 'Personal', icon: User, desc: 'Basic info & contact' },
  { id: 2, title: 'Education', icon: GraduationCap, desc: 'Academics & degree' },
  { id: 3, title: 'Career Interests', icon: Compass, desc: 'Roles & preferences' },
  { id: 4, title: 'Skills & Mastery', icon: Code, desc: 'Proficiency inventory' },
  { id: 5, title: 'Confirmation', icon: CheckCircle2, desc: 'Review & launch' },
];

const DEGREE_OPTIONS = [
  'B.Tech / B.E. (Computer Science / IT)',
  'B.Tech / B.E. (Electronics / Electrical)',
  'B.Tech / B.E. (Other Disciplines)',
  'B.S. / B.Sc. (Computer Science)',
  'BCA (Computer Applications)',
  'M.Tech / M.E.',
  'M.S. in Computer Science',
  'MCA',
  'Other / Self-Taught',
];

const CURRENT_YEAR_OPTIONS = [
  '1st Year (Freshman)',
  '2nd Year (Sophomore)',
  '3rd Year (Junior)',
  '4th Year (Senior / Final Year)',
  'Recent Graduate',
];

const EXPERIENCE_LEVEL_OPTIONS = [
  'Student / Fresher (No formal experience)',
  'Beginner (Completed internships/projects)',
  'Junior (0-1 year industry experience)',
  'Mid-Level (1-3 years experience)',
];

const WORK_PREFERENCE_OPTIONS = ['Remote', 'Hybrid', 'On-site', 'Flexible'];

const POPULAR_DOMAINS = [
  'Full Stack Development',
  'Frontend Engineering',
  'Backend Architecture',
  'Artificial Intelligence & GenAI',
  'Data Science & Analytics',
  'Cloud & DevOps',
  'Cybersecurity',
  'Mobile Development',
];

const PROFICIENCY_LEVELS = [
  { id: 'Beginner', label: 'Beginner', desc: 'Basic syntax & concepts' },
  { id: 'Intermediate', label: 'Intermediate', desc: 'Built real projects' },
  { id: 'Advanced', label: 'Advanced', desc: 'Deep production knowledge' },
  { id: 'Expert', label: 'Expert', desc: 'Architecture & mastery' },
];

const SKILL_CATEGORIES = [
  'All',
  'Programming Language',
  'Frontend Framework',
  'Backend Runtime',
  'Backend Framework',
  'Database',
  'Data Science',
  'Machine Learning',
  'Artificial Intelligence',
  'DevOps & Containers',
  'Cloud Computing',
  'Tools',
  'Soft Skills',
];

export default function Onboarding() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successBanner, setSuccessBanner] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    location: '',
    college: '',
    degree: '',
    branch: '',
    graduationYear: new Date().getFullYear() + 1,
    currentYear: '3rd Year (Junior)',
    experienceLevel: 'Student / Fresher (No formal experience)',
    interestedDomains: ['Full Stack Development'],
    preferredRoles: ['Full Stack Developer'],
    preferredLocations: ['Remote'],
    workPreference: 'Flexible',
    headline: '',
    bio: '',
  });

  // Skills State
  const [catalogSkills, setCatalogSkills] = useState([]);
  const [careerRoles, setCareerRoles] = useState([]);
  const [selectedSkills, setSelectedSkills] = useState([]); // [{ skillId, name, category, proficiencyLevel }]
  const [skillSearch, setSkillSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeProficiency, setActiveProficiency] = useState('Intermediate');
  const [selectedRoleInput, setSelectedRoleInput] = useState('');
  const [domainInput, setDomainInput] = useState('');
  const [locationInput, setLocationInput] = useState('');

  // Validation errors per step
  const [errors, setErrors] = useState({});

  // 1. Initial Load: Fetch existing profile, skills, and catalog
  useEffect(() => {
    async function loadInitialData() {
      try {
        setLoading(true);
        const [profileData, skillsData, rolesData] = await Promise.all([
          profileService.getProfile().catch(() => null),
          profileService.getTaxonomySkills('', 100).catch(() => []),
          profileService.getCareerRoles().catch(() => []),
        ]);

        if (skillsData) setCatalogSkills(skillsData);
        if (rolesData) setCareerRoles(rolesData);

        if (profileData) {
          setFormData((prev) => ({
            ...prev,
            fullName: profileData.full_name || prev.fullName || user?.fullName || '',
            location: profileData.location || '',
            college: profileData.college || '',
            degree: profileData.degree || '',
            branch: profileData.branch || '',
            graduationYear: profileData.graduation_year || prev.graduationYear,
            currentYear: profileData.current_year || prev.currentYear,
            experienceLevel: profileData.experience_level || prev.experienceLevel,
            interestedDomains: Array.isArray(profileData.interested_domains) && profileData.interested_domains.length > 0
              ? profileData.interested_domains
              : prev.interestedDomains,
            preferredRoles: Array.isArray(profileData.preferred_roles) && profileData.preferred_roles.length > 0
              ? profileData.preferred_roles
              : prev.preferredRoles,
            preferredLocations: Array.isArray(profileData.preferred_locations) && profileData.preferred_locations.length > 0
              ? profileData.preferred_locations
              : prev.preferredLocations,
            workPreference: profileData.work_preference || 'Flexible',
            headline: profileData.headline || '',
            bio: profileData.bio || '',
          }));

          if (profileData.skills && profileData.skills.length > 0) {
            setSelectedSkills(
              profileData.skills.map((s) => ({
                id: s.id,
                skillId: s.skillId,
                name: s.name,
                category: s.category,
                proficiencyLevel: s.proficiencyLevel,
              }))
            );
          }
        } else if (user?.fullName) {
          setFormData((prev) => ({ ...prev, fullName: user.fullName }));
        }
      } catch (err) {
        console.error('Error loading onboarding data', err);
      } finally {
        setLoading(false);
      }
    }

    loadInitialData();
  }, [user]);

  // Step Validation
  const validateStep = (stepNumber) => {
    const newErrors = {};

    if (stepNumber === 1) {
      if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
        newErrors.fullName = 'Full name must be at least 2 characters.';
      }
      if (!formData.location.trim()) {
        newErrors.location = 'Please enter your current city / region.';
      }
    } else if (stepNumber === 2) {
      if (!formData.college.trim()) {
        newErrors.college = 'College / University name is required.';
      }
      if (!formData.degree) {
        newErrors.degree = 'Please select your degree program.';
      }
      if (!formData.branch.trim()) {
        newErrors.branch = 'Branch / Major is required (e.g. Computer Science).';
      }
      if (!formData.graduationYear || formData.graduationYear < 1990 || formData.graduationYear > 2035) {
        newErrors.graduationYear = 'Enter a valid graduation year.';
      }
    } else if (stepNumber === 3) {
      if (!formData.interestedDomains || formData.interestedDomains.length === 0) {
        newErrors.interestedDomains = 'Select at least 1 interested domain.';
      }
      if (!formData.preferredRoles || formData.preferredRoles.length === 0) {
        newErrors.preferredRoles = 'Select or enter at least 1 preferred career role.';
      }
      if (!formData.preferredLocations || formData.preferredLocations.length === 0) {
        newErrors.preferredLocations = 'Add at least 1 preferred work location.';
      }
    } else if (stepNumber === 4) {
      if (selectedSkills.length === 0) {
        newErrors.skills = 'Please add at least 1 technical or soft skill to your inventory.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Save partial progress
  const handleSaveDraft = async () => {
    try {
      setSavingDraft(true);
      setErrorMessage('');
      await profileService.updateProfile({
        ...formData,
        graduationYear: parseInt(formData.graduationYear, 10) || null,
        onboardingCompleted: false,
      });
      setSuccessBanner('Draft saved successfully! You can resume anytime.');
      setTimeout(() => setSuccessBanner(''), 4000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to save draft progress.');
    } finally {
      setSavingDraft(false);
    }
  };

  // Next Step
  const handleNext = () => {
    if (validateStep(currentStep)) {
      setErrorMessage('');
      setCurrentStep((prev) => Math.min(prev + 1, 5));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Previous Step
  const handlePrev = () => {
    setErrorMessage('');
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Skill Add / Remove
  const handleAddSkill = (skill) => {
    if (selectedSkills.some((s) => s.skillId === skill.id)) return;

    setSelectedSkills([
      ...selectedSkills,
      {
        skillId: skill.id,
        name: skill.name,
        category: skill.category,
        proficiencyLevel: activeProficiency,
      },
    ]);
  };

  const handleRemoveSkill = (skillId) => {
    setSelectedSkills(selectedSkills.filter((s) => s.skillId !== skillId));
  };

  const handleUpdateSkillProficiency = (skillId, level) => {
    setSelectedSkills(
      selectedSkills.map((s) => (s.skillId === skillId ? { ...s, proficiencyLevel: level } : s))
    );
  };

  // Tag helper toggles
  const toggleDomain = (domain) => {
    const list = formData.interestedDomains || [];
    if (list.includes(domain)) {
      setFormData({ ...formData, interestedDomains: list.filter((d) => d !== domain) });
    } else {
      setFormData({ ...formData, interestedDomains: [...list, domain] });
    }
  };

  const addPreferredRole = () => {
    const val = selectedRoleInput.trim();
    if (!val) return;
    if (!(formData.preferredRoles || []).includes(val)) {
      setFormData({ ...formData, preferredRoles: [...(formData.preferredRoles || []), val] });
    }
    setSelectedRoleInput('');
  };

  const removePreferredRole = (role) => {
    setFormData({
      ...formData,
      preferredRoles: (formData.preferredRoles || []).filter((r) => r !== role),
    });
  };

  const addPreferredLocation = () => {
    const val = locationInput.trim();
    if (!val) return;
    if (!(formData.preferredLocations || []).includes(val)) {
      setFormData({ ...formData, preferredLocations: [...(formData.preferredLocations || []), val] });
    }
    setLocationInput('');
  };

  const removePreferredLocation = (loc) => {
    setFormData({
      ...formData,
      preferredLocations: (formData.preferredLocations || []).filter((l) => l !== loc),
    });
  };

  // Final Onboarding Submission
  const handleSubmitOnboarding = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3) || !validateStep(4)) {
      setErrorMessage('Please ensure all required steps are filled before finishing.');
      return;
    }

    try {
      setSubmitting(true);
      setErrorMessage('');

      // 1. Update Profile & mark onboardingCompleted = true
      await profileService.updateProfile({
        ...formData,
        graduationYear: parseInt(formData.graduationYear, 10) || null,
        onboardingCompleted: true,
      });

      // 2. Sync Selected Skills
      // Fetch latest profile skills to avoid duplicates
      const currentProfile = await profileService.getProfile();
      const existingSkillIds = (currentProfile.skills || []).map((s) => s.skillId);

      for (const skill of selectedSkills) {
        if (!existingSkillIds.includes(skill.skillId)) {
          try {
            await profileService.addSkill({
              skillId: skill.skillId,
              proficiencyLevel: skill.proficiencyLevel,
            });
          } catch (e) {
            console.warn(`Could not add skill ${skill.name}`, e);
          }
        }
      }

      // Redirect to Dashboard
      navigate('/dashboard');
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to complete onboarding. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter skills catalog
  const filteredCatalogSkills = catalogSkills.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(skillSearch.toLowerCase()) ||
      s.category.toLowerCase().includes(skillSearch.toLowerCase());
    const matchesCategory =
      activeCategory === 'All' || s.category.toLowerCase().includes(activeCategory.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-sm">Preparing your personalized career setup...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      {/* Header Banner */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Student Onboarding Wizard</span>
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">
          Welcome to <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">CareerPilot AI</span>
        </h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Set up your academic baseline and technical aspirations to personalize your AI career readiness trajectory.
        </p>
      </div>

      {/* Interactive Progress Indicator Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-xl">
        <div className="grid grid-cols-5 gap-2 relative">
          {STEPS.map((step) => {
            const Icon = step.icon;
            const isCompleted = currentStep > step.id;
            const isCurrent = currentStep === step.id;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  if (step.id < currentStep || validateStep(currentStep)) {
                    setCurrentStep(step.id);
                  }
                }}
                className={`flex flex-col items-center text-center p-2 rounded-xl transition ${
                  isCurrent
                    ? 'bg-indigo-600/20 border border-indigo-500/40 text-indigo-300'
                    : isCompleted
                    ? 'text-emerald-400 hover:bg-slate-800/50'
                    : 'text-slate-500 hover:text-slate-400'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs mb-1.5 transition ${
                    isCurrent
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                      : isCompleted
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                      : 'bg-slate-800 border border-slate-700 text-slate-400'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                </div>
                <span className="text-xs font-semibold">{step.title}</span>
                <span className="text-[10px] hidden md:block text-slate-400 mt-0.5">{step.desc}</span>
              </button>
            );
          })}
        </div>

        {/* Linear progress track */}
        <div className="w-full bg-slate-800 h-1.5 rounded-full mt-4 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
            initial={{ width: '20%' }}
            animate={{ width: `${(currentStep / 5) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Success / Error Alerts */}
      {successBanner && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successBanner}</span>
          </div>
          <button onClick={() => setSuccessBanner('')} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {errorMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </motion.div>
      )}

      {/* Step Content Container */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl relative min-h-[420px]">
        <AnimatePresence mode="wait">
          {/* STEP 1: PERSONAL INFORMATION */}
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-indigo-400" />
                  <span>Step 1: Personal & Contact Information</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Tell us who you are and where you are located.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Full Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Alex Chen"
                    className={`w-full px-4 py-2.5 bg-slate-950 border ${
                      errors.fullName ? 'border-red-500' : 'border-slate-800'
                    } rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition`}
                  />
                  {errors.fullName && <p className="text-[11px] text-red-400">{errors.fullName}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Current Location / City <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="e.g. San Francisco, CA or Bangalore, India"
                      className={`w-full pl-10 pr-4 py-2.5 bg-slate-950 border ${
                        errors.location ? 'border-red-500' : 'border-slate-800'
                      } rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition`}
                    />
                  </div>
                  {errors.location && <p className="text-[11px] text-red-400">{errors.location}</p>}
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-medium text-slate-300">
                    Professional Headline <span className="text-slate-500">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.headline}
                    onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                    placeholder="e.g. Computer Science Undergrad | Aspiring AI Full Stack Engineer"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-medium text-slate-300">
                    Bio / Career Vision <span className="text-slate-500">(Optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Briefly describe your passions, projects, and what you aim to achieve..."
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition resize-none"
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: EDUCATION */}
          {currentStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-indigo-400" />
                  <span>Step 2: Academic Background</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Detail your current university or higher education qualification.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-medium text-slate-300">
                    College / University Name <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Building className="w-4 h-4 absolute left-3.5 top-3 text-slate-500" />
                    <input
                      type="text"
                      value={formData.college}
                      onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                      placeholder="e.g. UC Berkeley, Stanford, IIT Bombay"
                      className={`w-full pl-10 pr-4 py-2.5 bg-slate-950 border ${
                        errors.college ? 'border-red-500' : 'border-slate-800'
                      } rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition`}
                    />
                  </div>
                  {errors.college && <p className="text-[11px] text-red-400">{errors.college}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Degree Program <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={formData.degree}
                    onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
                    className={`w-full px-4 py-2.5 bg-slate-950 border ${
                      errors.degree ? 'border-red-500' : 'border-slate-800'
                    } rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition`}
                  >
                    <option value="">Select your degree...</option>
                    {DEGREE_OPTIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  {errors.degree && <p className="text-[11px] text-red-400">{errors.degree}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Branch / Specialization <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                    placeholder="e.g. Computer Science, AI, Data Science"
                    className={`w-full px-4 py-2.5 bg-slate-950 border ${
                      errors.branch ? 'border-red-500' : 'border-slate-800'
                    } rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition`}
                  />
                  {errors.branch && <p className="text-[11px] text-red-400">{errors.branch}</p>}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Current Academic Standing <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={formData.currentYear}
                    onChange={(e) => setFormData({ ...formData, currentYear: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                  >
                    {CURRENT_YEAR_OPTIONS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Graduation Year <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    min="1990"
                    max="2035"
                    value={formData.graduationYear}
                    onChange={(e) => setFormData({ ...formData, graduationYear: e.target.value })}
                    className={`w-full px-4 py-2.5 bg-slate-950 border ${
                      errors.graduationYear ? 'border-red-500' : 'border-slate-800'
                    } rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition`}
                  />
                  {errors.graduationYear && <p className="text-[11px] text-red-400">{errors.graduationYear}</p>}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: CAREER INTERESTS */}
          {currentStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-indigo-400" />
                  <span>Step 3: Career Goals & Work Preferences</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Define what roles you want to pursue and how you prefer to work.
                </p>
              </div>

              <div className="space-y-5">
                {/* Experience Level */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">
                    Current Experience Level <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={formData.experienceLevel}
                    onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-indigo-500 transition"
                  >
                    {EXPERIENCE_LEVEL_OPTIONS.map((exp) => (
                      <option key={exp} value={exp}>
                        {exp}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Interested Domains */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-300">
                    Interested Tech Domains <span className="text-red-400">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_DOMAINS.map((domain) => {
                      const isSelected = (formData.interestedDomains || []).includes(domain);
                      return (
                        <button
                          key={domain}
                          type="button"
                          onClick={() => toggleDomain(domain)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                              : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {isSelected ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          <span>{domain}</span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.interestedDomains && (
                    <p className="text-[11px] text-red-400">{errors.interestedDomains}</p>
                  )}
                </div>

                {/* Preferred Career Roles */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-slate-300">
                    Target / Preferred Career Roles <span className="text-red-400">*</span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={selectedRoleInput}
                      onChange={(e) => setSelectedRoleInput(e.target.value)}
                      className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500 transition"
                    >
                      <option value="">Select from canonical career roles...</option>
                      {careerRoles.map((r) => (
                        <option key={r.id} value={r.title}>
                          {r.title} ({r.domain})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={addPreferredRole}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-xl transition"
                    >
                      Add Role
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-2">
                    {(formData.preferredRoles || []).map((role) => (
                      <span
                        key={role}
                        className="px-3 py-1 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs flex items-center gap-1.5"
                      >
                        <Briefcase className="w-3 h-3" />
                        <span>{role}</span>
                        <button
                          type="button"
                          onClick={() => removePreferredRole(role)}
                          className="hover:text-red-400 transition"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  {errors.preferredRoles && (
                    <p className="text-[11px] text-red-400">{errors.preferredRoles}</p>
                  )}
                </div>

                {/* Work Preference & Locations */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300">Work Preference</label>
                    <div className="grid grid-cols-2 gap-2">
                      {WORK_PREFERENCE_OPTIONS.map((wp) => (
                        <button
                          key={wp}
                          type="button"
                          onClick={() => setFormData({ ...formData, workPreference: wp })}
                          className={`py-2 px-3 rounded-xl text-xs font-medium border text-center transition ${
                            formData.workPreference === wp
                              ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-sm'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {wp}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-slate-300">
                      Preferred Job Locations <span className="text-red-400">*</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={locationInput}
                        onChange={(e) => setLocationInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addPreferredLocation())}
                        placeholder="e.g. Remote, NYC, London"
                        className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="button"
                        onClick={addPreferredLocation}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs rounded-xl"
                      >
                        Add
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {(formData.preferredLocations || []).map((loc, idx) => (
                        <span
                          key={`${loc}-${idx}`}
                          className="px-2.5 py-0.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs flex items-center gap-1.5"
                        >
                          <MapPin className="w-3 h-3 text-slate-400" />
                          <span>{loc}</span>
                          <button
                            type="button"
                            onClick={() => removePreferredLocation(loc)}
                            className="hover:text-red-400"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    {errors.preferredLocations && (
                      <p className="text-[11px] text-red-400">{errors.preferredLocations}</p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 4: SKILLS & PROFICIENCY */}
          {currentStep === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Code className="w-5 h-5 text-indigo-400" />
                  <span>Step 4: Technical & Soft Skills Inventory</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Add the technologies, frameworks, and soft skills you are confident in. Set your initial proficiency.
                </p>
              </div>

              {/* Selected Skills Section */}
              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <Award className="w-4 h-4 text-emerald-400" />
                    <span>Your Selected Skills ({selectedSkills.length})</span>
                  </h3>
                  {selectedSkills.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedSkills([])}
                      className="text-[11px] text-slate-500 hover:text-red-400 transition"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {selectedSkills.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-2">
                    No skills added yet. Click skills from the catalog below to add them to your profile.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                    {selectedSkills.map((skill) => (
                      <div
                        key={skill.skillId}
                        className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700/80 text-xs shadow-sm hover:border-indigo-500/50 transition"
                      >
                        <span className="font-medium text-white">{skill.name}</span>
                        <select
                          value={skill.proficiencyLevel}
                          onChange={(e) => handleUpdateSkillProficiency(skill.skillId, e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded-lg text-[11px] text-indigo-300 px-1.5 py-0.5 focus:outline-none"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                          <option value="Expert">Expert</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill.skillId)}
                          className="text-slate-500 hover:text-red-400 transition ml-0.5"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {errors.skills && <p className="text-[11px] text-red-400">{errors.skills}</p>}
              </div>

              {/* Catalog Search & Category Filters */}
              <div className="space-y-3">
                <div className="flex flex-col md:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
                    <input
                      type="text"
                      value={skillSearch}
                      onChange={(e) => setSkillSearch(e.target.value)}
                      placeholder="Search skills (e.g. React, Python, Docker, Communication)..."
                      className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl p-1">
                    <span className="text-[11px] text-slate-400 px-2 font-medium">Default:</span>
                    {PROFICIENCY_LEVELS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setActiveProficiency(p.id)}
                        className={`text-[11px] px-2 py-1 rounded-lg transition font-medium ${
                          activeProficiency === p.id
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                  {SKILL_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`text-xs px-2.5 py-1 rounded-lg whitespace-nowrap transition font-medium ${
                        activeCategory === cat
                          ? 'bg-slate-800 text-indigo-400 border border-indigo-500/30'
                          : 'bg-slate-950 text-slate-400 border border-slate-900 hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Catalog Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
                  {filteredCatalogSkills.map((skill) => {
                    const isAdded = selectedSkills.some((s) => s.skillId === skill.id);
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => handleAddSkill(skill)}
                        disabled={isAdded}
                        className={`text-left p-2.5 rounded-xl border text-xs transition flex flex-col justify-between ${
                          isAdded
                            ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300 opacity-60 cursor-not-allowed'
                            : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-indigo-500/50 hover:bg-slate-900'
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className="font-semibold truncate">{skill.name}</span>
                          {isAdded ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <Plus className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 shrink-0" />
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500 truncate mt-1">{skill.category}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 5: CONFIRMATION & LAUNCH */}
          {currentStep === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div className="border-b border-slate-800 pb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span>Step 5: Review & Confirm Profile</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Review your information before initializing your AI Career readiness dashboard.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Personal & Academic Summary */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Personal & Academics</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="text-[11px] text-indigo-400 hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="text-xs space-y-1.5 text-slate-300">
                    <p><span className="text-slate-500">Name:</span> <strong className="text-white">{formData.fullName}</strong></p>
                    <p><span className="text-slate-500">Location:</span> {formData.location}</p>
                    <p><span className="text-slate-500">College:</span> {formData.college}</p>
                    <p><span className="text-slate-500">Degree & Major:</span> {formData.degree} ({formData.branch})</p>
                    <p><span className="text-slate-500">Class Standing:</span> {formData.currentYear} (Grad: {formData.graduationYear})</p>
                  </div>
                </div>

                {/* Career Goals Summary */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-purple-400" />
                      <span>Career Preferences</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(3)}
                      className="text-[11px] text-indigo-400 hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="text-xs space-y-1.5 text-slate-300">
                    <p><span className="text-slate-500">Experience:</span> {formData.experienceLevel}</p>
                    <p><span className="text-slate-500">Work Style:</span> <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 text-[10px]">{formData.workPreference}</span></p>
                    <p><span className="text-slate-500">Target Roles:</span> {(formData.preferredRoles || []).join(', ')}</p>
                    <p><span className="text-slate-500">Target Locations:</span> {(formData.preferredLocations || []).join(', ')}</p>
                  </div>
                </div>

                {/* Skills Inventory Summary */}
                <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3 md:col-span-2">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Code className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Skills Inventory ({selectedSkills.length})</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep(4)}
                      className="text-[11px] text-indigo-400 hover:underline"
                    >
                      Edit
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {selectedSkills.map((s) => (
                      <span
                        key={s.skillId}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs flex items-center gap-1.5"
                      >
                        <span className="text-white font-medium">{s.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                          {s.proficiencyLevel}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Ready notice */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-900 border border-indigo-500/20 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-white">Your Career Operating System is Ready to Launch</p>
                  <p className="text-slate-400 leading-relaxed">
                    Once confirmed, your profile will be activated. You can always update your skills, degree, and career interests later directly from your Profile settings.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Wizard Footer Controls */}
        <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between">
          <div>
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handlePrev}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium transition flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Save Draft Button */}
            <button
              type="button"
              disabled={savingDraft || submitting}
              onClick={handleSaveDraft}
              className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 rounded-xl text-xs font-medium transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingDraft ? 'Saving...' : 'Save Draft'}</span>
            </button>

            {currentStep < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/30 transition flex items-center gap-1.5"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitOnboarding}
                className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-emerald-600/30 transition flex items-center gap-2 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Launching CareerPilot...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Complete Onboarding & Enter Dashboard</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
