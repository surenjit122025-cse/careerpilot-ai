import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', fullName: '', role: 'student', educationLevel: 'Bachelors', companyName: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl mb-4 font-bold text-center">Register</h2>
        {error && <div className="bg-red-100 text-red-600 p-2 mb-4 rounded">{error}</div>}
        
        <input className="w-full mb-4 p-2 border rounded" type="text" placeholder="Full Name" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} required />
        <input className="w-full mb-4 p-2 border rounded" type="email" placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
        <input className="w-full mb-4 p-2 border rounded" type="password" placeholder="Password (min 8 chars, 1 upper, 1 lower, 1 num)" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
        
        <select className="w-full mb-4 p-2 border rounded" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
          <option value="student">Student</option>
          <option value="recruiter">Recruiter</option>
        </select>

        {form.role === 'student' && (
          <input className="w-full mb-4 p-2 border rounded" type="text" placeholder="Education Level" value={form.educationLevel} onChange={e => setForm({...form, educationLevel: e.target.value})} required />
        )}
        {form.role === 'recruiter' && (
          <input className="w-full mb-4 p-2 border rounded" type="text" placeholder="Company Name" value={form.companyName} onChange={e => setForm({...form, companyName: e.target.value})} required />
        )}

        <button className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">Register</button>
      </form>
    </div>
  );
}
