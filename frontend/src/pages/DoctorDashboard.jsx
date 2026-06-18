import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Stethoscope, ArrowLeft, Calendar, User, FileText, CheckCircle2 } from 'lucide-react';

const DoctorDashboard = () => {
  const [user, setUser] = useState(null);
  const [schedule, setSchedule] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (!storedUser || storedUser.role !== 'Doctor') {
      navigate('/');
    } else {
      setUser(storedUser);
      fetchSchedule(storedUser.id);
    }
  }, [navigate]);

  const fetchSchedule = async (id) => {
    try {
      const res = await api.get(`/api/doctor/${id}/schedule`);
      setSchedule(res.data.schedule);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <nav className="bg-teal-900 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center text-white font-bold text-xl">
              <Stethoscope className="mr-2" /> {user.name}'s Schedule
            </div>
            <div className="flex items-center gap-4">
              <span className="text-teal-200 text-sm">{user.specialization}</span>
              <button onClick={handleLogout} className="text-white hover:text-gray-300 flex items-center text-sm ml-4">
                <ArrowLeft className="w-4 h-4 mr-1" /> Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto mt-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow-sm rounded-xl border border-gray-200 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
            <div>
              <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
                <Calendar className="mr-2 text-teal-700 w-5 h-5" /> Today's Appointments
              </h3>
              <p className="mt-1 text-sm text-gray-500">Chronological timeline of assigned patients.</p>
            </div>
          </div>
          
          <div className="p-6">
            <div className="relative border-l-2 border-teal-200 ml-3 space-y-8">
              {schedule.map((session, index) => (
                <div key={session.id} className="relative pl-6">
                  {/* Timeline Dot */}
                  <div className={`absolute -left-2 top-1.5 h-4 w-4 rounded-full border-2 border-white ${
                    session.status === 'Completed' ? 'bg-green-500' :
                    session.status === 'Active' ? 'bg-teal-600 animate-pulse' : 'bg-yellow-400'
                  }`}></div>
                  
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center">
                        <span className="text-sm font-bold text-teal-800 bg-teal-100 px-2 py-1 rounded">
                          {new Date(session.session_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="ml-3 font-medium text-gray-900">{session.service_name}</span>
                      </div>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        session.status === 'Completed' ? 'bg-green-100 text-green-800' :
                        session.status === 'Active' ? 'bg-teal-100 text-teal-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {session.status}
                      </span>
                    </div>
                    
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <User className="w-4 h-4 mr-2 text-gray-400" /> 
                        Patient: <span className="ml-1 font-medium text-gray-800">{session.patient_name}</span>
                      </div>
                      <div className="flex items-start">
                        <FileText className="w-4 h-4 mr-2 text-gray-400 mt-0.5" />
                        <div>
                          History: <span className="text-gray-800">{session.medical_history || 'None'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {schedule.length === 0 && (
                <div className="pl-6 text-gray-500 text-sm">No patients scheduled for today.</div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DoctorDashboard;
