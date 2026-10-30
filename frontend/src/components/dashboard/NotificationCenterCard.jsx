import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Clock,
  Briefcase,
  Map,
  Award,
  Zap,
  Check,
  ChevronRight,
  ExternalLink,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import { notificationService } from '../../services/notificationService';

export default function NotificationCenterCard() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        const res = await notificationService.getNotifications({ limit: 4 });
        if (isMounted) {
          setNotifications(res.notifications || []);
          setUnreadCount(res.unread_count || 0);
        }
      } catch (err) {
        // Silently tolerate if in fallback
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleMarkRead = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
      toast.success('Notification marked as read', {
        style: { background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', fontSize: '12px' },
      });
    } catch {
      toast.error('Could not update notification');
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'APPLICATION_DEADLINE':
        return <Calendar className="w-3.5 h-3.5 text-amber-400" />;
      case 'INTERVIEW_REMINDER':
        return <Clock className="w-3.5 h-3.5 text-purple-400" />;
      case 'JOB_MATCH':
        return <Briefcase className="w-3.5 h-3.5 text-emerald-400" />;
      case 'ROADMAP_TASK':
        return <Map className="w-3.5 h-3.5 text-sky-400" />;
      case 'ASSESSMENT_RESULT':
        return <Award className="w-3.5 h-3.5 text-cyan-400" />;
      case 'SKILL_MILESTONE':
        return <Zap className="w-3.5 h-3.5 text-rose-400" />;
      default:
        return <Bell className="w-3.5 h-3.5 text-indigo-400" />;
    }
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
              Career Signals & Deadlines
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold">
                  {unreadCount} New
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-400">Time-sensitive alerts & recommendations</p>
          </div>
        </div>

        <Link
          to="/notifications"
          className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 transition"
        >
          <span>Center</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Notifications List */}
      <div className="space-y-2.5">
        {loading ? (
          <div className="space-y-2">
            <div className="h-12 bg-slate-800/50 rounded-xl animate-pulse" />
            <div className="h-12 bg-slate-800/50 rounded-xl animate-pulse" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500">
            No active alerts at this time.
          </div>
        ) : (
          notifications.slice(0, 3).map((item) => (
            <div
              key={item.id}
              className={`p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                !item.is_read
                  ? 'bg-slate-950/80 border-slate-700/80 shadow-sm'
                  : 'bg-slate-950/30 border-slate-800/50 opacity-75'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 shrink-0">
                  {getIcon(item.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h4
                      className={`text-xs font-semibold truncate ${
                        !item.is_read ? 'text-white' : 'text-slate-300'
                      }`}
                    >
                      {item.title}
                    </h4>
                    {!item.is_read && (
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">{item.message}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {item.action_url && (
                  <Link
                    to={item.action_url}
                    className="p-1.5 rounded-lg bg-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white transition"
                    title="View action"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                )}
                {!item.is_read && (
                  <button
                    onClick={(e) => handleMarkRead(item.id, e)}
                    className="p-1.5 rounded-lg bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-emerald-400 transition"
                    title="Mark read"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer quick action */}
      <div className="pt-2">
        <Link
          to="/notifications"
          className="w-full py-2 px-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700/70 text-slate-300 hover:text-white text-xs font-medium flex items-center justify-center gap-2 transition"
        >
          <span>Open Full Notification Center</span>
          <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
        </Link>
      </div>
    </div>
  );
}
