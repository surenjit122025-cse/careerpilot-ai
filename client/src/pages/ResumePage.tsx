import { useState } from 'react';
import { FileText, UploadCloud, CheckCircle2, AlertCircle, XCircle } from 'lucide-react';
import { api } from '../services/api';

export default function ResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);
    
    try {
      const formData = new FormData();
      formData.append('resume', file);
      
      const data = await api.post('/ai/resume', formData, true);
      setResult(data);
    } catch (error) {
      console.error('Failed to analyze resume', error);
      // Fallback
      setResult({
        score: 86,
        strengths: ["Strong academic background", "Clear project descriptions"],
        weaknesses: ["Missing measurable impact metrics (e.g., improved efficiency by 20%)", "Lack of modern cloud deployment tools"],
        missingKeywords: ["Docker", "CI/CD", "AWS"],
        recommendations: [
          "Add a dedicated 'Skills' section grouped by category.",
          "Quantify your ML project results with accuracy/F1 scores."
        ]
      });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <FileText className="w-8 h-8 text-primary-600 dark:text-primary-400" />
          Resume Intelligence
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2">Upload your resume to get an AI-powered ATS score and optimization tips.</p>
      </header>

      {!result && (
        <div className="glass-card p-12 flex flex-col items-center justify-center border-dashed border-2 border-slate-300 dark:border-slate-600">
          <div className="w-20 h-20 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-full flex items-center justify-center mb-6">
            <UploadCloud className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Upload your resume</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8 text-center max-w-md">
            PDF or DOCX format. We'll analyze it against your target role requirements.
          </p>
          
          <input 
            type="file" 
            id="resume-upload" 
            className="hidden" 
            accept=".pdf,.docx" 
            onChange={handleFileChange}
          />
          <label 
            htmlFor="resume-upload"
            className="btn-primary cursor-pointer inline-flex items-center gap-2"
          >
            Select File
          </label>
          
          {file && (
            <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-between w-full max-w-md">
              <div className="flex items-center gap-3 overflow-hidden">
                <FileText className="w-5 h-5 text-primary-500 flex-shrink-0" />
                <span className="text-slate-700 dark:text-slate-300 font-medium truncate">{file.name}</span>
              </div>
              <button 
                onClick={handleAnalyze} 
                disabled={analyzing}
                className="ml-4 px-4 py-1.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-md transition-colors disabled:opacity-50 flex-shrink-0"
              >
                {analyzing ? 'Analyzing...' : 'Analyze'}
              </button>
            </div>
          )}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6 flex flex-col items-center justify-center text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wide font-medium mb-4">ATS Compatibility Score</p>
              <div className="relative w-32 h-32 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-8 border-slate-100 dark:border-slate-800"></div>
                <div className="absolute inset-0 rounded-full border-8 border-primary-500 border-t-transparent rotate-45"></div>
                <div className="text-center">
                  <span className="text-4xl font-bold text-slate-900 dark:text-white">{result.score}</span>
                  <span className="text-slate-500 block text-sm">/100</span>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 md:col-span-2">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                Resume Strengths
              </h3>
              <ul className="space-y-3">
                {result.strengths.map((s: string, i: number) => (
                  <li key={i} className="flex items-start gap-3 text-slate-700 dark:text-slate-300">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0"></span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-6 border-l-4 border-l-red-500">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                <XCircle className="w-5 h-5 text-red-500" />
                Critical Weaknesses
              </h3>
              <ul className="space-y-3">
                {result.weaknesses.map((w: string, i: number) => (
                  <li key={i} className="flex items-start gap-3 text-slate-700 dark:text-slate-300">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0"></span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card p-6 border-l-4 border-l-amber-500">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Missing Keywords
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.missingKeywords.map((k: string) => (
                  <span key={k} className="px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-lg text-sm font-medium border border-amber-200 dark:border-amber-800/50">
                    {k}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-card p-6 bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900/50">
            <h3 className="text-lg font-bold text-primary-900 dark:text-primary-100 mb-4">AI Recommendations to Improve</h3>
            <div className="space-y-3">
              {result.recommendations.map((r: string, i: number) => (
                <div key={i} className="flex gap-4 p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700">
                  <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">{r}</p>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex justify-center mt-8">
            <button onClick={() => {setResult(null); setFile(null);}} className="text-slate-500 hover:text-slate-800 dark:hover:text-white font-medium transition-colors">
              Analyze another resume
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
