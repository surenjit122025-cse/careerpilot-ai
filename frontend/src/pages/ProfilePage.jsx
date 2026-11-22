import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  GraduationCap,
  Compass,
  Code,
  Save,
  Trash2,
  Plus,
  CheckCircle2,
  AlertCircle,
  X,
  MapPin,
  Building,
  Briefcase,
  Layers,
  Sparkles,
  Search,
  Award
} from 'lucide-react';
import { profileService } from '../services/profileService';
import { useAuth } from '../context/AuthContext';
import LinkedInImportModal from '../components/profile/LinkedInImportModal';
import LinkedInIcon from '../components/common/LinkedInIcon';

const PROFICIENCY_OPTIONS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

const WORK_PREFERENCE_OPTIONS = ['Remote', 'Hybrid', 'On-site', 'Flexible'];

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

export default function ProfilePage() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('personal'); // 'personal' | 'career' | 'skills'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [isLinkedInModalOpen, setIsLinkedInModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form State
  const [profile, setProfile] = useState({
    fullName: '',
    headline: '',
    bio: '',
    location: '',
    college: '',
    degree: '',
    branch: '',
    graduationYear: 2026,
    currentYear: '3rd Year (Junior)',
    experienceLevel: 'Student / Fresher (No formal experience)',
    workPreference: 'Flexible',
    interestedDomains: [],
    preferredRoles: [],
    preferredLocations: [],
    onboardingCompleted: false,
    careerReadinessScore: 0,
  });

  // Skills State
  const [skills, setSkills] = useState([]);
  const [catalogSkills, setCatalogSkills] = useState([]);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [selectedAddSkillId, setSelectedAddSkillId] = useState('');
  const [selectedProficiency, setSelectedProficiency] = useState('Intermediate');
  const [addingSkill, setAddingSkill] = useState(false);

  // Input helpers
  const [newDomain, setNewDomain] = useState('');
  const [newRole, setNewRole] = useState('');
  const [newLocation, setNewLocation] = useState('');

  // Fetch initial profile & skills
  const loadProfile = async () => {
    try {
      setLoading(true);
      const [profileData, catalogData] = await Promise.all([
        profileService.getProfile(),
        profileService.getTaxonomySkills('', 100).catch(() => []),
      ]);

      if (profileData) {
        setProfile({
          fullName: profileData.full_name || '',
          headline: profileData.headline || '',
          bio: profileData.bio || '',
          location: profileData.location || '',
          college: profileData.college || '',
          degree: profileData.degree || '',
          branch: profileData.branch || '',
          graduationYear: profileData.graduation_year || 2026,
          currentYear: profileData.current_year || '3rd Year (Junior)',
          experienceLevel: profileData.experience_level || 'Student / Fresher (No formal experience)',
          workPreference: profileData.work_preference || 'Flexible',
          interestedDomains: Array.isArray(profileData.interested_domains) ? profileData.interested_domains : [],
          preferredRoles: Array.isArray(profileData.preferred_roles) ? profileData.preferred_roles : [],
          preferredLocations: Array.isArray(profileData.preferred_locations) ? profileData.preferred_locations : [],
          onboardingCompleted: profileData.onboarding_completed || false,
          careerReadinessScore: profileData.career_readiness_score || 0,
        });

        setSkills(profileData.skills || []);
      }
      setCatalogSkills(catalogData || []);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to load profile details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  // Save profile updates
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setErrorMsg('');
      setSuccessMsg('');

      const res = await profileService.updateProfile({
        ...profile,
        graduationYear: parseInt(profile.graduationYear, 10) || null,
      });

      setSuccessMsg('Profile updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  // Add skill
  const handleAddSkill = async () => {
    if (!selectedAddSkillId) return;
    try {
      setAddingSkill(true);
      setErrorMsg('');
      const added = await profileService.addSkill({
        skillId: selectedAddSkillId,
        proficiencyLevel: selectedProficiency,
      });

      setSkills([added, ...skills]);
      setSelectedAddSkillId('');
      setSuccessMsg(`Skill "${added.name}" added to your profile!`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to add skill.');
    } finally {
      setAddingSkill(false);
    }
  };

  // Update skill proficiency
  const handleUpdateProficiency = async (studentSkillId, newProficiency) => {
    try {
      setErrorMsg('');
      const updated = await profileService.updateSkill(studentSkillId, newProficiency);
      setSkills(skills.map((s) => (s.id === studentSkillId ? { ...s, proficiencyLevel: updated.proficiencyLevel } : s)));
      setSuccessMsg('Skill proficiency updated.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update skill proficiency.');
    }
  };

  // Delete skill
  const handleDeleteSkill = async (studentSkillId) => {
    try {
      setErrorMsg('');
      await profileService.deleteSkill(studentSkillId);
      setSkills(skills.filter((s) => s.id !== studentSkillId));
      setSuccessMsg('Skill removed from your profile.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to delete skill.');
    }
  };

  // Filter catalog
  const filteredCatalog = catalogSkills.filter((cs) => {
    const isAlreadyAdded = skills.some((s) => s.skillId === cs.id);
    const matchesSearch =
      cs.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      cs.category.toLowerCase().includes(catalogSearch.toLowerCase());
    return !isAlreadyAdded && matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-[75vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-400 text-xs">Loading profile settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      {/* Profile Header Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-indigo-600/30">
              {profile.fullName ? profile.fullName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white tracking-tight">{profile.fullName || 'Student Candidate'}</h1>
                {profile.onboardingCompleted ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Onboarded</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] font-medium">
                    Onboarding Incomplete
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {profile.headline || `${profile.degree || 'Student'} • ${profile.college || 'Higher Education'}`}
              </p>
              <p className="text-[11px] text-slate-500 flex items-center gap-2 mt-1">
                <span>{user?.email}</span>
                {profile.location && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-0.5">
                      <MapPin className="w-3 h-3" />
                      {profile.location}
                    </span>
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-semibold">Skills Logged</span>
              <span className="text-lg font-bold text-indigo-400">{skills.length}</span>
            </div>
            <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-center">
              <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-semibold">Readiness</span>
              <span className="text-lg font-bold text-emerald-400">{profile.careerReadinessScore || 0}%</span>
            </div>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex gap-2 mt-6 pt-4 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => setActiveTab('personal')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
              activeTab === 'personal'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <User className="w-4 h-4" />
            <span>Personal & Academics</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('career')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
              activeTab === 'career'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Career Preferences</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('skills')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-2 ${
              activeTab === 'skills'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>Skills Inventory ({skills.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setIsLinkedInModalOpen(true)}
            className="ml-auto px-3.5 py-2 rounded-xl text-xs font-bold bg-[#0077b5] hover:bg-[#006097] text-white flex items-center gap-2 shadow-md shadow-blue-500/20 transition"
          >
            <LinkedInIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Import LinkedIn</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* TAB 1: PERSONAL & ACADEMICS */}
      {activeTab === 'personal' && (
        <form onSubmit={handleSaveProfile} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base font-bold text-white">Personal & Academic Profile</h2>
              <p className="text-xs text-slate-400">Keep your academic qualifications and contact details up-to-date.</p>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 shadow-md shadow-indigo-600/30 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Full Name</label>
              <input
                type="text"
                value={profile.fullName}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Location</label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-medium text-slate-300">Headline</label>
              <input
                type="text"
                value={profile.headline}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                placeholder="e.g. Computer Science Student | Aspiring Cloud Architect"
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-medium text-slate-300">Bio</label>
              <textarea
                rows={3}
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-xs font-medium text-slate-300">College / University</label>
              <input
                type="text"
                value={profile.college}
                onChange={(e) => setProfile({ ...profile, college: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Degree</label>
              <input
                type="text"
                value={profile.degree}
                onChange={(e) => setProfile({ ...profile, degree: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Branch / Major</label>
              <input
                type="text"
                value={profile.branch}
                onChange={(e) => setProfile({ ...profile, branch: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Current Standing</label>
              <select
                value={profile.currentYear}
                onChange={(e) => setProfile({ ...profile, currentYear: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
              >
                {CURRENT_YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Graduation Year</label>
              <input
                type="number"
                min="1990"
                max="2035"
                value={profile.graduationYear}
                onChange={(e) => setProfile({ ...profile, graduationYear: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: CAREER PREFERENCES */}
      {activeTab === 'career' && (
        <form onSubmit={handleSaveProfile} className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-base font-bold text-white">Career Preferences & Target Roles</h2>
              <p className="text-xs text-slate-400">Configure your target roles, domains, and work preferences.</p>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 shadow-md shadow-indigo-600/30 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>

          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Experience Level</label>
                <select
                  value={profile.experienceLevel}
                  onChange={(e) => setProfile({ ...profile, experienceLevel: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
                >
                  {EXPERIENCE_LEVEL_OPTIONS.map((exp) => (
                    <option key={exp} value={exp}>
                      {exp}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Work Preference</label>
                <select
                  value={profile.workPreference}
                  onChange={(e) => setProfile({ ...profile, workPreference: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
                >
                  {WORK_PREFERENCE_OPTIONS.map((wp) => (
                    <option key={wp} value={wp}>
                      {wp}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Target Career Roles */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Preferred Roles</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  placeholder="e.g. AI Engineer, Full Stack Developer"
                  className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newRole.trim() && !profile.preferredRoles.includes(newRole.trim())) {
                      setProfile({ ...profile, preferredRoles: [...profile.preferredRoles, newRole.trim()] });
                      setNewRole('');
                    }
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs rounded-xl"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {profile.preferredRoles.map((role) => (
                  <span
                    key={role}
                    className="px-3 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs flex items-center gap-1.5"
                  >
                    <Briefcase className="w-3 h-3" />
                    <span>{role}</span>
                    <button
                      type="button"
                      onClick={() => setProfile({ ...profile, preferredRoles: profile.preferredRoles.filter((r) => r !== role) })}
                      className="hover:text-red-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Preferred Locations */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-300">Preferred Locations</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="e.g. Remote, San Francisco, New York"
                  className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newLocation.trim() && !profile.preferredLocations.includes(newLocation.trim())) {
                      setProfile({ ...profile, preferredLocations: [...profile.preferredLocations, newLocation.trim()] });
                      setNewLocation('');
                    }
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs rounded-xl"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {profile.preferredLocations.map((loc, idx) => (
                  <span
                    key={`${loc}-${idx}`}
                    className="px-3 py-1 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs flex items-center gap-1.5"
                  >
                    <MapPin className="w-3 h-3" />
                    <span>{loc}</span>
                    <button
                      type="button"
                      onClick={() => setProfile({ ...profile, preferredLocations: profile.preferredLocations.filter((l) => l !== loc) })}
                      className="hover:text-red-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </form>
      )}

      {/* TAB 3: SKILLS INVENTORY */}
      {activeTab === 'skills' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="border-b border-slate-800 pb-4">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Code className="w-5 h-5 text-indigo-400" />
              <span>Skills Inventory & Proficiency Manager</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Add technical skills or soft skills from the taxonomy and adjust your verified proficiency levels.
            </p>
          </div>

          {/* Add Skill Widget */}
          <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-indigo-400" />
              <span>Add Skill to Profile</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2 space-y-1">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Filter skills catalog..."
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <select
                  value={selectedAddSkillId}
                  onChange={(e) => setSelectedAddSkillId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500 mt-1"
                >
                  <option value="">Select a skill from catalog ({filteredCatalog.length} available)...</option>
                  {filteredCatalog.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.category})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 items-end">
                <div className="flex-1 space-y-1">
                  <label className="text-[11px] text-slate-400 font-medium">Proficiency</label>
                  <select
                    value={selectedProficiency}
                    onChange={(e) => setSelectedProficiency(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:border-indigo-500"
                  >
                    {PROFICIENCY_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  disabled={!selectedAddSkillId || addingSkill}
                  onClick={handleAddSkill}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 disabled:opacity-50 h-[38px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{addingSkill ? 'Adding...' : 'Add'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Active Skills List */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-emerald-400" />
              <span>Current Profile Skills ({skills.length})</span>
            </h3>

            {skills.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4 text-center border border-dashed border-slate-800 rounded-xl">
                No skills in your profile yet. Add some from the selector above.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="p-3.5 bg-slate-950 border border-slate-800/80 rounded-xl flex items-center justify-between gap-2 hover:border-slate-700 transition"
                  >
                    <div className="space-y-0.5 truncate">
                      <span className="font-semibold text-white text-xs block truncate">{skill.name}</span>
                      <span className="text-[10px] text-slate-500 block truncate">{skill.category}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={skill.proficiencyLevel}
                        onChange={(e) => handleUpdateProficiency(skill.id, e.target.value)}
                        className="bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-indigo-300 px-2 py-1 focus:outline-none"
                      >
                        {PROFICIENCY_OPTIONS.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteSkill(skill.id)}
                        className="text-slate-500 hover:text-red-400 p-1 rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
      {/* LinkedIn Import Modal */}
      <LinkedInImportModal
        isOpen={isLinkedInModalOpen}
        onClose={() => setIsLinkedInModalOpen(false)}
        onImportSuccess={() => loadProfileData()}
      />
    </div>
  );
}
