import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Map, Clock, CheckCircle2, Circle, PlayCircle, Loader2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Roadmap() {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const fetchRoadmap = async () => {
    try {
      const res = await axios.get('/roadmap');
      setRoadmap(res.data.data);
    } catch (e) {
      toast.error('Failed to load roadmap');
    } finally {
      setLoading(false);
    }
  };

  const generateRoadmap = async () => {
    setGenerating(true);
    try {
      await axios.post('/roadmap/generate');
      toast.success('Roadmap generated successfully');
      fetchRoadmap();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to generate roadmap');
    } finally {
      setGenerating(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`/roadmap/items/${id}`, { status });
      // update local state
      setRoadmap(prev => {
        const updatedItems = prev.items.map(item => item.id === id ? { ...item, status } : item);
        const completed = updatedItems.filter(i => i.status === 'COMPLETED').length;
        const progress_percentage = Math.round((completed / updatedItems.length) * 100);
        return { ...prev, items: updatedItems, progress_percentage };
      });
      toast.success('Status updated');
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div className="p-8 text-center animate-pulse">Loading Roadmap...</div>;

  if (!roadmap) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center p-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <Map size={48} className="mx-auto text-indigo-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Your AI Learning Journey</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-8">
          Based on your skill gap analysis, we can generate a personalized, step-by-step learning roadmap tailored to help you land your target career.
        </p>
        <button 
          onClick={generateRoadmap}
          disabled={generating}
          className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-indigo-700 transition flex items-center gap-2 mx-auto disabled:opacity-50"
        >
          {generating ? <Loader2 className="animate-spin" /> : <Map />}
          {generating ? 'Generating your path...' : 'Generate Personalized Roadmap'}
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-2">{roadmap.title}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1"><Clock size={16}/> {roadmap.estimated_total_hours} Hours Total</span>
              <span className="flex items-center gap-1"><CheckCircle2 size={16}/> {roadmap.items.length} Milestones</span>
            </div>
          </div>
          
          <div className="w-full md:w-48">
            <div className="flex justify-between text-sm mb-1 font-semibold text-gray-700 dark:text-gray-300">
              <span>Progress</span>
              <span>{roadmap.progress_percentage}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
              <div className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${roadmap.progress_percentage}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative pl-4 sm:pl-8">
        <div className="absolute left-[27px] sm:left-[43px] top-4 bottom-4 w-0.5 bg-gray-200 dark:bg-gray-700"></div>
        
        <div className="space-y-8">
          {roadmap.items.map((item, idx) => {
            const isCompleted = item.status === 'COMPLETED';
            const isInProgress = item.status === 'IN_PROGRESS';
            
            return (
              <div key={item.id} className="relative z-10 flex gap-4 sm:gap-6">
                
                {/* Timeline Icon */}
                <div className="shrink-0 mt-1">
                  <div className={`w-8 h-8 rounded-full border-4 border-white dark:border-gray-900 flex items-center justify-center
                    ${isCompleted ? 'bg-green-500 text-white' : isInProgress ? 'bg-indigo-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                    {isCompleted ? <CheckCircle2 size={16} /> : isInProgress ? <PlayCircle size={16} /> : <Circle size={12} />}
                  </div>
                </div>

                {/* Content Card */}
                <div className={`flex-1 bg-white dark:bg-gray-800 rounded-xl p-5 sm:p-6 shadow-sm border-2 transition-colors 
                  ${isCompleted ? 'border-green-100 dark:border-green-900/30' : isInProgress ? 'border-indigo-500 dark:border-indigo-500/50' : 'border-gray-100 dark:border-gray-700'}`}>
                  
                  <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-1">Phase {item.phase_order}</div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">{item.skill_name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{item.description}</p>
                    </div>
                    
                    <div className="shrink-0 flex items-center gap-2">
                      <select 
                        value={item.status}
                        onChange={(e) => updateStatus(item.id, e.target.value)}
                        className={`text-sm font-semibold rounded-lg px-3 py-1.5 border-0 cursor-pointer outline-none ring-2 ring-inset 
                          ${isCompleted ? 'bg-green-50 text-green-700 ring-green-200 dark:bg-green-900/20 dark:text-green-400 dark:ring-green-900/50' : 
                            isInProgress ? 'bg-indigo-50 text-indigo-700 ring-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-400 dark:ring-indigo-900/50' : 
                            'bg-gray-50 text-gray-700 ring-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:ring-gray-700'}`}
                      >
                        <option value="NOT_STARTED">Not Started</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="COMPLETED">Completed</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="bg-gray-50 dark:bg-gray-700/30 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                      <span className="text-xs text-gray-500 uppercase font-semibold block mb-1">Learning Objectives</span>
                      <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1 list-disc pl-4">
                        {item.learning_objectives.map((obj, i) => <li key={i}>{obj}</li>)}
                      </ul>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <Clock size={16} className="text-gray-400"/> {item.estimated_hours} Hours Estimated
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <ArrowRight size={16} className="text-gray-400"/> Task: {item.practice_task}
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
