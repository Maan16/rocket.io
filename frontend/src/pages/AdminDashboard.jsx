import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/ui/Navbar';
import api from '../services/api';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [exams, setExams] = useState([]);
  const [tab, setTab] = useState('users');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/users'),
      api.get('/exams'),
    ]).then(([usersRes, examsRes]) => {
      setUsers(usersRes.data.users);
      setExams(examsRes.data.exams);
    }).catch(() => toast.error('Failed to load data.')).finally(() => setLoading(false));
  }, []);

  const handleToggleUser = async (userId, isActive) => {
    try {
      await api.patch(`/users/${userId}/toggle-active`);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, isActive: !isActive } : u));
      toast.success(`User ${isActive ? 'deactivated' : 'activated'}.`);
    } catch {
      toast.error('Failed to update user.');
    }
  };

  const stats = {
    students: users.filter(u => u.role === 'STUDENT').length,
    teachers: users.filter(u => u.role === 'TEACHER').length,
    exams: exams.length,
    published: exams.filter(e => e.status === 'PUBLISHED').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main id="main-content" className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500">Welcome, {user?.fullName}</p>
          </div>
          <Link to="/exams/create" className="accessible-btn-primary">+ Create Exam</Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Students', value: stats.students, icon: '🎓' },
            { label: 'Teachers', value: stats.teachers, icon: '👩‍🏫' },
            { label: 'Total Exams', value: stats.exams, icon: '📋' },
            { label: 'Published', value: stats.published, icon: '✅' },
          ].map(s => (
            <div key={s.label} className="card p-4 text-center">
              <span className="text-2xl" aria-hidden="true">{s.icon}</span>
              <p className="text-3xl font-bold text-primary-700 mt-1">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div role="tablist" className="flex gap-2 mb-6 border-b border-gray-200 pb-0">
          {['users', 'exams'].map(t => (
            <button key={t} role="tab" aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`px-5 py-2.5 font-medium text-sm border-b-2 -mb-px transition-colors focus-visible:ring-2 focus-visible:ring-primary-500 rounded-t-lg
                ${tab === t ? 'border-primary-600 text-primary-700 bg-white' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t === 'users' ? '👥 Users' : '📋 Exams'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">Loading...</div>
        ) : tab === 'users' ? (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm" role="table" aria-label="Users list">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    <th scope="col" className="text-left px-5 py-3 font-semibold text-gray-600">Name</th>
                    <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600">Role</th>
                    <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Email</th>
                    <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">Disability</th>
                    <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                    <th scope="col" className="text-right px-5 py-3 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium text-gray-900">{u.fullName}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${u.role === 'ADMIN' ? 'badge-red' : u.role === 'TEACHER' ? 'badge-blue' : 'badge-green'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 hidden md:table-cell text-xs">{u.email}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs hidden lg:table-cell">
                        {u.studentProfile?.disabilityType?.replace('_', ' ') || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${u.isActive ? 'badge-green' : 'badge-gray'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        {u.id !== user?.id && (
                          <button
                            onClick={() => handleToggleUser(u.id, u.isActive)}
                            className={`text-sm font-medium px-2 py-1 rounded focus-visible:ring-2
                              ${u.isActive ? 'text-red-600 hover:bg-red-50 focus-visible:ring-red-500' : 'text-green-600 hover:bg-green-50 focus-visible:ring-green-500'}`}
                            aria-label={`${u.isActive ? 'Deactivate' : 'Activate'} user ${u.fullName}`}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm" role="table" aria-label="Exams list">
                <thead>
                  <tr className="bg-gray-50 border-b">
                    <th scope="col" className="text-left px-5 py-3 font-semibold text-gray-600">Title</th>
                    <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                    <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Created By</th>
                    <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Submissions</th>
                    <th scope="col" className="text-right px-5 py-3 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {exams.map(exam => (
                    <tr key={exam.id} className="hover:bg-gray-50">
                      <td className="px-5 py-3 font-medium text-gray-900">{exam.title}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${exam.status === 'PUBLISHED' ? 'badge-green' : exam.status === 'DRAFT' ? 'badge-gray' : 'badge-blue'}`}>
                          {exam.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs hidden md:table-cell">{exam.createdBy?.fullName}</td>
                      <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{exam._count?.submissions || 0}</td>
                      <td className="px-5 py-3 text-right">
                        {(exam._count?.submissions || 0) > 0 && (
                          <Link to={`/exams/${exam.id}/results`}
                            className="text-sm text-primary-600 hover:text-primary-800 font-medium px-2 py-1 rounded hover:bg-primary-50"
                            aria-label={`View results for ${exam.title}`}>
                            Results
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
