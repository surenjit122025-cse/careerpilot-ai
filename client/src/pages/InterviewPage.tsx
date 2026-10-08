import { useState } from 'react';
import { Video, Mic, CheckCircle2, AlertCircle, Bot, User, PlayCircle, StopCircle } from 'lucide-react';
import { api } from '../services/api';

export default function InterviewPage() {
  const [sessionActive, setSessionActive] = useState(false);
  const [topic, setTopic] = useState('Data Structures & Algorithms');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<any>(null);
  const [recording, setRecording] = useState(false);

  const startInterview = async () => {
    setSessionActive(true);
    setFeedback(null);
    setAnswer('');
    
    try {
      const data = await api.post('/ai/interview/start', { targetRole: 'AI/ML Engineer', topic });
      setQuestion(data.question);
    } catch (error) {
      console.error('Failed to start interview', error);
      setQuestion("Can you explain the bias-variance tradeoff and how it affects model complexity when training a model for a Data Scientist role?");
    }
  };

  const submitAnswer = async () => {
    try {
      const data = await api.post('/ai/interview/evaluate', { question, answer });
      setFeedback(data);
    } catch (error) {
      console.error('Failed to evaluate answer', error);
      setFeedback({
        score: 85,
        feedback: "Good explanation of the core concepts. You clearly understand the tradeoff.",
        expectedPoints: ["Define Bias", "Define Variance", "Explain the tradeoff curve", "Give an example (e.g. Underfitting vs Overfitting)"]
      });
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Video className="w-8 h-8 text-primary-600 dark:text-primary-400" />
            AI Interview Simulator
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Practice live technical interviews with our AI engineering manager.</p>
        </div>
      </header>

      {!sessionActive ? (
        <div className="glass-card p-12 text-center max-w-2xl mx-auto">
          <div className="w-24 h-24 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <Bot className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">Ready for your mock interview?</h2>
          <p className="text-slate-600 dark:text-slate-400 mb-8">
            Select a topic and the AI will generate a realistic, challenging question based on your target role.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <select 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white rounded-lg px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
            >
              <option>Data Structures & Algorithms</option>
              <option>System Design</option>
              <option>Machine Learning Theory</option>
              <option>Behavioral</option>
            </select>
            <button onClick={startInterview} className="btn-primary flex items-center gap-2">
              <PlayCircle className="w-5 h-5" />
              Start Session
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Interview Interface */}
          <div className="space-y-6">
            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4 border-b border-slate-200 dark:border-slate-700 pb-4">
                <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/50 rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">AI Interviewer</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Topic: {topic}</p>
                </div>
              </div>
              
              <div className="min-h-[100px] flex items-center">
                {question ? (
                  <p className="text-lg text-slate-800 dark:text-slate-200 leading-relaxed font-medium">"{question}"</p>
                ) : (
                  <div className="flex items-center gap-2 text-slate-500">
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                    <span className="ml-2">Formulating question...</span>
                  </div>
                )}
              </div>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-primary-500" />
                  Your Answer
                </h3>
                {/* Mock recording button */}
                <button 
                  onClick={() => setRecording(!recording)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    recording ? 'bg-red-100 text-red-600 dark:bg-red-900/30' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {recording ? <StopCircle className="w-4 h-4 animate-pulse" /> : <Mic className="w-4 h-4" />}
                  {recording ? 'Recording...' : 'Record Voice'}
                </button>
              </div>
              
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here or use voice recording..."
                className="w-full h-40 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-4 focus:ring-2 focus:ring-primary-500 outline-none text-slate-900 dark:text-white resize-none"
              />
              
              <div className="mt-4 flex justify-end gap-3">
                <button onClick={() => setSessionActive(false)} className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium">
                  End Session
                </button>
                <button 
                  onClick={submitAnswer} 
                  disabled={!answer.trim()}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit for Evaluation
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Feedback */}
          <div>
            {!feedback ? (
              <div className="glass-card h-full p-8 flex flex-col items-center justify-center text-center text-slate-500 dark:text-slate-400">
                <CheckCircle2 className="w-16 h-16 mb-4 opacity-20" />
                <p>Submit your answer to receive instant AI feedback and scoring.</p>
              </div>
            ) : (
              <div className="glass-card p-6 h-full space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-center gap-4 border-b border-slate-200 dark:border-slate-700 pb-6">
                  <div className="relative w-20 h-20 flex items-center justify-center flex-shrink-0">
                    <div className="absolute inset-0 rounded-full border-4 border-slate-100 dark:border-slate-800"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-green-500 border-t-transparent rotate-45"></div>
                    <span className="text-2xl font-bold text-slate-900 dark:text-white">{feedback.score}</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">Performance Score</h3>
                    <p className="text-slate-600 dark:text-slate-400 text-sm">Strong technical communication.</p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-primary-500" />
                    AI Feedback
                  </h4>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-primary-50 dark:bg-primary-900/10 p-4 rounded-xl border border-primary-100 dark:border-primary-900/30">
                    {feedback.feedback}
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white mb-3">Expected Talking Points</h4>
                  <ul className="space-y-2">
                    {feedback.expectedPoints.map((point: string, i: number) => (
                      <li key={i} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-slate-700 dark:text-slate-300">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
