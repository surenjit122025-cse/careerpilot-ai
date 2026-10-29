import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Code, CheckCircle2, AlertCircle, Clock, Award, BrainCircuit, ArrowRight, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Assessments() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Assessment state
  const [activeSession, setActiveSession] = useState(null); // { skill_id, skill_name, question }
  const [history, setHistory] = useState([]); // [{ id, text, answer, correct, difficulty }]
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [feedback, setFeedback] = useState(null); // { correct, explanation }
  
  const [result, setResult] = useState(null); // { score, passed, awarded_proficiency }
  const [startTime, setStartTime] = useState(null);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const res = await axios.get('/assessment/available');
      setSkills(res.data.data);
    } catch (e) {
      toast.error('Failed to load assessment skills');
    } finally {
      setLoading(false);
    }
  };

  const startAssessment = async (skill_id) => {
    try {
      setLoading(true);
      const res = await axios.post('/assessment/start', { skill_id });
      setActiveSession(res.data.data);
      setHistory([]);
      setResult(null);
      setStartTime(Date.now());
    } catch (e) {
      toast.error('Failed to start assessment');
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!currentAnswer) return toast.error('Please provide an answer');
    
    try {
      const res = await axios.post('/assessment/submit', {
        skill_name: activeSession.skill_name,
        question_id: activeSession.first_question.id,
        answer: currentAnswer
      });
      
      const { correct, explanation, correct_answer } = res.data.data;
      setFeedback({ correct, explanation, correct_answer });
      
      setHistory(prev => [...prev, {
        id: activeSession.first_question.id,
        text: activeSession.first_question.text,
        answer: currentAnswer,
        correct,
        difficulty: activeSession.first_question.difficulty
      }]);
      
    } catch (e) {
      toast.error('Failed to evaluate answer');
    }
  };

  const nextQuestion = async () => {
    setFeedback(null);
    setCurrentAnswer('');
    try {
      const res = await axios.post('/assessment/next', {
        skill_name: activeSession.skill_name,
        history
      });
      
      if (res.data.data.complete) {
        completeAssessment();
      } else {
        setActiveSession(prev => ({
          ...prev,
          first_question: res.data.data.question
        }));
      }
    } catch (e) {
      toast.error('Failed to load next question');
    }
  };

  const completeAssessment = async () => {
    setLoading(true);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    try {
      const res = await axios.post('/assessment/complete', {
        skill_id: activeSession.skill_id,
        history,
        time_taken_seconds: timeTaken
      });
      setResult(res.data.data);
      setActiveSession(null);
    } catch (e) {
      toast.error('Failed to complete assessment');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !activeSession && !result) return <div className="p-8 text-center animate-pulse">Loading...</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8">
      
      {/* 1. Skill Selection Screen */}
      {!activeSession && !result && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-indigo-900 to-indigo-700 rounded-2xl p-8 text-white shadow-lg">
            <BrainCircuit size={48} className="mb-4 text-indigo-300" />
            <h1 className="text-3xl font-bold mb-2">Adaptive Skill Assessments</h1>
            <p className="text-indigo-100 max-w-xl">
              Prove your expertise. Our adaptive engine scales question difficulty based on your performance in real-time. Pass to upgrade your profile proficiency.
            </p>
          </div>
          
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Available Assessments</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {skills.map(skill => (
              <button 
                key={skill.id}
                onClick={() => startAssessment(skill.id)}
                className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:border-indigo-500 hover:shadow-md transition text-center group"
              >
                <Code className="mx-auto text-gray-400 group-hover:text-indigo-500 mb-3" size={32} />
                <h3 className="font-semibold text-gray-900 dark:text-white">{skill.name}</h3>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. Active Assessment Screen */}
      {activeSession && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
            <h2 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
              <Code className="text-indigo-500" /> {activeSession.skill_name} Assessment
            </h2>
            <div className="flex items-center gap-4 text-sm font-medium">
              <span className="text-gray-500 dark:text-gray-400">Question {history.length + 1}</span>
              <span className={`px-2 py-1 rounded text-xs uppercase tracking-wider
                ${activeSession.first_question.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
                  activeSession.first_question.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'}`}>
                {activeSession.first_question.difficulty}
              </span>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <h3 className="text-xl font-medium text-gray-900 dark:text-white">
              {activeSession.first_question.text}
            </h3>

            {/* Options */}
            <div className="space-y-3 mt-6">
              {activeSession.first_question.options ? (
                activeSession.first_question.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => !feedback && setCurrentAnswer(opt)}
                    disabled={!!feedback}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-colors
                      ${currentAnswer === opt && !feedback ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 
                        feedback && opt === activeSession.first_question.correct_answer ? 'border-green-500 bg-green-50 dark:bg-green-900/20' :
                        feedback && currentAnswer === opt && !feedback.correct ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
                        'border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:bg-gray-800'}`}
                  >
                    <span className="inline-block w-6 font-semibold text-gray-400">{String.fromCharCode(65 + i)}.</span>
                    <span className={feedback && opt === activeSession.first_question.correct_answer ? 'text-green-700 dark:text-green-400 font-medium' : 
                                    feedback && currentAnswer === opt && !feedback.correct ? 'text-red-700 dark:text-red-400' : 
                                    'text-gray-700 dark:text-gray-200'}>{opt}</span>
                  </button>
                ))
              ) : (
                <textarea 
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  disabled={!!feedback}
                  placeholder="Type your answer..."
                  className="w-full p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700 bg-transparent text-gray-900 dark:text-white h-32 focus:border-indigo-500 outline-none"
                />
              )}
            </div>

            {/* Feedback */}
            <AnimatePresence>
              {feedback && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="overflow-hidden">
                  <div className={`mt-6 p-4 rounded-lg flex items-start gap-3 border ${feedback.correct ? 'bg-green-50 border-green-200 text-green-900 dark:bg-green-900/20 dark:border-green-900/50 dark:text-green-100' : 'bg-red-50 border-red-200 text-red-900 dark:bg-red-900/20 dark:border-red-900/50 dark:text-red-100'}`}>
                    {feedback.correct ? <CheckCircle2 className="shrink-0 mt-0.5" /> : <XCircle className="shrink-0 mt-0.5" />}
                    <div>
                      <h4 className="font-bold">{feedback.correct ? 'Correct!' : 'Incorrect'}</h4>
                      <p className="text-sm mt-1 opacity-90">{feedback.explanation || `The correct answer was: ${feedback.correct_answer}`}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions */}
            <div className="pt-6 border-t border-gray-100 dark:border-gray-700 flex justify-end">
              {!feedback ? (
                <button 
                  onClick={submitAnswer}
                  disabled={!currentAnswer}
                  className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-indigo-700 disabled:opacity-50 transition"
                >
                  Submit Answer
                </button>
              ) : (
                <button 
                  onClick={nextQuestion}
                  className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-8 py-3 rounded-lg font-bold hover:bg-gray-800 dark:hover:bg-gray-100 transition flex items-center gap-2"
                >
                  {history.length >= 4 ? 'Finish Assessment' : 'Next Question'} <ArrowRight size={18} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. Results Screen */}
      {result && (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 sm:p-12 text-center border border-gray-100 dark:border-gray-700">
          <div className="mb-6">
            {result.passed ? (
              <div className="w-24 h-24 mx-auto bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <Award size={48} />
              </div>
            ) : (
              <div className="w-24 h-24 mx-auto bg-red-100 text-red-600 rounded-full flex items-center justify-center">
                <AlertCircle size={48} />
              </div>
            )}
          </div>
          
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {result.passed ? 'Assessment Passed!' : 'Assessment Failed'}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm mx-auto">
            {result.passed 
              ? `Congratulations! You scored ${result.score}%. Your profile has been updated.` 
              : `You scored ${result.score}%. Keep learning and try again later.`}
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
            <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-xl px-8">
              <p className="text-sm text-gray-500 uppercase font-semibold">Final Score</p>
              <p className={`text-3xl font-black ${result.passed ? 'text-green-600' : 'text-red-600'}`}>{result.score}%</p>
            </div>
            {result.awarded_proficiency && (
              <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl px-8 border border-indigo-100 dark:border-indigo-900/50">
                <p className="text-sm text-indigo-500 uppercase font-semibold">Proficiency Awarded</p>
                <p className="text-3xl font-black text-indigo-700 dark:text-indigo-400">{result.awarded_proficiency}</p>
              </div>
            )}
          </div>

          <button 
            onClick={() => setResult(null)}
            className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
          >
            Back to Assessments
          </button>
        </motion.div>
      )}

    </motion.div>
  );
}
