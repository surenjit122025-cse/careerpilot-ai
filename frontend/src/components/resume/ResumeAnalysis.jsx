import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { CheckCircle2, XCircle, AlertTriangle, ArrowRight, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function ResumeAnalysis({ resumeId, updateTrigger }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [improveText, setImproveText] = useState('');
  const [improvedText, setImprovedText] = useState('');
  const [improving, setImproving] = useState(false);

  useEffect(() => {
    if (!resumeId) return undefined;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/resume/${resumeId}/analysis`);
        if (active) setData(res.data.data.analysis);
      } catch {
        if (active) toast.error('Failed to load analysis');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [resumeId, updateTrigger]);

  const handleImprove = async () => {
    if (!improveText) return;
    setImproving(true);
    try {
      const res = await axios.post('/resume/improve', { text: improveText });
      setImprovedText(res.data.data.improved);
      toast.success('Text improved!');
    } catch {
      toast.error('Failed to improve text');
    } finally {
      setImproving(false);
    }
  };

  if (loading) return <div className="p-8 text-center animate-pulse">Loading AI Analysis...</div>;
  if (!data) return <div className="p-8 text-center text-gray-500">No AI analysis available for this resume yet. Please run Parse & Analyze.</div>;

  const chartData = data.breakdown ? [
    { name: 'ATS Compatibility', value: data.breakdown.ats_compatibility || 0 },
    { name: 'Technical Skills', value: data.breakdown.technical_skills || 0 },
    { name: 'Projects', value: data.breakdown.projects || 0 },
    { name: 'Experience', value: data.breakdown.experience || 0 },
    { name: 'Education', value: data.breakdown.education || 0 }
  ] : [];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 mt-6">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-8 text-white flex flex-col md:flex-row items-center justify-between shadow-lg">
        <div>
          <h2 className="text-3xl font-bold mb-2">Resume Score: {data.overall_score}/100</h2>
          <p className="text-blue-100">{data.overall_feedback}</p>
        </div>
        <div className="w-32 h-32 mt-6 md:mt-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} innerRadius={35} outerRadius={50} paddingAngle={2} dataKey="value">
                {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
            <CheckCircle2 className="text-green-500" /> Strengths
          </h3>
          <ul className="space-y-3">
            {data.strengths?.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                <ArrowRight size={16} className="text-green-500 mt-1 shrink-0" /> <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
            <XCircle className="text-red-500" /> Weaknesses
          </h3>
          <ul className="space-y-3">
            {data.weaknesses?.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                <ArrowRight size={16} className="text-red-500 mt-1 shrink-0" /> <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {(data.missing_keywords?.length > 0 || data.recommendations) && (
        <div className="bg-orange-50 dark:bg-orange-900/20 p-6 rounded-xl border border-orange-100 dark:border-orange-900/30">
          <h3 className="text-lg font-bold text-orange-800 dark:text-orange-300 flex items-center gap-2 mb-4">
            <AlertTriangle /> Recommendations & Missing Skills
          </h3>
          {data.missing_keywords?.length > 0 && (
            <div className="mb-4">
              <span className="font-semibold text-orange-800 dark:text-orange-300">Missing Keywords: </span>
              {data.missing_keywords.map((k, i) => (
                <span key={i} className="inline-block bg-orange-200 dark:bg-orange-800 text-orange-900 dark:text-orange-100 px-2 py-1 rounded text-xs ml-2">{k}</span>
              ))}
            </div>
          )}
          {data.recommendations && <p className="text-orange-800 dark:text-orange-200">{data.recommendations}</p>}
        </div>
      )}

      {/* AI Resume Improvement Tool */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-blue-100 dark:border-blue-900/50">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
          <Wand2 className="text-blue-500" /> AI Bullet Point Improver
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Paste a bullet point from your resume here. The AI will enhance its impact and action verbs. 
          <strong className="text-blue-600 dark:text-blue-400 ml-1">Always review AI suggestions to ensure they reflect your actual experience.</strong>
        </p>
        
        <div className="flex flex-col md:flex-row gap-4">
          <textarea 
            className="flex-1 p-3 border dark:border-gray-600 dark:bg-gray-700 rounded-lg min-h-[100px] text-sm focus:ring-2 focus:ring-blue-500"
            placeholder="e.g. I made a website using React that was fast."
            value={improveText}
            onChange={(e) => setImproveText(e.target.value)}
          ></textarea>
          
          <button 
            onClick={handleImprove} 
            disabled={improving || !improveText}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 self-start md:self-stretch flex items-center gap-2"
          >
            {improving ? 'Enhancing...' : 'Improve'} <Wand2 size={16} />
          </button>
          
          <div className="flex-1 p-3 border border-green-200 dark:border-green-900/50 bg-green-50 dark:bg-green-900/10 rounded-lg min-h-[100px] text-sm relative">
            {improvedText ? (
              <p className="text-gray-800 dark:text-gray-200">{improvedText}</p>
            ) : (
              <p className="text-gray-400 italic">Improved version will appear here...</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
