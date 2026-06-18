import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { UserPlus, Building, Stethoscope, ShieldPlus, ArrowLeft } from 'lucide-react';

const AdminDashboard = () => {
  const [user, setUser] = useState(null);
  const [roleToRegister, setRoleToRegister] = useState('Hospital');
  const [formData, setFormData] = useState({ name: '', location: '', specialization: '', role_type: 'Nurse' });
  const [status, setStatus] = useState({ type: '', message: '' });
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (!storedUser || storedUser.role !== 'Admin') {
      navigate('/');
    } else {
      setUser(storedUser);
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    try {
      const payload = { role: roleToRegister, name: formData.name };
      if (roleToRegister === 'Hospital') payload.location = formData.location;
      if (roleToRegister === 'Doctor') payload.specialization = formData.specialization;
      if (roleToRegister === 'DRA') payload.role_type = formData.role_type;

      await api.post('/api/admin/register', payload);
      setStatus({ type: 'success', message: `${roleToRegister} registered successfully!` });
      setFormData({ name: '', location: '', specialization: '', role_type: 'Nurse' });
    } catch (err) {
      setStatus({ type: 'error', message: err.response?.data?.message || 'Registration failed.' });
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-teal-900 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center text-white font-bold text-xl">
              <ShieldPlus className="mr-2" /> Admin Portal
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-200">Welcome, {user.name}</span>
              <button onClick={handleLogout} className="text-white hover:text-gray-300 flex items-center text-sm">
                <ArrowLeft className="w-4 h-4 mr-1" /> Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="mb-6 border-b pb-4">
            <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
              <UserPlus className="mr-2 text-teal-700" /> Account Creator
            </h2>
            <p className="text-gray-500 mt-1">Register new entities into the ShiftSync ecosystem.</p>
          </div>

          {status.message && (
            <div className={`mb-4 p-3 rounded text-sm ${status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
              {status.message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Profile Type to Register</label>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {['Hospital', 'Doctor', 'DRA'].map((role) => (
                  <div
                    key={role}
                    onClick={() => setRoleToRegister(role)}
                    className={`cursor-pointer border rounded-md p-3 flex items-center justify-center transition-colors ${roleToRegister === role ? 'border-teal-700 bg-teal-50 text-teal-800 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                  >
                    {role === 'Hospital' && <Building className="w-4 h-4 mr-2" />}
                    {role === 'Doctor' && <Stethoscope className="w-4 h-4 mr-2" />}
                    {role === 'DRA' && <Activity className="w-4 h-4 mr-2" />}
                    {role}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div>
                <label className="block text-sm font-medium text-gray-700">{roleToRegister === 'Hospital' ? 'Hospital Name' : roleToRegister === 'Doctor' ? 'Doctor Name' : 'DRA Name'}</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-700 focus:border-teal-700 sm:text-sm"
                  placeholder={`Enter ${roleToRegister.toLowerCase()} name`}
                />
              </div>

              {roleToRegister === 'Hospital' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Location</label>
                  <input
                    type="text"
                    name="location"
                    required
                    value={formData.location}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-700 focus:border-teal-700 sm:text-sm"
                    placeholder="Enter location address"
                  />
                </div>
              )}

              {roleToRegister === 'Doctor' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Specialization</label>
                  <input
                    type="text"
                    name="specialization"
                    required
                    value={formData.specialization}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-700 focus:border-teal-700 sm:text-sm"
                    placeholder="e.g. Cardiology, Neurology"
                  />
                </div>
              )}

              {roleToRegister === 'DRA' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Role Type</label>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <input type="radio" name="role_type" value="Nurse" checked={formData.role_type === 'Nurse'} onChange={handleInputChange} className="text-teal-700 focus:ring-teal-700 h-4 w-4" />
                      <span className="ml-2 text-sm text-gray-700">Nurse</span>
                    </label>
                    <label className="flex items-center">
                      <input type="radio" name="role_type" value="Paramedic" checked={formData.role_type === 'Paramedic'} onChange={handleInputChange} className="text-teal-700 focus:ring-teal-700 h-4 w-4" />
                      <span className="ml-2 text-sm text-gray-700">Paramedic</span>
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4">
              <button
                type="submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-teal-800 hover:bg-teal-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-700 transition-colors"
              >
                Register {roleToRegister}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
