import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Activity } from 'lucide-react';

const Login = () => {
  const [role, setRole] = useState('Hospital');
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/api/auth/mock-login', { role, identifier });
      const { user } = res.data;
      
      // Store user info (mocking auth state)
      localStorage.setItem('user', JSON.stringify({ ...user, role }));

      switch (role) {
        case 'Admin': navigate('/admin'); break;
        case 'Hospital': navigate('/hospital'); break;
        case 'Doctor': navigate('/doctor'); break;
        case 'DRA': navigate('/dra'); break;
        default: break;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. User not found.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-2xl shadow-xl">
        <div className="text-center">
          <Activity className="mx-auto h-16 w-16 text-teal-700" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Dooper ShiftSync</h2>
          <p className="mt-2 text-sm text-gray-600">Healthcare Operations Portal</p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          {error && (
            <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded relative text-sm" role="alert">
              {error}
            </div>
          )}
          <div className="rounded-md shadow-sm -space-y-px">
            <div className="mb-4">
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">Select Role</label>
              <select
                id="role"
                name="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="appearance-none relative block w-full px-3 py-2 border border-gray-300 bg-white text-gray-900 rounded-md focus:outline-none focus:ring-teal-700 focus:border-teal-700 focus:z-10 sm:text-sm"
              >
                <option value="Admin">Admin</option>
                <option value="Hospital">Hospital</option>
                <option value="Doctor">Doctor</option>
                <option value="DRA">DRA (Doctor Assistant)</option>
              </select>
            </div>
            <div>
              <label htmlFor="identifier" className="block text-sm font-medium text-gray-700 mb-1">User ID or Profile Name</label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-teal-700 focus:border-teal-700 focus:z-10 sm:text-sm"
                placeholder="e.g. 1 or 'City Central Hospital'"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-teal-800 hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-700 transition-colors disabled:opacity-70"
            >
              {loading ? 'Entering...' : 'Enter Portal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
