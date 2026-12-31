import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Target, CheckCircle2, AlertTriangle, ArrowRight, BrainCircuit, Activity } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Career() {
  const [currentCareer, setCurrentCareer] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [currentRes, recsRes] = await Promise.all([
        axios.get('/career/current'),
        axios.get('/career/recommendations')
      ]);
      setCurrentCareer(currentRes.data.data);
      setRecommendations(recsRes.data.data || []);
    } catch {
      toast.error('Failed to load career data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [currentRes, recsRes] = await Promise.all([
          axios.get('/career/current'),
          axios.get('/career/recommendations')
        ]);
        if (!active) return;
        setCurrentCareer(currentRes.data.data);
        setRecommendations(recsRes.data.data || []);
      } catch {
        if (active) toast.error('Failed to load career data');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const generateRecommendations = async () => {
    setGenerating(true);
    try {
      const res = await axios.post('/career/recommend');
      setRecommendations(res.data.data || []);
      toast.success('AI recommendations generated successfully');
    } catch {
      toast.error('Failed to generate recommendations');
    } finally {
      setGenerating(false);
    }
  };

  const selectCareer = async (id) => {
    try {
      await axios.post('/career/select', { career_role_id: id });
      toast.success('Target career updated successfully');
      fetchData();
    } catch {
      toast.error('Failed to set target career');
    }
  };

  if (loading) return <div className="p-8 text-center animate-pulse">Loading career data...</div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      
      {/* Header & Current Target */}
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center">
            <Target size={32} />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Your Target Career</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {currentCareer ? currentCareer.title : 'No target selected'}
            </h2>
            {currentCareer && (
              <span className="inline-block mt-2 text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 px-2 py-1 rounded">Active Tracking</span>
            )}
          </div>
        </div>
        <button 
          onClick={generateRecommendations}
          disabled={generating}
          className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition flex items-center gap-2 disabled:opacity-50"
        >
          {generating ? <Activity className="animate-spin" /> : <BrainCircuit />}
          {generating ? 'Analyzing Profile...' : 'AI Career Match'}
        </button>
      </div>

      {/* Recommendations List */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">AI Recommendations</h3>
        
        {recommendations.length === 0 ? (
          <div className="text-center p-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 text-gray-500">
            Click "AI Career Match" to discover roles tailored to your skills and interests.
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {recommendations.map((rec) => (
              <div key={rec.id} className={`bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border-2 transition-colors ${currentCareer?.id === rec.career_role_id ? 'border-blue-500' : 'border-gray-100 dark:border-gray-700'}`}>
                
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">{rec.title}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1">{rec.description}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{rec.match_score}%</span>
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Match</p>
                  </div>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-lg mb-4 text-sm text-blue-900 dark:text-blue-100 border border-blue-100 dark:border-blue-800/50">
                  <span className="font-semibold block mb-1">Why this fits:</span>
                  {rec.reasoning}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <span className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-1 mb-2"><CheckCircle2 size={14} className="text-green-500"/> Matched Skills</span>
                    <div className="flex flex-wrap gap-1">
                      {rec.matching_skills?.slice(0,4).map((s,i) => (
                        <span key={i} className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded">{s}</span>
                      ))}
                      {rec.matching_skills?.length > 4 && <span className="text-xs text-gray-500 pt-1">+{rec.matching_skills.length - 4} more</span>}
                      {rec.matching_skills?.length === 0 && <span className="text-xs text-gray-400">None</span>}
                    </div>
                  </div>
                  
                  <div>
                    <span className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-1 mb-2"><AlertTriangle size={14} className="text-orange-500"/> Missing Skills</span>
                    <div className="flex flex-wrap gap-1">
                      {rec.missing_skills?.slice(0,4).map((s,i) => (
                        <span key={i} className="text-xs bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-2 py-1 rounded">{s}</span>
                      ))}
                      {rec.missing_skills?.length > 4 && <span className="text-xs text-gray-500 pt-1">+{rec.missing_skills.length - 4} more</span>}
                      {rec.missing_skills?.length === 0 && <span className="text-xs text-green-500">Perfect Match!</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-300 flex items-center gap-2">
                    <ArrowRight size={16} className="text-indigo-500" />
                    <span className="truncate max-w-[200px] sm:max-w-xs">{rec.recommended_next_step}</span>
                  </div>
                  
                  {currentCareer?.id !== rec.career_role_id ? (
                    <button 
                      onClick={() => selectCareer(rec.career_role_id)}
                      className="shrink-0 bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-800 dark:hover:bg-gray-100 transition"
                    >
                      Select Target
                    </button>
                  ) : (
                    <button disabled className="shrink-0 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1">
                      <CheckCircle2 size={16}/> Selected
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </motion.div>
  );
}
