import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit,
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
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
  BookOpen,
  Filter
} from 'lucide-react';
import toast from 'react-hot-toast';
import { assessmentService } from '../../services/assessmentService';
import { Link } from 'react-router-dom';

const SKILL_ICONS = {
  Python: '🐍',
  SQL: '🗄️',
  JavaScript: '⚡',
  React: '⚛️',
  'Machine Learning': '🤖',
  Statistics: '📊',
  DBMS: '💾',
  DSA: '🌲',
  Git: '🐙',
};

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

export default function Assessments() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [historyList, setHistoryList] = useState([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  // Active Assessment State
  const [activeSession, setActiveSession] = useState(null); // { assessment_id, skill_name, question_number, total_target_questions, current_difficulty, question }
  const [historyAnswers, setHistoryAnswers] = useState([]); // [{ question_id, is_correct, points_earned, user_answer, explanation }]
  const [currentAnswer, setCurrentAnswer] = useState(''); // String or Array for MULTIPLE_CHOICE
  const [feedback, setFeedback] = useState(null); // { is_correct, points_earned, explanation, correct_answer }
  const [submitting, setSubmitting] = useState(false);
  const [evaluatingNext, setEvaluatingNext] = useState(false);

  // Timer state
  const [timerSeconds, setTimerSeconds] = useState(60);
  const timerRef = useRef(null);

  // Final Completion Result
  const [finalResult, setFinalResult] = useState(null);

  useEffect(() => {
    loadCatalog();
  }, []);

  // Timer hook during active question
  useEffect(() => {
    if (activeSession && !feedback) {
      setTimerSeconds(60);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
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
  }, [activeSession?.question?.id, feedback]);

  const loadCatalog = async () => {
    try {
      setLoading(true);
      const data = await assessmentService.getAvailableAssessments();
      setAssessments(data?.assessments || []);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to load assessments catalog');
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    try {
      const data = await assessmentService.getAssessmentHistory();
      setHistoryList(data || []);
      setShowHistoryModal(true);
    } catch (err) {
      toast.error('Failed to load assessment history');
    }
  };

  const handleStart = async (skill) => {
    try {
      setLoading(true);
      const res = await assessmentService.startAssessment({
        skill_id: skill.skill_id,
        skill_name: skill.skill_name,
        initial_difficulty: 'Medium',
      });
      setActiveSession(res);
      setHistoryAnswers([]);
      setFeedback(null);
      setCurrentAnswer('');
      setFinalResult(null);
      toast.success(`Started adaptive assessment for ${skill.skill_name}!`);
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
      const timeSpent = 60 - timerSeconds;
      const evalRes = await assessmentService.submitAnswer({
        assessment_id: activeSession.assessment_id,
        question_id: activeSession.question.id,
        user_answer: currentAnswer,
        time_spent_seconds: Math.max(5, timeSpent),
      });

      setFeedback(evalRes);
      setHistoryAnswers((prev) => [
        ...prev,
        {
          question_id: activeSession.question.id,
          question_text: activeSession.question.question_text,
          difficulty: activeSession.current_difficulty,
          is_correct: evalRes.is_correct,
          points_earned: evalRes.points_earned,
          explanation: evalRes.explanation,
        },
      ]);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNextQuestion = async () => {
    try {
      setEvaluatingNext(true);
      const nextRes = await assessmentService.getNextQuestion({
        assessment_id: activeSession.assessment_id,
      });

      if (nextRes.complete) {
        // Conclude assessment and compute final proficiency
        const completeRes = await assessmentService.completeAssessment({
          assessment_id: activeSession.assessment_id,
          time_taken_seconds: 120,
        });
        setFinalResult(completeRes);
        setActiveSession(null);
        setFeedback(null);
        loadCatalog(); // Refresh catalog verification badges
      } else {
        setActiveSession((prev) => ({
          ...prev,
          question_number: nextRes.question_number,
          current_difficulty: nextRes.current_difficulty,
          question: nextRes.question,
        }));
        setFeedback(null);
        setCurrentAnswer('');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to fetch next adaptive question');
    } finally {
      setEvaluatingNext(false);
    }
  };

  // Toggle option selection for multi-choice questions
  const toggleMultiSelectOption = (opt) => {
    if (feedback) return;
    const current = Array.isArray(currentAnswer) ? currentAnswer : [];
    if (current.includes(opt)) {
      setCurrentAnswer(current.filter((item) => item !== opt));
    } else {
      setCurrentAnswer([...current, opt]);
    }
  };

  // Filter skills by category
  const categories = ['All', 'Programming Language', 'Frontend Framework', 'Artificial Intelligence', 'Database Systems', 'Computer Science', 'Software Engineering'];
  const filteredAssessments = assessments.filter((a) => {
    if (selectedCategory === 'All') return true;
    return a.category.toLowerCase().includes(selectedCategory.toLowerCase());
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
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles size={14} className="text-amber-400" />
              Adaptive Skill Assessment Engine
            </div>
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

            <div className="pt-2 flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2.5 bg-black/20 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
                <ShieldCheck className="text-emerald-400" size={20} />
                <div>
                  <span className="text-xs text-indigo-200 block">Verified Skills</span>
                  <span className="text-lg font-bold text-white">{verifiedCount} / {assessments.length}</span>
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
          {/* Category Filter */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-1 mr-1">
                <Filter size={13} /> Filter:
              </span>
              {['All', 'Programming Language', 'Frontend Framework', 'Artificial Intelligence', 'Database Systems', 'Computer Science'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-indigo-400'
                  }`}
                >
                  {cat === 'All' ? 'All Skills (9)' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Skills Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAssessments.map((skill) => {
              const icon = SKILL_ICONS[skill.skill_name] || '💡';
              return (
                <motion.div
                  key={skill.skill_name}
                  whileHover={{ y: -4 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200/80 dark:border-gray-700 shadow-sm hover:shadow-xl hover:border-indigo-400 dark:hover:border-indigo-500 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Top Row */}
                    <div className="flex items-start justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center text-2xl shadow-inner">
                        {icon}
                      </div>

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
                          {skill.current_proficiency || 'Unassessed'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Target Questions:</span>
                        <span className="font-semibold text-gray-800 dark:text-gray-200">
                          5 (Adaptive)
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
              <span className="text-2xl">{SKILL_ICONS[activeSession.skill_name] || '💡'}</span>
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
                        <span>Incorrect Evaluation</span>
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
                Difficulty progression will adapt automatically.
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
                    className="px-8 py-3 rounded-xl font-bold bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-gray-100 shadow-md transition flex items-center gap-2 cursor-pointer"
                  >
                    {activeSession.question_number >= activeSession.total_target_questions
                      ? 'Finish & View Results'
                      : 'Next Adaptive Question'}{' '}
                    <ArrowRight size={18} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* =================================================================== */}
      {/* 4. Assessment Results & Certificate Screen */}
      {/* =================================================================== */}
      {finalResult && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 sm:p-12 text-center border border-gray-200 dark:border-gray-700 max-w-3xl mx-auto space-y-8"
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
                : `You scored ${finalResult.score}%. Practice the missing concepts and retake anytime to achieve certification.`}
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
              <span className="text-2xl font-black text-emerald-600">
                +{finalResult.career_readiness_boost || 5}%
              </span>
            </div>
          </div>

          {/* Difficulty Trajectory Pills */}
          {finalResult.difficulty_progression && finalResult.difficulty_progression.length > 0 && (
            <div className="bg-indigo-50/50 dark:bg-indigo-950/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/40 text-left">
              <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 block mb-2">
                Real-Time Adaptive Difficulty Trajectory:
              </span>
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

          {/* Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => {
                setFinalResult(null);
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
      {/* 5. Past Attempts History Modal */}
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
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <History className="text-indigo-600" /> Assessment History & Audit
                </h3>
                <button
                  onClick={() => setShowHistoryModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-sm font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>

              {historyList.length === 0 ? (
                <div className="py-8 text-center text-gray-500">
                  No assessment history recorded yet. Start your first assessment!
                </div>
              ) : (
                <div className="space-y-3">
                  {historyList.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 flex items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900 dark:text-white">
                            {item.skill_name}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            item.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {item.passed ? 'Passed' : 'Failed'}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400">
                          {new Date(item.created_at).toLocaleDateString()} • {item.correct_answers}/{item.total_questions} correct
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-lg font-black text-indigo-600 dark:text-indigo-400 block">
                          {item.score_percentage}%
                        </span>
                        <span className="text-xs text-gray-500">
                          {item.proficiency_awarded || 'Beginner'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
