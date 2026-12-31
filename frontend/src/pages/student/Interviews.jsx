import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  Brain,
  Sparkles,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Award,
  ChevronRight,
  BarChart3,
  HelpCircle,
  Send,
  Zap,
  Target,
  FileText,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Code2,
  Cpu,
  Layers,
  MessageSquare,
  Users,
  Download,
  Printer,
} from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { interviewService } from '../../services/interviewService';
import { useWebSocket } from '../../context/WebSocketContext';
import { useVoiceInterview } from '../../hooks/useVoiceInterview';
import { InterviewerAudioBadge } from '../../components/interview/InterviewerAudioBadge';
import { VoiceControls } from '../../components/interview/VoiceControls';
import { runJavaScriptInSandbox } from '../../utils/codeSandbox';

const INTERVIEW_TYPE_DETAILS = [
  {
    type: 'Technical',
    title: 'Technical Deep-Dive',
    icon: Cpu,
    color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-400',
    description: 'Role-specific engineering fundamentals, architecture, databases, concurrency, and APIs.',
    focus: 'Technical Accuracy & Problem Solving',
  },
  {
    type: 'System Design',
    title: 'System Design & Scalability',
    icon: Layers,
    color: 'from-purple-500/20 to-indigo-500/20 border-purple-500/30 text-purple-400',
    description: 'Distributed systems, caching, partitioning, CAP theorem, and high-throughput reliability.',
    focus: 'Scalability & Architectural Trade-offs',
  },
  {
    type: 'DSA',
    title: 'Data Structures & Algorithms',
    icon: Code2,
    color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-400',
    description: 'Optimal complexity, two-pointers, graphs, DP, trees, and algorithmic edge cases.',
    focus: 'Time/Space Complexity & Correctness',
  },
  {
    type: 'Behavioral',
    title: 'Behavioral & Leadership',
    icon: Users,
    color: 'from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-400',
    description: 'STAR stories, conflict resolution, technical disagreements, and production incident response.',
    focus: 'Communication & Emotional Intelligence',
  },
  {
    type: 'Project',
    title: 'Project Architecture Defense',
    icon: Target,
    color: 'from-rose-500/20 to-pink-500/20 border-rose-500/30 text-rose-400',
    description: 'Deep dive into your portfolio projects, key trade-offs, bottlenecks, and scaling choices.',
    focus: 'Hands-on Execution & Design Rationale',
  },
  {
    type: 'HR',
    title: 'Culture & Motivation',
    icon: MessageSquare,
    color: 'from-indigo-500/20 to-blue-500/20 border-indigo-500/30 text-indigo-400',
    description: 'Career trajectory, 3-year vision, work style, engineering culture, and adaptability.',
    focus: 'Cultural Alignment & Career Trajectory',
  },
];

const ROLES_LIST = [
  'Machine Learning Engineer',
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Data Scientist',
  'DevOps Engineer',
  'Full Stack Engineer',
];

const RUBRIC_NAMES = {
  technical_accuracy: 'Technical Accuracy',
  communication: 'Communication',
  completeness: 'Completeness',
  clarity: 'Clarity',
  relevance: 'Relevance',
  problem_solving: 'Problem Solving',
  confidence: 'Confidence',
};

export default function Interviews() {
  const { connected: wsConnected, send, subscribe } = useWebSocket();

  // Navigation & View Mode: 'SETUP' | 'ARENA' | 'REPORT' | 'HISTORY'
  const [viewMode, setViewMode] = useState('SETUP');
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Configuration State for Starting Interview
  const [config, setConfig] = useState({
    role_title: 'Software Engineer',
    experience_level: 'Intermediate',
    interview_type: 'Technical',
    total_questions: 5,
  });

  // Active Session State (Arena)
  const [activeSession, setActiveSession] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [submittingAnswer, setSubmittingAnswer] = useState(false);
  const [lastEvaluation, setLastEvaluation] = useState(null);
  const [showEvaluationModal, setShowEvaluationModal] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [codeLanguage, setCodeLanguage] = useState('JavaScript');
  const [codeDraft, setCodeDraft] = useState('');
  const [reviewingCode, setReviewingCode] = useState(false);
  const [codeReviewResult, setCodeReviewResult] = useState(null);
  const [runningSandbox, setRunningSandbox] = useState(false);
  const [sandboxResult, setSandboxResult] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Final Report State
  const [finalReport, setFinalReport] = useState(null);

  // History & Analytics State
  const [historyData, setHistoryData] = useState({
    interviews: [],
    analytics: {
      total_interviews: 0,
      completed_interviews: 0,
      average_score: 0,
      highest_score: 0,
      type_distribution: {},
      dimension_averages: {},
    },
  });

  const timerRef = useRef(null);

  // Voice Interview Engine (Speech-to-Text & Text-to-Speech)
  const voice = useVoiceInterview({
    onTranscriptChange: (newChunk) => {
      setStudentAnswer((prev) => {
        const updated = prev ? `${prev.trim()} ${newChunk}` : newChunk;
        try {
          send('interview:answer_stream', { text: updated, isFinal: false });
        } catch {}
        return updated;
      });
    },
    onSpeechChunk: (chunk, isFinal) => {
      try {
        send('interview:answer_stream', { text: chunk, isFinal });
      } catch {}
    },
    initialAutoRead: false,
  });

  const speakQuestionRef = useRef(voice.speakText);
  useEffect(() => {
    speakQuestionRef.current = voice.speakText;
  }, [voice.speakText]);

  // Auto-speak new question if candidate enabled auto-read
  useEffect(() => {
    if (viewMode === 'ARENA' && currentQuestion?.question && voice.autoReadQuestions) {
      speakQuestionRef.current?.(currentQuestion.question);
    }
  }, [currentQuestion?.question_index, currentQuestion?.question, viewMode, voice.autoReadQuestions]);

  // Load history on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setHistoryLoading(true);
        const data = await interviewService.getInterviewHistory();
        if (active) setHistoryData(data);
      } catch (err) {
        console.error('Failed to load interview history:', err);
      } finally {
        if (active) setHistoryLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Timer effect during Arena mode
  useEffect(() => {
    if (viewMode === 'ARENA' && !showEvaluationModal) {
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [viewMode, showEvaluationModal]);

  const loadHistory = async () => {
    try {
      setHistoryLoading(true);
      const data = await interviewService.getInterviewHistory();
      setHistoryData(data);
    } catch (err) {
      console.error('Failed to load interview history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const formatTimer = (totalSeconds) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (activeSession?.interview_id && viewMode === 'ARENA') {
      send('interview:join', { interviewId: activeSession.interview_id });
      const unsub = subscribe('interview:ai_evaluation', (evalData) => {
        setLiveStreamFeedback(evalData);
      });
      return () => {
        unsub();
      };
    }
  }, [activeSession?.interview_id, viewMode, send, subscribe]);

  // 1. Handle Start Interview
  const handleStartInterview = async () => {
    try {
      setLoading(true);
      const session = await interviewService.startInterview(config);
      setActiveSession(session);
      setCurrentQuestion(session.current_question);
      setStudentAnswer('');
      setCodeDraft('');
      setCodeReviewResult(null);
      setSandboxResult(null);
      setScratchpadOpen(false);
      setTimerSeconds(0);
      setLastEvaluation(null);
      setShowEvaluationModal(false);
      setViewMode('ARENA');
      toast.success('Interview session initiated! Best of luck.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start interview session');
    } finally {
      setLoading(false);
    }
  };

  // 2. Handle Submit Answer
  const handleSubmitAnswer = async () => {
    if (!studentAnswer.trim()) {
      toast.error('Please type or dictate your response before submitting.');
      return;
    }

    voice.stopListening();
    voice.stopSpeaking();

    try {
      setSubmittingAnswer(true);
      try {
        send('interview:answer_stream', { text: studentAnswer, isFinal: true });
      } catch {}
      const res = await interviewService.submitAnswer(activeSession.interview_id, {
        question_index: currentQuestion.question_index,
        answer: studentAnswer,
        duration_seconds: timerSeconds,
      });

      setLastEvaluation(res.evaluation);
      setShowEvaluationModal(true);

      if (res.is_completed) {
        setFinalReport(res.final_report);
      } else {
        // Prepare next question for when modal is closed
        setCurrentQuestion(res.next_question);
        setActiveSession((prev) => ({
          ...prev,
          current_question_index: res.current_question_index,
        }));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to evaluate answer');
    } finally {
      setSubmittingAnswer(false);
    }
  };

  const handleRunSandbox = async () => {
    if (codeLanguage !== 'JavaScript') {
      toast.error('Local browser execution supports JavaScript; use AI Code Review for other languages.');
      return;
    }
    setRunningSandbox(true);
    try {
      const result = await runJavaScriptInSandbox(codeDraft);
      setSandboxResult(result);
      if (result.ok) {
        toast.success(`Executed in ${result.durationMs}ms`);
      } else {
        toast.error(result.error || 'Sandbox execution failed');
      }
    } finally {
      setRunningSandbox(false);
    }
  };

  const handleRunCodeReview = async () => {
    if (!activeSession?.interview_id || codeDraft.trim().length < 10) {
      toast.error('Write at least 10 characters of code to review.');
      return;
    }
    try {
      setReviewingCode(true);
      const res = await interviewService.reviewCode(activeSession.interview_id, {
        question: currentQuestion?.question || '',
        code: codeDraft,
        language: codeLanguage,
      });
      setCodeReviewResult(res);
      toast.success(
        `Code review complete (${res?.engine === 'gemini' ? 'Gemini AI' : 'Static Analyzer'})!`
      );
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not review code snippet');
    } finally {
      setReviewingCode(false);
    }
  };

  const handleAppendCodeToAnswer = () => {
    if (!codeDraft.trim()) return;
    const block = `\n\n\`\`\`${codeLanguage.toLowerCase()}\n${codeDraft.trim()}\n\`\`\``;
    setStudentAnswer((prev) => `${prev.trim()}${block}`.trim());
    toast.success(`Attached ${codeLanguage} solution to your answer!`);
  };

  const handleExportInterviewMarkdown = () => {
    if (!finalReport) return;
    const lines = [
      `# CareerPilot AI — Mock Interview Report`,
      `- **Role:** ${finalReport.role_title}`,
      `- **Round Type:** ${finalReport.interview_type}`,
      `- **Overall Score:** ${finalReport.overall_score}/100 (${finalReport.performance_level || 'Evaluated'})`,
      `- **Generated:** ${new Date().toLocaleString()}`,
      ``,
      `## 7-Dimension Scores`,
      ...Object.entries(finalReport.dimension_scores || {}).map(
        ([k, v]) => `- **${RUBRIC_NAMES[k] || k}:** ${v}%`
      ),
      ``,
      `## Strengths`,
      ...(finalReport.strengths || []).map((s) => `- ${s}`),
      ``,
      `## Areas for Growth`,
      ...(finalReport.weaknesses || []).map((w) => `- ${w}`),
      ``,
      `## Actionable Coaching Recommendations`,
      ...(finalReport.recommendations || []).map((r, i) => `${i + 1}. ${r}`),
      ``,
      `## Question-by-Question Transcript`,
      ...(finalReport.qa_breakdown || []).flatMap((qa, idx) => [
        `### Q${idx + 1} (${qa.question_type || 'General'}) — Score: ${qa.evaluation?.score || 0}%`,
        `**Prompt:** ${qa.question}`,
        ``,
        `**Your Answer:**`,
        qa.student_answer || '_No response recorded._',
        qa.evaluation?.actionable_feedback
          ? `\n**Coaching Tip:** ${qa.evaluation.actionable_feedback}`
          : '',
        ``,
      ]),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = (finalReport.role_title || 'interview').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.download = `careerpilot-interview-${slug}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Interview transcript & scorecard downloaded (.md)!');
  };

  // 3. Advance from Evaluation Modal
  const handleAdvanceFromModal = () => {
    voice.stopSpeaking();
    setShowEvaluationModal(false);
    setStudentAnswer('');
    setCodeDraft('');
    setCodeReviewResult(null);
    setSandboxResult(null);
    setTimerSeconds(0);
    setShowHints(false);

    if (finalReport) {
      setViewMode('REPORT');
      loadHistory();
    }
  };

  // 4. End Session Early
  const handleEndEarly = () => {
    if (!activeSession) return;
    setConfirmDialog({
      title: 'Conclude Interview Session',
      message: 'Are you sure you want to conclude this interview session now? A partial report will be generated.',
      confirmLabel: 'Conclude & Score',
      variant: 'warning',
      onConfirm: async () => {
        setConfirmDialog(null);
        voice.stopListening();
        voice.stopSpeaking();
        try {
          setLoading(true);
          const report = await interviewService.completeInterview(activeSession.interview_id);
          setFinalReport(report);
          setViewMode('REPORT');
          loadHistory();
          toast.success('Interview concluded.');
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to complete interview');
        } finally {
          setLoading(false);
        }
      },
    });
  };

  // 5. Review Past Report
  const handleReviewPastSession = async (interviewId) => {
    try {
      setLoading(true);
      const fullSession = await interviewService.getInterviewById(interviewId);
      // Format as report
      const rep = {
        interview_id: fullSession.id,
        role_title: fullSession.role_title,
        experience_level: fullSession.experience_level,
        interview_type: fullSession.interview_type,
        total_questions: fullSession.total_questions,
        overall_score: fullSession.overall_score || 0,
        performance_level: fullSession.evaluation_summary?.performance_level || 'Evaluated',
        dimension_scores: fullSession.evaluation_summary?.dimension_scores || {},
        strengths: fullSession.evaluation_summary?.strengths || [],
        weaknesses: fullSession.evaluation_summary?.weaknesses || [],
        recommendations: fullSession.evaluation_summary?.recommendations || [],
        questions_to_practice: fullSession.evaluation_summary?.questions_to_practice || [],
        qa_breakdown: fullSession.questions.map((q) => ({
          question_index: q.question_index,
          question: q.question,
          question_type: q.question_type,
          student_answer: q.student_answer,
          duration_seconds: q.duration_seconds,
          evaluation: q.evaluation,
        })),
      };
      setFinalReport(rep);
      setViewMode('REPORT');
    } catch {
      toast.error('Failed to load past interview report');
    } finally {
      setLoading(false);
    }
  };

  // 6. Delete Session
  const handleDeleteSession = (interviewId, e) => {
    e.stopPropagation();
    setConfirmDialog({
      title: 'Delete Interview Record',
      message: 'Delete this interview session and history record? This cannot be undone.',
      confirmLabel: 'Delete Record',
      onConfirm: async () => {
        setConfirmDialog(null);
        try {
          await interviewService.deleteInterview(interviewId);
          toast.success('Interview session deleted');
          loadHistory();
        } catch {
          toast.error('Failed to delete interview session');
        }
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Top Header & View Mode Switcher */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/20 text-white">
                <Mic className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                  AI Mock Interview System
                  
                </h1>
                <p className="text-sm text-slate-400">
                  Adaptive AI interviews with instant 7-dimension rubric feedback and final analytics.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('SETUP')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'SETUP'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <Play className="w-4 h-4 inline-block mr-1.5" />
              New Interview
            </button>
            <button
              onClick={() => {
                loadHistory();
                setViewMode('HISTORY');
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'HISTORY'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
              }`}
            >
              <BarChart3 className="w-4 h-4 inline-block mr-1.5" />
              Past Interviews ({historyData.analytics?.total_interviews || 0})
            </button>
          </div>
        </header>

        {/* =========================================================================
            VIEW 1: SETUP WIZARD
        ========================================================================== */}
        {viewMode === 'SETUP' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Quick Stats Banner if student has prior interviews */}
            {historyData.analytics?.completed_interviews > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4">
                  <div className="text-xs text-slate-400 font-medium">Completed Sessions</div>
                  <div className="text-2xl font-bold text-white mt-1">
                    {historyData.analytics.completed_interviews}
                  </div>
                </div>
                <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4">
                  <div className="text-xs text-slate-400 font-medium">Average Score</div>
                  <div className="text-2xl font-bold text-indigo-400 mt-1">
                    {historyData.analytics.average_score}%
                  </div>
                </div>
                <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4">
                  <div className="text-xs text-slate-400 font-medium">Personal Best</div>
                  <div className="text-2xl font-bold text-emerald-400 mt-1">
                    {historyData.analytics.highest_score}%
                  </div>
                </div>
                <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-400 font-medium">History Log</div>
                    <div className="text-sm font-semibold text-slate-200 mt-1">View Analytics</div>
                  </div>
                  <button
                    onClick={() => setViewMode('HISTORY')}
                    className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-indigo-300"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}

            <div className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-6 md:p-8 space-y-8">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Brain className="w-5 h-5 text-indigo-400" />
                  Configure Your Mock Interview
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Customize the role, seniority, and interview format. The AI engine dynamically adapts questions using your profile and skills.
                </p>
              </div>

              {/* 1. Select Role */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-indigo-400" />
                  Target Engineering Role
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {ROLES_LIST.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setConfig({ ...config, role_title: role })}
                      className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium border text-left transition-all ${
                        config.role_title === role
                          ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-sm shadow-indigo-500/20'
                          : 'bg-slate-900/60 border-slate-700/80 hover:border-slate-600 text-slate-300'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Select Experience Level */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-indigo-400" />
                  Experience Level
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setConfig({ ...config, experience_level: lvl })}
                      className={`py-3 px-4 rounded-xl text-center text-sm font-semibold border transition-all ${
                        config.experience_level === lvl
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                          : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Select Interview Type (6 Types) */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  Interview Format
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {INTERVIEW_TYPE_DETAILS.map((t) => {
                    const Icon = t.icon;
                    const isSelected = config.interview_type === t.type;
                    return (
                      <div
                        key={t.type}
                        onClick={() => setConfig({ ...config, interview_type: t.type })}
                        className={`cursor-pointer p-4 rounded-xl border transition-all duration-200 relative ${
                          isSelected
                            ? `bg-slate-850 border-indigo-500 ring-2 ring-indigo-500/30 ${t.color}`
                            : 'bg-slate-900/50 border-slate-700/80 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className={`p-2 rounded-lg bg-slate-800 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`}>
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-white">{t.title}</h3>
                              <span className="text-[11px] font-medium text-slate-400">{t.focus}</span>
                            </div>
                          </div>
                          {isSelected && (
                            <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-2.5 line-clamp-2">{t.description}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. Question Count */}
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-400" />
                  Question Count
                </label>
                <div className="flex items-center gap-3">
                  {[3, 5, 7].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setConfig({ ...config, total_questions: num })}
                      className={`px-5 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                        config.total_questions === num
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                          : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {num} Questions (~{num * 3} mins)
                    </button>
                  ))}
                </div>
              </div>

              {/* Voice Feature Announcement Banner */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/60 to-purple-950/40 border border-indigo-500/30 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-indigo-500/20 text-indigo-400">
                    <Mic className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                      Voice Interview Mode Ready
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        Speech-to-Text & AI Voice
                      </span>
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Practice real verbal interviews hands-free. Listen to the AI interviewer read questions aloud and dictate your answers with live waveform visualizers.
                    </p>
                  </div>
                </div>
              </div>

              {/* Start Button */}
              <div className="pt-4 border-t border-slate-700/80 flex items-center justify-between">
                <div className="text-xs text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Evaluated across 7 rubric dimensions in real time
                </div>

                <button
                  onClick={handleStartInterview}
                  disabled={loading}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-semibold shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition-all disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Generating Questions...
                    </>
                  ) : (
                    <>
                      Begin Interview
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* =========================================================================
            VIEW 2: LIVE INTERVIEW ARENA
        ========================================================================== */}
        {viewMode === 'ARENA' && activeSession && currentQuestion && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6"
          >
            {/* Arena Top Status Bar */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 px-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs uppercase tracking-wider font-bold text-emerald-400">
                    {wsConnected ? 'Live Real-Time Stream' : 'Live Session'}
                  </span>
                </div>
                <div className="h-4 w-px bg-slate-700" />
                <span className="text-xs text-slate-300 font-medium">
                  {activeSession.role_title} • {activeSession.interview_type} ({activeSession.experience_level})
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-700 text-slate-200 font-mono text-sm">
                  <Clock className="w-4 h-4 text-indigo-400" />
                  {formatTimer(timerSeconds)}
                </div>

                <button
                  onClick={handleEndEarly}
                  className="text-xs text-rose-400 hover:text-rose-300 font-medium px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 transition-all"
                >
                  End Session Early
                </button>
              </div>
            </div>

            {/* Main Question & Answer Arena */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 md:p-8 space-y-6 shadow-xl">
              {/* Question Header & Progress Bar */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                    Question {currentQuestion.question_index + 1} of {activeSession.total_questions}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {Math.round(((currentQuestion.question_index) / activeSession.total_questions) * 100)}% Complete
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
                    style={{
                      width: `${((currentQuestion.question_index + 1) / activeSession.total_questions) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Big Question Prompt */}
              <div className="bg-slate-900/70 border border-slate-700/70 rounded-xl p-5 md:p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {currentQuestion.question_type} Prompt
                    </span>
                    <InterviewerAudioBadge
                      isSpeaking={voice.isSpeaking}
                      ttsSupported={voice.ttsSupported}
                      onSpeak={voice.speakText}
                      onStop={voice.stopSpeaking}
                      questionText={currentQuestion.question}
                      voices={voice.voices}
                      selectedVoiceURI={voice.selectedVoiceURI}
                      onSelectVoice={voice.setSelectedVoiceURI}
                      speechRate={voice.speechRate}
                      onChangeRate={voice.setSpeechRate}
                      autoRead={voice.autoReadQuestions}
                      onToggleAutoRead={voice.setAutoReadQuestions}
                    />
                  </div>
                  {currentQuestion.hints && currentQuestion.hints.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowHints(!showHints)}
                      className="text-xs text-slate-400 hover:text-indigo-300 flex items-center gap-1"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {showHints ? 'Hide Hints' : 'View Concept Hints'}
                    </button>
                  )}
                </div>

                {currentQuestion.adaptive_follow_up && (
                  <div className="mb-3 rounded-xl border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-2.5 text-xs text-indigo-200 flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-indigo-300">AI Follow-up: </span>
                      <span>{currentQuestion.adaptive_follow_up}</span>
                    </div>
                  </div>
                )}

                <h2 className="text-lg md:text-xl font-bold text-white leading-relaxed">
                  {currentQuestion.question}
                </h2>

                {/* Concept Guidance / Hints Accordion */}
                <AnimatePresence>
                  {showHints && currentQuestion.hints && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="pt-2 border-t border-slate-800 text-xs text-slate-400"
                    >
                      <span className="font-semibold text-indigo-400">Recommended focus areas: </span>
                      {currentQuestion.hints.join(' • ')}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Answer Input Textarea & Voice Controls */}
              <div className="space-y-3">
                <VoiceControls
                  isListening={voice.isListening}
                  sttSupported={voice.sttSupported}
                  micPermissionDenied={voice.micPermissionDenied}
                  audioLevel={voice.audioLevel}
                  interimTranscript={voice.interimTranscript}
                  onToggleListening={voice.toggleListening}
                  onClearAnswer={() => {
                    setStudentAnswer('');
                    try {
                      send('interview:answer_stream', { text: '', isFinal: false });
                    } catch {}
                  }}
                  hasAnswerText={!!studentAnswer.trim()}
                />

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <label className="font-semibold text-slate-300 flex items-center gap-1.5">
                    <Send className="w-3.5 h-3.5 text-indigo-400" />
                    Your Response
                  </label>
                  <span>
                    {studentAnswer.trim().split(/\s+/).filter(Boolean).length} words • {studentAnswer.length} characters
                  </span>
                </div>

                <textarea
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  placeholder="Articulate your approach clearly. Walk through your thought process, architecture, trade-offs, and how you would test or monitor it in production..."
                  rows={8}
                  className="w-full bg-slate-900 border border-slate-700/80 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-y"
                />

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>💡 Tip: Aim for 80-200 words covering context, mechanisms, and metrics.</span>
                  <button
                    type="button"
                    onClick={() => setScratchpadOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-indigo-300 font-semibold transition cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>{scratchpadOpen ? 'Hide Code Scratchpad' : 'Open Code Scratchpad'}</span>
                  </button>
                </div>

                {scratchpadOpen && (
                  <div className="rounded-2xl border border-indigo-500/30 bg-slate-950/90 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Code2 className="w-4 h-4 text-indigo-400" />
                        <span className="text-xs font-bold text-white">Algorithm / SQL Code Scratchpad</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {['JavaScript', 'Python', 'SQL', 'TypeScript', 'Java'].map((lang) => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setCodeLanguage(lang)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                              codeLanguage === lang
                                ? 'bg-indigo-600 text-white border-indigo-500'
                                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                            }`}
                          >
                            {lang}
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      rows={7}
                      value={codeDraft}
                      onChange={(e) => setCodeDraft(e.target.value)}
                      spellCheck={false}
                      placeholder={`// Write your ${codeLanguage} solution or SQL query here...\nfunction solve(input) {\n  \n}`}
                      className="w-full rounded-xl border border-slate-800 bg-slate-900 p-3 font-mono text-xs text-emerald-300 placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-y"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={handleAppendCodeToAnswer}
                        disabled={!codeDraft.trim()}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer disabled:opacity-40"
                      >
                        Append Code to Answer
                      </button>
                      <div className="flex items-center gap-2">
                        {codeLanguage === 'JavaScript' && (
                          <button
                            type="button"
                            onClick={handleRunSandbox}
                            disabled={runningSandbox || !codeDraft.trim()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition cursor-pointer disabled:opacity-40"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>{runningSandbox ? 'Running...' : 'Run JS Sandbox'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleRunCodeReview}
                          disabled={reviewingCode || codeDraft.trim().length < 10}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition cursor-pointer disabled:opacity-40"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{reviewingCode ? 'Analyzing Complexity...' : 'AI Code Review'}</span>
                        </button>
                      </div>
                    </div>

                    {sandboxResult && (
                      <div
                        className={`rounded-xl border p-3.5 space-y-1.5 text-xs font-mono ${
                          sandboxResult.ok
                            ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200'
                            : 'border-rose-500/30 bg-rose-950/30 text-rose-200'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-sans font-bold">
                          <span>{sandboxResult.ok ? 'Sandbox Console Output' : 'Sandbox Runtime Error'}</span>
                          <span className="opacity-75">{sandboxResult.durationMs}ms</span>
                        </div>
                        {sandboxResult.logs?.length > 0 ? (
                          <pre className="whitespace-pre-wrap break-words text-[11px] leading-relaxed">
                            {sandboxResult.logs.join('\n')}
                          </pre>
                        ) : (
                          sandboxResult.ok && <p className="text-[11px] opacity-75">No console output returned.</p>
                        )}
                        {sandboxResult.error && (
                          <p className="text-[11px] text-rose-300">{sandboxResult.error}</p>
                        )}
                      </div>
                    )}

                    {codeReviewResult && (
                      <div className="rounded-xl border border-slate-800 bg-slate-900/90 p-3.5 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-indigo-300">
                            Code Quality: {codeReviewResult.score}/100 ({codeReviewResult.language})
                          </span>
                          <span className="text-[11px] font-mono text-emerald-400">
                            Time: {codeReviewResult.time_complexity} • Space: {codeReviewResult.space_complexity}
                          </span>
                        </div>
                        <p className="text-slate-300 leading-relaxed">{codeReviewResult.summary}</p>
                        {codeReviewResult.improvements?.length > 0 && (
                          <ul className="list-disc pl-4 text-slate-400 space-y-0.5">
                            {codeReviewResult.improvements.map((tip, i) => (
                              <li key={i}>{tip}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700/80">
                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  disabled={submittingAnswer || !studentAnswer.trim()}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white font-semibold shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition-all disabled:opacity-50"
                >
                  {submittingAnswer ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Evaluating Answer...
                    </>
                  ) : (
                    <>
                      Submit Answer
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Instant Evaluation Modal / Drawer */}
            <AnimatePresence>
              {showEvaluationModal && lastEvaluation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 15 }}
                    className="bg-slate-850 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 md:p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
                            <Zap className="w-5 h-5" />
                          </span>
                          <h3 className="text-xl font-bold text-white">Question Evaluation</h3>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          Real-time AI rubric scoring across 7 core engineering competencies.
                        </p>
                      </div>

                      {/* Score Badge */}
                      <div className="text-right">
                        <div className="text-2xl font-black text-indigo-400">
                          {lastEvaluation.score}
                          <span className="text-sm font-normal text-slate-400">/100</span>
                        </div>
                        <div className="text-[11px] font-semibold text-slate-400 uppercase">
                          Score
                        </div>
                      </div>
                    </div>

                    {/* 7-Dimension Rubric Visual Progress Bars */}
                    <div className="bg-slate-900/70 border border-slate-700/80 rounded-xl p-4 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        7-Dimension Rubric Breakdown
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                        {Object.entries(lastEvaluation.dimension_scores || {}).map(([dim, score]) => (
                          <div key={dim} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-400">{RUBRIC_NAMES[dim] || dim}</span>
                              <span className="font-semibold text-slate-200">{score}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  score >= 80
                                    ? 'bg-emerald-500'
                                    : score >= 60
                                    ? 'bg-indigo-500'
                                    : 'bg-amber-500'
                                }`}
                                style={{ width: `${score}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Matched vs Missing Concepts */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="bg-emerald-950/20 border border-emerald-900/40 rounded-xl p-3.5 space-y-2">
                        <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          Concepts Covered
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {lastEvaluation.matched_concepts?.length > 0 ? (
                            lastEvaluation.matched_concepts.map((c, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded text-[11px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              >
                                {c}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-500">None detected</span>
                          )}
                        </div>
                      </div>

                      <div className="bg-amber-950/20 border border-amber-900/40 rounded-xl p-3.5 space-y-2">
                        <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                          <AlertCircle className="w-4 h-4" />
                          Opportunity Concepts
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {lastEvaluation.missing_concepts?.length > 0 ? (
                            lastEvaluation.missing_concepts.map((c, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded text-[11px] bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              >
                                {c}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-500">All core concepts addressed!</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actionable Feedback */}
                    {lastEvaluation.actionable_feedback && (
                      <div className="bg-indigo-950/30 border border-indigo-900/50 rounded-xl p-4 text-xs text-indigo-200">
                        <span className="font-bold text-indigo-400 block mb-1">
                          💡 Coach Recommendation:
                        </span>
                        {lastEvaluation.actionable_feedback}
                      </div>
                    )}

                    {/* Modal Advance Button */}
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={handleAdvanceFromModal}
                        className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
                      >
                        {finalReport ? 'View Comprehensive Final Report' : 'Proceed to Next Question'}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* =========================================================================
            VIEW 3: FINAL COMPREHENSIVE REPORT
        ========================================================================== */}
        {viewMode === 'REPORT' && finalReport && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Hero Report Header */}
            <div className="bg-gradient-to-r from-slate-800 via-indigo-950/40 to-slate-800 border border-indigo-500/30 rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      Final Performance Synthesis
                    </span>
                    <span className="text-xs text-slate-400">
                      {finalReport.role_title} • {finalReport.interview_type}
                    </span>
                  </div>
                  <h2 className="text-3xl font-black text-white">
                    Overall Score: {finalReport.overall_score}/100
                  </h2>
                  <div className="inline-block px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {finalReport.performance_level}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 print:hidden">
                  <button
                    type="button"
                    onClick={handleExportInterviewMarkdown}
                    className="px-3.5 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 font-semibold text-xs border border-emerald-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Export Report (.md)
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print / PDF
                  </button>
                  <button
                    onClick={() => setViewMode('SETUP')}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Practice Another Role
                  </button>
                  <button
                    onClick={() => setViewMode('HISTORY')}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-all cursor-pointer"
                  >
                    View All Past Reports
                  </button>
                </div>
              </div>
            </div>

            {/* 7-Dimension Rubric Visual Scores */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 md:p-8 space-y-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                7-Competency Performance Breakdown
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                {Object.entries(finalReport.dimension_scores || {}).map(([dim, score]) => (
                  <div
                    key={dim}
                    className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-4 space-y-2"
                  >
                    <div className="text-xs font-medium text-slate-400">
                      {RUBRIC_NAMES[dim] || dim}
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-bold text-white">{score}%</span>
                      <span
                        className={`text-xs font-semibold ${
                          score >= 80
                            ? 'text-emerald-400'
                            : score >= 65
                            ? 'text-indigo-400'
                            : 'text-amber-400'
                        }`}
                      >
                        {score >= 80 ? 'Mastery' : score >= 65 ? 'Proficient' : 'Developing'}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          score >= 80
                            ? 'bg-emerald-500'
                            : score >= 65
                            ? 'bg-indigo-500'
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths & Weaknesses Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Strengths */}
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  Demonstrated Strengths
                </h3>
                <ul className="space-y-2.5">
                  {finalReport.strengths?.map((str, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-amber-400 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" />
                  Areas for Growth
                </h3>
                <ul className="space-y-2.5">
                  {finalReport.weaknesses?.map((w, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Actionable Recommendations */}
            <div className="bg-indigo-950/20 border border-indigo-900/40 rounded-2xl p-6 space-y-3">
              <h3 className="text-base font-bold text-indigo-400 flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Actionable AI Coaching Recommendations
              </h3>
              <div className="space-y-2">
                {finalReport.recommendations?.map((rec, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/50 text-xs sm:text-sm text-slate-200">
                    <span className="font-bold text-indigo-400">{idx + 1}.</span>
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Questions to Practice */}
            {finalReport.questions_to_practice?.length > 0 && (
              <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Brain className="w-5 h-5 text-indigo-400" />
                  Recommended Questions to Practice Next
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {finalReport.questions_to_practice.map((q, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/70 text-xs text-slate-300 flex flex-col justify-between space-y-3"
                    >
                      <p className="leading-relaxed">{q}</p>
                      <span className="text-[11px] font-semibold text-indigo-400 uppercase">
                        Recommended Follow-Up #{idx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Detailed Question-by-Question Breakdown Accordion */}
            {finalReport.qa_breakdown && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  Question-by-Question Review
                </h3>

                <div className="space-y-3">
                  {finalReport.qa_breakdown.map((qa, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-800/70 border border-slate-700/70 rounded-xl p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-700 text-slate-300">
                            Q{idx + 1} • {qa.question_type}
                          </span>
                          <h4 className="text-sm font-bold text-white mt-1.5">{qa.question}</h4>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-lg font-bold text-indigo-400">
                            {qa.evaluation?.score || 0}%
                          </span>
                        </div>
                      </div>

                      {/* Student Answer Snippet */}
                      <div className="p-3 rounded-lg bg-slate-900/80 text-xs text-slate-300 border border-slate-800">
                        <span className="font-semibold text-slate-400 block mb-1">Your Answer:</span>
                        <p className="whitespace-pre-line">{qa.student_answer || 'No response recorded.'}</p>
                      </div>

                      {/* Evaluator Notes */}
                      {qa.evaluation?.actionable_feedback && (
                        <div className="text-xs text-indigo-300">
                          <span className="font-semibold">Coaching Tip: </span>
                          {qa.evaluation.actionable_feedback}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* =========================================================================
            VIEW 4: PAST INTERVIEW HISTORY & ANALYTICS
        ========================================================================== */}
        {viewMode === 'HISTORY' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Top Analytics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-4">
                <span className="text-xs text-slate-400 font-medium">Total Interviews</span>
                <div className="text-2xl font-bold text-white mt-1">
                  {historyData.analytics.total_interviews}
                </div>
              </div>
              <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-4">
                <span className="text-xs text-slate-400 font-medium">Completed</span>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  {historyData.analytics.completed_interviews}
                </div>
              </div>
              <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-4">
                <span className="text-xs text-slate-400 font-medium">Average Score</span>
                <div className="text-2xl font-bold text-indigo-400 mt-1">
                  {historyData.analytics.average_score}%
                </div>
              </div>
              <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-4">
                <span className="text-xs text-slate-400 font-medium">Top Score</span>
                <div className="text-2xl font-bold text-cyan-400 mt-1">
                  {historyData.analytics.highest_score}%
                </div>
              </div>
            </div>

            {/* Type Distribution Badges */}
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-xl p-4 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-semibold mr-2">Formats Practiced:</span>
              {Object.entries(historyData.analytics.type_distribution || {}).map(([type, count]) => (
                <span
                  key={type}
                  className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-700 text-slate-300"
                >
                  {type}: <strong className="text-white">{count}</strong>
                </span>
              ))}
            </div>

            {/* History Sessions List */}
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-white">Interview Records</h3>

              {historyLoading ? (
                <div className="text-center py-12 text-slate-400">Loading interview records...</div>
              ) : historyData.interviews?.length === 0 ? (
                <div className="bg-slate-800/50 border border-slate-700/50 rounded-2xl p-12 text-center space-y-4">
                  <Mic className="w-12 h-12 text-slate-500 mx-auto" />
                  <h4 className="text-lg font-bold text-white">No Mock Interviews Yet</h4>
                  <p className="text-sm text-slate-400 max-w-md mx-auto">
                    Start your first session to receive real-time 7-dimension rubric evaluation and identify your skill gaps.
                  </p>
                  <button
                    onClick={() => setViewMode('SETUP')}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all"
                  >
                    Start First Interview
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {historyData.interviews.map((session) => (
                    <div
                      key={session.id}
                      onClick={() => handleReviewPastSession(session.id)}
                      className="bg-slate-850 border border-slate-700/80 hover:border-indigo-500/60 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/10"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                            {session.interview_type}
                          </span>
                          <span className="text-xs text-slate-400">
                            {session.experience_level}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-white">{session.role_title}</h4>
                        <div className="text-xs text-slate-400 flex items-center gap-3">
                          <span>{session.total_questions} Questions</span>
                          <span>•</span>
                          <span>{new Date(session.started_at).toLocaleDateString()}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {session.overall_score !== null ? (
                          <div className="text-right">
                            <div className="text-xl font-black text-indigo-400">
                              {session.overall_score}%
                            </div>
                            <div className="text-[10px] text-slate-400 uppercase font-semibold">
                              Final Score
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-amber-400 font-medium px-2 py-1 rounded bg-amber-500/10 border border-amber-500/30">
                            Incomplete
                          </span>
                        )}

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => handleDeleteSession(session.id, e)}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                            title="Delete Interview Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <ChevronRight className="w-5 h-5 text-slate-400" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(confirmDialog)}
        title={confirmDialog?.title}
        message={confirmDialog?.message}
        confirmLabel={confirmDialog?.confirmLabel}
        variant={confirmDialog?.variant || 'danger'}
        onConfirm={confirmDialog?.onConfirm}
        onCancel={() => setConfirmDialog(null)}
      />
    </div>
  );
}
