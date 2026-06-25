import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/ui/Navbar';
import api from '../services/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const SubmissionReviewPage = () => {
  const { submissionId } = useParams();
  const { user } = useAuth();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState({});
  const [markForm, setMarkForm] = useState({});

  useEffect(() => {
    api.get(`/submissions/${submissionId}`)
      .then(({ data }) => {
        setSubmission(data.submission);
        const marks = {};
        data.submission.answers.forEach(a => {
          marks[a.id] = { marksAwarded: a.marksAwarded ?? '', teacherComment: a.teacherComment || '' };
        });
        setMarkForm(marks);
      })
      .catch(() => toast.error('Failed to load submission.'))
      .finally(() => setLoading(false));
  }, [submissionId]);

  const handleMark = async (answerId) => {
    const { marksAwarded, teacherComment } = markForm[answerId];
    if (marksAwarded === '' || marksAwarded < 0) return;
    setMarking(p => ({ ...p, [answerId]: true }));
    try {
      const { data } = await api.post(`/results/mark-answer/${answerId}`, { marksAwarded: parseInt(marksAwarded), teacherComment });
      toast.success('Marks saved.');
      setSubmission(prev => ({
        ...prev,
        answers: prev.answers.map(a => a.id === answerId ? { ...a, marksAwarded: parseInt(marksAwarded), teacherComment } : a),
      }));
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save marks.');
    } finally {
      setMarking(p => ({ ...p, [answerId]: false }));
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex items-center justify-center h-96">
        <p className="text-gray-500">Loading submission...</p>
      </div>
    </div>
  );

  if (!submission) return null;

  const isTeacher = ['ADMIN', 'TEACHER'].includes(user?.role);
  const mcqScore = submission.answers.filter(a => a.isCorrect === true).reduce((s, a) => s + (a.marksAwarded || 0), 0);
  const totalAwarded = submission.answers.reduce((s, a) => s + (a.marksAwarded || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main id="main-content" className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-start justify-between mb-6 flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{submission.exam.title}</h1>
            <p className="text-gray-500 mt-1">
              Submitted {submission.submittedAt ? format(new Date(submission.submittedAt), 'dd MMM yyyy, hh:mm a') : 'Not submitted'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-primary-700">{totalAwarded}/{submission.exam.totalMarks}</p>
            <p className="text-sm text-gray-500">
              {submission.exam.totalMarks > 0 ? Math.round((totalAwarded / submission.exam.totalMarks) * 100) : 0}%
            </p>
            {submission.result && (
              <span className={`badge ${submission.result.isPassed ? 'badge-green' : 'badge-red'}`}>
                {submission.result.isPassed ? '✓ Passed' : '✗ Failed'}
              </span>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {submission.answers.map((answer, idx) => {
            const q = answer.question;
            const isMcq = q.questionType === 'MCQ';
            return (
              <div key={answer.id} className="card p-5">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <span className="text-xs font-medium text-gray-500 mb-1 block">Question {idx + 1} • {q.questionType.replace('_', ' ')} • {q.marks} mark{q.marks > 1 ? 's' : ''}</span>
                    <p className="text-gray-900 font-medium">{q.questionText}</p>
                  </div>
                  {answer.isCorrect !== null && (
                    <span className={`flex-shrink-0 badge ${answer.isCorrect ? 'badge-green' : 'badge-red'}`}>
                      {answer.isCorrect ? '✓' : '✗'}
                    </span>
                  )}
                </div>

                {/* Student answer */}
                <div className="bg-gray-50 rounded-lg p-3 mb-3">
                  <p className="text-xs text-gray-500 mb-1 font-medium">Student's Answer:</p>
                  {isMcq ? (
                    answer.selectedOption ? (
                      <p className="text-gray-800">
                        {q.options?.find(o => o.id === answer.selectedOption)?.optionLabel || '?'}:{' '}
                        {q.options?.find(o => o.id === answer.selectedOption)?.optionText || 'Unknown option'}
                      </p>
                    ) : (
                      <p className="text-gray-400 italic">No option selected</p>
                    )
                  ) : (
                    <p className="text-gray-800 whitespace-pre-wrap">{answer.answerText || <span className="text-gray-400 italic">No answer given</span>}</p>
                  )}
                </div>

                {/* Marks display or teacher marking */}
                {isMcq ? (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-500">Marks:</span>
                    <span className="font-semibold text-gray-900">{answer.marksAwarded ?? 0}/{q.marks}</span>
                    {answer.isCorrect !== null && (
                      <span className={answer.isCorrect ? 'text-green-600' : 'text-red-600'}>
                        (auto-graded)
                      </span>
                    )}
                  </div>
                ) : isTeacher ? (
                  <div className="border-t border-gray-100 pt-3 mt-2">
                    <p className="text-xs font-semibold text-gray-600 mb-2">Grade this answer:</p>
                    <div className="flex items-end gap-3 flex-wrap">
                      <div>
                        <label htmlFor={`marks-${answer.id}`} className="block text-xs text-gray-500 mb-1">
                          Marks (max {q.marks})
                        </label>
                        <input id={`marks-${answer.id}`} type="number" min={0} max={q.marks}
                          value={markForm[answer.id]?.marksAwarded ?? ''}
                          onChange={e => setMarkForm(p => ({ ...p, [answer.id]: { ...p[answer.id], marksAwarded: e.target.value } }))}
                          className="w-24 px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-primary-500 focus:outline-none"
                          aria-label={`Marks for question ${idx + 1}, maximum ${q.marks}`} />
                      </div>
                      <div className="flex-1 min-w-[200px]">
                        <label htmlFor={`comment-${answer.id}`} className="block text-xs text-gray-500 mb-1">Comment (optional)</label>
                        <input id={`comment-${answer.id}`} type="text"
                          value={markForm[answer.id]?.teacherComment || ''}
                          onChange={e => setMarkForm(p => ({ ...p, [answer.id]: { ...p[answer.id], teacherComment: e.target.value } }))}
                          className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg text-sm focus:border-primary-500 focus:outline-none"
                          placeholder="Feedback for student..." />
                      </div>
                      <button onClick={() => handleMark(answer.id)}
                        disabled={marking[answer.id]}
                        className="accessible-btn bg-green-600 text-white hover:bg-green-700 text-sm px-4 py-2">
                        {marking[answer.id] ? 'Saving...' : 'Save Marks'}
                      </button>
                    </div>
                    {answer.teacherComment && (
                      <p className="mt-2 text-sm text-gray-600 bg-yellow-50 border border-yellow-200 rounded p-2">
                        Comment: {answer.teacherComment}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-gray-600 flex items-center gap-2">
                    <span>Marks: <strong>{answer.marksAwarded ?? 'Pending grading'}/ {q.marks}</strong></span>
                    {answer.teacherComment && <span className="text-gray-500">| Teacher: {answer.teacherComment}</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex gap-3">
          <Link to={user?.role === 'STUDENT' ? '/student' : '/teacher'} className="accessible-btn-secondary">
            ← Back to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
};

export default SubmissionReviewPage;
