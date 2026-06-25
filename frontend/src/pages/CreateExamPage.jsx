import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/ui/Navbar';
import api from '../services/api';
import toast from 'react-hot-toast';

const QUESTION_TYPES = [
  { value: 'MCQ', label: 'Multiple Choice (MCQ)', icon: '⚪' },
  { value: 'SHORT_ANSWER', label: 'Short Answer', icon: '📝' },
  { value: 'LONG_ANSWER', label: 'Long Answer / Essay', icon: '📄' },
];

const defaultMCQOption = (label) => ({ optionLabel: label, optionText: '', isCorrect: false });

const defaultQuestion = () => ({
  id: Date.now(),
  questionText: '',
  questionType: 'MCQ',
  marks: 1,
  audioHint: '',
  options: ['A', 'B', 'C', 'D'].map(defaultMCQOption),
});

const CreateExamPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [examData, setExamData] = useState({
    title: '', description: '', instructions: '',
    durationMins: 60, startTime: '', endTime: '', passingMarks: 0,
  });
  const [questions, setQuestions] = useState([defaultQuestion()]);
  const [errors, setErrors] = useState({});

  const updateExam = (key, value) => setExamData(p => ({ ...p, [key]: value }));

  const addQuestion = () => setQuestions(prev => [...prev, defaultQuestion()]);

  const removeQuestion = (idx) => {
    if (questions.length <= 1) return;
    setQuestions(prev => prev.filter((_, i) => i !== idx));
  };

  const updateQuestion = (idx, key, value) => {
    setQuestions(prev => prev.map((q, i) => i === idx ? { ...q, [key]: value } : q));
  };

  const updateOption = (qIdx, oIdx, key, value) => {
    setQuestions(prev => prev.map((q, i) => {
      if (i !== qIdx) return q;
      const options = q.options.map((o, j) => {
        if (j !== oIdx) return key === 'isCorrect' ? { ...o, isCorrect: false } : o;
        return { ...o, [key]: value };
      });
      return { ...q, options };
    }));
  };

  const validateStep1 = () => {
    const e = {};
    if (!examData.title.trim()) e.title = 'Exam title is required.';
    if (!examData.durationMins || examData.durationMins < 1) e.durationMins = 'Duration must be at least 1 minute.';
    if (!examData.startTime) e.startTime = 'Start time is required.';
    if (!examData.endTime) e.endTime = 'End time is required.';
    if (examData.startTime && examData.endTime && new Date(examData.endTime) <= new Date(examData.startTime)) {
      e.endTime = 'End time must be after start time.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        toast.error(`Question ${i + 1} text is empty.`);
        return false;
      }
      if (q.questionType === 'MCQ') {
        const filled = q.options.filter(o => o.optionText.trim());
        if (filled.length < 2) {
          toast.error(`Question ${i + 1}: MCQ needs at least 2 options.`);
          return false;
        }
        if (!q.options.some(o => o.isCorrect)) {
          toast.error(`Question ${i + 1}: Please mark the correct answer.`);
          return false;
        }
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateStep2()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/exams', {
        ...examData,
        questions: questions.map((q, i) => ({
          questionText: q.questionText,
          questionType: q.questionType,
          marks: parseInt(q.marks) || 1,
          audioHint: q.audioHint,
          orderIndex: i,
          options: q.questionType === 'MCQ' ? q.options.filter(o => o.optionText.trim()) : [],
        })),
      });
      toast.success('Exam created successfully!');
      navigate('/teacher');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create exam.');
    } finally {
      setLoading(false);
    }
  };

  // Helper: format for datetime-local input
  const toDateTimeLocal = (d) => d ? new Date(d).toISOString().slice(0, 16) : '';
  const minDateTime = toDateTimeLocal(new Date(Date.now() + 5 * 60 * 1000));

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main id="main-content" className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Create New Exam</h1>
          <p className="text-gray-500 mt-1">Step {step} of 2: {step === 1 ? 'Exam Details' : 'Add Questions'}</p>

          {/* Progress */}
          <div className="flex gap-2 mt-4" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={2} aria-label={`Step ${step} of 2`}>
            {[1, 2].map(s => (
              <div key={s} className={`flex-1 h-2 rounded-full transition-colors ${s <= step ? 'bg-primary-600' : 'bg-gray-200'}`} />
            ))}
          </div>
        </div>

        {/* Step 1: Exam Details */}
        {step === 1 && (
          <div className="card p-6 space-y-5">
            <h2 className="text-lg font-semibold text-gray-800">Exam Details</h2>

            <div>
              <label htmlFor="exam-title" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Exam Title <span className="text-red-500">*</span>
              </label>
              <input id="exam-title" type="text" value={examData.title}
                onChange={e => updateExam('title', e.target.value)}
                aria-invalid={!!errors.title} aria-describedby={errors.title ? 'title-err' : undefined}
                className={`accessible-input ${errors.title ? 'border-red-500' : ''}`}
                placeholder="e.g. Introduction to Computer Science - Mid Term" />
              {errors.title && <p id="title-err" role="alert" className="mt-1 text-sm text-red-600">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-1.5">Description (optional)</label>
              <textarea id="description" rows={2} value={examData.description}
                onChange={e => updateExam('description', e.target.value)}
                className="accessible-input resize-none" placeholder="Brief description of this exam" />
            </div>

            <div>
              <label htmlFor="instructions" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Instructions for Students
              </label>
              <textarea id="instructions" rows={4} value={examData.instructions}
                onChange={e => updateExam('instructions', e.target.value)}
                className="accessible-input resize-y"
                placeholder="e.g. Read all questions carefully. Voice input is available. Do not switch tabs." />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="duration" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Duration (minutes) <span className="text-red-500">*</span>
                </label>
                <input id="duration" type="number" min={1} max={300}
                  value={examData.durationMins}
                  onChange={e => updateExam('durationMins', parseInt(e.target.value))}
                  aria-invalid={!!errors.durationMins}
                  className={`accessible-input ${errors.durationMins ? 'border-red-500' : ''}`} />
                {errors.durationMins && <p role="alert" className="mt-1 text-sm text-red-600">{errors.durationMins}</p>}
              </div>

              <div>
                <label htmlFor="start-time" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Start Time <span className="text-red-500">*</span>
                </label>
                <input id="start-time" type="datetime-local" min={minDateTime}
                  value={examData.startTime}
                  onChange={e => updateExam('startTime', e.target.value)}
                  aria-invalid={!!errors.startTime}
                  className={`accessible-input ${errors.startTime ? 'border-red-500' : ''}`} />
                {errors.startTime && <p role="alert" className="mt-1 text-sm text-red-600">{errors.startTime}</p>}
              </div>

              <div>
                <label htmlFor="end-time" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  End Time <span className="text-red-500">*</span>
                </label>
                <input id="end-time" type="datetime-local" min={examData.startTime || minDateTime}
                  value={examData.endTime}
                  onChange={e => updateExam('endTime', e.target.value)}
                  aria-invalid={!!errors.endTime}
                  className={`accessible-input ${errors.endTime ? 'border-red-500' : ''}`} />
                {errors.endTime && <p role="alert" className="mt-1 text-sm text-red-600">{errors.endTime}</p>}
              </div>
            </div>

            <button
              onClick={() => { if (validateStep1()) setStep(2); }}
              className="accessible-btn-primary w-full"
            >
              Continue to Add Questions →
            </button>
          </div>
        )}

        {/* Step 2: Questions */}
        {step === 2 && (
          <div className="space-y-4">
            {questions.map((q, qIdx) => (
              <div key={q.id} className="card p-5">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <h3 className="font-semibold text-gray-800">Question {qIdx + 1}</h3>
                  {questions.length > 1 && (
                    <button onClick={() => removeQuestion(qIdx)}
                      className="text-red-500 hover:text-red-700 text-sm font-medium px-2 py-1 rounded hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500"
                      aria-label={`Remove question ${qIdx + 1}`}>
                      ✕ Remove
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label htmlFor={`qt-${qIdx}`} className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Question Text <span className="text-red-500">*</span>
                    </label>
                    <textarea id={`qt-${qIdx}`} rows={2} value={q.questionText}
                      onChange={e => updateQuestion(qIdx, 'questionText', e.target.value)}
                      className="accessible-input resize-none"
                      placeholder="Enter the question..." />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor={`qtype-${qIdx}`} className="block text-sm font-semibold text-gray-700 mb-1.5">Type</label>
                      <select id={`qtype-${qIdx}`} value={q.questionType}
                        onChange={e => updateQuestion(qIdx, 'questionType', e.target.value)}
                        className="accessible-input">
                        {QUESTION_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`qmarks-${qIdx}`} className="block text-sm font-semibold text-gray-700 mb-1.5">Marks</label>
                      <input id={`qmarks-${qIdx}`} type="number" min={1} max={100}
                        value={q.marks}
                        onChange={e => updateQuestion(qIdx, 'marks', e.target.value)}
                        className="accessible-input" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor={`qhint-${qIdx}`} className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Audio Hint <span className="text-gray-400 font-normal">(optional, read aloud to blind students)</span>
                    </label>
                    <input id={`qhint-${qIdx}`} type="text" value={q.audioHint}
                      onChange={e => updateQuestion(qIdx, 'audioHint', e.target.value)}
                      className="accessible-input" placeholder="Hint or context for screen reader users..." />
                  </div>

                  {/* MCQ Options */}
                  {q.questionType === 'MCQ' && (
                    <fieldset className="border border-gray-200 rounded-xl p-4">
                      <legend className="text-sm font-semibold text-gray-700 px-2">Answer Options — Mark the correct one</legend>
                      <div className="space-y-2 mt-2">
                        {q.options.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-3">
                            <input type="radio"
                              name={`correct-${qIdx}`}
                              checked={opt.isCorrect}
                              onChange={() => updateOption(qIdx, oIdx, 'isCorrect', true)}
                              className="w-4 h-4 text-green-600 cursor-pointer flex-shrink-0"
                              aria-label={`Mark option ${opt.optionLabel} as correct answer`} />
                            <span className="w-7 h-7 bg-gray-100 text-gray-700 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0" aria-hidden="true">
                              {opt.optionLabel}
                            </span>
                            <input type="text"
                              value={opt.optionText}
                              onChange={e => updateOption(qIdx, oIdx, 'optionText', e.target.value)}
                              aria-label={`Option ${opt.optionLabel} text`}
                              className="accessible-input min-h-[40px] py-1.5"
                              placeholder={`Option ${opt.optionLabel}`} />
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-gray-500">Click the radio button to mark the correct answer.</p>
                    </fieldset>
                  )}
                </div>
              </div>
            ))}

            <button onClick={addQuestion}
              className="accessible-btn-secondary w-full"
              aria-label="Add another question">
              + Add Another Question
            </button>

            <div className="flex gap-4">
              <button onClick={() => setStep(1)} className="accessible-btn-secondary flex-1">
                ← Back
              </button>
              <button onClick={handleSubmit} disabled={loading} className="accessible-btn-primary flex-1">
                {loading ? 'Creating Exam...' : 'Create Exam ✓'}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CreateExamPage;
