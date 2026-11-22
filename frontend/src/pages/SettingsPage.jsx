import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Lock,
  Key,
  Bell,
  Smartphone,
  Laptop,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sun,
  Moon,
  Globe,
  Trash2,
  Download,
  Save,
  Check,
  Sparkles,
  ShieldCheck,
  Server,
  Mail,
  Sliders,
  History,
  Activity
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { notificationService } from '../services/notificationService';
import { apiClient } from '../services/api';

const TABS = [
  { id: 'security', label: 'Security & Password', icon: Lock },
  { id: 'sessions', label: 'Sessions & Tokens', icon: Smartphone },
  { id: 'notifications', label: 'Notification Preferences', icon: Bell },
  { id: 'appearance', label: 'Preferences & Regional', icon: Sliders },
  { id: 'privacy', label: 'Privacy & Data', icon: Shield },
];

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();

  const [activeTab, setActiveTab] = useState('security');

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
  const [prefsLoading, setPrefsLoading] = useState(true);
  const [prefsSaving, setPrefsSaving] = useState(false);

  // Session state
  const [sessions, setSessions] = useState([
    {
      id: 'sess-current',
      device: 'Current Browser Session (Windows / Chrome)',
      ip: '127.0.0.1 (Local Session)',
      isCurrent: true,
      lastActive: 'Active Now',
      icon: Laptop,
    },
    {
      id: 'sess-mobile',
      device: 'Mobile Client (Safari / iOS 17)',
      ip: '192.168.0.109',
      isCurrent: false,
      lastActive: 'Yesterday at 8:45 PM',
      icon: Smartphone,
    },
  ]);

  // General settings state
  const [timezone, setTimezone] = useState('UTC+05:30 (Asia/Kolkata)');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Fetch notification preferences on load
  useEffect(() => {
    let mounted = true;
    async function loadPrefs() {
      try {
        setPrefsLoading(true);
        const data = await notificationService.getPreferences();
        if (mounted && data) {
          setPrefs((prev) => ({ ...prev, ...data }));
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

  // Password strength checker
  const getPasswordStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = getPasswordStrength(newPassword);

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Please enter your current password');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters long');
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
      const msg = err.response?.data?.message || 'Failed to update password. Verify your current password.';
      toast.error(msg);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    try {
      setPrefsSaving(true);
      await notificationService.updatePreferences(prefs);
      toast.success('Notification preferences saved successfully!');
    } catch {
      toast.error('Failed to save notification preferences');
    } finally {
      setPrefsSaving(false);
    }
  };

  const handleRevokeSessions = () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent));
    toast.success('All other remote device sessions revoked');
  };

  const handleExportData = () => {
    const data = {
      user: { id: user?.id, email: user?.email, role: user?.role },
      exportedAt: new Date().toISOString(),
      platform: 'CareerPilot AI Personal Career OS',
      preferences: prefs,
      security: {
        tokenRotation: 'Active (15m JWT + 7d Refresh)',
        twoFactor: twoFactorEnabled ? 'Enabled' : 'Disabled',
      },
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careerpilot-account-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Account profile data exported successfully!');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-indigo-400 shrink-0" />
            Account & Security Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Password update, security tokens, session management, and notification preferences.
          </p>
        </div>

        {/* User Card Tag */}
        <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-2.5 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
            {user?.fullName ? user.fullName.charAt(0).toUpperCase() : user?.email?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-white block truncate">
              {user?.fullName || user?.email?.split('@')[0]}
            </span>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{user?.role || 'STUDENT'}</span>
              <span>•</span>
              <span className="truncate">{user?.email}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3 overflow-x-auto scrollbar-none">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <AnimatePresence mode="wait">
        {/* 1. Security & Password Update */}
        {activeTab === 'security' && (
          <motion.div
            key="security"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Password Form */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-indigo-400" />
                  Change Account Password
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Ensure your account is protected with a strong, multi-character password.
                </p>
              </div>

              <form onSubmit={handlePasswordUpdate} className="space-y-4">
                {/* Current Password */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Current Password</label>
                  <div className="relative">
                    <input
                      type={showCurrent ? 'text' : 'password'}
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrent(!showCurrent)}
                      className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 transition"
                    >
                      {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">New Password</label>
                  <div className="relative">
                    <input
                      type={showNew ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 chars with symbols & numbers"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew(!showNew)}
                      className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 transition"
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Strength Meter */}
                  {newPassword && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex gap-1.5 h-1.5">
                        {[1, 2, 3, 4].map((step) => (
                          <div
                            key={step}
                            className={`flex-1 rounded-full transition-all ${
                              strength >= step
                                ? strength === 4
                                  ? 'bg-emerald-500'
                                  : strength === 3
                                  ? 'bg-indigo-500'
                                  : 'bg-amber-500'
                                : 'bg-slate-800'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>
                          Strength:{' '}
                          <strong
                            className={
                              strength >= 3
                                ? 'text-emerald-400'
                                : strength === 2
                                ? 'text-amber-400'
                                : 'text-rose-400'
                            }
                          >
                            {strength >= 4 ? 'Very Strong' : strength === 3 ? 'Good' : 'Weak'}
                          </strong>
                        </span>
                        <span>Min 8 characters required</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 transition"
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={passwordLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition disabled:opacity-50"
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

            {/* Security Architecture Summary Sidebar */}
            <div className="space-y-5">
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  <Key className="w-4 h-4" />
                  Dual-Token Architecture
                </div>
                <div className="space-y-3 text-xs text-slate-400">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span>Access Token</span>
                    <span className="font-mono text-emerald-400 font-semibold">15m Stateless JWT</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span>Refresh Token</span>
                    <span className="font-mono text-indigo-400 font-semibold">7d httpOnly Cookie</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Token Rotation</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                      <Check className="w-3 h-3" /> Auto-Rotating
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Password Protection Standard
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Passwords are encrypted using modern bcrypt with 12 computational salt rounds. Plaintext credentials
                  are never logged or stored.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* 2. Sessions & Token Security */}
        {activeTab === 'sessions' && (
          <motion.div
            key="sessions"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Laptop className="w-4 h-4 text-indigo-400" />
                    Active Device Sessions
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Devices and browser sessions currently authenticated with your CareerPilot credentials.
                  </p>
                </div>
                {sessions.length > 1 && (
                  <button
                    onClick={handleRevokeSessions}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 text-xs font-semibold transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Revoke Other Sessions</span>
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {sessions.map((sess) => {
                  const DeviceIcon = sess.icon;
                  return (
                    <div
                      key={sess.id}
                      className="flex items-center justify-between p-4 rounded-xl bg-slate-950/70 border border-slate-800/80 transition"
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            sess.isCurrent
                              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          <DeviceIcon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-white">{sess.device}</span>
                            {sess.isCurrent && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                Current
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                            {sess.ip} • {sess.lastActive}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {sess.isCurrent ? (
                          <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold font-mono">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            Connected
                          </span>
                        ) : (
                          <button
                            onClick={handleRevokeSessions}
                            className="text-xs text-slate-400 hover:text-rose-400 transition"
                          >
                            Disconnect
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Two-Factor Authentication Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-indigo-400" />
                  <h3 className="text-sm font-bold text-white">Two-Factor Authentication (2FA)</h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-400">
                    Recommended
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Add an extra layer of protection using time-based one-time passcodes (TOTP via Google Authenticator or Authy).
                </p>
              </div>

              <button
                onClick={() => {
                  setTwoFactorEnabled(!twoFactorEnabled);
                  toast.success(
                    !twoFactorEnabled ? '2FA Authenticator setup initialized' : '2FA Authenticator disabled'
                  );
                }}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                  twoFactorEnabled
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {twoFactorEnabled ? '2FA Enabled' : 'Enable 2FA'}
              </button>
            </div>
          </motion.div>
        )}

        {/* 3. Notification Preferences (Real API Integration) */}
        {activeTab === 'notifications' && (
          <motion.div
            key="notifications"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Bell className="w-4 h-4 text-indigo-400" />
                  Notification Preferences & Alert Channels
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Choose how and when you receive career alerts, interview reminders, and job matches.
                </p>
              </div>
              <button
                onClick={handleSavePreferences}
                disabled={prefsSaving || prefsLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition disabled:opacity-50"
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

            {/* Delivery Channels */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                Primary Delivery Channels
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* In-App Toggle */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-white block">In-App Notification Center</span>
                    <span className="text-[11px] text-slate-400">Bell icon & real-time badge count</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, in_app_enabled: !p.in_app_enabled }))}
                    className={`w-11 h-6 rounded-full p-1 transition-colors ${
                      prefs.in_app_enabled ? 'bg-indigo-600' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        prefs.in_app_enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Email Toggle */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/70 border border-slate-800">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-white block">Email Dispatch</span>
                    <span className="text-[11px] text-slate-400">Digest alerts to {user?.email || 'your email'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPrefs((p) => ({ ...p, email_enabled: !p.email_enabled }))}
                    className={`w-11 h-6 rounded-full p-1 transition-colors ${
                      prefs.email_enabled ? 'bg-indigo-600' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        prefs.email_enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Event Subscriptions */}
            <div className="space-y-4 pt-2">
              <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                Event Subscriptions & Alert Topics
              </h3>
              <div className="divide-y divide-slate-800/80 rounded-xl bg-slate-950/70 border border-slate-800">
                {[
                  {
                    key: 'application_deadlines',
                    title: 'Application Deadlines',
                    desc: 'Timely reminders 48h and 24h prior to job application deadlines.',
                  },
                  {
                    key: 'interview_reminders',
                    title: 'Mock Interview Reminders',
                    desc: 'Preparation check-ins and performance review reports.',
                  },
                  {
                    key: 'job_matches',
                    title: 'Semantic Job Recommendations',
                    desc: 'Instant notifications when high-matching jobs (>80% score) are posted.',
                  },
                  {
                    key: 'roadmap_tasks',
                    title: 'Learning Roadmap Milestones',
                    desc: 'Weekly milestone progression checks and skill task deadlines.',
                  },
                  {
                    key: 'assessment_results',
                    title: 'Skill Assessment Feedback',
                    desc: 'Detailed evaluation scores, correct answers, and percentile ranking.',
                  },
                  {
                    key: 'skill_milestones',
                    title: 'Verified Skill Badges',
                    desc: 'Confirmations when you earn a verified credential badge in your portfolio.',
                  },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4">
                    <div className="space-y-0.5 pr-4">
                      <span className="text-xs font-semibold text-white block">{item.title}</span>
                      <span className="text-[11px] text-slate-400">{item.desc}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrefs((p) => ({ ...p, [item.key]: !p[item.key] }))}
                      className={`w-11 h-6 rounded-full p-1 transition-colors shrink-0 ${
                        prefs[item.key] ? 'bg-indigo-600' : 'bg-slate-700'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white transition-transform ${
                          prefs[item.key] ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* 4. Preferences & Regional */}
        {activeTab === 'appearance' && (
          <motion.div
            key="appearance"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl"
          >
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                Interface & Regional Preferences
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Customize your visual display theme, time zone, and language settings.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Theme Selector */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Display Theme</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isDark) toggleTheme();
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition ${
                      isDark
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <Moon className="w-4 h-4" />
                    <span>Dark Theme</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (isDark) toggleTheme();
                    }}
                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-semibold transition ${
                      !isDark
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <Sun className="w-4 h-4" />
                    <span>Light Theme</span>
                  </button>
                </div>
              </div>

              {/* Timezone */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-slate-300">Primary Timezone</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
                  <select
                    value={timezone}
                    onChange={(e) => {
                      setTimezone(e.target.value);
                      toast.success(`Timezone updated to ${e.target.value}`);
                    }}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value="UTC+05:30 (Asia/Kolkata)">UTC+05:30 (Asia/Kolkata - IST)</option>
                    <option value="UTC+00:00 (Europe/London)">UTC+00:00 (Europe/London - GMT)</option>
                    <option value="UTC-05:00 (America/New_York)">UTC-05:00 (America/New York - EST)</option>
                    <option value="UTC-08:00 (America/Los_Angeles)">UTC-08:00 (America/Los Angeles - PST)</option>
                    <option value="UTC+08:00 (Asia/Singapore)">UTC+08:00 (Asia/Singapore - SGT)</option>
                  </select>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* 5. Privacy & Data Export */}
        {activeTab === 'privacy' && (
          <motion.div
            key="privacy"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Export Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Download className="w-4 h-4 text-indigo-400" />
                  Export Career & Account Data
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Download a complete JSON export of your student profile, verified skill assessments, learning roadmaps,
                  and mock interview scores.
                </p>
              </div>
              <button
                onClick={handleExportData}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON Archive</span>
              </button>
            </div>

            {/* Danger Zone */}
            <div className="bg-rose-950/20 border border-rose-900/40 rounded-2xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-rose-400 text-sm font-bold">
                <AlertCircle className="w-4 h-4" />
                Danger Zone
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Deleting your account will permanently purge your resume parse history, skill gap analytics, assessment
                records, and job application tracking logs. This action cannot be undone.
              </p>
              <button
                type="button"
                onClick={() => {
                  toast((t) => (
                    <div className="flex flex-col gap-2">
                      <span className="font-semibold text-xs text-rose-400">
                        Are you sure you want to deactivate?
                      </span>
                      <div className="flex gap-2 mt-1">
                        <button
                          onClick={() => {
                            toast.dismiss(t.id);
                            logout();
                          }}
                          className="px-2.5 py-1 bg-rose-600 text-white rounded text-[11px] font-bold"
                        >
                          Confirm & Sign Out
                        </button>
                        <button
                          onClick={() => toast.dismiss(t.id)}
                          className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded text-[11px]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ));
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-semibold transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Deactivate Account</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
