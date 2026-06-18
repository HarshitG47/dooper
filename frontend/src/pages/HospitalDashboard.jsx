import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Building, ArrowLeft, Users, FileText, CheckCircle2, Clock } from 'lucide-react';

const HospitalDashboard = () => {
  const [user, setUser] = useState(null);
  const [data, setData] = useState({ metrics: {}, services: [], labReports: [] });
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (!storedUser || storedUser.role !== 'Hospital') {
      navigate('/');
    } else {
      setUser(storedUser);
      fetchDashboardData(storedUser.id);
    }
  }, [navigate]);

  const fetchDashboardData = async (id) => {
    try {
      const res = await api.get(`/api/hospital/${id}/dashboard`);
      setData(res.data);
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
              <Building className="mr-2" /> {user.name} - Operations
            </div>
            <div className="flex items-center gap-4">
              <span className="text-teal-200 text-sm">Location: {user.location}</span>
              <button onClick={handleLogout} className="text-white hover:text-gray-300 flex items-center text-sm ml-4">
                <ArrowLeft className="w-4 h-4 mr-1" /> Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto mt-8 px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Operations Tracker Panel */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-center">
            <div className="rounded-full bg-teal-100 p-3 mr-4">
              <ActivityIcon className="text-teal-700 w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Active Services</p>
              <p className="text-2xl font-bold text-gray-900">{data.metrics.activeServicesCount || 0}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-center">
            <div className="rounded-full bg-blue-100 p-3 mr-4">
              <Users className="text-blue-700 w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Patient Volume</p>
              <p className="text-2xl font-bold text-gray-900">{data.metrics.patientVolume || 0}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-center">
            <div className="rounded-full bg-indigo-100 p-3 mr-4">
              <FileText className="text-indigo-700 w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Sessions Today</p>
              <p className="text-2xl font-bold text-gray-900">{data.metrics.totalServices || 0}</p>
            </div>
          </div>
        </div>

        {/* Master Service Ledger */}
        <div className="bg-white shadow-sm rounded-xl overflow-hidden border border-gray-200">
          <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Master Service Ledger</h3>
            <p className="mt-1 text-sm text-gray-500">Active and recent operational details mapping patients, doctors, and DRAs.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned Doctor</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DRA Present</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {data.services.map((session) => (
                  <tr key={session.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{session.service_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{session.patient_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{session.doctor_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{session.dra_name}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        session.status === 'Active' ? 'bg-green-100 text-green-800' : 
                        session.status === 'Scheduled' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {session.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(session.session_date).toLocaleString()}</td>
                  </tr>
                ))}
                {data.services.length === 0 && (
                  <tr><td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">No services found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Lab Reports Hub */}
        <div className="bg-white shadow-sm rounded-xl overflow-hidden border border-gray-200">
          <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
            <h3 className="text-lg leading-6 font-medium text-gray-900">Lab Reports Hub</h3>
            <p className="mt-1 text-sm text-gray-500">Recent test results for patients assigned to this facility.</p>
          </div>
          <ul className="divide-y divide-gray-200">
            {data.labReports.map(report => (
              <li key={report.id} className="px-6 py-4 hover:bg-gray-50 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{report.test_name}</p>
                  <p className="text-sm text-gray-500">Patient: {report.patient_name} &bull; Uploaded: {new Date(report.upload_date).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center">
                  {report.result_status === 'Normal' ? (
                    <span className="flex items-center text-green-700 bg-green-50 px-2.5 py-1 rounded-md text-xs font-medium border border-green-200">
                      <CheckCircle2 className="w-4 h-4 mr-1" /> Normal
                    </span>
                  ) : (
                    <span className="flex items-center text-red-700 bg-red-50 px-2.5 py-1 rounded-md text-xs font-medium border border-red-200">
                      <Clock className="w-4 h-4 mr-1" /> Abnormal (Review Req)
                    </span>
                  )}
                </div>
              </li>
            ))}
            {data.labReports.length === 0 && (
              <li className="px-6 py-4 text-center text-sm text-gray-500">No lab reports available.</li>
            )}
          </ul>
        </div>
      </main>
    </div>
  );
};

// Helper icon component
const ActivityIcon = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
  </svg>
);

export default HospitalDashboard;
