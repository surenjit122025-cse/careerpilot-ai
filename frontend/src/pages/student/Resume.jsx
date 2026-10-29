import { useState, useEffect } from 'react';
import axios from 'axios';
import { UploadCloud, FileText, CheckCircle, Clock, Trash2, AlertCircle, Wand2 } from 'lucide-react';
import toast from 'react-hot-toast';
import ResumeAnalysis from '../../components/resume/ResumeAnalysis.jsx';

export default function Resume() {
  const [file, setFile] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [parsingId, setParsingId] = useState(null);
  const [analyzingId, setAnalyzingId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const res = await axios.get('/resume');
      setResumes(res.data.data);
    } catch (e) {
      toast.error('Failed to load resumes');
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && (selected.type === 'application/pdf' || selected.type.includes('wordprocessingml'))) {
      if (selected.size > 5 * 1024 * 1024) {
        toast.error('File too large. Max 5MB');
      } else {
        setFile(selected);
      }
    } else {
      toast.error('Invalid file type. Only PDF and DOCX');
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append('resume', file);
    
    setUploading(true);
    try {
      const res = await axios.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Resume uploaded successfully');
      setFile(null);
      fetchResumes();
      
      triggerParse(res.data.data.id);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const triggerParse = async (id) => {
    setParsingId(id);
    try {
      await axios.post('/resume/parse', { id });
      toast.success('Resume parsed successfully');
      fetchResumes();
    } catch (e) {
      toast.error('Failed to parse resume');
    } finally {
      setParsingId(null);
    }
  };

  const triggerAnalyze = async (id) => {
    setAnalyzingId(id);
    try {
      await axios.post('/resume/analyze', { id });
      toast.success('Resume analyzed by AI successfully');
      setRefreshKey(prev => prev + 1);
    } catch (e) {
      toast.error('Failed to analyze resume');
    } finally {
      setAnalyzingId(null);
    }
  };

  const deleteResume = async (id) => {
    try {
      await axios.delete(`/resume/${id}`);
      toast.success('Resume deleted');
      fetchResumes();
    } catch (e) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Resume Manager</h1>

      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl border border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
          <UploadCloud className="text-blue-500" size={32} />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Upload your resume</h3>
        <p className="text-gray-500 dark:text-gray-400 mt-1 mb-6 text-sm">PDF, DOCX up to 5MB</p>
        
        <input type="file" id="resume-upload" className="hidden" accept=".pdf,.docx" onChange={handleFileChange} />
        <label htmlFor="resume-upload" className="bg-blue-600 text-white px-6 py-2 rounded-lg cursor-pointer hover:bg-blue-700 transition">
          Browse Files
        </label>
        
        {file && (
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center gap-3">
            <FileText size={20} className="text-gray-500" />
            <span className="text-sm font-medium dark:text-gray-200">{file.name}</span>
            <button onClick={handleUpload} disabled={uploading} className="ml-4 bg-green-600 text-white px-3 py-1 text-sm rounded hover:bg-green-700 disabled:opacity-50">
              {uploading ? 'Uploading...' : 'Upload & Parse'}
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Your Resumes</h2>
        {resumes.length === 0 && <p className="text-gray-500 dark:text-gray-400">No resumes uploaded yet.</p>}
        
        {resumes.map(r => (
          <div key={r.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg">
                  <FileText size={24} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">{r.file_name}</h4>
                  <div className="flex items-center gap-2 mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {r.status === 'parsed' && <CheckCircle size={16} className="text-green-500" />}
                    {r.status === 'failed' && <AlertCircle size={16} className="text-red-500" />}
                    {(r.status === 'uploaded' || parsingId === r.id) && <Clock size={16} className="text-orange-500" />}
                    
                    <span className="capitalize">{parsingId === r.id ? 'Processing...' : r.status}</span>
                    <span>•</span>
                    <span>{(r.file_size / 1024).toFixed(1)} KB</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {r.status === 'uploaded' && parsingId !== r.id && (
                  <button onClick={() => triggerParse(r.id)} className="text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded text-sm hover:bg-blue-100 dark:hover:bg-blue-900/50">Parse</button>
                )}
                <button onClick={() => deleteResume(r.id)} className="text-red-500 p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                  <Trash2 size={20} />
                </button>
              </div>
            </div>

            {r.parsed_data && r.status === 'parsed' && (
              <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
                <h5 className="font-medium text-gray-900 dark:text-white mb-4">Extracted Information</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div><span className="text-gray-500 dark:text-gray-400">Name:</span> <span className="font-medium dark:text-gray-200">{r.parsed_data.name || 'Not found'}</span></div>
                  <div><span className="text-gray-500 dark:text-gray-400">Email:</span> <span className="font-medium dark:text-gray-200">{r.parsed_data.email || 'Not found'}</span></div>
                  <div><span className="text-gray-500 dark:text-gray-400">Phone:</span> <span className="font-medium dark:text-gray-200">{r.parsed_data.phone || 'Not found'}</span></div>
                  
                  <div className="md:col-span-2 mt-2">
                    <span className="text-gray-500 dark:text-gray-400 block mb-1">Skills Found:</span>
                    <div className="flex flex-wrap gap-2">
                      {r.parsed_data.skills?.map((s, i) => (
                        <span key={i} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs">{s}</span>
                      ))}
                      {(!r.parsed_data.skills || r.parsed_data.skills.length === 0) && <span className="text-gray-400">None extracted</span>}
                    </div>
                  </div>

                  <div className="md:col-span-2 mt-2">
                    <span className="text-gray-500 dark:text-gray-400 block mb-1">Experience Entities:</span>
                    <ul className="list-disc pl-5 space-y-1">
                      {r.parsed_data.experience?.map((e, i) => (
                        <li key={i} className="text-gray-700 dark:text-gray-300 truncate">{e}</li>
                      ))}
                    </ul>
                    {(!r.parsed_data.experience || r.parsed_data.experience.length === 0) && <span className="text-gray-400">None extracted</span>}
                  </div>
                </div>
              </div>
            )}
            
            {r.status === 'parsed' && (
              <div className="mt-4 flex gap-4">
                <button onClick={() => triggerAnalyze(r.id)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center gap-2">
                  <Wand2 size={16} /> {analyzingId === r.id ? 'Analyzing...' : 'Analyze with AI'}
                </button>
              </div>
            )}
            
            <ResumeAnalysis resumeId={r.id} updateTrigger={refreshKey} />
          </div>
        ))}
      </div>
    </div>
  );
}
