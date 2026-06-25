import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/ui/Navbar';
import api from '../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const StatusBadge = ({ status }) => {
  const map = {
    DRAFT: 'badge-gray',
    PUBLISHED: 'badge-blue',
    ACTIVE: 'badge-green',
    COMPLETED: 'badge-gray',
    CANCELLED: 'badge-red',
  };
  return <span className={map[status] || 'badge-gray'}>{status}</span>;
};

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/exams').then(({ data }) => setExams(data.exams)).catch(() => toast.error('Failed to load exams.')).finally(() => setLoading(false));
  }, []);

  const handlePublish = async (examId) => {
    try {
      await api.post(`/exams/${examId}/publish`);
      setExams(prev => prev.map(e => e.id === examId ? { ...e, status: 'PUBLISHED' } : e));
      toast.success('Exam published!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to publish.');
    }
  };

  const handleDelete = async (examId) => {
    if (!confirm('Delete this exam? This cannot be undone.')) return;
    try {
      await api.delete(`/exams/${examId}`);
      setExams(prev => prev.filter(e => e.id !== examId));
      toast.success('Exam deleted.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete.');
    }
  };

  const stats = {
    total: exams.length,
    published: exams.filter(e => e.status === 'PUBLISHED').length,
    draft: exams.filter(e => e.status === 'DRAFT').length,
    totalSubmissions: exams.reduce((s, e) => s + (e._count?.submissions || 0), 0),
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main id="main-content" className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Teacher Dashboard</h1>
            <p className="text-gray-500">Welcome, {user?.fullName}</p>
          </div>
          <Link to="/exams/create" className="accessible-btn-primary">
            + Create New Exam
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Exams', value: stats.total, icon: '📋' },
            { label: 'Published', value: stats.published, icon: '✅' },
            { label: 'Drafts', value: stats.draft, icon: '📝' },
            { label: 'Submissions', value: stats.totalSubmissions, icon: '📨' },
          ].map(s => (
            <div key={s.label} className="card p-4 text-center">
              <span className="text-2xl" aria-hidden="true">{s.icon}</span>
              <p className="text-3xl font-bold text-primary-700 mt-1">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Exams table */}
        <div className="card overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-800">Your Exams</h2>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">Loading exams...</div>
          ) : exams.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-500 text-lg mb-4">No exams yet.</p>
              <Link to="/exams/create" className="accessible-btn-primary">Create Your First Exam</Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm" role="table" aria-label="Exams list">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th scope="col" className="text-left px-5 py-3 font-semibold text-gray-600">Exam Title</th>
                    <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Status</th>
                    <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">Questions</th>
                    <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">Submissions</th>
                    <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600 hidden xl:table-cell">Start Time</th>
                    <th scope="col" className="text-right px-5 py-3 font-semibold text-gray-600">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {exams.map(exam => (
                    <tr key={exam.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">{exam.title}</p>
                        <p className="text-xs text-gray-400 md:hidden mt-0.5">
                          <StatusBadge status={exam.status} />
                        </p>
                      </td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        <StatusBadge status={exam.status} />
                      </td>
                      <td className="px-4 py-4 text-gray-600 hidden lg:table-cell">{exam._count?.questions || 0}</td>
                      <td className="px-4 py-4 text-gray-600 hidden lg:table-cell">{exam._count?.submissions || 0}</td>
                      <td className="px-4 py-4 text-gray-500 text-xs hidden xl:table-cell">
                        {format(new Date(exam.startTime), 'dd MMM yyyy, HH:mm')}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2 flex-wrap">
                          {exam.status === 'DRAFT' && (
                            <>
                              <Link to={`/exams/create?edit=${exam.id}`}
                                className="text-sm text-primary-600 hover:text-primary-800 font-medium px-2 py-1 rounded hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-500"
                                aria-label={`Edit exam: ${exam.title}`}>
                                Edit
                              </Link>
                              <button onClick={() => handlePublish(exam.id)}
                                className="text-sm text-green-600 hover:text-green-800 font-medium px-2 py-1 rounded hover:bg-green-50 focus-visible:ring-2 focus-visible:ring-green-500"
                                aria-label={`Publish exam: ${exam.title}`}>
                                Publish
                              </button>
                              <button onClick={() => handleDelete(exam.id)}
                                className="text-sm text-red-500 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500"
                                aria-label={`Delete exam: ${exam.title}`}>
                                Delete
                              </button>
                            </>
                          )}
                          {exam._count?.submissions > 0 && (
                            <Link to={`/exams/${exam.id}/results`}
                              className="text-sm text-blue-600 hover:text-blue-800 font-medium px-2 py-1 rounded hover:bg-blue-50 focus-visible:ring-2 focus-visible:ring-blue-500"
                              aria-label={`View results for: ${exam.title}`}>
                              Results
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default TeacherDashboard;
