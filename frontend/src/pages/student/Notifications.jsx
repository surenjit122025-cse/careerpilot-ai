import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Clock,
  Calendar,
  Briefcase,
  Map,
  Award,
  Zap,
  Mail,
  Smartphone,
  Sliders,
  Check,
  Trash2,
  RefreshCw,
  Sparkles,
  ChevronRight,
  X,
  Volume2,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { notificationService } from '../../services/notificationService';

export default function Notifications() {
  // State
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('all'); // all, unread, deadlines, jobs, roadmap
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [preferences, setPreferences] = useState({
    email_enabled: true,
    in_app_enabled: true,
    application_deadlines: true,
    interview_reminders: true,
    job_matches: true,
    roadmap_tasks: true,
    assessment_results: true,
    skill_milestones: true,
  });
  const [testingDispatch, setTestingDispatch] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Load notifications and preferences
  const loadData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const [notifsData, prefsData] = await Promise.all([
        notificationService.getNotifications({ limit: 50 }),
        notificationService.getPreferences(),
      ]);

      setNotifications(notifsData.notifications || []);
      setUnreadCount(notifsData.unread_count || 0);
      setNowMs(Date.now());
      if (prefsData) {
        setPreferences(prefsData);
      }

      if (isRefresh) {
        toast.success('Notification feed synchronized', {
          style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155' },
        });
      }
    } catch (err) {
      console.error('Failed to load notifications', err);
      toast.error('Unable to fetch notifications');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const [notifsData, prefsData] = await Promise.all([
          notificationService.getNotifications({ limit: 50 }),
          notificationService.getPreferences(),
        ]);
        if (!active) return;
        setNotifications(notifsData.notifications || []);
        setUnreadCount(notifsData.unread_count || 0);
        setNowMs(Date.now());
        if (prefsData) {
          setPreferences(prefsData);
        }
      } catch (err) {
        if (active) {
          console.error('Failed to load notifications', err);
          toast.error('Unable to fetch notifications');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Handle Mark as Read
  const handleMarkAsRead = async (id, e) => {
    e?.stopPropagation();
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true, read_at: new Date().toISOString() } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      toast.success('Marked as read');
    } catch {
      toast.error('Failed to update notification');
    }
  };

  // Handle Mark All as Read
  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, is_read: true, read_at: new Date().toISOString() }))
      );
      setUnreadCount(0);
      toast.success('All notifications marked as read', {
        icon: '✓',
        style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155' },
      });
    } catch {
      toast.error('Failed to mark all as read');
    }
  };

  // Handle Delete Notification
  const handleDeleteNotification = async (id, e) => {
    e?.stopPropagation();
    try {
      await notificationService.deleteNotification(id);
      const target = notifications.find((n) => n.id === id);
      if (target && !target.is_read) {
        setUnreadCount((c) => Math.max(0, c - 1));
      }
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      toast.success('Notification removed');
    } catch {
      toast.error('Failed to remove notification');
    }
  };

  // Handle Save Preferences
  const handleTogglePref = async (key) => {
    const updated = { ...preferences, [key]: !preferences[key] };
    setPreferences(updated);
    try {
      await notificationService.updatePreferences(updated);
      toast.success('Preferences updated', {
        style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155' },
      });
    } catch {
      toast.error('Failed to save preference');
      // Revert on error
      setPreferences(preferences);
    }
  };

  // Trigger Instant Test Alert
  const handleTriggerTestAlert = async (type) => {
    try {
      setTestingDispatch(true);
      const testAlerts = {
        APPLICATION_DEADLINE: {
          title: 'Urgent Application Deadline: OpenAI',
          message: 'Final round portfolio submission closes in 24 hours for Research Engineer.',
          type: 'APPLICATION_DEADLINE',
          delivery_channel: 'BOTH',
          action_url: '/applications',
        },
        INTERVIEW_REMINDER: {
          title: 'System Design Mock Interview',
          message: 'Your AI mock interview is set to evaluate distributed cache architecture.',
          type: 'INTERVIEW_REMINDER',
          delivery_channel: 'BOTH',
          action_url: '/interviews',
        },
        JOB_MATCH: {
          title: '96% Fit: Full Stack AI Engineer @ Anthropic',
          message: 'Matches your skills in React, TypeScript, and FastAPI.',
          type: 'JOB_MATCH',
          delivery_channel: 'IN_APP',
          action_url: '/jobs',
        },
      };

      const selected = testAlerts[type] || testAlerts.APPLICATION_DEADLINE;
      const res = await notificationService.createNotification(selected);

      if (res) {
        setNotifications((prev) => [res, ...prev]);
        setUnreadCount((c) => c + 1);
        setNowMs(Date.now());
        toast.success(`Dispatched simulated alert (${res.delivery_channel})`, {
          icon: '🔔',
          style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155' },
        });
      } else {
        toast('Alert suppressed by your notification preferences', {
          icon: 'ℹ️',
          style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155' },
        });
      }
    } catch {
      toast.error('Failed to dispatch alert');
    } finally {
      setTestingDispatch(false);
    }
  };

  // Filter notifications by active tab
  const filteredNotifications = notifications.filter((notif) => {
    if (activeTab === 'unread') return !notif.is_read;
    if (activeTab === 'deadlines')
      return notif.type === 'APPLICATION_DEADLINE' || notif.type === 'INTERVIEW_REMINDER';
    if (activeTab === 'jobs') return notif.type === 'JOB_MATCH';
    if (activeTab === 'roadmap')
      return (
        notif.type === 'ROADMAP_TASK' ||
        notif.type === 'SKILL_MILESTONE' ||
        notif.type === 'ASSESSMENT_RESULT'
      );
    return true; // 'all'
  });

  // Category Icon & Styling Helper
  const getCategoryMeta = (type) => {
    switch (type) {
      case 'APPLICATION_DEADLINE':
        return {
          icon: Calendar,
          color: 'text-amber-400',
          bg: 'bg-amber-500/10 border-amber-500/20',
          badge: 'Deadline Alert',
          accent: 'border-l-amber-500',
        };
      case 'INTERVIEW_REMINDER':
        return {
          icon: Clock,
          color: 'text-purple-400',
          bg: 'bg-purple-500/10 border-purple-500/20',
          badge: 'Interview Alert',
          accent: 'border-l-purple-500',
        };
      case 'JOB_MATCH':
        return {
          icon: Briefcase,
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10 border-emerald-500/20',
          badge: 'Job Match',
          accent: 'border-l-emerald-500',
        };
      case 'ROADMAP_TASK':
        return {
          icon: Map,
          color: 'text-sky-400',
          bg: 'bg-sky-500/10 border-sky-500/20',
          badge: 'Roadmap Milestone',
          accent: 'border-l-sky-500',
        };
      case 'ASSESSMENT_RESULT':
        return {
          icon: Award,
          color: 'text-cyan-400',
          bg: 'bg-cyan-500/10 border-cyan-500/20',
          badge: 'Assessment Verified',
          accent: 'border-l-cyan-500',
        };
      case 'SKILL_MILESTONE':
        return {
          icon: Zap,
          color: 'text-rose-400',
          bg: 'bg-rose-500/10 border-rose-500/20',
          badge: 'Skill Milestone',
          accent: 'border-l-rose-500',
        };
      default:
        return {
          icon: Bell,
          color: 'text-indigo-400',
          bg: 'bg-indigo-500/10 border-indigo-500/20',
          badge: 'System Alert',
          accent: 'border-l-indigo-500',
        };
    }
  };

  // Relative Time Formatter
  const formatTime = (isoString) => {
    if (!isoString) return 'Just now';
    const date = new Date(isoString);
    const diffSec = Math.floor((nowMs - date.getTime()) / 1000);

    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 172800) return 'Yesterday';
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      {/* Top Header Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                  Notification Center
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold animate-pulse">
                      {unreadCount} Unread
                    </span>
                  )}
                </h1>
                <p className="text-xs text-slate-400">
                  Stay updated on deadlines, upcoming interviews, high-match jobs, and roadmap tasks.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2.5">
            <button
              onClick={() => setPreferencesOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 hover:text-white transition"
            >
              <Sliders className="w-3.5 h-3.5 text-indigo-400" />
              <span>Preferences</span>
            </button>

            <button
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition ${
                unreadCount > 0
                  ? 'bg-indigo-600/20 hover:bg-indigo-600/30 border-indigo-500/40 text-indigo-300'
                  : 'bg-slate-800/40 border-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mark All Read</span>
            </button>

            <button
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition"
              title="Refresh notifications"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-indigo-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Quick Simulator Bar for Students to Test Notification Delivery */}
        <div className="mt-5 pt-4 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Simulate Live Event:</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => handleTriggerTestAlert('APPLICATION_DEADLINE')}
              disabled={testingDispatch}
              className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-300 text-[11px] font-medium transition flex items-center gap-1.5"
            >
              <Calendar className="w-3 h-3" />
              <span>Deadline Alert</span>
            </button>
            <button
              onClick={() => handleTriggerTestAlert('INTERVIEW_REMINDER')}
              disabled={testingDispatch}
              className="px-2.5 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 text-purple-300 text-[11px] font-medium transition flex items-center gap-1.5"
            >
              <Clock className="w-3 h-3" />
              <span>Interview Ping</span>
            </button>
            <button
              onClick={() => handleTriggerTestAlert('JOB_MATCH')}
              disabled={testingDispatch}
              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 text-[11px] font-medium transition flex items-center gap-1.5"
            >
              <Briefcase className="w-3 h-3" />
              <span>Job Match</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-slate-800">
        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: 'All Alerts', count: notifications.length },
            { id: 'unread', label: 'Unread', count: unreadCount, isBadge: true },
            {
              id: 'deadlines',
              label: 'Deadlines & Interviews',
              count: notifications.filter(
                (n) => n.type === 'APPLICATION_DEADLINE' || n.type === 'INTERVIEW_REMINDER'
              ).length,
            },
            {
              id: 'jobs',
              label: 'Job Matches',
              count: notifications.filter((n) => n.type === 'JOB_MATCH').length,
            },
            {
              id: 'roadmap',
              label: 'Roadmap & Skills',
              count: notifications.filter(
                (n) =>
                  n.type === 'ROADMAP_TASK' ||
                  n.type === 'SKILL_MILESTONE' ||
                  n.type === 'ASSESSMENT_RESULT'
              ).length,
            },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-t-xl text-xs font-semibold whitespace-nowrap transition border-b-2 -mb-[2px] ${
                  isActive
                    ? 'border-indigo-500 text-white bg-slate-900/60'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : tab.isBadge && tab.count > 0
                      ? 'bg-indigo-500/20 text-indigo-300 font-bold'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-24 bg-slate-900/40 border border-slate-800 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-8 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div className="max-w-sm mx-auto space-y-1">
            <h3 className="text-base font-bold text-white">All caught up!</h3>
            <p className="text-xs text-slate-400">
              {activeTab === 'unread'
                ? 'You have zero unread notifications. Great job staying on top of your career!'
                : 'No notifications in this category yet. We will notify you when events occur.'}
            </p>
          </div>
          {activeTab !== 'all' && (
            <button
              onClick={() => setActiveTab('all')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              View all notifications →
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filteredNotifications.map((notif) => {
              const meta = getCategoryMeta(notif.type);
              const IconComp = meta.icon;

              return (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`group relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl border transition shadow-sm ${
                    notif.accent
                  } border-l-4 ${
                    !notif.is_read
                      ? 'bg-slate-900/90 border-slate-700/80 hover:border-slate-600 shadow-indigo-900/10'
                      : 'bg-slate-900/40 border-slate-800/80 opacity-80 hover:opacity-100'
                  }`}
                >
                  {/* Left: Icon & Notification Content */}
                  <div className="flex items-start gap-3.5 flex-1 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center border ${meta.bg} ${meta.color}`}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>

                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${meta.bg} ${meta.color}`}
                        >
                          {meta.badge}
                        </span>

                        <span className="text-[10px] text-slate-500 font-mono">
                          {formatTime(notif.created_at)}
                        </span>

                        {/* Delivery Channel Pill */}
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                          {notif.delivery_channel === 'BOTH' ? (
                            <>
                              <Smartphone className="w-3 h-3 text-indigo-400" />
                              <Mail className="w-3 h-3 text-indigo-400" />
                              <span>In-App & Email</span>
                            </>
                          ) : notif.delivery_channel === 'EMAIL' ? (
                            <>
                              <Mail className="w-3 h-3 text-indigo-400" />
                              <span>Email</span>
                            </>
                          ) : (
                            <>
                              <Smartphone className="w-3 h-3 text-indigo-400" />
                              <span>In-App</span>
                            </>
                          )}
                        </span>

                        {!notif.is_read && (
                          <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-sm shadow-indigo-500 animate-pulse" />
                        )}
                      </div>

                      <h4
                        className={`text-sm font-bold tracking-tight ${
                          !notif.is_read ? 'text-white' : 'text-slate-300'
                        }`}
                      >
                        {notif.title}
                      </h4>

                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                        {notif.message}
                      </p>
                    </div>
                  </div>

                  {/* Right Actions: Deep-Link + Read Toggle + Delete */}
                  <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                    {notif.action_url && (
                      <Link
                        to={notif.action_url}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-xs font-semibold transition"
                      >
                        <span>Take Action</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    )}

                    {!notif.is_read ? (
                      <button
                        onClick={(e) => handleMarkAsRead(notif.id, e)}
                        title="Mark as Read"
                        className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-emerald-400 transition"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="p-2 text-slate-600" title="Already read">
                        <CheckCircle2 className="w-3.5 h-3.5 text-slate-600" />
                      </span>
                    )}

                    <button
                      onClick={(e) => handleDeleteNotification(notif.id, e)}
                      title="Delete Notification"
                      className="p-2 rounded-xl bg-slate-800/40 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/20 text-slate-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Notification Preferences Modal / Drawer */}
      <AnimatePresence>
        {preferencesOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative space-y-6"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">Notification Preferences</h3>
                    <p className="text-[11px] text-slate-400">
                      Customize how and when you receive career signals
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setPreferencesOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Channels Section */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Delivery Channels</span>
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() => handleTogglePref('in_app_enabled')}
                    className={`cursor-pointer p-3 rounded-2xl border transition flex items-center justify-between ${
                      preferences.in_app_enabled
                        ? 'bg-indigo-600/10 border-indigo-500/30'
                        : 'bg-slate-950 border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-indigo-400" />
                      <div>
                        <div className="text-xs font-semibold text-white">In-App</div>
                        <div className="text-[10px] text-slate-400">Dashboard bell & alerts</div>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border text-xs ${
                        preferences.in_app_enabled
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'border-slate-700 bg-slate-900'
                      }`}
                    >
                      {preferences.in_app_enabled && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>

                  <div
                    onClick={() => handleTogglePref('email_enabled')}
                    className={`cursor-pointer p-3 rounded-2xl border transition flex items-center justify-between ${
                      preferences.email_enabled
                        ? 'bg-indigo-600/10 border-indigo-500/30'
                        : 'bg-slate-950 border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-indigo-400" />
                      <div>
                        <div className="text-xs font-semibold text-white">Email</div>
                        <div className="text-[10px] text-slate-400">Inbox digests & alerts</div>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border text-xs ${
                        preferences.email_enabled
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'border-slate-700 bg-slate-900'
                      }`}
                    >
                      {preferences.email_enabled && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                </div>
              </div>

              {/* Event Categories */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Notification Categories</span>
                </h4>

                <div className="space-y-2">
                  {[
                    {
                      key: 'application_deadlines',
                      label: 'Application Deadlines',
                      desc: 'Upcoming job application cutoffs and expiration alerts',
                      icon: Calendar,
                      color: 'text-amber-400',
                    },
                    {
                      key: 'interview_reminders',
                      label: 'Interview Reminders',
                      desc: 'Scheduled mock interviews and recruiter rounds',
                      icon: Clock,
                      color: 'text-purple-400',
                    },
                    {
                      key: 'job_matches',
                      label: 'New Matching Jobs',
                      desc: 'Instant notifications when roles exceed 80% skill fit',
                      icon: Briefcase,
                      color: 'text-emerald-400',
                    },
                    {
                      key: 'roadmap_tasks',
                      label: 'Roadmap Tasks',
                      desc: 'Weekly learning phases and practice tasks ready for action',
                      icon: Map,
                      color: 'text-sky-400',
                    },
                    {
                      key: 'assessment_results',
                      label: 'Assessment Results',
                      desc: 'Proficiency score outcomes and rubric breakdowns',
                      icon: Award,
                      color: 'text-cyan-400',
                    },
                    {
                      key: 'skill_milestones',
                      label: 'Skill Milestones',
                      desc: 'Badges and advanced credential awards',
                      icon: Zap,
                      color: 'text-rose-400',
                    },
                  ].map((cat) => {
                    const isChecked = Boolean(preferences[cat.key]);
                    const Icon = cat.icon;
                    return (
                      <div
                        key={cat.key}
                        onClick={() => handleTogglePref(cat.key)}
                        className={`cursor-pointer p-3 rounded-2xl border transition flex items-center justify-between ${
                          isChecked
                            ? 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                            : 'bg-slate-950/40 border-slate-900 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${cat.color}`} />
                          <div>
                            <div className="text-xs font-semibold text-white">{cat.label}</div>
                            <div className="text-[10px] text-slate-400">{cat.desc}</div>
                          </div>
                        </div>

                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center border text-xs ${
                            isChecked
                              ? 'bg-indigo-600 border-indigo-500 text-white'
                              : 'border-slate-700 bg-slate-900'
                          }`}
                        >
                          {isChecked && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Close Button */}
              <div className="pt-2">
                <button
                  onClick={() => setPreferencesOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shadow-lg shadow-indigo-600/30"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
