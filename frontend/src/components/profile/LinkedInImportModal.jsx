import { useState, useRef } from 'react';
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
  Loader2,
  Upload,
  FileUp,
  Download
} from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient } from '../../services/api';
import LinkedInIcon from '../common/LinkedInIcon';

export default function LinkedInImportModal({ isOpen, onClose, onImportSuccess }) {
  const [tab, setTab] = useState('pdf'); // 'pdf' | 'url' | 'text'
  const [url, setUrl] = useState('');
  const [rawText, setRawText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        setSelectedFile(file);
      } else {
        toast.error('Please upload a PDF file (.pdf)');
      }
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        setSelectedFile(file);
      } else {
        toast.error('Please upload a PDF file (.pdf)');
      }
    }
  };

  const handleParse = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setParsedData(null);

    try {
      let res;
      if (tab === 'pdf') {
        if (!selectedFile) {
          toast.error('Please select or drop your LinkedIn exported PDF');
          setLoading(false);
          return;
        }
        const formData = new FormData();
        formData.append('file', selectedFile);
        res = await apiClient.post('/linkedin/upload-pdf', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else if (tab === 'url') {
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

      const data = res.data?.data || res.data;
      setParsedData(data);
      toast.success('Real LinkedIn profile extracted successfully!', { icon: '💼' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to extract LinkedIn profile data');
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
                Real LinkedIn Profile Import
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  100% Real Data
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Import actual work experience, education, and verified skills into CareerPilot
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
                onClick={() => setTab('pdf')}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition ${
                  tab === 'pdf'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                }`}
              >
                <FileUp className="h-3.5 w-3.5" />
                Upload LinkedIn PDF <span className="text-[9px] px-1.5 py-0.2 bg-emerald-500/20 text-emerald-500 rounded font-bold">Recommended</span>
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
                Profile URL
              </button>
            </div>

            {/* TAB 1: PDF Export Upload (100% Real Data) */}
            {tab === 'pdf' && (
              <div className="space-y-4">
                {/* 3-Step Instruction Guide */}
                <div className="p-4 rounded-2xl bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/20 space-y-2">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider block">
                    How to export your real LinkedIn profile:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="font-bold text-indigo-500">1.</span> Open your LinkedIn profile
                    </div>
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="font-bold text-indigo-500">2.</span> Click <span className="font-bold">More</span> → <span className="font-bold">Save to PDF</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <span className="font-bold text-indigo-500">3.</span> Drop the downloaded PDF below
                    </div>
                  </div>
                </div>

                {/* Dropzone */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleFileDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition ${
                    selectedFile
                      ? 'border-emerald-500 bg-emerald-500/5'
                      : 'border-slate-300 dark:border-slate-700 hover:border-blue-500 bg-slate-50/50 dark:bg-slate-800/40'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleFileSelect}
                    className="hidden"
                  />

                  {selectedFile ? (
                    <div className="space-y-2">
                      <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {selectedFile.name}
                      </div>
                      <p className="text-xs text-slate-400">
                        {(selectedFile.size / 1024).toFixed(1)} KB • Ready to extract real LinkedIn profile
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedFile(null);
                        }}
                        className="text-xs text-rose-500 hover:underline pt-1 inline-block"
                      >
                        Remove and choose another
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="h-12 w-12 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center mx-auto">
                        <Upload className="h-6 w-6" />
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        Drag and drop your LinkedIn <code className="text-indigo-400">Profile.pdf</code> here
                      </div>
                      <p className="text-xs text-slate-400">
                        Or click to browse your files
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!selectedFile || loading}
                  onClick={handleParse}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white font-bold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Extracting 100% Real LinkedIn Data...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Parse Official LinkedIn PDF
                    </>
                  )}
                </button>
              </div>
            )}

            {/* TAB 2: Text Paste */}
            {tab === 'text' && (
              <form onSubmit={handleParse} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Paste LinkedIn Profile / About & Experience Text
                  </label>
                  <textarea
                    rows={7}
                    placeholder="Copy and paste text from your LinkedIn profile, About summary, and Work Experience..."
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[#0077b5] hover:bg-[#006097] text-white font-semibold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Parsing Text...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Extract & Preview Real Profile Data
                    </>
                  )}
                </button>
              </form>
            )}

            {/* TAB 3: URL */}
            {tab === 'url' && (
              <form onSubmit={handleParse} className="space-y-4">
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
                      placeholder="username"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="w-full pl-32 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Notice: Public URLs are subject to LinkedIn's login authwall. For your 100% exact profile data, use the <button type="button" onClick={() => setTab('pdf')} className="text-blue-500 underline font-semibold">LinkedIn PDF Export tab</button>.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-[#0077b5] hover:bg-[#006097] text-white font-semibold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Extract Profile from URL
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Preview & Sync Step */
          <div className="p-6 space-y-6 overflow-y-auto">
            {/* If LinkedIn blocked the URL via authwall */}
            {parsedData.is_restricted && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="text-sm font-bold text-amber-500">
                      LinkedIn Authwall Encountered
                    </h5>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      LinkedIn requires a logged-in user session to view full work experience, skills, and education. Automated URL scrapers cannot bypass LinkedIn's anti-bot login challenge.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-500/20 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
                  <span className="font-bold text-blue-600 dark:text-blue-400 block">
                    To import 100% of your authentic profile with zero missing data:
                  </span>
                  <ol className="list-decimal list-inside space-y-1 text-slate-500 dark:text-slate-400">
                    <li>Open your LinkedIn profile in another tab</li>
                    <li>Click <strong className="text-slate-700 dark:text-slate-200">More (...)</strong> → <strong className="text-slate-700 dark:text-slate-200">Save to PDF</strong></li>
                    <li>Drop the downloaded PDF into CareerPilot for instant, authentic data</li>
                  </ol>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setParsedData(null);
                      setTab('pdf');
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-500/20 transition cursor-pointer"
                  >
                    <FileUp className="h-3.5 w-3.5" />
                    Switch to 100% Real PDF Import →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setParsedData(null);
                      setTab('text');
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-300 dark:hover:bg-slate-700 transition cursor-pointer"
                  >
                    Or Paste Profile Text
                  </button>
                </div>
              </div>
            )}

            <div className={`p-4 rounded-2xl border space-y-1 ${
              parsedData.is_restricted 
                ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700' 
                : 'bg-emerald-500/10 border-emerald-500/20'
            }`}>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold uppercase tracking-wider ${
                  parsedData.is_restricted ? 'text-slate-400' : 'text-emerald-600 dark:text-emerald-400'
                }`}>
                  {parsedData.is_restricted ? 'Partial Name & Handle Extracted' : `Real Profile Extracted (${parsedData.source})`}
                </span>
                {parsedData.linkedin_url && (
                  <span className="text-xs text-blue-500 font-medium">
                    {parsedData.linkedin_url}
                  </span>
                )}
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                {parsedData.full_name}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                {parsedData.headline || (parsedData.is_restricted ? 'Work history protected by LinkedIn Authwall' : '')}
              </p>
              {parsedData.location && (
                <p className="text-[11px] text-slate-400">
                  📍 {parsedData.location}
                </p>
              )}
            </div>

            {/* Extracted Skills */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-indigo-500" />
                  Real Skills ({parsedData.skills?.length || 0})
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

            {/* Real Experience */}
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
                      <div className="text-slate-500 dark:text-slate-400 font-medium">{exp.company} {exp.location ? `• ${exp.location}` : ''}</div>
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

            {/* Real Education */}
            {parsedData.education?.length > 0 && (
              <div className="space-y-2">
                <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <GraduationCap className="h-4 w-4 text-purple-500" />
                  Education
                </h5>
                <div className="space-y-1.5">
                  {parsedData.education.map((edu, i) => (
                    <div key={`edu-${i}`} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {edu.institution}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400">
                        {edu.degree}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setParsedData(null);
                  setSelectedFile(null);
                }}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Upload Different File
              </button>
              <button
                type="button"
                onClick={handleApplyToProfile}
                disabled={syncing}
                className="flex-2 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-indigo-600 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 hover:opacity-95 transition disabled:opacity-50"
              >
                {syncing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Synchronizing Real Data...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Sync Real Profile to CareerPilot AI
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
