import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Zap, AlertCircle, CheckCircle2, ChevronRight, Layers, Database, Cpu, Activity } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Skills() {
  const [gaps, setGaps] = useState(null);
  const [matched, setMatched] = useState([]);
  const [graph, setGraph] = useState(null);
  const [matchScore, setMatchScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('gaps'); // 'gaps' or 'graph'

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [gapsRes, graphRes] = await Promise.all([
        axios.get('/skills/gaps'),
        axios.get('/skills/graph')
      ]);
      setGaps(gapsRes.data.data.gaps);
      setMatched(gapsRes.data.data.matched);
      setMatchScore(gapsRes.data.data.matchScore);
      setGraph(graphRes.data.data);
    } catch (e) {
      if (e.response?.status === 400) {
         toast.error("Please select a Target Career in the Career tab first.");
      } else {
         toast.error('Failed to load skills data');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center animate-pulse">Loading Skill Gap Analysis...</div>;
  if (!gaps && !loading) return <div className="p-8 text-center text-gray-500">Go to the Career tab to select a Target Career first.</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Skill Gap Analysis</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Comparing your skills against <span className="font-semibold text-blue-600 dark:text-blue-400">{graph?.name || 'Target Career'}</span></p>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center font-bold text-xl">
            {matchScore}%
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Overall Match</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">{matched.length} Skills Acquired</p>
          </div>
        </div>
      </div>

      <div className="flex space-x-1 bg-gray-200 dark:bg-gray-700 p-1 rounded-lg w-full max-w-sm">
        <button 
          onClick={() => setActiveTab('gaps')}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'gaps' ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm' : 'text-gray-600 dark:text-gray-300'}`}
        >
          Priority Gaps
        </button>
        <button 
          onClick={() => setActiveTab('graph')}
          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'graph' ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm' : 'text-gray-600 dark:text-gray-300'}`}
        >
          Skill Graph
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'gaps' ? (
          <motion.div key="gaps" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <SkillPriorityCard 
                title="Critical Priority" 
                icon={<AlertCircle className="text-red-500" />}
                skills={gaps.Critical} 
                color="red"
                reason="These are fundamental requirements for the role. Employers screen heavily for these."
              />
              
              <SkillPriorityCard 
                title="High Priority" 
                icon={<Zap className="text-orange-500" />}
                skills={gaps.High} 
                color="orange"
                reason="Core competencies that distinguish strong candidates. Highly recommended."
              />
              
              <SkillPriorityCard 
                title="Medium Priority" 
                icon={<Layers className="text-yellow-500" />}
                skills={gaps.Medium} 
                color="yellow"
                reason="Nice-to-have skills that offer a competitive edge in specialized tasks."
              />

            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <CheckCircle2 className="text-green-500" /> Acquired Skills ({matched.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {matched.map((m, i) => (
                  <div key={i} className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-700/30">
                    <span className="font-medium text-gray-800 dark:text-gray-200">{m.name}</span>
                    <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 px-2 py-1 rounded">{m.student_proficiency}</span>
                  </div>
                ))}
                {matched.length === 0 && <p className="text-gray-500 text-sm">No matched skills yet.</p>}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div key="graph" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="bg-gray-900 rounded-xl p-8 shadow-inner overflow-x-auto">
            {/* Interactive Graph Visualization */}
            <div className="min-w-[700px] flex flex-col items-center py-10">
              
              {/* Root */}
              <div className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-xl shadow-lg border-2 border-indigo-400 z-10">
                {graph?.name}
              </div>
              
              <div className="w-0.5 h-12 bg-indigo-500/50"></div>
              
              {/* Branches */}
              <div className="flex justify-center w-full relative">
                <div className="absolute top-0 w-3/4 h-0.5 bg-indigo-500/50"></div>
                
                {graph?.children?.map((node, i) => (
                  <div key={i} className="flex flex-col items-center w-1/2 relative">
                    <div className="w-0.5 h-6 bg-indigo-500/50"></div>
                    <div className="bg-gray-800 text-indigo-300 border border-indigo-500/30 px-6 py-2 rounded-lg font-semibold z-10">
                      {node.name}
                    </div>
                    <div className="w-0.5 h-6 bg-indigo-500/50"></div>
                    
                    <div className="flex flex-wrap justify-center gap-3 px-4 mt-2">
                      {node.children?.map((skill, j) => {
                        const isMissing = 
                          gaps.Critical?.find(s => s.name === skill.name) || 
                          gaps.High?.find(s => s.name === skill.name) || 
                          gaps.Medium?.find(s => s.name === skill.name);
                        
                        return (
                          <div 
                            key={j} 
                            className={`px-4 py-2 rounded-lg text-sm font-medium border shadow-sm transition-transform hover:scale-105 cursor-default ${
                              isMissing 
                                ? 'bg-gray-800 border-red-500/50 text-red-200' 
                                : 'bg-green-900/30 border-green-500/50 text-green-200'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {isMissing ? <AlertCircle size={14} className="text-red-400" /> : <CheckCircle2 size={14} className="text-green-400" />}
                              {skill.name}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    
                    {/* Prerequisites Mock Branching */}
                    <div className="w-0.5 h-6 bg-indigo-500/50 mt-4"></div>
                    <div className="border border-dashed border-gray-600 px-4 py-1 text-xs text-gray-500 rounded-full">Prerequisites</div>
                    
                  </div>
                ))}
              </div>
              
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function SkillPriorityCard({ title, icon, skills, color, reason }) {
  const colorMap = {
    red: 'bg-red-50 border-red-200 dark:bg-red-900/10 dark:border-red-900/30 text-red-900 dark:text-red-100',
    orange: 'bg-orange-50 border-orange-200 dark:bg-orange-900/10 dark:border-orange-900/30 text-orange-900 dark:text-orange-100',
    yellow: 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/10 dark:border-yellow-900/30 text-yellow-900 dark:text-yellow-100'
  };
  
  const badgeMap = {
    red: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    orange: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
    yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'
  };

  return (
    <div className={`p-6 rounded-xl border ${colorMap[color]} flex flex-col h-full`}>
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <h3 className="font-bold text-lg">{title}</h3>
      </div>
      <p className="text-xs opacity-80 mb-4">{reason}</p>
      
      <div className="flex-1">
        {skills && skills.length > 0 ? (
          <ul className="space-y-3">
            {skills.map((s, i) => (
              <li key={i} className="flex flex-col bg-white/50 dark:bg-gray-800/50 p-3 rounded-lg">
                <span className="font-semibold text-sm">{s.name}</span>
                <div className="flex justify-between items-center mt-2">
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${badgeMap[color]}`}>
                    Req: {s.required_proficiency}
                  </span>
                  <span className="text-[10px] text-gray-500 uppercase">{s.category || 'Technical'}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-60">
            <CheckCircle2 size={32} className="mb-2 opacity-50" />
            <p className="text-sm">No {title.toLowerCase()} gaps!</p>
          </div>
        )}
      </div>
    </div>
  );
}
