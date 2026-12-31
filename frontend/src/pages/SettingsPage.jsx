import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Bell,
  Eye,
  EyeOff,
  CheckCircle2,
  RefreshCw,
  Sun,
  Moon,
  Globe,
  Save,
  ShieldCheck,
  Mail,
  Sliders,
  Clock,
  Sparkles,
  Download,
  FileJson,
} from 'lucide-react';
import toast from 'react-hot-toast';
import OtpDigitInput from '../components/auth/OtpDigitInput';
import CustomSelect from '../components/common/CustomSelect';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { notificationService } from '../services/notificationService';
import { apiClient } from '../services/api';

const TABS = [
  { id: 'security', label: 'Security & Password', icon: Lock },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'preferences', label: 'Appearance & Region', icon: Sliders },
];

const TOPIC_ITEMS = [
  {
    key: 'application_deadlines',
    title: 'Application Deadlines',
    desc: 'Timely reminders 48h and 24h prior to job application deadlines.',
  },
  {
    key: 'interview_reminders',
    title: 'Mock Interview Reminders',
    desc: 'Practice check-ins and post-interview evaluation reports.',
  },
  {
    key: 'job_matches',
    title: 'Semantic Job Recommendations',
    desc: 'Alerts when high-matching roles (>80% score) match your skills.',
  },
  {
    key: 'roadmap_tasks',
    title: 'Learning Roadmap Milestones',
    desc: 'Weekly milestone progress nudges and skill task reminders.',
  },
  {
    key: 'assessment_results',
    title: 'Skill Assessment Feedback',
    desc: 'Detailed evaluation scores and competency breakdown alerts.',
  },
  {
    key: 'skill_milestones',
    title: 'Verified Skill Badges',
    desc: 'Confirmations when you earn a verified skill credential.',
  },
];

const TIMEZONE_STORAGE_KEY = 'careerpilot_timezone';
const TIME_FORMAT_STORAGE_KEY = 'careerpilot_time_format';

function ToggleSwitch({ enabled, onToggle, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={onToggle}
      className={`w-11 h-6 rounded-full p-1 transition-colors shrink-0 cursor-pointer flex items-center ${
        enabled ? 'bg-indigo-600 justify-end' : 'bg-slate-700 justify-start'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className="w-4 h-4 rounded-full bg-white shadow-sm block"
      />
    </button>
  );
}

export default function SettingsPage() {
  const { user, sendEmailOtp, verifyEmailOtp } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [activeTab, setActiveTab] = useState('security');

  // Email OTP Verification state
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpCode, setEmailOtpCode] = useState('');
  const [emailOtpLoading, setEmailOtpLoading] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Notification preferences state
  const [prefs, setPrefs] = useState({
    email_enabled: true,
    in_app_enabled: true,
    application_deadlines: true,
    interview_reminders: true,
    job_matches: true,
    roadmap_tasks: true,
    assessment_results: true,
    skill_milestones: true,
  });
  const [savedPrefsSnapshot, setSavedPrefsSnapshot] = useState(null);
  const [prefsLoading, setPrefsLoading] = useState(true);
  const [prefsSaving, setPrefsSaving] = useState(false);

  // Regional & display preferences
  const [timezone, setTimezone] = useState(
    () => localStorage.getItem(TIMEZONE_STORAGE_KEY) || 'UTC+05:30 (Asia/Kolkata)'
  );
  const [timeFormat, setTimeFormat] = useState(
    () => localStorage.getItem(TIME_FORMAT_STORAGE_KEY) || '12h'
  );
  const [exportingBackup, setExportingBackup] = useState(false);

  const handleExportCareerBackup = async () => {
    const tid = toast.loading('Compiling your CareerPilot AI data archive...');
    try {
      setExportingBackup(true);
      const endpoints = [
        ['profile', '/profile'],
        ['roadmap', '/roadmap'],
        ['applications', '/applications'],
        ['projects', '/projects'],
        ['assessments', '/assessments'],
        ['resumes', '/resume'],
        ['resumeBuilder', '/resume/builder'],
        ['interviews', '/interviews'],
      ];

      const settled = await Promise.allSettled(
        endpoints.map(([, path]) => apiClient.get(path))
      );

      const archive = {
        exportedAt: new Date().toISOString(),
        account: {
          id: user?.id,
          email: user?.email,
          fullName: user?.fullName,
          role: user?.role,
        },
        data: {},
      };

      endpoints.forEach(([key], idx) => {
        const res = settled[idx];
        archive.data[key] =
          res.status === 'fulfilled' ? res.value?.data?.data ?? res.value?.data : null;
      });

      const blob = new Blob([JSON.stringify(archive, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const dateTag = new Date().toISOString().split('T')[0];
      a.download = `careerpilot-career-backup-${dateTag}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Downloaded complete CareerPilot data backup (.json)!', { id: tid });
    } catch {
      toast.error('Unable to compile career data backup', { id: tid });
    } finally {
      setExportingBackup(false);
    }
  };

  useEffect(() => {
    if (otpCooldown <= 0) return undefined;
    const timer = setTimeout(() => setOtpCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [otpCooldown]);

  useEffect(() => {
    let mounted = true;
    async function loadPrefs() {
      try {
        setPrefsLoading(true);
        const data = await notificationService.getPreferences();
        if (mounted && data) {
          setPrefs((prev) => {
            const merged = { ...prev, ...data };
            setSavedPrefsSnapshot(JSON.stringify(merged));
            return merged;
          });
        }
      } catch {
        // Keep defaults on failure
      } finally {
        if (mounted) setPrefsLoading(false);
      }
    }
    loadPrefs();
    return () => {
      mounted = false;
    };
  }, []);

  const passwordChecks = [
    { label: '8+ chars', valid: newPassword.length >= 8 },
    { label: 'Uppercase', valid: /[A-Z]/.test(newPassword) },
    { label: 'Lowercase', valid: /[a-z]/.test(newPassword) },
    { label: 'Number', valid: /\d/.test(newPassword) },
    { label: 'Symbol', valid: /[@$!%*?&#^()_+\-=[\]{}|;:,.<>]/.test(newPassword) },
  ];
  const passwordScore = passwordChecks.filter((c) => c.valid).length;
  const strengthMeta = [
    { label: 'Enter password', bar: 'bg-slate-700', text: 'text-slate-400' },
    { label: 'Weak', bar: 'bg-rose-500', text: 'text-rose-400' },
    { label: 'Fair', bar: 'bg-amber-500', text: 'text-amber-400' },
    { label: 'Good', bar: 'bg-yellow-400', text: 'text-yellow-400' },
    { label: 'Strong', bar: 'bg-cyan-400', text: 'text-cyan-400' },
    { label: 'Excellent', bar: 'bg-emerald-500', text: 'text-emerald-400' },
  ][passwordScore];
  const passwordsMatch = confirmPassword.length > 0 && confirmPassword === newPassword;
  const hasUnsavedPrefs =
    savedPrefsSnapshot !== null && savedPrefsSnapshot !== JSON.stringify(prefs);

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Please enter your current password');
      return;
    }
    if (!passwordChecks.every((c) => c.valid)) {
      toast.error('New password must satisfy all 5 security requirements');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    try {
      setPasswordLoading(true);
      await apiClient.post('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      toast.success('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const msg =
        err.response?.data?.message || 'Failed to update password. Verify your current password.';
      toast.error(msg);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSendVerifyOtp = async () => {
    if (!user?.email) return;
    try {
      setEmailOtpLoading(true);
      await sendEmailOtp(user.email, 'VERIFY_EMAIL');
      setEmailOtpSent(true);
      setOtpCooldown(60);
      toast.success(`6-digit verification code sent to ${user.email}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send verification code.');
    } finally {
      setEmailOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(emailOtpCode.trim())) {
      toast.error('Please enter the 6-digit OTP code.');
      return;
    }
    try {
      setEmailOtpLoading(true);
      await verifyEmailOtp(user.email, emailOtpCode.trim(), 'VERIFY_EMAIL');
      setEmailOtpSent(false);
      setEmailOtpCode('');
      toast.success('Email verified successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired OTP code.');
    } finally {
      setEmailOtpLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    try {
      setPrefsSaving(true);
      await notificationService.updatePreferences(prefs);
      setSavedPrefsSnapshot(JSON.stringify(prefs));
      toast.success('Notification preferences saved!');
    } catch {
      toast.error('Failed to save notification preferences');
    } finally {
      setPrefsSaving(false);
    }
  };

  const applyTopicPreset = (mode) => {
    if (mode === 'all') {
      setPrefs((p) => ({
        ...p,
        application_deadlines: true,
        interview_reminders: true,
        job_matches: true,
        roadmap_tasks: true,
        assessment_results: true,
        skill_milestones: true,
      }));
      toast.success('All notification topics enabled (click Save to apply)');
    } else {
      setPrefs((p) => ({
        ...p,
        application_deadlines: true,
        interview_reminders: true,
        job_matches: false,
        roadmap_tasks: false,
        assessment_results: true,
        skill_milestones: false,
      }));
      toast.success('Essential alerts preset selected (click Save to apply)');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-7 pb-16">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl bg-slate-900/75 border border-slate-800/90 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Account &amp; Preferences
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Update your password, verify your email OTP status, customize alerts, and pick your display theme.
            </p>
          </div>
        </div>

        {/* Signed-in User Summary Pill */}
        <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 rounded-xl px-3.5 py-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
            {user?.fullName ? user.fullName.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">
              {user?.fullName || user?.email?.split('@')[0]}
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="font-mono uppercase">{user?.role || 'STUDENT'}</span>
              <span>•</span>
              <span className="truncate max-w-[180px]">{user?.email}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Pill Tab Switcher */}
      <div className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="settingsTabPill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 bg-indigo-600 rounded-xl shadow-md shadow-indigo-600/20"
                />
              )}
              <Icon className="w-4 h-4 relative z-10 shrink-0" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {/* 1. Security & Password */}
        {activeTab === 'security' && (
          <motion.div
            key="security"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Change Password Card */}
            <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xl">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Change Password</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Keep your account secure with a strong password across uppercase, numbers, and symbols.
                  </p>
                </div>
              </div>

              <form onSubmit={handlePasswordUpdate} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrent ? 'text' : 'password'}
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent(!showCurrent)}
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition cursor-pointer"
                      aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                    >
                      {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-300">New Password</label>
                    {newPassword && (
                      <span className={`text-[11px] font-semibold ${strengthMeta.text}`}>
                        {strengthMeta.label}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showNew ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 chars with symbols & numbers"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition cursor-pointer"
                      aria-label={showNew ? 'Hide new password' : 'Show new password'}
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* 5-segment strength bar + requirement badges */}
                  {newPassword && (
                    <div className="space-y-2 pt-1">
                      <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 4, 5].map((step) => (
                          <div
                            key={step}
                            className={`h-1.5 rounded-full transition-all ${
                              passwordScore >= step ? strengthMeta.bar : 'bg-slate-800'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {passwordChecks.map((check) => (
                          <span
                            key={check.label}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] border ${
                              check.valid
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                : 'bg-slate-950/70 border-slate-800 text-slate-400'
                            }`}
                          >
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            <span>{check.label}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-slate-300">Confirm New Password</label>
                    {confirmPassword && (
                      <span
                        className={`text-[11px] font-medium ${
                          passwordsMatch ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {passwordsMatch ? 'Passwords match' : 'Does not match'}
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 pr-10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 transition cursor-pointer"
                      aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={passwordLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition disabled:opacity-50 cursor-pointer"
                  >
                    {passwordLoading ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Updating Password...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Save New Password</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Email Verification (OTP) Card */}
            <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Email Verification</h2>
                    <p className="text-xs text-slate-400 mt-0.5">6-digit OTP sign-in &amp; recovery</p>
                  </div>
                </div>

                {user?.isVerified ? (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shrink-0">
                    Verified
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/25 shrink-0">
                    Unverified
                  </span>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/75 border border-slate-800 space-y-1">
                <p className="text-[11px] text-slate-400">Registered Email</p>
                <p className="text-xs font-semibold text-white truncate">{user?.email}</p>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                {user?.isVerified
                  ? 'Your email address is verified and ready for passwordless Email OTP login and password recovery alerts.'
                  : 'Verify your email address with a 6-digit OTP code to confirm ownership and enable instant Email OTP login.'}
              </p>

              {!user?.isVerified && !emailOtpSent && (
                <button
                  type="button"
                  disabled={emailOtpLoading}
                  onClick={handleSendVerifyOtp}
                  className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20"
                >
                  {emailOtpLoading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Mail className="w-3.5 h-3.5" />
                  )}
                  <span>{emailOtpLoading ? 'Sending OTP...' : 'Send 6-Digit Verification OTP'}</span>
                </button>
              )}

              {!user?.isVerified && emailOtpSent && (
                <form onSubmit={handleVerifyOtp} className="space-y-3 pt-1">
                  <OtpDigitInput
                    value={emailOtpCode}
                    onChange={setEmailOtpCode}
                    disabled={emailOtpLoading}
                  />

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={otpCooldown > 0 || emailOtpLoading}
                      onClick={handleSendVerifyOtp}
                      className="text-xs text-indigo-400 hover:text-indigo-300 disabled:text-slate-500 transition cursor-pointer"
                    >
                      {otpCooldown > 0 ? `Resend in ${otpCooldown}s` : 'Resend OTP'}
                    </button>
                    <button
                      type="submit"
                      disabled={emailOtpLoading || emailOtpCode.length !== 6}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
                    >
                      {emailOtpLoading ? 'Verifying...' : 'Verify Code'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        )}

        {/* 2. Notification Preferences */}
        {activeTab === 'notifications' && (
          <motion.div
            key="notifications"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-6 shadow-xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Bell className="w-4 h-4 text-indigo-400" />
                  <span>Notification Channels &amp; Alert Topics</span>
                  {hasUnsavedPrefs && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      Unsaved changes
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Control where and which career activity alerts you receive.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => applyTopicPreset('all')}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-medium transition cursor-pointer"
                >
                  Enable All
                </button>
                <button
                  type="button"
                  onClick={() => applyTopicPreset('essential')}
                  className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-medium transition cursor-pointer"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={handleSavePreferences}
                  disabled={prefsSaving || prefsLoading}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition disabled:opacity-50 cursor-pointer"
                >
                  {prefsSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Preferences</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Delivery Channels */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                Delivery Channels
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/75 border border-slate-800">
                  <div className="space-y-0.5 pr-3">
                    <span className="text-xs font-semibold text-white block">
                      In-App Notification Center
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Real-time bell badge and sidebar counter
                    </span>
                  </div>
                  <ToggleSwitch
                    enabled={prefs.in_app_enabled}
                    label="Toggle In-App Notification Center"
                    onToggle={() => setPrefs((p) => ({ ...p, in_app_enabled: !p.in_app_enabled }))}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/75 border border-slate-800">
                  <div className="space-y-0.5 pr-3">
                    <span className="text-xs font-semibold text-white block">Email Alerts</span>
                    <span className="text-[11px] text-slate-400">
                      Send updates to {user?.email || 'your email'}
                    </span>
                  </div>
                  <ToggleSwitch
                    enabled={prefs.email_enabled}
                    label="Toggle Email Alerts"
                    onToggle={() => setPrefs((p) => ({ ...p, email_enabled: !p.email_enabled }))}
                  />
                </div>
              </div>
            </div>

            {/* Alert Topics */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                Alert Topics
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {TOPIC_ITEMS.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between p-4 rounded-xl bg-slate-950/75 border border-slate-800 hover:border-slate-700 transition"
                  >
                    <div className="space-y-0.5 pr-4">
                      <span className="text-xs font-semibold text-white block">{item.title}</span>
                      <span className="text-[11px] text-slate-400 leading-snug block">
                        {item.desc}
                      </span>
                    </div>
                    <ToggleSwitch
                      enabled={Boolean(prefs[item.key])}
                      label={`Toggle ${item.title}`}
                      onToggle={() => setPrefs((p) => ({ ...p, [item.key]: !p[item.key] }))}
                    />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* 3. Appearance & Regional Preferences */}
        {activeTab === 'preferences' && (
          <motion.div
            key="preferences"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            {/* Visual Theme Cards */}
            <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xl">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Display Theme</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Switch between dark workspace mode and crisp daylight mode.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => {
                    if (!isDark) {
                      toggleTheme();
                      toast.success('Dark theme activated');
                    }
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-3 ${
                    isDark
                      ? 'border-indigo-500 bg-indigo-600/15 shadow-lg shadow-indigo-600/10'
                      : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                  }`}
                >
                  {/* Mini dark preview swatch */}
                  <div className="h-16 rounded-xl bg-[#0b1120] border border-[#1f2937] p-2.5 flex flex-col justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#60a5fa]" />
                      <span className="h-1.5 w-14 rounded-full bg-[#374151]" />
                    </div>
                    <div className="flex gap-1.5">
                      <span className="h-3 flex-1 rounded bg-[#111827]" />
                      <span className="h-3 w-8 rounded bg-[#2563eb]" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Moon className="w-4 h-4 text-indigo-400" />
                      <span className="text-xs font-semibold text-white">Dark Mode</span>
                    </div>
                    {isDark && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (isDark) {
                      toggleTheme();
                      toast.success('Light theme activated');
                    }
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer space-y-3 ${
                    !isDark
                      ? 'border-indigo-500 bg-indigo-600/15 shadow-lg shadow-indigo-600/10'
                      : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                  }`}
                >
                  {/* Mini light preview swatch */}
                  <div className="h-16 rounded-xl bg-[#f5f7fa] border border-[#e2e8f0] p-2.5 flex flex-col justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#1d4ed8]" />
                      <span className="h-1.5 w-14 rounded-full bg-[#cbd5e1]" />
                    </div>
                    <div className="flex gap-1.5">
                      <span className="h-3 flex-1 rounded bg-white border border-[#e2e8f0]" />
                      <span className="h-3 w-8 rounded bg-[#1d4ed8]" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sun className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-semibold text-white">Light Mode</span>
                    </div>
                    {!isDark && <CheckCircle2 className="w-4 h-4 text-indigo-400" />}
                  </div>
                </button>
              </div>
            </div>

            {/* Regional Timezone & Time Format */}
            <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xl">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Regional Settings</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Configure timezone &amp; schedule formatting.
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Primary Timezone</label>
                <CustomSelect
                  value={timezone}
                  searchable
                  ariaLabel="Primary Timezone"
                  icon={Globe}
                  onChange={(next) => {
                    setTimezone(next);
                    localStorage.setItem(TIMEZONE_STORAGE_KEY, next);
                    toast.success(`Timezone updated to ${next}`);
                  }}
                  options={[
                    { value: 'UTC+05:30 (Asia/Kolkata)', label: 'UTC+05:30 (Asia/Kolkata - IST)' },
                    { value: 'UTC+00:00 (Europe/London)', label: 'UTC+00:00 (Europe/London - GMT)' },
                    { value: 'UTC-05:00 (America/New_York)', label: 'UTC-05:00 (America/New York - EST)' },
                    { value: 'UTC-08:00 (America/Los_Angeles)', label: 'UTC-08:00 (America/Los Angeles - PST)' },
                    { value: 'UTC+08:00 (Asia/Singapore)', label: 'UTC+08:00 (Asia/Singapore - SGT)' },
                  ]}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Time Format</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: '12h', label: '12-Hour (AM/PM)' },
                    { id: '24h', label: '24-Hour Clock' },
                  ].map((fmt) => {
                    const active = timeFormat === fmt.id;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => {
                          setTimeFormat(fmt.id);
                          localStorage.setItem(TIME_FORMAT_STORAGE_KEY, fmt.id);
                          toast.success(`Time format set to ${fmt.label}`);
                        }}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                          active
                            ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                            : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {fmt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Portable JSON Career Data Export */}
            <div className="lg:col-span-12 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 shrink-0">
                  <FileJson className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Portable Career Data Backup (.json)</h2>
                  <p className="text-xs text-slate-400 mt-0.5 max-w-2xl leading-relaxed">
                    Download a complete JSON snapshot containing your profile, resume draft, assessments, learning roadmap, projects, applications, and interview records.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleExportCareerBackup}
                disabled={exportingBackup}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md transition cursor-pointer disabled:opacity-50 shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>{exportingBackup ? 'Exporting Backup...' : 'Export My Data (.json)'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
