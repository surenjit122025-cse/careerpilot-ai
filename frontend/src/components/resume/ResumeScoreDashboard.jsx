import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Wand2,
  Copy,
  Check,
  ShieldCheck,
  Layers,
  TrendingUp,
  BrainCircuit,
  Info,
  RefreshCw,
  Target,
  FileCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { resumeService } from '../../services/resumeService';

const SCORE_COLORS = {
  emerald: '#10B981',
  blue: '#3B82F6',
  indigo: '#6366F1',
  purple: '#8B5CF6',
  amber: '#F59E0B',
  rose: '#F43F5E',
};

export default function ResumeScoreDashboard({ resume, onAnalysisUpdated }) {
  const [analyzing, setAnalyzing] = useState(false);
  const [activeChartType, setActiveChartType] = useState('radar'); // 'radar' | 'bar'

  // AI Improver state
  const [inputText, setInputText] = useState(
    resume?.analysis?.experience?.[0] ||
    resume?.analysis?.projects?.[0] ||
    'helped build a website and worked with db and fixed bugs'
  );
  const [improving, setImproving] = useState(false);
  const [improvementResult, setImprovementResult] = useState(null);
  const [copiedImproved, setCopiedImproved] = useState(false);

  const analysis = resume?.analysis || {};
  const overallScore = analysis.overall_score || 0;
  const breakdown = analysis.breakdown || {};
  const hasAnalysis = Boolean(analysis.overall_score !== undefined && analysis.breakdown);

  // Trigger AI analysis
  const handleAnalyze = async () => {
    if (!resume?.id) return;
    setAnalyzing(true);
    try {
      const res = await resumeService.analyzeResume(resume.id);
      toast.success('Resume analyzed by AI successfully!');
      if (onAnalysisUpdated) {
        onAnalysisUpdated(res);
      }
    } catch (err) {
      toast.error('AI analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Trigger AI sentence improver
  const handleImprove = async () => {
    if (!inputText || inputText.trim().length < 3) {
      toast.error('Please enter at least 3 characters to improve.');
      return;
    }
    setImproving(true);
    try {
      const res = await resumeService.improveResumeText(inputText, 'bullet_point');
      setImprovementResult(res);
      toast.success('Wording enhanced with active voice!');
    } catch (err) {
      toast.error('Failed to enhance wording.');
    } finally {
      setImproving(false);
    }
  };

  const copyImproved = () => {
    if (improvementResult?.improved) {
      navigator.clipboard.writeText(improvementResult.improved);
      setCopiedImproved(true);
      toast.success('Copied improved text to clipboard');
      setTimeout(() => setCopiedImproved(false), 2000);
    }
  };

  // Format chart data
  const chartData = [
    { subject: 'ATS Readability', score: breakdown.ats_compatibility || 0, fullMark: 100 },
    { subject: 'Tech Skills', score: breakdown.technical_skills || 0, fullMark: 100 },
    { subject: 'Projects', score: breakdown.projects || 0, fullMark: 100 },
    { subject: 'Experience', score: breakdown.experience || 0, fullMark: 100 },
    { subject: 'Education', score: breakdown.education || 0, fullMark: 100 },
    { subject: 'Achievements', score: breakdown.achievements || 0, fullMark: 100 },
    { subject: 'Formatting', score: breakdown.formatting || 0, fullMark: 100 },
  ];

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-emerald-600 dark:text-emerald-400 border-emerald-500';
    if (score >= 70) return 'text-blue-600 dark:text-blue-400 border-blue-500';
    if (score >= 50) return 'text-amber-600 dark:text-amber-400 border-amber-500';
    return 'text-rose-600 dark:text-rose-400 border-rose-500';
  };

  const getProgressStroke = (score) => {
    if (score >= 85) return '#10B981';
    if (score >= 70) return '#3B82F6';
    if (score >= 50) return '#F59E0B';
    return '#F43F5E';
  };

  return (
    <div className="space-y-8">
      {/* Top Banner / Trigger if not analyzed */}
      {!hasAnalysis ? (
        <div className="p-8 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold">
              <BrainCircuit size={14} />
              AI Resume Intelligence
            </div>
            <h3 className="text-2xl font-bold">Analyze & Score This Resume</h3>
            <p className="text-blue-100 text-sm max-w-xl">
              Evaluate ATS readability, detect skill coverage gaps, rate experiential impact, and
              receive actionable suggestions tailored to software engineering benchmarks.
            </p>
          </div>
          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="whitespace-nowrap px-6 py-3.5 rounded-xl font-bold bg-white text-blue-700 hover:bg-blue-50 active:scale-95 transition shadow-md flex items-center gap-2 disabled:opacity-75"
          >
            {analyzing ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                Analyzing Document...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate AI Score
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-5 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600 text-white">
              <BrainCircuit size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                AI Analysis Assessment
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-semibold">
                  {analysis.quality_assessment || 'Tier 1 Quality'}
                </span>
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Last calculated on {new Date(analysis.updated_at || Date.now()).toLocaleDateString()}
              </p>
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={analyzing}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-xs transition"
          >
            <RefreshCw size={14} className={analyzing ? 'animate-spin text-blue-500' : ''} />
            {analyzing ? 'Re-analyzing...' : 'Re-calculate Score'}
          </button>
        </div>
      )}

      {/* Main Score Grid */}
      {hasAnalysis && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Card 1: Circular Overall Score */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col items-center justify-center text-center">
            <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
              Comprehensive Resume Score
            </p>

            {/* Circular Gauge */}
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-gray-100 dark:text-gray-700"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="transparent"
                  stroke={getProgressStroke(overallScore)}
                  strokeWidth="10"
                  strokeDasharray="314"
                  strokeDashoffset={314 - (314 * overallScore) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>

              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                  {overallScore}
                </span>
                <span className="text-xs font-semibold text-gray-400 uppercase">out of 100</span>
              </div>
            </div>

            <div className="mt-4">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                  overallScore >= 80
                    ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                    : overallScore >= 65
                    ? 'bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                    : 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'
                }`}
              >
                {analysis.quality_assessment || 'Ready for Competitive Roles'}
              </span>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 max-w-xs">
                Calculated from calibrated ATS parameters, technical density, and experiential proof points.
              </p>
            </div>
          </div>

          {/* Card 2 & 3: Multi-Dimensional Breakdown Charts */}
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h4 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Target size={18} className="text-blue-600" />
                  Dimensional Score Breakdown
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Performance across key recruitment & parsing criteria
                </p>
              </div>

              {/* Chart Switcher */}
              <div className="flex rounded-lg bg-gray-100 dark:bg-gray-700 p-1">
                <button
                  onClick={() => setActiveChartType('radar')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                    activeChartType === 'radar'
                      ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-gray-500 hover:text-gray-800 dark:text-gray-400'
                  }`}
                >
                  Radar
                </button>
                <button
                  onClick={() => setActiveChartType('bar')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                    activeChartType === 'bar'
                      ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-xs'
                      : 'text-gray-500 hover:text-gray-800 dark:text-gray-400'
                  }`}
                >
                  Bar
                </button>
              </div>
            </div>

            {/* Recharts Component */}
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                {activeChartType === 'radar' ? (
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis
                      dataKey="subject"
                      tick={{ fill: '#6b7280', fontSize: 11, fontWeight: 500 }}
                    />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#9ca3af" />
                    <Radar
                      name="Score"
                      dataKey="score"
                      stroke="#3B82F6"
                      fill="#3B82F6"
                      fillOpacity={0.35}
                    />
                    <Tooltip
                      formatter={(val) => [`${val}/100`, 'Score']}
                      contentStyle={{
                        borderRadius: '12px',
                        backgroundColor: '#1f2937',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                  </RadarChart>
                ) : (
                  <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20, top: 10, bottom: 5 }}>
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <YAxis
                      dataKey="subject"
                      type="category"
                      width={100}
                      tick={{ fill: '#6b7280', fontSize: 11 }}
                    />
                    <Tooltip
                      formatter={(val) => [`${val}/100`, 'Score']}
                      contentStyle={{
                        borderRadius: '12px',
                        backgroundColor: '#1f2937',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="score" radius={[0, 8, 8, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            entry.score >= 80
                              ? SCORE_COLORS.emerald
                              : entry.score >= 60
                              ? SCORE_COLORS.blue
                              : SCORE_COLORS.amber
                          }
                        />
                      ))}
                    </Bar>
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>

            {/* Metrics Chips */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
              <div className="text-center p-1.5 rounded-lg bg-gray-50 dark:bg-gray-700/40">
                <p className="text-[10px] text-gray-500 uppercase">ATS</p>
                <p className="text-xs font-bold text-gray-900 dark:text-white">{breakdown.ats_compatibility || 0}%</p>
              </div>
              <div className="text-center p-1.5 rounded-lg bg-gray-50 dark:bg-gray-700/40">
                <p className="text-[10px] text-gray-500 uppercase">Skills</p>
                <p className="text-xs font-bold text-gray-900 dark:text-white">{breakdown.technical_skills || 0}%</p>
              </div>
              <div className="text-center p-1.5 rounded-lg bg-gray-50 dark:bg-gray-700/40">
                <p className="text-[10px] text-gray-500 uppercase">Projects</p>
                <p className="text-xs font-bold text-gray-900 dark:text-white">{breakdown.projects || 0}%</p>
              </div>
              <div className="text-center p-1.5 rounded-lg bg-gray-50 dark:bg-gray-700/40">
                <p className="text-[10px] text-gray-500 uppercase">Experience</p>
                <p className="text-xs font-bold text-gray-900 dark:text-white">{breakdown.experience || 0}%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Strengths & Weaknesses */}
      {hasAnalysis && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Strengths */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
            <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-2 mb-4">
              <CheckCircle2 size={18} />
              Identified Strengths ({analysis.strengths?.length || 0})
            </h4>

            {analysis.strengths && analysis.strengths.length > 0 ? (
              <ul className="space-y-3">
                {analysis.strengths.map((str, idx) => (
                  <li
                    key={idx}
                    className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 text-xs sm:text-sm text-gray-800 dark:text-gray-200 flex items-start gap-2.5"
                  >
                    <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-gray-400">No major strengths highlighted.</p>
            )}
          </div>

          {/* Weaknesses */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
            <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2 mb-4">
              <AlertTriangle size={18} />
              Growth Areas & Weaknesses ({analysis.weaknesses?.length || 0})
            </h4>

            {analysis.weaknesses && analysis.weaknesses.length > 0 ? (
              <ul className="space-y-3">
                {analysis.weaknesses.map((wk, idx) => (
                  <li
                    key={idx}
                    className="p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 text-xs sm:text-sm text-gray-800 dark:text-gray-200 flex items-start gap-2.5"
                  >
                    <AlertTriangle size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
                    <span>{wk}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-gray-400">Zero critical weaknesses found.</p>
            )}
          </div>
        </div>
      )}

      {/* Missing Skills & Recommendations */}
      {hasAnalysis && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Missing Core Skills */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2">
              <Target size={18} className="text-indigo-600" />
              Missing High-Demand Skills
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Frequently demanded keywords absent from your current resume draft:
            </p>

            {analysis.missing_skills && analysis.missing_skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {analysis.missing_skills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 text-indigo-700 dark:text-indigo-300 text-xs font-semibold"
                  >
                    + {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400">All primary core keywords are present.</p>
            )}
          </div>

          {/* Recommendations */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-2">
              <TrendingUp size={18} className="text-blue-600" />
              Actionable Recommendations
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              High-leverage adjustments to maximize recruiter visibility:
            </p>

            {analysis.recommendations && analysis.recommendations.length > 0 ? (
              <ul className="space-y-2.5">
                {analysis.recommendations.map((rec, idx) => (
                  <li
                    key={idx}
                    className="p-3 rounded-xl bg-gray-50 dark:bg-gray-700/30 text-xs sm:text-sm text-gray-700 dark:text-gray-300 flex items-start gap-2.5"
                  >
                    <ArrowRight size={15} className="text-blue-500 flex-shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-gray-400">No additional actions needed.</p>
            )}
          </div>
        </div>
      )}

      {/* AI Resume Wording Improvement Sandbox */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Wand2 size={18} className="text-purple-600" />
              AI Bullet Point & Wording Improver
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Enhance passive phrasing with leadership action verbs without inventing unverified facts.
            </p>
          </div>

          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-900">
            Factual Integrity Guardrail
          </span>
        </div>

        {/* Input Text Area */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-gray-600 dark:text-gray-300">
            Paste or select a bullet point to enhance:
          </label>
          <div className="relative">
            <textarea
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="e.g. helped build a website and worked with db and fixed bugs"
              className="w-full rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/60 p-3.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <Info size={14} className="text-blue-500" />
              <span>Never fabricates metrics, tools, or employment history.</span>
            </div>

            <button
              onClick={handleImprove}
              disabled={improving || !inputText.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-purple-600 hover:bg-purple-700 active:scale-95 transition shadow-sm disabled:opacity-50"
            >
              <Wand2 size={16} className={improving ? 'animate-spin' : ''} />
              {improving ? 'Polishing Wording...' : 'Enhance with AI'}
            </button>
          </div>
        </div>

        {/* Improvement Comparison View */}
        <AnimatePresence>
          {improvementResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="p-5 rounded-xl border border-purple-200 dark:border-purple-900/60 bg-purple-50/40 dark:bg-purple-950/20 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                {/* Original */}
                <div className="p-3.5 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                  <p className="text-[11px] font-bold text-gray-400 uppercase mb-1">Original Draft:</p>
                  <p className="text-gray-600 dark:text-gray-400">{improvementResult.original}</p>
                </div>

                {/* Improved */}
                <div className="p-3.5 rounded-lg bg-white dark:bg-gray-800 border border-purple-300 dark:border-purple-700 relative">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase">
                      AI Enhanced Version:
                    </p>
                    <button
                      onClick={copyImproved}
                      className="inline-flex items-center gap-1 text-xs text-purple-600 hover:text-purple-700 font-semibold"
                    >
                      {copiedImproved ? (
                        <>
                          <Check size={13} className="text-emerald-500" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-gray-900 dark:text-gray-100 font-medium leading-relaxed">
                    {improvementResult.improved}
                  </p>
                </div>
              </div>

              {/* Action Verbs Added */}
              {improvementResult.action_verbs_added?.length > 0 && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-gray-500 dark:text-gray-400">Action Verbs Incorporated:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {improvementResult.action_verbs_added.map((verb, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 font-bold text-[11px]"
                      >
                        {verb}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Mandatory Review Notice */}
              <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
                <ShieldCheck size={16} className="text-amber-600 dark:text-amber-400 flex-shrink-0" />
                <span>
                  <strong>User Review Required:</strong> {improvementResult.disclaimer}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
