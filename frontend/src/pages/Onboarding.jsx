import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { CheckCircle } from 'lucide-react';

const steps = [
  { id: 1, title: 'Personal Info' },
  { id: 2, title: 'Education' },
  { id: 3, title: 'Career Interests' },
  { id: 4, title: 'Skills' },
  { id: 5, title: 'Confirmation' }
];

export default function Onboarding() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '', location: '',
    college: '', degree: '', branch: '', graduationYear: '', currentYear: '',
    experienceLevel: '', interestedDomains: [], preferredRoles: [], preferredLocations: [], workPreference: ''
  });
  const [skills, setSkills] = useState([]);
  const [availableSkills, setAvailableSkills] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState('');
  const [proficiency, setProficiency] = useState('Beginner');
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get('/skills').then(res => setAvailableSkills(res.data.data.skills)).catch(console.error);
    axios.get('/profile').then(res => {
      if (res.data.data) {
        setFormData(prev => ({ ...prev, ...res.data.data }));
      }
    }).catch(console.error);
  }, []);

  const handleNext = () => setCurrentStep(prev => Math.min(prev + 1, 5));
  const handlePrev = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const addSkill = () => {
    if (!selectedSkill) return;
    setSkills([...skills, { skillId: selectedSkill, proficiencyLevel: proficiency }]);
    setSelectedSkill('');
  };

  const submitOnboarding = async () => {
    try {
      const formattedData = {
        ...formData,
        graduationYear: formData.graduationYear ? parseInt(formData.graduationYear) : null,
        onboardingCompleted: true
      };
      await axios.put('/profile', formattedData);
      
      for (let s of skills) {
        try { await axios.post('/profile/skills', s); } catch(e) {}
      }
      
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile');
    }
  };

  const renderStep = () => {
    switch(currentStep) {
      case 1:
        return (
          <motion.div key="1" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
            <h2 className="text-2xl font-bold mb-4">Personal Information</h2>
            <input className="w-full mb-4 p-2 border rounded" placeholder="Full Name" value={formData.fullName || ''} onChange={e => setFormData({...formData, fullName: e.target.value})} />
            <input className="w-full mb-4 p-2 border rounded" placeholder="Location (City, Country)" value={formData.location || ''} onChange={e => setFormData({...formData, location: e.target.value})} />
          </motion.div>
        );
      case 2:
        return (
          <motion.div key="2" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
            <h2 className="text-2xl font-bold mb-4">Education</h2>
            <input className="w-full mb-4 p-2 border rounded" placeholder="College / University" value={formData.college || ''} onChange={e => setFormData({...formData, college: e.target.value})} />
            <input className="w-full mb-4 p-2 border rounded" placeholder="Degree (e.g. B.Tech, B.Sc)" value={formData.degree || ''} onChange={e => setFormData({...formData, degree: e.target.value})} />
            <input className="w-full mb-4 p-2 border rounded" placeholder="Branch / Major" value={formData.branch || ''} onChange={e => setFormData({...formData, branch: e.target.value})} />
            <input className="w-full mb-4 p-2 border rounded" type="number" placeholder="Graduation Year" value={formData.graduationYear || ''} onChange={e => setFormData({...formData, graduationYear: e.target.value})} />
            <select className="w-full mb-4 p-2 border rounded" value={formData.currentYear || ''} onChange={e => setFormData({...formData, currentYear: e.target.value})}>
              <option value="">Select Current Year</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="Graduated">Graduated</option>
            </select>
          </motion.div>
        );
      case 3:
        return (
          <motion.div key="3" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
            <h2 className="text-2xl font-bold mb-4">Career Interests</h2>
            <select className="w-full mb-4 p-2 border rounded" value={formData.experienceLevel || ''} onChange={e => setFormData({...formData, experienceLevel: e.target.value})}>
              <option value="">Experience Level</option>
              <option value="Fresher">Fresher (0 years)</option>
              <option value="0-1 Years">0-1 Years</option>
              <option value="1-3 Years">1-3 Years</option>
            </select>
            <input className="w-full mb-4 p-2 border rounded" placeholder="Interested Domains (comma separated)" value={formData.interestedDomains?.join(', ') || ''} onChange={e => setFormData({...formData, interestedDomains: e.target.value.split(',').map(s=>s.trim())})} />
            <input className="w-full mb-4 p-2 border rounded" placeholder="Preferred Roles (comma separated)" value={formData.preferredRoles?.join(', ') || ''} onChange={e => setFormData({...formData, preferredRoles: e.target.value.split(',').map(s=>s.trim())})} />
            <select className="w-full mb-4 p-2 border rounded" value={formData.workPreference || ''} onChange={e => setFormData({...formData, workPreference: e.target.value})}>
              <option value="">Work Preference</option>
              <option value="Remote">Remote</option>
              <option value="On-site">On-site</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </motion.div>
        );
      case 4:
        return (
          <motion.div key="4" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
            <h2 className="text-2xl font-bold mb-4">Skills</h2>
            <div className="flex gap-2 mb-4">
              <select className="flex-1 p-2 border rounded" value={selectedSkill} onChange={e => setSelectedSkill(e.target.value)}>
                <option value="">Select a skill</option>
                {availableSkills.map(s => <option key={s.id} value={s.id}>{s.name} ({s.category})</option>)}
              </select>
              <select className="p-2 border rounded" value={proficiency} onChange={e => setProficiency(e.target.value)}>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
              <button onClick={addSkill} className="bg-green-600 text-white px-4 py-2 rounded">Add</button>
            </div>
            <ul className="space-y-2">
              {skills.map((s, i) => {
                const skillName = availableSkills.find(as => as.id === s.skillId)?.name;
                return <li key={i} className="bg-gray-100 p-2 rounded flex justify-between"><span>{skillName}</span> <span className="text-sm bg-blue-100 text-blue-800 px-2 rounded">{s.proficiencyLevel}</span></li>;
              })}
            </ul>
          </motion.div>
        );
      case 5:
        return (
          <motion.div key="5" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4">Ready to Launch!</h2>
            <p className="text-gray-600 mb-8">Your profile is complete. Click below to enter your CareerPilot Dashboard.</p>
          </motion.div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12">
      <div className="w-full max-w-3xl bg-white shadow-lg rounded-xl p-8">
        
        {/* Progress Bar */}
        <div className="flex justify-between mb-8 relative">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-10 transform -translate-y-1/2"></div>
          <div className="absolute top-1/2 left-0 h-1 bg-blue-600 -z-10 transform -translate-y-1/2 transition-all duration-300" style={{ width: `${((currentStep-1)/4)*100}%` }}></div>
          {steps.map(step => (
            <div key={step.id} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${currentStep >= step.id ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {step.id}
            </div>
          ))}
        </div>

        {error && <div className="bg-red-100 text-red-600 p-3 mb-4 rounded">{error}</div>}

        {/* Step Content */}
        <div className="min-h-[300px]">
          <AnimatePresence mode="wait">
            {renderStep()}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8 border-t pt-6">
          <button onClick={handlePrev} disabled={currentStep === 1} className={`px-6 py-2 rounded font-semibold ${currentStep === 1 ? 'bg-gray-100 text-gray-400' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}>Back</button>
          {currentStep < 5 ? (
            <button onClick={handleNext} className="bg-blue-600 text-white px-6 py-2 rounded font-semibold hover:bg-blue-700">Next</button>
          ) : (
            <button onClick={submitOnboarding} className="bg-green-600 text-white px-6 py-2 rounded font-semibold hover:bg-green-700">Finish & Go to Dashboard</button>
          )}
        </div>
      </div>
    </div>
  );
}
