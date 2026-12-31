import { useState, useEffect, useCallback } from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Clock,
  X,
  Save,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CustomSelect from '../../components/common/CustomSelect';
import { adminService } from '../../services/adminService';

export default function Moderation() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [entityFilter, setEntityFilter] = useState('all');

  // Decision Modal
  const [selectedItem, setSelectedItem] = useState(null);
  const [decisionStatus, setDecisionStatus] = useState('APPROVED');
  const [moderationNotes, setModerationNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadModerationQueue = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminService.getModerationQueue({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        entity_type: entityFilter !== 'all' ? entityFilter : undefined,
      });
      setItems(res.items || []);
    } catch {
      toast.error('Failed to load content moderation queue');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, entityFilter]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await adminService.getModerationQueue({
          status: statusFilter !== 'all' ? statusFilter : undefined,
          entity_type: entityFilter !== 'all' ? entityFilter : undefined,
        });
        if (active) setItems(res.items || []);
      } catch {
        if (active) toast.error('Failed to load content moderation queue');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [statusFilter, entityFilter]);

  const handleOpenDecision = (item, defaultDecision) => {
    setSelectedItem(item);
    setDecisionStatus(defaultDecision);
    setModerationNotes(item.moderation_notes || '');
  };

  const handleSaveDecision = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;

    try {
      setSubmitting(true);
      await adminService.resolveModerationItem(selectedItem.id, {
        status: decisionStatus,
        moderation_notes: moderationNotes,
      });
      toast.success(`Report marked as ${decisionStatus}`);
      setSelectedItem(null);
      loadModerationQueue();
    } catch {
      toast.error('Failed to submit moderation decision');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-400" />
            Content Moderation & Trust Center
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review community flags, audit suspicious job listings, and enforce platform trust and safety guidelines.
          </p>
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1.5 bg-slate-850 p-1.5 rounded-2xl border border-slate-800">
          {['all', 'PENDING', 'APPROVED', 'RESOLVED', 'REJECTED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all ${
                statusFilter === st
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-slate-850 p-4 rounded-2xl border border-slate-800">
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold">Entity Type:</span>
          {['all', 'JOB', 'PROJECT', 'RESUME', 'USER'].map((type) => (
            <button
              key={type}
              onClick={() => setEntityFilter(type)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                entityFilter === type
                  ? 'bg-slate-750 text-white border border-slate-600'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400">
          Showing <strong className="text-white">{items.length}</strong> reports
        </div>
      </div>

      {/* Moderation Items List */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="bg-slate-850 rounded-2xl border border-slate-800 p-12 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
          <h3 className="text-base font-bold text-white">No Flagged Items Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            The content moderation queue is currently clear for the selected filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-slate-850 border border-slate-800 hover:border-slate-700 transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-300 border border-rose-500/20">
                      {item.entity_type}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                        item.status === 'PENDING'
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                          : item.status === 'APPROVED'
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                          : item.status === 'RESOLVED'
                          ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
                          : 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                      }`}
                    >
                      {item.status}
                    </span>
                    <span className="text-xs text-slate-500">ID: {item.entity_id}</span>
                  </div>

                  <h3 className="text-base font-bold text-white pt-1">{item.reason}</h3>
                  {item.description && (
                    <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
                  )}
                </div>

                <div className="text-right text-xs text-slate-400 shrink-0">
                  <div className="flex items-center gap-1 sm:justify-end">
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                    {new Date(item.created_at).toLocaleDateString()}
                  </div>
                </div>
              </div>

              {/* Moderation Notes if present */}
              {item.moderation_notes && (
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Admin Moderation Decision
                  </span>
                  <p>{item.moderation_notes}</p>
                </div>
              )}

              {/* Actions */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500">Report Reference: #{item.id.substring(0, 8)}</span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenDecision(item, 'APPROVED')}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve Content
                  </button>

                  <button
                    onClick={() => handleOpenDecision(item, 'REJECTED')}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Reject Content
                  </button>

                  <button
                    onClick={() => handleOpenDecision(item, 'RESOLVED')}
                    className="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-colors flex items-center gap-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Resolve with Notes
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Decision Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-400" />
                Record Moderation Decision
              </h3>
              <button onClick={() => setSelectedItem(null)} className="p-1 rounded text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDecision} className="space-y-4">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase">Item Reason</span>
                <p className="text-xs font-semibold text-white">{selectedItem.reason}</p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Decision Outcome</label>
                <CustomSelect
                  value={decisionStatus}
                  size="sm"
                  ariaLabel="Decision Outcome"
                  onChange={(val) => setDecisionStatus(val)}
                  options={[
                    { value: 'APPROVED', label: 'APPROVED (Content verified and allowed)' },
                    { value: 'RESOLVED', label: 'RESOLVED (Action taken / addressed)' },
                    { value: 'REJECTED', label: 'REJECTED (Violates platform policy / hidden)' },
                  ]}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">Moderation Notes</label>
                <textarea
                  rows={4}
                  required
                  value={moderationNotes}
                  onChange={(e) => setModerationNotes(e.target.value)}
                  placeholder="Explain why this decision was taken and any remedial actions required..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-850 border border-slate-700 text-white text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-indigo-600 text-white text-xs font-semibold shadow-lg shadow-rose-500/20 flex items-center gap-1.5 transition-all disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {submitting ? 'Recording...' : 'Record Decision'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
