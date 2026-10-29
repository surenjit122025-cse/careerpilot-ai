import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FolderOpen, Terminal, Rocket, CheckCircle2, ChevronDown, ChevronUp, Clock, Target, Box, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await axios.get('/projects');
      setProjects(res.data.data);
    } catch (e) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const generateProjects = async () => {
    setGenerating(true);
    try {
      await axios.post('/projects/recommend');
      toast.success('Projects recommended successfully');
      fetchProjects();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to recommend projects');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return <div className="p-8 text-center animate-pulse">Loading Recommended Projects...</div>;

  if (projects.length === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center p-12 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 max-w-2xl mx-auto mt-12">
        <FolderOpen size={48} className="mx-auto text-indigo-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Build Your Portfolio</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          Based on your career goals, current skills, and interests, our AI can curate a personalized list of high-impact projects designed to close your skill gaps and impress recruiters.
        </p>
        <button 
          onClick={generateProjects}
          disabled={generating}
          className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-indigo-700 transition flex items-center gap-2 mx-auto disabled:opacity-50"
        >
          {generating ? <Loader2 className="animate-spin" /> : <Rocket />}
          {generating ? 'Curating Projects...' : 'Generate Project Recommendations'}
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 max-w-5xl mx-auto">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Terminal className="text-indigo-500" /> AI Project Recommendations
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            Tailored projects to bridge your gaps and build production-level experience.
          </p>
        </div>
        <button 
          onClick={generateProjects}
          disabled={generating}
          className="text-sm bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition flex items-center gap-2 disabled:opacity-50"
        >
          {generating ? <Loader2 size={16} className="animate-spin" /> : <Rocket size={16} />}
          {generating ? 'Updating...' : 'Regenerate'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {projects.map((proj) => (
          <div key={proj.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-all duration-200 hover:shadow-md">
            
            {/* Header */}
            <div 
              className="p-6 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
              onClick={() => setExpandedId(expandedId === proj.id ? null : proj.id)}
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">{proj.title}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded font-bold uppercase tracking-wider
                    ${proj.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' :
                      proj.difficulty === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'}`}>
                    {proj.difficulty}
                  </span>
                  <span className="text-xs bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider flex items-center gap-1">
                    <Target size={12}/> Impact: {proj.career_relevance}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 max-w-3xl">
                  {proj.problem_statement}
                </p>
              </div>

              <div className="shrink-0">
                <button className="p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition">
                  {expandedId === proj.id ? <ChevronUp size={24} /> : <ChevronDown size={24} />}
                </button>
              </div>
            </div>

            {/* Expanded Content */}
            {expandedId === proj.id && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="border-t border-gray-100 dark:border-gray-700 p-6 bg-gray-50/50 dark:bg-gray-900/20">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  
                  {/* Left Column */}
                  <div className="lg:col-span-2 space-y-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
                        <Box size={18} className="text-indigo-500" /> Milestones & Execution
                      </h4>
                      <ul className="space-y-3">
                        {proj.milestones.map((ms, idx) => (
                          <li key={idx} className="flex items-start gap-3 bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-400 flex items-center justify-center text-xs font-bold">
                              {idx + 1}
                            </span>
                            <span className="text-sm text-gray-700 dark:text-gray-300 mt-0.5">{ms}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2 mb-2">
                        <CheckCircle2 size={18} className="text-green-500" /> Expected Outcome
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 p-3 bg-green-50 dark:bg-green-900/10 rounded-lg border border-green-100 dark:border-green-900/30">
                        {proj.expected_outcome}
                      </p>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-6">
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm uppercase tracking-wider mb-3">Skills Targeted</h4>
                      <div className="flex flex-wrap gap-2">
                        {proj.skills_learned.map((skill, idx) => (
                          <span key={idx} className="bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900/50 px-3 py-1 rounded text-xs font-semibold">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm uppercase tracking-wider mb-3">Tech Stack</h4>
                      <div className="flex flex-wrap gap-2">
                        {proj.technology_stack.map((tech, idx) => (
                          <span key={idx} className="bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200 px-3 py-1 rounded text-xs font-semibold">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

          </div>
        ))}
      </div>

    </motion.div>
  );
}
