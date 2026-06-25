import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import Navbar from '../components/ui/Navbar';
import api from '../services/api';
import { format, formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const StatusBadge = ({ status }) => {
  const map = {
    upcoming: { cls: 'badge-blue', label: 'Upcoming', icon: '🗓️' },
    active: { cls: 'badge-green', label: 'Active — Start Now', icon: '✅' },
    completed: { cls: 'badge-gray', label: 'Completed', icon: '✓' },
  };
  const s = map[status] || map.completed;
  return (
    <span className={s.cls} aria-label={`Exam status: ${s.label}`}>
      {s.icon} {s.label}
    </span>
  );
};

const StudentDashboard = () => {
  const { user } = useAuth();
  const { speak } = useAccessibility();
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      const { data } = await api.get('/student/exams');
      setExams(data.exams);
    } catch {
      toast.error('Failed to load exams.');
    } finally {
      setLoading(false);
    }
  };

  const profile = user?.studentProfile;
  const filtered = filter === 'all' ? exams : exams.filter(e => e.examStatus === filter);

  const counts = {
    all: exams.length,
    upcoming: exams.filter(e => e.examStatus === 'upcoming').length,
    active: exams.filter(e => e.examStatus === 'active').length,
    completed: exams.filter(e => e.examStatus === 'completed').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main id="main-content" className="max-w-5xl mx-auto px-4 py-8">

        {/* Welcome header */}
        <div className="bg-gradient-to-r from-primary-700 to-primary-900 text-white rounded-2xl p-6 mb-8 shadow-lg">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold">Welcome, {user?.fullName}!</h1>
              <p className="mt-1 text-primary-100">
                {profile?.institution && `${profile.institution} • `}
                {profile?.studentId && `ID: ${profile.studentId}`}
              </p>
              {profile?.disabilityType && profile.disabilityType !== 'NONE' && (
                <span className="mt-2 inline-block bg-white bg-opacity-20 text-white px-3 py-1 rounded-full text-sm">
                  ♿ Accessibility: {profile.disabilityType.replace('_', ' ')}
                  {profile.extraTimePercent > 0 && ` • +${profile.extraTimePercent}% extra time`}
                </span>
              )}
            </div>
            <Link
              to="/accessibility-settings"
              className="bg-white text-primary-800 px-4 py-2 rounded-lg font-medium hover:bg-primary-50
                focus-visible:ring-2 focus-visible:ring-white transition-colors text-sm"
              aria-label="Go to accessibility settings"
            >
              ⚙️ Accessibility Settings
            </Link>
          </div>
        </div>

        {/* Accessibility quick notice */}
        {profile?.ttsEnabled && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl text-blue-800 text-sm" role="note">
            <strong>🔊 Text-to-Speech is enabled.</strong> Questions will be read aloud during your exam.
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Exams', value: counts.all, icon: '📋', color: 'bg-gray-50 border-gray-200' },
            { label: 'Active Now', value: counts.active, icon: '✅', color: 'bg-green-50 border-green-200' },
            { label: 'Completed', value: counts.completed, icon: '🏆', color: 'bg-blue-50 border-blue-200' },
          ].map(stat => (
            <div key={stat.label} className={`${stat.color} border rounded-xl p-4 text-center`}>
              <span className="text-2xl" aria-hidden="true">{stat.icon}</span>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div role="tablist" aria-label="Filter exams by status" className="flex gap-2 mb-6 flex-wrap">
          {Object.entries(counts).map(([key, count]) => (
            <button
              key={key}
              role="tab"
              aria-selected={filter === key}
              onClick={() => setFilter(key)}
              className={`px-4 py-2 rounded-lg font-medium text-sm transition-colors min-h-[44px]
                focus-visible:ring-2 focus-visible:ring-primary-500
                ${filter === key
                  ? 'bg-primary-700 text-white shadow'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                }`}
            >
              {key.charAt(0).toUpperCase() + key.slice(1)} ({count})
            </button>
          ))}
        </div>

        {/* Exam list */}
        <section aria-label="Your assigned exams">
          {loading ? (
            <div className="text-center py-16">
              <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin mx-auto" aria-hidden="true" />
              <p className="mt-4 text-gray-600" aria-live="polite">Loading your exams...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 card">
              <span className="text-5xl" aria-hidden="true">📭</span>
              <p className="mt-4 text-xl text-gray-600">
                {filter === 'all' ? 'No exams assigned yet.' : `No ${filter} exams.`}
              </p>
            </div>
          ) : (
            <ul className="space-y-4" aria-label={`${filtered.length} exam(s)`}>
              {filtered.map(exam => (
                <li key={exam.id} className="card p-6 hover:shadow-md transition-shadow">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3 flex-wrap">
                        <h2 className="text-xl font-semibold text-gray-900">{exam.title}</h2>
                        <StatusBadge status={exam.examStatus} />
                      </div>
                      {exam.description && (
                        <p className="mt-1 text-gray-600">{exam.description}</p>
                      )}
                      <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
                        <span aria-label={`Duration: ${exam.durationMins} minutes`}>
                          ⏱️ {exam.durationMins} min
                          {profile?.extraTimePercent > 0 && (
                            <span className="text-green-600 ml-1">(+{Math.floor(exam.durationMins * profile.extraTimePercent / 100)} min extra)</span>
                          )}
                        </span>
                        <span aria-label={`Total marks: ${exam.totalMarks}`}>📊 {exam.totalMarks} marks</span>
                        <span aria-label={`Number of questions: ${exam._count?.questions}`}>❓ {exam._count?.questions} questions</span>
                        <span aria-label={`Created by: ${exam.createdBy?.fullName}`}>👩‍🏫 {exam.createdBy?.fullName}</span>
                      </div>
                      <div className="mt-2 text-sm text-gray-500">
                        <span>
                          {exam.examStatus === 'upcoming'
                            ? `Starts ${formatDistanceToNow(new Date(exam.startTime), { addSuffix: true })}`
                            : exam.examStatus === 'active'
                            ? `Ends ${formatDistanceToNow(new Date(exam.endTime), { addSuffix: true })}`
                            : exam.submission?.submittedAt
                            ? `Submitted ${format(new Date(exam.submission.submittedAt), 'dd MMM yyyy, hh:mm a')}`
                            : 'Exam closed'
                          }
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 min-w-[140px]">
                      {exam.examStatus === 'active' && !exam.submission && (
                        <Link
                          to={`/exam/${exam.id}/attempt`}
                          className="accessible-btn-primary text-center"
                          aria-label={`Start exam: ${exam.title}`}
                          onClick={() => speak(`Starting exam: ${exam.title}`)}
                        >
                          Start Exam →
                        </Link>
                      )}
                      {exam.examStatus === 'active' && exam.submission?.status === 'IN_PROGRESS' && (
                        <Link
                          to={`/exam/${exam.id}/attempt`}
                          className="accessible-btn bg-yellow-600 text-white hover:bg-yellow-700 text-center"
                          aria-label={`Resume exam: ${exam.title}`}
                        >
                          Resume Exam →
                        </Link>
                      )}
                      {exam.submission?.status === 'SUBMITTED' && (
                        <Link
                          to={`/submissions/${exam.submission.id}`}
                          className="accessible-btn-secondary text-center text-sm"
                          aria-label={`View your submission for: ${exam.title}`}
                        >
                          View Submission
                        </Link>
                      )}
                      {exam.examStatus === 'upcoming' && (
                        <span className="text-sm text-gray-500 text-center py-2">
                          Not available yet
                        </span>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
};

export default StudentDashboard;
