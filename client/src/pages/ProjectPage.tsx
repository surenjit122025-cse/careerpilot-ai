import { useState, useEffect } from 'react';
import { Briefcase, Code2, Rocket, GitBranch } from 'lucide-react';
import { api } from '../services/api';

export default function ProjectPage() {
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<any>(null);

  const generateProject = async () => {
    setLoading(true);
    try {
      const data = await api.post('/ai/project', { targetRole: 'AI/ML Engineer' });
      setProject(data);
    } catch (error) {
      console.error('Failed to generate project', error);
      setProject({
        title: "AI Document Chatbot with RAG",
        difficulty: "Intermediate",
        objective: "Build a full-stack application that allows users to upload PDFs and ask questions using LangChain and a Vector Database.",
        techStack: ["Python", "FastAPI", "React", "Pinecone", "LangChain"],
        milestones: [
          "Setup FastAPI backend and React frontend",
          "Implement PDF parsing and chunking logic",
          "Integrate OpenAI embeddings and Pinecone Vector DB",
          "Create the conversational UI and connect LangChain RetrievalQA"
        ]
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateProject();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-slate-600 dark:text-slate-400">AI is brainstorming a unique project for your portfolio...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-primary-600 dark:text-primary-400" />
            AI Project Generator
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-2">Generate resume-ready projects tailored to your skill gaps.</p>
        </div>
        <button onClick={generateProject} className="btn-primary">Generate New Project</button>
      </header>

      <div className="glass-card overflow-hidden">
        <div className="bg-gradient-to-r from-primary-600 to-emerald-500 p-8 text-white">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-sm font-bold tracking-wide mb-4">
            {project.difficulty} Level
          </div>
          <h2 className="text-3xl font-bold mb-4">{project.title}</h2>
          <p className="text-primary-50 text-lg max-w-2xl">{project.objective}</p>
        </div>

        <div className="p-8 space-y-8">
          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Code2 className="w-6 h-6 text-primary-500" />
              Required Tech Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech: string) => (
                <span key={tech} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-medium border border-slate-200 dark:border-slate-700">
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Rocket className="w-6 h-6 text-primary-500" />
              Development Milestones
            </h3>
            <div className="space-y-4">
              {project.milestones.map((milestone: string, i: number) => (
                <div key={i} className="flex gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                  <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400 flex items-center justify-center font-bold flex-shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 font-medium pt-1">{milestone}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-4">
            <button className="px-6 py-2 border border-slate-300 dark:border-slate-600 rounded-lg font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2">
              <GitBranch className="w-4 h-4" />
              Create GitHub Repo
            </button>
            <button className="btn-primary">Start Project</button>
          </div>
        </div>
      </div>
    </div>
  );
}
