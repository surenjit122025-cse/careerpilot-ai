import { useState } from 'react';
import axios from 'axios';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/auth/reset-password', { password });
      setMsg('Password reset successfully.');
    } catch (err) {
      setMsg('Error resetting password.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl mb-4 font-bold text-center">Reset Password</h2>
        {msg && <div className="bg-green-100 text-green-600 p-2 mb-4 rounded">{msg}</div>}
        <input className="w-full mb-4 p-2 border rounded" type="password" placeholder="New Password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">Reset Password</button>
      </form>
    </div>
  );
}
