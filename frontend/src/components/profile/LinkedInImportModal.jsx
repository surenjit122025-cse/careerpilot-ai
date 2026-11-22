import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Sparkles,
  Link2,
  FileText,
  CheckCircle2,
  AlertCircle,
  Briefcase,
  GraduationCap,
  Award,
  ArrowRight,
  RefreshCw,
  Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient } from '../../services/api';
import LinkedInIcon from '../common/LinkedInIcon';

export default function LinkedInImportModal({ isOpen, onClose, onImportSuccess }) {
  const [tab, setTab] = useState('url'); // 'url' | 'text'
  const [url, setUrl] = useState('');
  const [rawText, setRawText] = useState('');
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [parsedData, setParsedData] = useState(null);

  if (!isOpen) return null;

  const handleParse = async (e) => {
    e.preventDefault();
    setLoading(true);
    setParsedData(null);

    try {
      let res;
      if (tab === 'url') {
        if (!url.trim()) {
          toast.error('Please enter a LinkedIn profile URL or handle');
          setLoading(false);
          return;
        }
        res = await apiClient.post('/linkedin/parse-url', { url: url.trim() });
      } else {
        if (!rawText.trim() || rawText.trim().length < 15) {
          toast.error('Please paste at least 15 characters of profile text');
          setLoading(false);
          return;
        }
        res = await apiClient.post('/linkedin/parse-text', { text: rawText.trim() });
      }

      setParsedData(res.data?.data || res.data);
      toast.success('LinkedIn profile parsed successfully!', { icon: '💼' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to parse LinkedIn profile');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyToProfile = async () => {
    if (!parsedData) return;
    setSyncing(true);

    try {
      const res = await apiClient.post('/linkedin/sync-profile', { profileData: parsedData });
      toast.success(res.data?.message || 'Profile synchronized with LinkedIn data!', {
        icon: '🎉',
        duration: 4000,
      });
      if (onImportSuccess) {
        onImportSuccess(parsedData);
      }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply LinkedIn profile data');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
      />

      {/* Modal Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative z-10 w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-blue-600/10 via-indigo-600/5 to-transparent">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#0077b5] text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
              <LinkedInIcon className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                LinkedIn Profile Integration
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
                  Auto-Enrich
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Import your experience, education, and skills directly into CareerPilot AI
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Tabs */}
        {!parsedData ? (
          <div className="p-6 space-y-6 overflow-y-auto">
            {/* Input Mode Selector */}
            <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => setTab('url')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition ${
                  tab === 'url'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                }`}
              >
                <Link2 className="h-3.5 w-3.5" />
                Profile URL / Handle
              </button>
              <button
                type="button"
                onClick={() => setTab('text')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition ${
                  tab === 'text'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Paste Profile Text
              </button>
            </div>

            <form onSubmit={handleParse} className="space-y-4">
              {tab === 'url' ? (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    LinkedIn Public Profile URL or Handle
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 select-none">
                      linkedin.com/in/
                    </span>
                    <input
                      type="text"
                      placeholder="john-doe or https://linkedin.com/in/john-doe"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="w-full pl-32 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Example: <code className="text-indigo-400">satyanadella</code> or full profile link
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Paste LinkedIn Profile / About Section Text
                  </label>
                  <textarea
                    rows={6}
                    placeholder="Copy and paste text from your LinkedIn profile, About summary, or work history..."
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#0077b5] hover:bg-[#006097] text-white font-semibold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Extracting Profile & Skills...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Extract & Preview LinkedIn Data
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Preview & Sync Step */
          <div className="p-6 space-y-6 overflow-y-auto">
            <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-500 uppercase tracking-wider">
                  Extracted Profile Overview
                </span>
                <span className="text-xs text-slate-400">
                  Source: {parsedData.source}
                </span>
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                {parsedData.full_name}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {parsedData.headline}
              </p>
            </div>

            {/* Skills */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-indigo-500" />
                  Extracted Skills ({parsedData.skills?.length || 0})
                </h5>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(parsedData.skills || []).map((skill, i) => (
                  <span
                    key={`skill-${i}`}
                    className="px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Experience */}
            {parsedData.experience?.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Briefcase className="h-4 w-4 text-emerald-500" />
                  Work Experience ({parsedData.experience.length})
                </h5>
                <div className="space-y-2">
                  {parsedData.experience.map((exp, i) => (
                    <div key={`exp-${i}`} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs space-y-1">
                      <div className="font-bold text-slate-900 dark:text-white flex justify-between">
                        <span>{exp.title}</span>
                        <span className="text-[11px] text-slate-400 font-normal">{exp.start_date} – {exp.end_date}</span>
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 font-medium">{exp.company} • {exp.location}</div>
                      {exp.description && (
                        <p className="text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed pt-1">
                          {exp.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {parsedData.education?.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-purple-500" />
                  Education
                </h5>
                <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {parsedData.education[0].institution}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">
                    {parsedData.education[0].degree}
                  </div>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setParsedData(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Re-enter URL
              </button>
              <button
                type="button"
                onClick={handleApplyToProfile}
                disabled={syncing}
                className="flex-2 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 hover:opacity-95 transition disabled:opacity-50"
              >
                {syncing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Synchronizing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Apply & Sync to My CareerPilot Profile
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
