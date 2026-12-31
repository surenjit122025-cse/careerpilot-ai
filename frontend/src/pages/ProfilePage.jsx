import { useState, useEffect, useRef } from 'react';
import {
  User,
  Camera,
  Compass,
  Code,
  Save,
  Trash2,
  Plus,
  CheckCircle2,
  AlertCircle,
  X,
  MapPin,
  Briefcase,
  Search,
  Award,
  Share2,
  ExternalLink,
  Check,
  QrCode
} from 'lucide-react';
import { profileService } from '../services/profileService';
import { useAuth } from '../context/AuthContext';
import UserAvatar from '../components/common/UserAvatar';
import CustomSelect from '../components/common/CustomSelect';
import PortfolioQrModal from '../components/common/PortfolioQrModal';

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
  const { user, refreshUser } = useAuth();
  const avatarInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('personal'); // 'personal' | 'career' | 'skills'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [portfolioCopied, setPortfolioCopied] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  // Form State
  const [profile, setProfile] = useState({
    id: '',
    fullName: '',
    headline: '',
    bio: '',
    avatarUrl: '',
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
  const [catalogSearch] = useState('');
  const [selectedAddSkillId, setSelectedAddSkillId] = useState('');
  const [selectedProficiency, setSelectedProficiency] = useState('Intermediate');
  const [addingSkill, setAddingSkill] = useState(false);

  // Input helpers
  const [newRole, setNewRole] = useState('');
  const [newLocation, setNewLocation] = useState('');

  // Fetch initial profile & skills
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const [profileData, catalogData] = await Promise.all([
          profileService.getProfile(),
          profileService.getTaxonomySkills('', 100).catch(() => []),
        ]);

        if (active && profileData) {
          setProfile({
            id: profileData.id || '',
            fullName: profileData.full_name || '',
            headline: profileData.headline || '',
            bio: profileData.bio || '',
            avatarUrl: profileData.avatar_url || '',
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
        if (active) setCatalogSkills(catalogData || []);
      } catch (err) {
        if (active) {
          setErrorMsg(err.response?.data?.message || 'Failed to load profile details.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Save profile updates
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      setErrorMsg('');
      setSuccessMsg('');

      await profileService.updateProfile({
        ...profile,
        graduationYear: parseInt(profile.graduationYear, 10) || null,
      });

      setSuccessMsg('Profile updated successfully!');
      await refreshUser?.();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  // Handle profile picture upload
  const handleAvatarSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setErrorMsg('Unsupported image format. Please choose a JPG, PNG, WebP, or GIF image.');
      e.target.value = '';
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setErrorMsg('Profile picture must be under 3 MB.');
      e.target.value = '';
      return;
    }

    try {
      setUploadingAvatar(true);
      setErrorMsg('');
      setSuccessMsg('');
      const data = await profileService.uploadAvatar(file);
      setProfile((prev) => ({
        ...prev,
        avatarUrl: data?.avatar_url || data?.profile?.avatar_url || '',
      }));
      await refreshUser?.();
      setSuccessMsg('Profile picture updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to upload profile picture.');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      setUploadingAvatar(true);
      setErrorMsg('');
      await profileService.removeAvatar();
      setProfile((prev) => ({ ...prev, avatarUrl: '' }));
      await refreshUser?.();
      setSuccessMsg('Profile picture removed.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to remove profile picture.');
    } finally {
      setUploadingAvatar(false);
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
            <div className="relative group shrink-0">
              <UserAvatar
                src={profile.avatarUrl}
                name={profile.fullName}
                email={user?.email}
                size="lg"
                className="shadow-lg shadow-indigo-600/30"
              />
              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={() => avatarInputRef.current?.click()}
                title="Upload profile picture"
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white border-2 border-slate-900 flex items-center justify-center shadow-md transition cursor-pointer disabled:opacity-50"
              >
                {uploadingAvatar ? (
                  <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleAvatarSelected}
                className="hidden"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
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
              <p className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2 mt-1">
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
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => avatarInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition cursor-pointer disabled:opacity-50"
                >
                  <Camera className="w-3 h-3 text-indigo-400" />
                  <span>{profile.avatarUrl ? 'Change Photo' : 'Upload Photo'}</span>
                </button>
                {profile.avatarUrl && (
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={handleRemoveAvatar}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-2.5 py-1 text-[11px] font-semibold text-rose-400 transition cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                )}
                {profile.id && (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        const url = `${window.location.origin}/portfolio/${profile.id}`;
                        try {
                          await navigator.clipboard.writeText(url);
                          setPortfolioCopied(true);
                          setSuccessMsg('Public portfolio link copied to clipboard!');
                          setTimeout(() => {
                            setPortfolioCopied(false);
                            setSuccessMsg('');
                          }, 3000);
                        } catch {
                          setErrorMsg(`Copy link: ${url}`);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 px-2.5 py-1 text-[11px] font-semibold text-indigo-300 transition cursor-pointer"
                    >
                      {portfolioCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Share2 className="w-3 h-3" />}
                      <span>{portfolioCopied ? 'Link Copied' : 'Copy Portfolio Link'}</span>
                    </button>
                    <a
                      href={`/portfolio/${profile.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition"
                    >
                      <ExternalLink className="w-3 h-3 text-indigo-400" />
                      <span>Preview Portfolio</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setQrModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition cursor-pointer"
                    >
                      <QrCode className="w-3 h-3 text-indigo-400" />
                      <span>QR Badge</span>
                    </button>
                  </>
                )}
              </div>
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
              <CustomSelect
                size="sm"
                searchable={false}
                value={profile.currentYear}
                onChange={(val) => setProfile({ ...profile, currentYear: val })}
                ariaLabel="Current Academic Standing"
                options={CURRENT_YEAR_OPTIONS.map((y) => ({ value: y, label: y }))}
              />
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
                <CustomSelect
                  size="sm"
                  searchable={false}
                  value={profile.experienceLevel}
                  onChange={(val) => setProfile({ ...profile, experienceLevel: val })}
                  ariaLabel="Experience Level"
                  options={EXPERIENCE_LEVEL_OPTIONS.map((exp) => ({ value: exp, label: exp }))}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Work Preference</label>
                <CustomSelect
                  size="sm"
                  searchable={false}
                  value={profile.workPreference}
                  onChange={(val) => setProfile({ ...profile, workPreference: val })}
                  ariaLabel="Work Preference"
                  options={WORK_PREFERENCE_OPTIONS.map((wp) => ({ value: wp, label: wp }))}
                />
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
                <label className="text-[11px] text-slate-400 font-medium block">
                  Select Skill ({filteredCatalog.length} available)
                </label>
                <CustomSelect
                  size="sm"
                  searchable
                  icon={Search}
                  value={selectedAddSkillId}
                  onChange={setSelectedAddSkillId}
                  placeholder={`Select a skill from catalog (${filteredCatalog.length} available)...`}
                  ariaLabel="Select a skill from catalog"
                  options={filteredCatalog.map((s) => ({
                    value: s.id,
                    label: s.name,
                    badge: s.category,
                  }))}
                />
              </div>

              <div className="flex gap-2 items-end">
                <div className="flex-1 space-y-1">
                  <label className="text-[11px] text-slate-400 font-medium block">Proficiency</label>
                  <CustomSelect
                    size="sm"
                    searchable={false}
                    value={selectedProficiency}
                    onChange={setSelectedProficiency}
                    ariaLabel="Proficiency level"
                    options={PROFICIENCY_OPTIONS.map((p) => ({ value: p, label: p }))}
                  />
                </div>
                <button
                  type="button"
                  disabled={!selectedAddSkillId || addingSkill}
                  onClick={handleAddSkill}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition flex items-center gap-1.5 disabled:opacity-50 h-[34px]"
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
                      <div className="min-w-[125px]">
                        <CustomSelect
                          value={skill.proficiencyLevel}
                          size="xs"
                          ariaLabel="Skill Proficiency"
                          onChange={(val) => handleUpdateProficiency(skill.id, val)}
                          options={PROFICIENCY_OPTIONS.map((p) => ({ value: p, label: p }))}
                        />
                      </div>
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

      {profile.id && (
        <PortfolioQrModal
          isOpen={qrModalOpen}
          onClose={() => setQrModalOpen(false)}
          portfolioUrl={`${window.location.origin}/portfolio/${profile.id}`}
          candidateName={profile.fullName || 'Student Candidate'}
          headline={profile.headline || ''}
        />
      )}
    </div>
  );
}
