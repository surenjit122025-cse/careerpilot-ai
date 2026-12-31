import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud,
  FileText,
  Trash2,
  RefreshCw,
  ExternalLink,
  Mail,
  Phone,
  Globe,
  Briefcase,
  GraduationCap,
  Award,
  Layers,
  Code2,
  Copy,
  Check,
  Download,
  Eye,
  FileCheck2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  PenTool,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { resumeService } from '../../services/resumeService';
import ResumeScoreDashboard from '../../components/resume/ResumeScoreDashboard';

const ALLOWED_EXT = ['.pdf', '.docx'];
const DISALLOWED_EXT = ['.exe', '.js', '.bat', '.sh', '.cmd', '.vbs', '.msi', '.bin', '.py'];

const PROCESSING_STEPS = [
  { id: 'validating', label: 'Validating File Format & Size' },
  { id: 'uploading', label: 'Secure Storage on Cloud' },
  { id: 'extracting', label: 'Extracting Raw Text' },
  { id: 'parsing', label: 'Parsing Sections & Entities' },
  { id: 'storing', label: 'Standardizing Structured Data' },
];

export default function Resume() {
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);
  const [activeResumeId, setActiveResumeId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Upload & drag state
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [reparsingId, setReparsingId] = useState(null);

  // Active view tab
  const [activeTab, setActiveTab] = useState('ai_score');
  const [copiedRawText, setCopiedRawText] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const fileInputRef = useRef(null);

  const handleAnalysisUpdated = (updated) => {
    setResumes((prev) =>
      prev.map((r) => {
        if (r.id === activeResumeId) {
          return {
            ...r,
            analysis: {
              ...r.analysis,
              ...updated,
              ...(updated.analysis || {}),
            },
          };
        }
        return r;
      })
    );
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const data = await resumeService.getResumes();
        if (!active) return;
        setResumes(data || []);
        if (data && data.length > 0) {
          setActiveResumeId((prev) => prev || data[0].id);
        }
      } catch {
        if (active) toast.error('Failed to load uploaded resumes');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const validateFile = (file) => {
    const ext = `.${file.name.split('.').pop().toLowerCase()}`;

    // Disallow dangerous files explicitly
    if (DISALLOWED_EXT.includes(ext)) {
      toast.error(`Executable or script files (${ext.toUpperCase()}) are strictly prohibited.`);
      return false;
    }

    // Check allowed format
    if (!ALLOWED_EXT.includes(ext)) {
      toast.error('Unsupported file format. Please upload a valid PDF (.pdf) or Word (.docx) resume.');
      return false;
    }

    // Check size limit (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds the 5MB limit. Please upload a smaller resume.');
      return false;
    }

    return true;
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setSelectedFile(droppedFile);
      }
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
      }
    }
  };

  const handleUploadAndProcess = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setCurrentStepIndex(0);
    setUploadProgress(15);

    try {
      // Step 1: Validating
      await new Promise((r) => setTimeout(r, 400));
      setCurrentStepIndex(1);
      setUploadProgress(35);

      // Step 2 & 3: Upload & extraction
      const result = await resumeService.uploadResume(selectedFile, (percent) => {
        setUploadProgress(35 + Math.round((percent / 100) * 35));
      });

      setCurrentStepIndex(3);
      setUploadProgress(85);
      await new Promise((r) => setTimeout(r, 500));

      // Step 4 & 5: Parsing & Storing
      setCurrentStepIndex(4);
      setUploadProgress(100);
      await new Promise((r) => setTimeout(r, 400));

      toast.success('Resume uploaded and parsed successfully!');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';

      // Reload list and set active
      const updatedList = await resumeService.getResumes();
      setResumes(updatedList || []);
      if (result?.resume?.id) {
        setActiveResumeId(result.resume.id);
      } else if (updatedList?.length > 0) {
        setActiveResumeId(updatedList[0].id);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Resume upload failed. Please try again.');
    } finally {
      setIsProcessing(false);
      setCurrentStepIndex(0);
      setUploadProgress(0);
    }
  };

  const handleReparse = async (id) => {
    try {
      setReparsingId(id);
      const res = await resumeService.reparseResume(id);
      toast.success('Resume re-parsed successfully!');
      // Update local item
      setResumes((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...res.resume, analysis: res.analysis } : r))
      );
    } catch {
      toast.error('Failed to re-parse resume');
    } finally {
      setReparsingId(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      await resumeService.deleteResume(id);
      toast.success('Resume deleted successfully');
      setDeleteConfirmId(null);

      const nextList = resumes.filter((r) => r.id !== id);
      setResumes(nextList);
      if (activeResumeId === id) {
        setActiveResumeId(nextList.length > 0 ? nextList[0].id : null);
      }
    } catch {
      toast.error('Failed to delete resume');
    }
  };

  const activeResume = resumes.find((r) => r.id === activeResumeId) || null;
  const analysis = activeResume?.analysis || {};

  const copyRawText = () => {
    if (activeResume?.raw_text) {
      navigator.clipboard.writeText(activeResume.raw_text);
      setCopiedRawText(true);
      toast.success('Extracted text copied to clipboard');
      setTimeout(() => setCopiedRawText(false), 2000);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Resume Engine & Parser
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm max-w-2xl">
            Upload your PDF or Word resume. Our engine extracts contact credentials, technical
            competencies, career experience, and academic milestones with high precision.
          </p>
        </div>

        {activeResume && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/resume-builder', { state: { parsedResume: activeResume } })}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition shadow-sm cursor-pointer"
            >
              <PenTool size={15} />
              Open in Resume Builder
            </button>
            <button
              onClick={() => handleReparse(activeResume.id)}
              disabled={reparsingId === activeResume.id}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition shadow-sm disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={reparsingId === activeResume.id ? 'animate-spin text-blue-500' : ''}
              />
              {reparsingId === activeResume.id ? 'Re-parsing...' : 'Re-parse Sections'}
            </button>
            <button
              onClick={() => setDeleteConfirmId(activeResume.id)}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition shadow-sm"
            >
              <Trash2 size={16} />
              Delete Resume
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700"
            >
              <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
                <Trash2 size={24} />
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Delete this resume?</h3>
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                This action will delete the physical file and remove all extracted analysis data.
                This cannot be undone.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirmId(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(deleteConfirmId)}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition"
                >
                  Confirm Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Upload Zone & Processing Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`relative rounded-2xl border-2 border-dashed p-8 transition-all flex flex-col items-center justify-center text-center bg-white dark:bg-gray-800 ${
              isDragging
                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 shadow-lg'
                : 'border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600 shadow-sm'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              id="resume-file-input"
              className="hidden"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileSelect}
              disabled={isProcessing}
            />

            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md mb-4">
              <UploadCloud size={32} />
            </div>

            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {isDragging ? 'Drop your resume file here' : 'Drag & drop your resume file here'}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm mt-1 max-w-md">
              Supports <strong className="text-gray-700 dark:text-gray-300">PDF (.pdf)</strong> and{' '}
              <strong className="text-gray-700 dark:text-gray-300">Word (.docx)</strong> up to 5MB.
              Executable and script formats are rejected.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <label
                htmlFor="resume-file-input"
                className={`cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.98] transition shadow-md shadow-blue-500/20 ${
                  isProcessing ? 'pointer-events-none opacity-50' : ''
                }`}
              >
                <FileText size={16} />
                Browse Local File
              </label>

              {selectedFile && !isProcessing && (
                <button
                  onClick={handleUploadAndProcess}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition shadow-md shadow-emerald-500/20"
                >
                  <ArrowRight size={16} />
                  Process & Parse
                </button>
              )}
            </div>

            {/* Selected File Card */}
            {selectedFile && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 w-full max-w-lg p-3.5 bg-gray-50 dark:bg-gray-700/60 rounded-xl border border-gray-200 dark:border-gray-600 flex items-center justify-between text-left"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300">
                    <FileText size={20} />
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {(selectedFile.size / 1024).toFixed(1)} KB • {selectedFile.type || 'Document'}
                    </p>
                  </div>
                </div>

                {!isProcessing && (
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </motion.div>
            )}

            {/* Processing Progress Visualizer */}
            <AnimatePresence>
              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6 w-full max-w-lg text-left"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                    <span className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
                      <RefreshCw size={14} className="animate-spin" />
                      {PROCESSING_STEPS[currentStepIndex]?.label}...
                    </span>
                    <span>{uploadProgress}%</span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-gray-200 dark:bg-gray-700 h-2.5 rounded-full overflow-hidden">
                    <motion.div
                      className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>

                  {/* Step Indicators */}
                  <div className="mt-3 grid grid-cols-5 gap-1.5 text-[10px] text-center text-gray-400">
                    {PROCESSING_STEPS.map((step, idx) => (
                      <div
                        key={step.id}
                        className={`truncate px-1 py-0.5 rounded ${
                          idx < currentStepIndex
                            ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                            : idx === currentStepIndex
                            ? 'text-blue-600 dark:text-blue-400 font-bold bg-blue-50 dark:bg-blue-950/40'
                            : 'text-gray-400'
                        }`}
                      >
                        {step.label.split(' ')[0]}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Uploaded Resumes Library */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FileCheck2 size={18} className="text-blue-600" />
                Uploaded Versions ({resumes.length})
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                Max 5MB
              </span>
            </div>

            {loading ? (
              <div className="space-y-3 py-4">
                {[1, 2].map((n) => (
                  <div key={n} className="h-16 bg-gray-100 dark:bg-gray-700/50 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : resumes.length === 0 ? (
              <div className="py-10 text-center text-gray-400 text-sm">
                <FileText size={36} className="mx-auto mb-2 opacity-40" />
                <p>No resumes uploaded yet.</p>
                <p className="text-xs mt-1">Upload your first resume to inspect extracted sections.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {resumes.map((r) => {
                  const isCurrent = r.id === activeResumeId;
                  return (
                    <div
                      key={r.id}
                      onClick={() => setActiveResumeId(r.id)}
                      className={`cursor-pointer p-3 rounded-xl border text-left transition flex items-center justify-between ${
                        isCurrent
                          ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <FileText
                          size={18}
                          className={isCurrent ? 'text-blue-600' : 'text-gray-400'}
                        />
                        <div className="overflow-hidden">
                          <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                            {r.original_name || r.file_name}
                          </p>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            {new Date(r.created_at).toLocaleDateString()} •{' '}
                            {(r.file_size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                          String(r.status || '').toUpperCase() === 'PARSED'
                            ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-500 flex-shrink-0" />
            <span>Files are encrypted at rest with sanitized UUID isolation.</span>
          </div>
        </div>
      </div>

      {/* Main Extracted Information Section */}
      {activeResume ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
          {/* Resume Header & Meta */}
          <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <FileText size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {analysis?.name || activeResume.original_name || 'Extracted Resume'}
                  </h2>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-semibold uppercase tracking-wider">
                    {activeResume.status || 'PARSED'}
                  </span>
                  {analysis?.overall_score !== undefined && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-bold flex items-center gap-1 shadow-xs">
                      <Sparkles size={12} className="text-blue-600 dark:text-blue-400" />
                      Score: {analysis.overall_score}/100
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-y-1 gap-x-4 mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {analysis?.email && (
                    <span className="flex items-center gap-1">
                      <Mail size={13} className="text-gray-400" />
                      {analysis.email}
                    </span>
                  )}
                  {analysis?.phone && (
                    <span className="flex items-center gap-1">
                      <Phone size={13} className="text-gray-400" />
                      {analysis.phone}
                    </span>
                  )}
                  <span>
                    Uploaded on {new Date(activeResume.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {activeResume.file_url && (
                <a
                  href={`http://localhost:5000${activeResume.file_url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                >
                  <Download size={14} />
                  Download Original
                </a>
              )}
              <button
                onClick={copyRawText}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
              >
                {copiedRawText ? (
                  <>
                    <Check size={14} className="text-emerald-500" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    Copy Raw Text
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-gray-100 dark:border-gray-700 px-6 gap-6 text-sm overflow-x-auto">
            {[
              {
                id: 'ai_score',
                label: analysis?.overall_score ? `AI Score (${analysis.overall_score}/100)` : 'AI Score & Analysis',
                icon: Sparkles,
              },
              { id: 'overview', label: 'Overview & Contacts', icon: Layers },
              {
                id: 'skills',
                label: `Technical Skills (${analysis?.skills?.length || 0})`,
                icon: Code2,
              },
              {
                id: 'experience',
                label: `Experience (${analysis?.experience?.length || 0})`,
                icon: Briefcase,
              },
              {
                id: 'education',
                label: `Education (${analysis?.education?.length || 0})`,
                icon: GraduationCap,
              },
              {
                id: 'projects',
                label: `Projects (${analysis?.projects?.length || 0})`,
                icon: Award,
              },
              { id: 'raw', label: 'Raw Extracted Text', icon: Eye },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-3.5 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap transition ${
                    isActive
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content Panels */}
          <div className="p-6">
            {/* 0. AI Score & Multi-Dimensional Analyzer */}
            {activeTab === 'ai_score' && (
              <ResumeScoreDashboard
                resume={activeResume}
                onAnalysisUpdated={handleAnalysisUpdated}
              />
            )}

            {/* 1. Overview & Contacts */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Metric Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/40">
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-semibold uppercase">
                      Skills Extracted
                    </p>
                    <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
                      {analysis?.skills?.length || 0}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40">
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold uppercase">
                      Experience Items
                    </p>
                    <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
                      {analysis?.experience?.length || 0}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40">
                    <p className="text-xs text-purple-600 dark:text-purple-400 font-semibold uppercase">
                      Key Projects
                    </p>
                    <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
                      {analysis?.projects?.length || 0}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40">
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold uppercase">
                      Education & Honors
                    </p>
                    <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
                      {(analysis?.education?.length || 0) +
                        (analysis?.certifications?.length || 0)}
                    </p>
                  </div>
                </div>

                {/* Candidate Contact & Web Presence */}
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-5 bg-white dark:bg-gray-800">
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-3">
                    Contact & Online Profiles
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2.5 text-gray-600 dark:text-gray-300">
                      <Mail size={16} className="text-blue-500" />
                      <span>{analysis?.email || 'No email identified'}</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-gray-600 dark:text-gray-300">
                      <Phone size={16} className="text-emerald-500" />
                      <span>{analysis?.phone || 'No phone identified'}</span>
                    </div>
                  </div>

                  {/* Portfolio & Links */}
                  {analysis?.links && analysis.links.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                      <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
                        Detected Links & Portfolio:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {analysis.links.map((link, idx) => (
                          <a
                            key={idx}
                            href={link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 hover:underline border border-blue-200 dark:border-blue-900"
                          >
                            <Globe size={13} />
                            {link.replace(/^https?:\/\//, '')}
                            <ExternalLink size={11} />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Skills Preview */}
                {analysis?.skills && analysis.skills.length > 0 && (
                  <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-5 bg-white dark:bg-gray-800">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                        Skills Snapshot ({analysis.skills.length})
                      </h4>
                      <button
                        onClick={() => setActiveTab('skills')}
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        View Full Skills Tab →
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {analysis.skills.slice(0, 15).map((skill, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                      {analysis.skills.length > 15 && (
                        <span className="px-2 py-1 text-xs text-gray-400">
                          +{analysis.skills.length - 15} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. Skills Tab */}
            {activeTab === 'skills' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-gray-900 dark:text-white">
                      Detected Technical Competencies
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Cross-referenced against CareerPilot canonical skills taxonomy
                    </p>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-semibold">
                    {analysis?.skills?.length || 0} Skills Detected
                  </span>
                </div>

                {analysis?.skills && analysis.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2.5 pt-2">
                    {analysis.skills.map((skill, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.02 }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-700/80 border border-blue-200 dark:border-gray-600 text-gray-800 dark:text-gray-100 text-xs font-semibold shadow-xs"
                      >
                        <Code2 size={13} className="text-blue-600 dark:text-blue-400" />
                        {skill}
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-gray-400 text-sm">
                    No specific skills matched in this document.
                  </div>
                )}
              </div>
            )}

            {/* 3. Experience Tab */}
            {activeTab === 'experience' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Professional Experience Entities
                </h3>
                {analysis?.experience && analysis.experience.length > 0 ? (
                  <div className="space-y-3">
                    {analysis.experience.map((item, index) => (
                      <div
                        key={index}
                        className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-700/30 text-sm text-gray-800 dark:text-gray-200 flex items-start gap-3"
                      >
                        <div className="mt-0.5 p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex-shrink-0">
                          <Briefcase size={16} />
                        </div>
                        <p className="leading-relaxed">{item}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-gray-400 text-sm">
                    No professional experience lines were parsed.
                  </div>
                )}
              </div>
            )}

            {/* 4. Education Tab */}
            {activeTab === 'education' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Academic Credentials & Courses
                </h3>
                {analysis?.education && analysis.education.length > 0 ? (
                  <div className="space-y-3">
                    {analysis.education.map((item, index) => (
                      <div
                        key={index}
                        className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-700/30 text-sm text-gray-800 dark:text-gray-200 flex items-start gap-3"
                      >
                        <div className="mt-0.5 p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex-shrink-0">
                          <GraduationCap size={16} />
                        </div>
                        <p className="leading-relaxed">{item}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-gray-400 text-sm">
                    No education credentials parsed.
                  </div>
                )}
              </div>
            )}

            {/* 5. Projects & Certifications Tab */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white mb-3">
                    Key Projects
                  </h3>
                  {analysis?.projects && analysis.projects.length > 0 ? (
                    <div className="space-y-3">
                      {analysis.projects.map((proj, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-700/30 text-sm text-gray-800 dark:text-gray-200 flex items-start gap-3"
                        >
                          <div className="mt-0.5 p-1.5 rounded-lg bg-purple-100 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex-shrink-0">
                            <Award size={16} />
                          </div>
                          <p className="leading-relaxed">{proj}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400">No project lines detected.</p>
                  )}
                </div>

                {analysis?.certifications && analysis.certifications.length > 0 && (
                  <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white mb-3">
                      Certifications & Credentials
                    </h3>
                    <div className="space-y-2">
                      {analysis.certifications.map((cert, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-700 dark:text-gray-300"
                        >
                          {cert}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {analysis?.achievements && analysis.achievements.length > 0 && (
                  <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white mb-3">
                      Honors & Awards
                    </h3>
                    <div className="space-y-2">
                      {analysis.achievements.map((ach, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 text-xs font-medium text-amber-900 dark:text-amber-200"
                        >
                          {ach}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 6. Raw Extracted Text */}
            {activeTab === 'raw' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Raw UTF-8 text string extracted from the document file
                  </span>
                  <button
                    onClick={copyRawText}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition"
                  >
                    {copiedRawText ? (
                      <>
                        <Check size={13} className="text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        Copy All Text
                      </>
                    )}
                  </button>
                </div>
                <div className="p-4 rounded-xl bg-gray-900 text-gray-100 text-xs font-mono whitespace-pre-wrap max-h-96 overflow-y-auto leading-relaxed border border-gray-800">
                  {activeResume.raw_text || 'No raw text available.'}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : !loading && resumes.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
          <UploadCloud size={48} className="mx-auto text-blue-500 mb-3 opacity-60" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Upload your resume above to get started
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mt-1">
            Once uploaded, our parsing engine will break down your resume into structured sections,
            extract skills, and make your career profile instantly navigable.
          </p>
        </div>
      ) : null}
    </div>
  );
}
