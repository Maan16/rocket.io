import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import ExamTimer from '../components/exam/ExamTimer';
import MCQOptions from '../components/exam/MCQOptions';
import VoiceAnswerInput from '../components/exam/VoiceAnswerInput';
import SpeechButton from '../components/accessibility/SpeechButton';
import WebcamMonitor from '../components/proctoring/WebcamMonitor';
import useProctoring from '../hooks/useProctoring';

const ExamAttemptPage = () => {
  const { examId } = useParams();
  const { user } = useAuth();
  const { speak, autoRead, ttsEnabled, stopSpeaking } = useAccessibility();
  const navigate = useNavigate();

  const [submission, setSubmission] = useState(null);
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [webcamStatus, setWebcamStatus] = useState('inactive');
  const [showInstructions, setShowInstructions] = useState(true);
  const saveTimeoutRef = useRef(null);

  const { webcamRef, startWebcam, stopWebcam, logEvent } = useProctoring({
    submissionId: submission?.id,
    enabled: true,
  });

  // Load exam and start submission
  useEffect(() => {
    const init = async () => {
      try {
        const { data } = await api.post('/submissions/start', { examId });
        setSubmission(data.submission);
        setExam(data.exam);
        // Restore saved answers
        const savedAnswers = {};
        data.answers.forEach(a => {
          savedAnswers[a.questionId] = { text: a.answerText, option: a.selectedOption };
        });
        setAnswers(savedAnswers);

        if (data.resumed) {
          toast('Resuming your exam.', { icon: '▶️' });
          speak('Resuming your exam. Your previous answers have been restored.');
        } else {
          speak(`Exam started: ${data.exam.title}. Read the instructions carefully.`);
        }
      } catch (err) {
        const msg = err.response?.data?.error || 'Failed to start exam.';
        toast.error(msg);
        speak(msg);
        navigate('/student');
      } finally {
        setLoading(false);
      }
    };
    init();
    return () => {
      stopSpeaking();
      stopWebcam();
    };
  }, [examId]);

  // Read question aloud when navigating (if autoRead is on)
  useEffect(() => {
    if (!exam || !autoRead) return;
    const q = exam.questions[currentIndex];
    if (q) {
      const text = q.questionType === 'MCQ'
        ? `Question ${currentIndex + 1}: ${q.questionText}. Options: ${q.options.map(o => `${o.optionLabel}: ${o.optionText}`).join('. ')}`
        : `Question ${currentIndex + 1}: ${q.questionText}`;
      speak(text);
    }
  }, [currentIndex, exam, autoRead]);

  const saveAnswer = useCallback(async (questionId, answerText, selectedOption) => {
    if (!submission) return;
    setSaving(true);
    try {
      await api.post(`/submissions/${submission.id}/answers`, {
        questionId,
        answerText: answerText || null,
        selectedOption: selectedOption || null,
        inputMethod: 'keyboard',
      });
    } catch (err) {
      // Silent fail for auto-save, toast only on explicit save
      console.warn('Auto-save failed:', err.message);
    } finally {
      setSaving(false);
    }
  }, [submission]);

  const handleAnswerChange = (questionId, value, type = 'text') => {
    const updated = {
      ...answers,
      [questionId]: {
        ...(answers[questionId] || {}),
        [type === 'text' ? 'text' : 'option']: value,
      },
    };
    setAnswers(updated);

    // Debounced auto-save (1.5s after typing stops)
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveAnswer(
        questionId,
        type === 'text' ? value : updated[questionId]?.text,
        type === 'option' ? value : updated[questionId]?.option,
      );
    }, 1500);
  };

  const navigateQuestion = (dir) => {
    const newIdx = currentIndex + dir;
    if (newIdx < 0 || newIdx >= (exam?.questions?.length || 0)) return;
    setCurrentIndex(newIdx);
    speak(`Question ${newIdx + 1} of ${exam.questions.length}`);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    stopSpeaking();
    try {
      // Save current answer before submitting
      const q = exam.questions[currentIndex];
      if (q) {
        const ans = answers[q.id];
        if (ans) await saveAnswer(q.id, ans.text, ans.option);
      }

      await api.post(`/submissions/${submission.id}/submit`);
      stopWebcam();
      speak('Your exam has been submitted successfully. Thank you.');
      toast.success('Exam submitted successfully!');
      navigate(`/submissions/${submission.id}`);
    } catch (err) {
      const msg = err.response?.data?.error || 'Submission failed.';
      toast.error(msg);
      speak(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleTimeUp = () => {
    speak('Time is up. Your exam is being automatically submitted.');
    toast('Time is up! Submitting automatically...', { icon: '⏰' });
    handleSubmit();
  };

  const handleStartWebcam = async () => {
    const result = await startWebcam();
    if (result.success) {
      setWebcamStatus('active');
      toast.success('Webcam enabled for proctoring.');
    } else {
      toast.error(`Webcam: ${result.error}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" role="status" aria-live="polite">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-lg text-gray-600">Loading your exam...</p>
        </div>
      </div>
    );
  }

  if (!exam) return null;

  const questions = exam.questions;
  const currentQuestion = questions[currentIndex];
  const currentAnswer = answers[currentQuestion?.id] || {};
  const answeredCount = questions.filter(q => {
    const a = answers[q.id];
    return a && (a.text || a.option);
  }).length;

  // Instructions screen
  if (showInstructions) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
        <div className="max-w-2xl w-full card p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{exam.title}</h1>
          <p className="text-gray-500 mb-6">Please read the instructions before starting.</p>

          <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-5 mb-6">
            <h2 className="font-semibold text-amber-900 mb-3 flex items-center gap-2">
              <span aria-hidden="true">📋</span> Exam Instructions
            </h2>
            <p className="text-amber-800 leading-relaxed whitespace-pre-line">
              {exam.instructions || 'Read all questions carefully. Answer to the best of your ability.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-500">Duration</p>
              <p className="font-semibold text-gray-900">
                {exam.durationMins} minutes
                {user?.studentProfile?.extraTimePercent > 0 && (
                  <span className="text-green-600 ml-1">
                    (+{Math.floor(exam.durationMins * user.studentProfile.extraTimePercent / 100)} extra)
                  </span>
                )}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-500">Questions</p>
              <p className="font-semibold text-gray-900">{questions.length} questions</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-500">Total Marks</p>
              <p className="font-semibold text-gray-900">{exam.totalMarks} marks</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-gray-500">Passing Marks</p>
              <p className="font-semibold text-gray-900">{exam.passingMarks} marks</p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-sm text-blue-800">
            <strong>Important:</strong>
            <ul className="mt-2 space-y-1 list-disc list-inside">
              <li>Your answers are saved automatically.</li>
              <li>Do not switch browser tabs — it will be logged.</li>
              <li>You can use voice input by clicking "Start Speaking".</li>
              <li>Press Tab to navigate between elements with keyboard.</li>
              <li>Webcam monitoring will be requested for proctoring.</li>
            </ul>
          </div>

          <button
            onClick={() => {
              setShowInstructions(false);
              handleStartWebcam();
              speak(`Starting ${exam.title}. ${questions.length} questions. ${exam.durationMins} minutes. Good luck.`);
            }}
            className="accessible-btn-primary w-full text-xl py-4"
            autoFocus
          >
            I Have Read the Instructions — Start Exam →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Exam Header */}
      <header className="bg-primary-800 text-white sticky top-0 z-30 shadow-lg" role="banner">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-bold text-lg leading-tight">{exam.title}</h1>
            <p className="text-primary-200 text-sm">
              Question {currentIndex + 1} of {questions.length} •{' '}
              <span className={answeredCount === questions.length ? 'text-green-300' : 'text-primary-200'}>
                {answeredCount}/{questions.length} answered
              </span>
              {saving && <span className="ml-2 text-primary-300 text-xs animate-pulse">Saving...</span>}
            </p>
          </div>
          <ExamTimer
            durationMins={exam.durationMins}
            extraMins={user?.studentProfile?.extraTimePercent
              ? Math.floor(exam.durationMins * user.studentProfile.extraTimePercent / 100)
              : 0}
            startedAt={submission?.startedAt}
            onTimeUp={handleTimeUp}
          />
        </div>
      </header>

      <main id="main-content" className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* Question navigator sidebar */}
          <aside
            className="lg:col-span-1 card p-4 h-fit lg:sticky lg:top-24"
            aria-label="Question navigation"
          >
            <h2 className="font-semibold text-gray-700 mb-3 text-sm">Questions</h2>
            <div className="grid grid-cols-5 lg:grid-cols-4 gap-1.5" role="list">
              {questions.map((q, i) => {
                const isAnswered = !!(answers[q.id]?.text || answers[q.id]?.option);
                const isCurrent = i === currentIndex;
                return (
                  <button
                    key={q.id}
                    role="listitem"
                    onClick={() => setCurrentIndex(i)}
                    aria-label={`Question ${i + 1}${isAnswered ? ', answered' : ', not answered'}${isCurrent ? ', current' : ''}`}
                    aria-current={isCurrent ? 'true' : undefined}
                    className={`h-9 w-9 rounded-lg text-sm font-semibold transition-all
                      focus-visible:ring-2 focus-visible:ring-primary-500
                      ${isCurrent ? 'bg-primary-700 text-white shadow' : ''}
                      ${!isCurrent && isAnswered ? 'bg-green-100 text-green-800 border border-green-300' : ''}
                      ${!isCurrent && !isAnswered ? 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50' : ''}
                    `}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 space-y-1 text-xs text-gray-500">
              <div className="flex items-center gap-2"><span className="w-4 h-4 bg-green-100 border border-green-300 rounded" aria-hidden="true" /> Answered</div>
              <div className="flex items-center gap-2"><span className="w-4 h-4 bg-white border border-gray-200 rounded" aria-hidden="true" /> Not answered</div>
              <div className="flex items-center gap-2"><span className="w-4 h-4 bg-primary-700 rounded" aria-hidden="true" /> Current</div>
            </div>

            {/* Submit button */}
            <button
              onClick={() => {
                setShowSubmitConfirm(true);
                speak(`You have answered ${answeredCount} out of ${questions.length} questions. Do you want to submit?`);
              }}
              className="accessible-btn-danger w-full mt-4"
              aria-label={`Submit exam. You have answered ${answeredCount} of ${questions.length} questions.`}
            >
              Submit Exam
            </button>
          </aside>

          {/* Question area */}
          <div className="lg:col-span-3 space-y-4">
            <article className="card p-6" aria-labelledby="question-title">
              {/* Question header */}
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-full
                        ${currentQuestion.questionType === 'MCQ' ? 'bg-purple-100 text-purple-700' :
                          currentQuestion.questionType === 'SHORT_ANSWER' ? 'bg-blue-100 text-blue-700' :
                          'bg-orange-100 text-orange-700'}`}
                    >
                      {currentQuestion.questionType.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-gray-500">{currentQuestion.marks} mark{currentQuestion.marks > 1 ? 's' : ''}</span>
                  </div>
                  <h2
                    id="question-title"
                    className="mt-3 text-xl font-semibold text-gray-900 leading-relaxed"
                  >
                    <span className="text-primary-700 mr-2">Q{currentIndex + 1}.</span>
                    {currentQuestion.questionText}
                  </h2>
                </div>
                <SpeechButton
                  text={`Question ${currentIndex + 1}: ${currentQuestion.questionText}${
                    currentQuestion.questionType === 'MCQ'
                      ? '. Options: ' + currentQuestion.options.map(o => `${o.optionLabel}: ${o.optionText}`).join('. ')
                      : ''
                  }${currentQuestion.audioHint ? '. Hint: ' + currentQuestion.audioHint : ''}`}
                  label="Read Question"
                  size="sm"
                />
              </div>

              {/* Audio hint */}
              {currentQuestion.audioHint && (
                <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800" role="note">
                  <strong>Hint:</strong> {currentQuestion.audioHint}
                </div>
              )}

              {/* Answer input */}
              <div className="mt-4">
                {currentQuestion.questionType === 'MCQ' ? (
                  <MCQOptions
                    options={currentQuestion.options}
                    selected={currentAnswer.option}
                    onSelect={(optId) => handleAnswerChange(currentQuestion.id, optId, 'option')}
                    questionId={currentQuestion.id}
                  />
                ) : (
                  <VoiceAnswerInput
                    value={currentAnswer.text || ''}
                    onChange={(val) => handleAnswerChange(currentQuestion.id, val, 'text')}
                    questionId={currentQuestion.id}
                    placeholder={
                      currentQuestion.questionType === 'SHORT_ANSWER'
                        ? 'Write a brief answer (1-3 sentences)...'
                        : 'Write a detailed answer here...'
                    }
                  />
                )}
              </div>
            </article>

            {/* Navigation */}
            <nav aria-label="Question navigation" className="flex justify-between gap-4">
              <button
                onClick={() => navigateQuestion(-1)}
                disabled={currentIndex === 0}
                className="accessible-btn-secondary disabled:opacity-40"
                aria-label={`Go to previous question${currentIndex > 0 ? `, question ${currentIndex}` : ''}`}
              >
                ← Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  onClick={() => navigateQuestion(1)}
                  className="accessible-btn-primary"
                  aria-label={`Go to next question, question ${currentIndex + 2}`}
                >
                  Next Question →
                </button>
              ) : (
                <button
                  onClick={() => setShowSubmitConfirm(true)}
                  className="accessible-btn-danger"
                  aria-label="Review and submit exam"
                >
                  Review & Submit →
                </button>
              )}
            </nav>
          </div>
        </div>
      </main>

      {/* Webcam monitor */}
      <WebcamMonitor
        webcamRef={webcamRef}
        onStart={handleStartWebcam}
        status={webcamStatus}
      />

      {/* Submit confirmation modal */}
      {showSubmitConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-modal-title"
          className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4"
        >
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <h2 id="submit-modal-title" className="text-xl font-bold text-gray-900 mb-2">
              Submit Your Exam?
            </h2>
            <p className="text-gray-600 mb-4">
              You have answered <strong className="text-primary-700">{answeredCount}</strong> out of{' '}
              <strong>{questions.length}</strong> questions.
            </p>

            {answeredCount < questions.length && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-amber-800 text-sm" role="alert">
                ⚠️ <strong>{questions.length - answeredCount} question(s) are unanswered.</strong> You cannot change your answers after submitting.
              </div>
            )}

            <p className="text-gray-600 mb-6 text-sm">Once submitted, you cannot make any changes.</p>

            <div className="flex gap-3">
              <button
                onClick={handleSubmit}
                disabled={submitting}
                autoFocus
                className="accessible-btn-danger flex-1"
                aria-label="Confirm and submit exam"
              >
                {submitting ? 'Submitting...' : 'Yes, Submit Now'}
              </button>
              <button
                onClick={() => {
                  setShowSubmitConfirm(false);
                  speak('Submission cancelled. You can continue answering questions.');
                }}
                className="accessible-btn-secondary flex-1"
                aria-label="Cancel and return to exam"
              >
                Continue Exam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExamAttemptPage;
