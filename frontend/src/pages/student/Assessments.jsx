import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Zap,
  TrendingUp,
  ShieldCheck,
  ChevronRight,
  FileCode2,
  ListChecks,
  AlertTriangle,
  History,
  Filter,
  Loader2,
  Gauge,
  Download,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { assessmentService } from '../../services/assessmentService';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import SkillLogo from '../../components/common/SkillLogo';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { downloadSkillCertificate } from '../../utils/certificateUtils';

const DIFFICULTY_THEMES = {
  Easy: {
    bg: 'bg-emerald-500/10 dark:bg-emerald-500/20',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800',
    dot: 'bg-emerald-500',
  },
  Medium: {
    bg: 'bg-amber-500/10 dark:bg-amber-500/20',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800',
    dot: 'bg-amber-500',
  },
  Hard: {
    bg: 'bg-rose-500/10 dark:bg-rose-500/20',
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-200 dark:border-rose-800',
    dot: 'bg-rose-500',
  },
};

const FILTER_CATEGORIES = [
  'All',
  'Programming Language',
  'Frontend Framework',
  'Backend Runtime',
  'Artificial Intelligence',
  'Data & Analytics',
  'Database Systems',
  'Computer Science',
  'DevOps & Containers',
  'Cloud Computing',
  'Software Engineering',
];

function formatDuration(seconds) {
  const secs = Math.max(0, parseInt(seconds, 10) || 0);
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
}

function formatAnswerDisplay(val) {
  if (val === undefined || val === null) return '—';
  if (Array.isArray(val)) return val.join(', ');
  return String(val);
}

export default function Assessments() {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [startingDifficulty, setStartingDifficulty] = useState('Medium');

  // History & Detail Modal State
  const [historyList, setHistoryList] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedAttemptDetail, setSelectedAttemptDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Active Assessment State
  const [activeSession, setActiveSession] = useState(null);
  const [historyAnswers, setHistoryAnswers] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [evaluatingNext, setEvaluatingNext] = useState(false);
  const [timeExpired, setTimeExpired] = useState(false);
  const [confirmExitOpen, setConfirmExitOpen] = useState(false);

  // Per-question 60s countdown timer
  const [timerSeconds, setTimerSeconds] = useState(60);
  const timerRef = useRef(null);
  const currentAnswerRef = useRef(currentAnswer);
  const submitAnswerRef = useRef(null);

  // Final Completion Result
  const [finalResult, setFinalResult] = useState(null);

  useEffect(() => {
    currentAnswerRef.current = currentAnswer;
  }, [currentAnswer]);

  const loadCatalog = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const data = await assessmentService.getAvailableAssessments();
      setAssessments(data?.assessments || []);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to load assessments catalog';
      setLoadError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        setLoadError('');
        const data = await assessmentService.getAvailableAssessments();
        if (active) setAssessments(data?.assessments || []);
      } catch (err) {
        if (active) {
          const msg = err?.response?.data?.message || 'Failed to load assessments catalog';
          setLoadError(msg);
          toast.error(msg);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const activeQuestionId = activeSession?.question?.id;

  // Timer hook during active question
  useEffect(() => {
    if (activeQuestionId && !feedback) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setTimeExpired(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeQuestionId, feedback]);

  // Auto-submit if time expires and an option was already picked
  useEffect(() => {
    if (timeExpired && activeQuestionId && !feedback && !submitting) {
      const ans = currentAnswerRef.current;
      const hasAnswer = Array.isArray(ans) ? ans.length > 0 : Boolean(ans);
      if (hasAnswer && submitAnswerRef.current) {
        toast('Time is up — submitting your selected answer!', { icon: '⏱️' });
        submitAnswerRef.current();
      }
    }
  }, [timeExpired, activeQuestionId, feedback, submitting]);

  const loadHistory = async () => {
    try {
      setShowHistoryModal(true);
      setSelectedAttemptDetail(null);
      setHistoryLoading(true);
      const data = await assessmentService.getAssessmentHistory();
      setHistoryList(data || []);
    } catch {
      toast.error('Failed to load assessment history');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleViewAttemptDetail = async (assessmentId) => {
    try {
      setDetailLoading(true);
      const detail = await assessmentService.getAssessmentById(assessmentId);
      setSelectedAttemptDetail(detail);
    } catch {
      toast.error('Failed to load attempt breakdown');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStart = async (skill) => {
    try {
      setLoading(true);
      const res = await assessmentService.startAssessment({
        skill_id: skill.skill_id,
        skill_name: skill.skill_name,
        initial_difficulty: startingDifficulty,
      });
      setActiveSession(res);
      setHistoryAnswers([]);
      setFeedback(null);
      setCurrentAnswer('');
      setFinalResult(null);
      setTimerSeconds(60);
      setTimeExpired(false);
      toast.success(`Started ${startingDifficulty} adaptive assessment for ${skill.skill_name}!`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not start assessment session');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!currentAnswer || (Array.isArray(currentAnswer) && currentAnswer.length === 0)) {
      return toast.error('Please select an answer before submitting.');
    }

    try {
      setSubmitting(true);
      const timeSpent = Math.max(1, 60 - timerSeconds);
      const evalRes = await assessmentService.submitAnswer({
        assessment_id: activeSession.assessment_id,
        question_id: activeSession.question.id,
        user_answer: currentAnswer,
        time_spent_seconds: timeSpent,
      });

      setFeedback(evalRes);
      setHistoryAnswers((prev) => {
        if (prev.some((a) => a.question_id === activeSession.question.id)) return prev;
        return [
          ...prev,
          {
            question_id: activeSession.question.id,
            question_text: activeSession.question.question_text,
            difficulty: activeSession.current_difficulty,
            user_answer: currentAnswer,
            correct_answer: evalRes.correct_answer,
            is_correct: evalRes.is_correct,
            points_earned: evalRes.points_earned,
            explanation: evalRes.explanation,
          },
        ];
      });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    submitAnswerRef.current = handleSubmitAnswer;
  });

  const handleNextQuestion = async () => {
    try {
      setEvaluatingNext(true);
      const nextRes = await assessmentService.getNextQuestion({
        assessment_id: activeSession.assessment_id,
      });

      if (nextRes.complete) {
        const completeRes = await assessmentService.completeAssessment({
          assessment_id: activeSession.assessment_id,
          time_taken_seconds: 0,
        });
        setFinalResult(completeRes);
        setActiveSession(null);
        setFeedback(null);
        loadCatalog();
      } else {
        setActiveSession((prev) => ({
          ...prev,
          question_number: nextRes.question_number,
          current_difficulty: nextRes.current_difficulty,
          question: nextRes.question,
        }));
        setFeedback(null);
        setCurrentAnswer('');
        setTimerSeconds(60);
        setTimeExpired(false);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to fetch next adaptive question');
    } finally {
      setEvaluatingNext(false);
    }
  };

  const resetAssessmentView = () => {
    setActiveSession(null);
    setFeedback(null);
    setCurrentAnswer('');
    setHistoryAnswers([]);
    setTimeExpired(false);
  };

  const handleExitAssessment = () => {
    if (historyAnswers.length > 0) {
      setConfirmExitOpen(true);
      return;
    }
    resetAssessmentView();
  };

  const toggleMultiSelectOption = (opt) => {
    if (feedback) return;
    const current = Array.isArray(currentAnswer) ? currentAnswer : [];
    if (current.includes(opt)) {
      setCurrentAnswer(current.filter((item) => item !== opt));
    } else {
      setCurrentAnswer([...current, opt]);
    }
  };

  const filteredAssessments = assessments.filter((a) => {
    if (selectedCategory === 'All') return true;
    return (a.category || '').toLowerCase().includes(selectedCategory.toLowerCase());
  });

  const verifiedCount = assessments.filter((a) => a.is_verified).length;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* =================================================================== */}
      {/* 1. Header Banner */}
      {/* =================================================================== */}
      {!activeSession && !finalResult && (
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 text-white p-8 sm:p-10 shadow-2xl border border-indigo-700/50">
          <div className="relative z-10 max-w-2xl space-y-4">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Skill Assessments & Verification
            </h1>
            <p className="text-indigo-100/90 text-sm sm:text-base leading-relaxed">
              Verify your technical competencies with our dynamic adaptive test engine.
              Questions adapt between <span className="text-emerald-300 font-semibold">Easy</span>,{' '}
              <span className="text-amber-300 font-semibold">Medium</span>, and{' '}
              <span className="text-rose-300 font-semibold">Hard</span> based on real-time performance.
              Passing upgrades your profile and boosts your Career Readiness score.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="flex items-center gap-2.5 bg-black/20 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
                <ShieldCheck className="text-emerald-400" size={20} />
                <div>
                  <span className="text-xs text-indigo-200 block">Verified Skills</span>
                  <span className="text-lg font-bold text-white">
                    {loading && assessments.length === 0 ? '—' : `${verifiedCount} / ${assessments.length}`}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 bg-black/20 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
                <TrendingUp className="text-amber-400" size={20} />
                <div>
                  <span className="text-xs text-indigo-200 block">Readiness Boost</span>
                  <span className="text-lg font-bold text-white">+5% to +10%</span>
                </div>
              </div>

              <button
                onClick={loadHistory}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-medium transition cursor-pointer"
              >
                <History size={16} /> Past Attempts
              </button>
            </div>
          </div>

          <div className="absolute right-6 -bottom-8 opacity-15 pointer-events-none hidden md:block">
            <BrainCircuit size={280} />
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* 2. Assessment Catalog Screen */}
      {/* =================================================================== */}
      {!activeSession && !finalResult && (
        <div className="space-y-6">
          {/* Category Filter + Starting Difficulty */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1 mr-1">
                <Filter size={13} /> Filter:
              </span>
              {FILTER_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-indigo-400'
                  }`}
                >
                  {cat === 'All' ? `All Skills (${assessments.length})` : cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700">
              <Gauge size={14} className="text-indigo-500" />
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">Start Level:</span>
              {['Easy', 'Medium', 'Hard'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setStartingDifficulty(lvl)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    startingDifficulty === lvl
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Error State */}
          {loadError && !loading && (
            <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-rose-400 text-sm">
                <AlertTriangle size={20} className="shrink-0" />
                <span>{loadError}</span>
              </div>
              <button
                onClick={loadCatalog}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw size={14} /> Retry
              </button>
            </div>
          )}

          {/* Loading Skeletons */}
          {loading && assessments.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200/80 dark:border-gray-700 animate-pulse space-y-4"
                >
                  <div className="flex justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-gray-200 dark:bg-gray-700" />
                    <div className="w-16 h-6 rounded-full bg-gray-200 dark:bg-gray-700" />
                  </div>
                  <div className="h-5 w-1/2 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="h-10 w-full bg-gray-100 dark:bg-gray-700/60 rounded" />
                  <div className="h-10 w-full bg-indigo-500/20 rounded-xl" />
                </div>
              ))}
            </div>
          ) : filteredAssessments.length === 0 && !loadError ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 space-y-2">
              <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">
                No assessments found in "{selectedCategory}".
              </p>
              <button
                onClick={() => setSelectedCategory('All')}
                className="text-xs font-bold text-indigo-500 hover:underline cursor-pointer"
              >
                Show All Skills
              </button>
            </div>
          ) : (
            /* Skills Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredAssessments.map((skill) => {
                return (
                  <motion.div
                    key={skill.skill_name}
                    whileHover={{ y: -4 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200/80 dark:border-gray-700 shadow-sm hover:shadow-xl hover:border-indigo-400 dark:hover:border-indigo-500 transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      {/* Top Row */}
                      <div className="flex items-start justify-between">
                        <SkillLogo skillName={skill.skill_name} size="lg" />

                        {skill.is_verified ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                            <CheckCircle2 size={12} /> Verified
                          </span>
                        ) : skill.latest_score !== null ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                            Score: {skill.latest_score}%
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
                            Ready
                          </span>
                        )}
                      </div>

                      {/* Skill Info */}
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          {skill.skill_name}
                        </h3>
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                          {skill.category}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 line-clamp-2 leading-relaxed">
                          {skill.description}
                        </p>
                      </div>

                      {/* Metadata & Level */}
                      <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-3 grid grid-cols-2 gap-2 text-xs border border-gray-100 dark:border-gray-800">
                        <div>
                          <span className="text-gray-400 block">Proficiency:</span>
                          <span className="font-semibold text-gray-800 dark:text-gray-200">
                            {skill.current_proficiency || 'Not Assessed'}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400 block">Questions:</span>
                          <span className="font-semibold text-gray-800 dark:text-gray-200">
                            {skill.total_questions || 25} (Adaptive)
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-6 border-t border-gray-100 dark:border-gray-700 mt-4">
                      <button
                        onClick={() => handleStart(skill)}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold transition shadow-sm cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-indigo-500/25 disabled:opacity-50"
                      >
                        <Zap size={16} />
                        {skill.is_verified ? 'Retake to Improve' : 'Start Assessment'}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* 3. Interactive Adaptive Assessment Arena */}
      {/* =================================================================== */}
      {activeSession && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
        >
          {/* Header Bar */}
          <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-indigo-950 text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-gray-700">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleExitAssessment}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-gray-200 transition cursor-pointer"
                title="Exit Assessment"
              >
                <ArrowLeft size={16} />
              </button>
              <SkillLogo skillName={activeSession.skill_name} size="md" />
              <div>
                <h2 className="text-lg font-extrabold flex items-center gap-2 text-white">
                  {activeSession.skill_name} Assessment
                </h2>
                <div className="flex items-center gap-2 text-xs text-gray-300">
                  <span>Question {activeSession.question_number} of {activeSession.total_target_questions}</span>
                  <span>•</span>
                  <span className="text-indigo-300 font-semibold">
                    {activeSession.question.question_type.replace('_', ' ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Difficulty Badge & Timer */}
            <div className="flex items-center gap-3">
              <div
                className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
                  DIFFICULTY_THEMES[activeSession.current_difficulty]?.bg || 'bg-amber-500/20'
                } ${DIFFICULTY_THEMES[activeSession.current_difficulty]?.text || 'text-amber-300'} ${
                  DIFFICULTY_THEMES[activeSession.current_difficulty]?.border || 'border-amber-500'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${DIFFICULTY_THEMES[activeSession.current_difficulty]?.dot || 'bg-amber-400'}`} />
                {activeSession.current_difficulty} Level
              </div>

              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border ${
                timerSeconds <= 15 ? 'bg-red-500/20 text-red-300 border-red-500 animate-pulse' : 'bg-gray-700 text-gray-200 border-gray-600'
              }`}>
                <Clock size={13} /> {timerSeconds}s
              </div>
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="w-full bg-gray-100 dark:bg-gray-700 h-1.5">
            <div
              className="bg-indigo-600 h-1.5 transition-all duration-500"
              style={{
                width: `${(activeSession.question_number / activeSession.total_target_questions) * 100}%`,
              }}
            />
          </div>

          {/* Question Content */}
          <div className="p-6 sm:p-8 space-y-6">
            {timeExpired && !feedback && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-300 text-xs font-semibold flex items-center gap-2">
                <Clock size={15} className="shrink-0" />
                <span>Time expired for this question — select an option and click Submit Answer to continue.</span>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-gray-400 uppercase tracking-wider">
                <span>Adaptive Question Challenge</span>
                <span className="text-indigo-600 dark:text-indigo-400">+{activeSession.question.points || 10} Points</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white leading-snug">
                {activeSession.question.question_text}
              </h3>
            </div>

            {/* Code Snippet Box (if available) */}
            {activeSession.question.code_snippet && (
              <div className="bg-gray-900 rounded-2xl p-4 sm:p-5 border border-gray-800 shadow-inner overflow-x-auto text-sm font-mono text-emerald-400">
                <div className="flex items-center gap-1.5 pb-2 mb-2 border-b border-gray-800 text-xs text-gray-500">
                  <FileCode2 size={13} /> Code Snippet
                </div>
                <pre className="whitespace-pre">{activeSession.question.code_snippet}</pre>
              </div>
            )}

            {/* Options List */}
            <div className="space-y-3 pt-2">
              {activeSession.question.question_type === 'MULTIPLE_CHOICE' && (
                <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                  <ListChecks size={14} /> Multi-select: Check all options that apply
                </p>
              )}

              {activeSession.question.options.map((opt, idx) => {
                const isSelected = activeSession.question.question_type === 'MULTIPLE_CHOICE'
                  ? Array.isArray(currentAnswer) && currentAnswer.includes(opt)
                  : currentAnswer === opt;

                const isCorrectAnswer = feedback && (
                  Array.isArray(feedback.correct_answer)
                    ? feedback.correct_answer.includes(opt)
                    : feedback.correct_answer === opt
                );

                const isIncorrectChoice = feedback && isSelected && !isCorrectAnswer;

                let optionStyles = 'border-gray-200 dark:border-gray-700 hover:border-indigo-400 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200';
                if (isSelected && !feedback) {
                  optionStyles = 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 shadow-sm ring-2 ring-indigo-500/20';
                } else if (feedback) {
                  if (isCorrectAnswer) {
                    optionStyles = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                  } else if (isIncorrectChoice) {
                    optionStyles = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                  } else {
                    optionStyles = 'opacity-50 border-gray-200 dark:border-gray-700';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!!feedback || submitting}
                    onClick={() => {
                      if (activeSession.question.question_type === 'MULTIPLE_CHOICE') {
                        toggleMultiSelectOption(opt);
                      } else {
                        setCurrentAnswer(opt);
                      }
                    }}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-start justify-between gap-4 cursor-pointer disabled:cursor-default ${optionStyles}`}
                  >
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-lg bg-gray-100 dark:bg-gray-700 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm sm:text-base font-medium">{opt}</span>
                    </div>

                    {feedback && isCorrectAnswer && (
                      <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={20} />
                    )}
                    {feedback && isIncorrectChoice && (
                      <XCircle className="text-rose-500 shrink-0 mt-0.5" size={20} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Pedagogical Feedback Banner */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-5 rounded-2xl border space-y-2 ${
                    feedback.is_correct
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold text-base">
                    {feedback.is_correct ? (
                      <>
                        <CheckCircle2 size={20} className="text-emerald-600" />
                        <span>Correct! +{feedback.points_earned} Points</span>
                      </>
                    ) : (
                      <>
                        <XCircle size={20} className="text-rose-600" />
                        <span>Incorrect — Correct Answer: {formatAnswerDisplay(feedback.correct_answer)}</span>
                      </>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed opacity-90 pl-7">
                    {feedback.explanation}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions Bar */}
            <div className="pt-6 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
              <div className="text-xs text-gray-500">
                Difficulty adapts automatically after each answer.
              </div>

              <div>
                {!feedback ? (
                  <button
                    onClick={handleSubmitAnswer}
                    disabled={!currentAnswer || (Array.isArray(currentAnswer) && currentAnswer.length === 0) || submitting}
                    className="px-8 py-3 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/25 transition disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? 'Evaluating...' : 'Submit Answer'}
                  </button>
                ) : (
                  <button
                    onClick={handleNextQuestion}
                    disabled={evaluatingNext}
                    className="px-8 py-3 rounded-xl font-bold bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {evaluatingNext ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        <span>Loading...</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {activeSession.question_number >= activeSession.total_target_questions
                            ? 'Finish & View Results'
                            : 'Next Adaptive Question'}
                        </span>
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* =================================================================== */}
      {/* 4. Assessment Results & Review Screen */}
      {/* =================================================================== */}
      {finalResult && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 sm:p-10 text-center border border-gray-200 dark:border-gray-700 max-w-3xl mx-auto space-y-8"
        >
          {/* Trophy Badge */}
          <div className="relative inline-block">
            <div
              className={`w-24 h-24 rounded-3xl mx-auto flex items-center justify-center text-white shadow-xl ${
                finalResult.passed
                  ? 'bg-gradient-to-tr from-emerald-600 to-teal-400 shadow-emerald-500/30'
                  : 'bg-gradient-to-tr from-rose-600 to-amber-500 shadow-rose-500/30'
              }`}
            >
              {finalResult.passed ? <Award size={48} /> : <AlertTriangle size={48} />}
            </div>
            {finalResult.passed && (
              <span className="absolute -bottom-2 -right-2 bg-amber-400 text-gray-900 rounded-full p-1.5 shadow-md">
                <Sparkles size={16} />
              </span>
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl font-black text-gray-900 dark:text-white">
              {finalResult.passed ? 'Skill Assessment Verified!' : 'Assessment Concluded'}
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mx-auto">
              {finalResult.passed
                ? `You demonstrated verified competency in ${finalResult.skill_name}. Your student profile and career readiness have been upgraded.`
                : `You scored ${finalResult.score}%. Review the explanations below and retake anytime (60%+ required to verify).`}
            </p>
          </div>

          {/* Metric Highlights */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-gray-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
              <span className="text-xs text-gray-400 font-semibold block uppercase">Final Score</span>
              <span className={`text-2xl font-black ${finalResult.passed ? 'text-emerald-600' : 'text-rose-600'}`}>
                {finalResult.score}%
              </span>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
              <span className="text-xs text-gray-400 font-semibold block uppercase">Proficiency</span>
              <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                {finalResult.proficiency_awarded || 'Beginner'}
              </span>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
              <span className="text-xs text-gray-400 font-semibold block uppercase">Questions</span>
              <span className="text-2xl font-black text-gray-800 dark:text-gray-200">
                {finalResult.correct_answers} / {finalResult.total_questions}
              </span>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900/60 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
              <span className="text-xs text-gray-400 font-semibold block uppercase">Readiness Boost</span>
              <span className={`text-2xl font-black ${(finalResult.career_readiness_boost ?? 0) > 0 ? 'text-emerald-600' : 'text-gray-400'}`}>
                +{finalResult.career_readiness_boost ?? 0}%
              </span>
            </div>
          </div>

          {/* Difficulty Trajectory Pills */}
          {finalResult.difficulty_progression && finalResult.difficulty_progression.length > 0 && (
            <div className="bg-indigo-50/50 dark:bg-indigo-950/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/40 text-left space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                  Real-Time Adaptive Difficulty Trajectory
                </span>
                <span className="text-xs text-gray-400 font-mono">
                  Total Time: {formatDuration(finalResult.time_taken_seconds)}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {finalResult.difficulty_progression.map((diff, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      DIFFICULTY_THEMES[diff]?.bg || 'bg-gray-200'
                    } ${DIFFICULTY_THEMES[diff]?.text || 'text-gray-700'}`}>
                      Q{i + 1}: {diff}
                    </span>
                    {i < finalResult.difficulty_progression.length - 1 && (
                      <ChevronRight size={14} className="text-gray-400" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Question-by-Question Review */}
          {historyAnswers.length > 0 && (
            <div className="text-left space-y-3">
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">
                Question Breakdown & Explanations
              </h3>
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {historyAnswers.map((item, idx) => (
                  <div
                    key={item.question_id || idx}
                    className={`p-4 rounded-2xl border text-xs space-y-1.5 ${
                      item.is_correct
                        ? 'bg-emerald-500/5 border-emerald-500/20'
                        : 'bg-rose-500/5 border-rose-500/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                        {item.is_correct ? (
                          <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle size={14} className="text-rose-500 shrink-0" />
                        )}
                        Q{idx + 1}: {item.difficulty}
                      </span>
                      <span className={`font-bold ${item.is_correct ? 'text-emerald-500' : 'text-rose-500'}`}>
                        +{item.points_earned} pts
                      </span>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 font-medium">{item.question_text}</p>
                    {!item.is_correct && (
                      <p className="text-emerald-600 dark:text-emerald-400">
                        Correct: {formatAnswerDisplay(item.correct_answer)}
                      </p>
                    )}
                    {item.explanation && (
                      <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{item.explanation}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            {finalResult.passed && (
              <button
                type="button"
                onClick={() => {
                  downloadSkillCertificate({
                    studentName: user?.fullName || user?.email?.split('@')[0] || 'Candidate',
                    skillName: finalResult.skill_name,
                    scorePercentage: finalResult.score,
                    proficiency: finalResult.proficiency_awarded || 'Verified',
                  });
                  toast.success(`Downloaded verified ${finalResult.skill_name} certificate!`);
                }}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg transition cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Download size={16} />
                <span>Download Certificate</span>
              </button>
            )}
            <button
              onClick={() => {
                setFinalResult(null);
                setHistoryAnswers([]);
                loadCatalog();
              }}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg transition cursor-pointer"
            >
              Back to Skill Catalog
            </button>
            <Link
              to="/roadmap"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-800 dark:text-gray-200 transition text-center"
            >
              View Learning Roadmap
            </Link>
          </div>
        </motion.div>
      )}

      {/* =================================================================== */}
      {/* 5. Past Attempts History & Audit Detail Modal */}
      {/* =================================================================== */}
      <AnimatePresence>
        {showHistoryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-6 shadow-2xl border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-2">
                  {selectedAttemptDetail && (
                    <button
                      type="button"
                      onClick={() => setSelectedAttemptDetail(null)}
                      className="p-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-200 hover:bg-gray-200 cursor-pointer"
                    >
                      <ArrowLeft size={16} />
                    </button>
                  )}
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <History className="text-indigo-600" />
                    {selectedAttemptDetail
                      ? `${selectedAttemptDetail.skill_name} Attempt Audit`
                      : 'Assessment History & Audit'}
                  </h3>
                </div>
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-sm font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>

              {historyLoading || detailLoading ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-gray-400">
                  <Loader2 size={18} className="animate-spin text-indigo-500" />
                  <span>Loading assessment records...</span>
                </div>
              ) : selectedAttemptDetail ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-700">
                      <span className="text-[11px] text-gray-400 block">Score</span>
                      <span className="text-lg font-black text-indigo-500">
                        {Math.round(selectedAttemptDetail.score_percentage || 0)}%
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-700">
                      <span className="text-[11px] text-gray-400 block">Proficiency</span>
                      <span className="text-lg font-black text-gray-800 dark:text-white">
                        {selectedAttemptDetail.proficiency_awarded || '—'}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-100 dark:border-gray-700">
                      <span className="text-[11px] text-gray-400 block">Duration</span>
                      <span className="text-lg font-black text-gray-800 dark:text-white">
                        {formatDuration(selectedAttemptDetail.time_taken_seconds)}
                      </span>
                    </div>
                  </div>

                  {selectedAttemptDetail.passed && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          downloadSkillCertificate({
                            studentName: user?.fullName || user?.email?.split('@')[0] || 'Candidate',
                            skillName: selectedAttemptDetail.skill_name,
                            scorePercentage: selectedAttemptDetail.score_percentage,
                            proficiency: selectedAttemptDetail.proficiency_awarded || 'Verified',
                            issuedDate: selectedAttemptDetail.created_at
                              ? new Date(selectedAttemptDetail.created_at).toLocaleDateString('en-IN', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                })
                              : undefined,
                          });
                          toast.success(`Downloaded verified ${selectedAttemptDetail.skill_name} certificate!`);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer"
                      >
                        <Download size={14} />
                        <span>Download Verified Certificate</span>
                      </button>
                    </div>
                  )}

                  <div className="space-y-2.5">
                    {(selectedAttemptDetail.answers || []).map((ans, idx) => (
                      <div
                        key={ans.id || idx}
                        className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                          ans.is_correct
                            ? 'bg-emerald-500/5 border-emerald-500/20'
                            : 'bg-rose-500/5 border-rose-500/20'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-gray-900 dark:text-white">
                            Q{idx + 1} ({ans.difficulty})
                          </span>
                          <span className={`font-bold ${ans.is_correct ? 'text-emerald-500' : 'text-rose-500'}`}>
                            {ans.is_correct ? `Correct (+${ans.points_earned})` : 'Incorrect'}
                          </span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 font-medium">{ans.question_text}</p>
                        <p className="text-gray-500 dark:text-gray-400">
                          Your answer: <span className="font-semibold">{formatAnswerDisplay(ans.user_answer)}</span>
                        </p>
                        {!ans.is_correct && (
                          <p className="text-emerald-600 dark:text-emerald-400">
                            Correct answer: <span className="font-semibold">{formatAnswerDisplay(ans.correct_answer)}</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : historyList.length === 0 ? (
                <div className="py-8 text-center text-gray-500">
                  No assessment history recorded yet. Start your first assessment!
                </div>
              ) : (
                <div className="space-y-3">
                  {historyList.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleViewAttemptDetail(item.id)}
                      className="w-full text-left p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 hover:border-indigo-400 flex items-center justify-between gap-4 transition cursor-pointer"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900 dark:text-white">
                            {item.skill_name}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            item.status === 'IN_PROGRESS'
                              ? 'bg-amber-100 text-amber-800'
                              : item.passed
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {item.status === 'IN_PROGRESS' ? 'In Progress' : item.passed ? 'Passed' : 'Failed'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">
                          {new Date(item.created_at).toLocaleDateString()} • {item.correct_answers}/{item.total_questions} correct • {formatDuration(item.time_taken_seconds)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-lg font-black text-indigo-600 dark:text-indigo-400 block">
                            {item.score_percentage}%
                          </span>
                          <span className="text-xs text-gray-500">
                            {item.proficiency_awarded || 'Beginner'}
                          </span>
                        </div>
                        <ChevronRight size={16} className="text-gray-400" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        isOpen={confirmExitOpen}
        title="Exit Skill Assessment"
        message="Exit this assessment? Your current in-progress attempt will remain incomplete."
        confirmLabel="Exit Assessment"
        variant="warning"
        onConfirm={() => {
          setConfirmExitOpen(false);
          resetAssessmentView();
        }}
        onCancel={() => setConfirmExitOpen(false)}
      />
    </div>
  );
}
