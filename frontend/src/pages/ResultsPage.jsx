import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/ui/Navbar';
import api from '../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const ResultsPage = () => {
  const { examId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [proctoringLogs, setProctoringLogs] = useState({});
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  useEffect(() => {
    api.get(`/exams/${examId}/results`)
      .then(({ data }) => setData(data))
      .catch(() => toast.error('Failed to load results.'))
      .finally(() => setLoading(false));
  }, [examId]);

  const loadProctoringLogs = async (submissionId) => {
    if (proctoringLogs[submissionId]) {
      setSelectedSubmission(submissionId);
      return;
    }
    try {
      const { data } = await api.get(`/proctoring/${submissionId}`);
      setProctoringLogs(prev => ({ ...prev, [submissionId]: data.logs }));
      setSelectedSubmission(submissionId);
    } catch {
      toast.error('Failed to load proctoring logs.');
    }
  };

  const handleExport = () => {
    window.open(`/api/exams/${examId}/results/export`, '_blank');
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex items-center justify-center h-96"><p className="text-gray-500">Loading results...</p></div>
    </div>
  );

  if (!data) return null;
  const { exam, submissions } = data;
  const passed = submissions.filter(s => s.result?.isPassed).length;
  const avgScore = submissions.length > 0
    ? (submissions.reduce((sum, s) => sum + (s.result?.totalScore || s.totalScore || 0), 0) / submissions.length).toFixed(1)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main id="main-content" className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{exam.title} — Results</h1>
            <p className="text-gray-500">{submissions.length} submission(s)</p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleExport} className="accessible-btn-secondary text-sm gap-2" aria-label="Export results as CSV">
              ⬇️ Export CSV
            </button>
            <Link to="/teacher" className="accessible-btn-secondary text-sm">← Back</Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Submissions', value: submissions.length, icon: '📨' },
            { label: 'Passed', value: passed, icon: '✅' },
            { label: 'Failed', value: submissions.length - passed, icon: '❌' },
            { label: 'Average Score', value: `${avgScore}/${exam.totalMarks}`, icon: '📊' },
          ].map(s => (
            <div key={s.label} className="card p-4 text-center">
              <span className="text-2xl" aria-hidden="true">{s.icon}</span>
              <p className="text-2xl font-bold text-primary-700 mt-1">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Submissions table */}
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" role="table" aria-label="Student results">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th scope="col" className="text-left px-5 py-3 font-semibold text-gray-600">Student</th>
                  <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600">Score</th>
                  <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">%</th>
                  <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600 hidden md:table-cell">Status</th>
                  <th scope="col" className="text-left px-4 py-3 font-semibold text-gray-600 hidden lg:table-cell">Submitted</th>
                  <th scope="col" className="text-right px-5 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {submissions.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-12 text-center text-gray-500">No submissions yet.</td></tr>
                ) : submissions.map(sub => {
                  const score = sub.result?.totalScore ?? sub.totalScore ?? 0;
                  const pct = exam.totalMarks > 0 ? Math.round((score / exam.totalMarks) * 100) : 0;
                  return (
                    <tr key={sub.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">{sub.student.fullName}</p>
                        <p className="text-xs text-gray-400">{sub.student.email}</p>
                        {sub.student.studentProfile?.disabilityType && sub.student.studentProfile.disabilityType !== 'NONE' && (
                          <span className="text-xs text-blue-600">♿ {sub.student.studentProfile.disabilityType.replace('_', ' ')}</span>
                        )}
                      </td>
                      <td className="px-4 py-4 font-semibold text-gray-900">{score}/{exam.totalMarks}</td>
                      <td className="px-4 py-4 text-gray-600 hidden md:table-cell">{pct}%</td>
                      <td className="px-4 py-4 hidden md:table-cell">
                        {sub.result ? (
                          <span className={`badge ${sub.result.isPassed ? 'badge-green' : 'badge-red'}`}>
                            {sub.result.isPassed ? 'Passed' : 'Failed'}
                          </span>
                        ) : (
                          <span className="badge badge-yellow">Pending grading</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-gray-500 text-xs hidden lg:table-cell">
                        {sub.submittedAt ? format(new Date(sub.submittedAt), 'dd MMM, HH:mm') : 'N/A'}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex gap-2 justify-end flex-wrap">
                          <Link to={`/submissions/${sub.id}`}
                            className="text-sm text-primary-600 hover:text-primary-800 font-medium px-2 py-1 rounded hover:bg-primary-50 focus-visible:ring-2 focus-visible:ring-primary-500"
                            aria-label={`Grade answers for ${sub.student.fullName}`}>
                            Grade
                          </Link>
                          <button onClick={() => loadProctoringLogs(sub.id)}
                            className="text-sm text-amber-600 hover:text-amber-800 font-medium px-2 py-1 rounded hover:bg-amber-50 focus-visible:ring-2 focus-visible:ring-amber-500"
                            aria-label={`View proctoring log for ${sub.student.fullName}`}>
                            Proctor Log
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Proctoring log modal */}
        {selectedSubmission && proctoringLogs[selectedSubmission] && (
          <div role="dialog" aria-modal="true" aria-labelledby="proctor-title"
            className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col shadow-2xl">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <h2 id="proctor-title" className="font-bold text-gray-900">Proctoring Log</h2>
                <button onClick={() => setSelectedSubmission(null)}
                  className="text-gray-500 hover:text-gray-700 text-xl font-bold px-2 focus-visible:ring-2 focus-visible:ring-gray-400 rounded"
                  aria-label="Close proctoring log">✕</button>
              </div>
              <div className="overflow-y-auto flex-1 p-5">
                {proctoringLogs[selectedSubmission].length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No suspicious events recorded.</p>
                ) : (
                  <table className="w-full text-sm" aria-label="Proctoring events">
                    <thead>
                      <tr className="border-b border-gray-100">
                        <th scope="col" className="text-left py-2 font-semibold text-gray-600">Event</th>
                        <th scope="col" className="text-left py-2 font-semibold text-gray-600">Description</th>
                        <th scope="col" className="text-left py-2 font-semibold text-gray-600">Time</th>
                        <th scope="col" className="text-left py-2 font-semibold text-gray-600">Severity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {proctoringLogs[selectedSubmission].map(log => (
                        <tr key={log.id} className={log.severity >= 3 ? 'bg-red-50' : log.severity === 2 ? 'bg-yellow-50' : ''}>
                          <td className="py-2 pr-3 font-medium text-gray-800">{log.eventType.replace(/_/g, ' ')}</td>
                          <td className="py-2 pr-3 text-gray-600">{log.description}</td>
                          <td className="py-2 pr-3 text-gray-500 text-xs">{format(new Date(log.timestamp), 'HH:mm:ss')}</td>
                          <td className="py-2">
                            <span className={`badge ${log.severity >= 3 ? 'badge-red' : log.severity === 2 ? 'badge-yellow' : 'badge-gray'}`}>
                              {log.severity >= 3 ? 'High' : log.severity === 2 ? 'Medium' : 'Low'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ResultsPage;
