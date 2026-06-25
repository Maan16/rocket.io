import React, { useState, useEffect } from 'react';
import useSpeechToText from '../../hooks/useSpeechToText';
import { useAccessibility } from '../../context/AccessibilityContext';

/**
 * Text area with voice input support.
 * Supports both keyboard typing and speech-to-text.
 */
const VoiceAnswerInput = ({ value, onChange, questionId, placeholder = 'Type or speak your answer here...' }) => {
  const { isListening, transcript, error, isSupported, startListening, stopListening, clearTranscript, clearError } = useSpeechToText();
  const { speak, sttEnabled } = useAccessibility();
  const [pendingTranscript, setPendingTranscript] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  // When voice transcript arrives, show confirm dialog
  useEffect(() => {
    if (transcript && !isListening) {
      setPendingTranscript(transcript);
      setShowConfirm(true);
      speak(`I heard: ${transcript}. Do you want to save this answer?`);
    }
  }, [transcript, isListening]);

  const handleStartVoice = () => {
    clearTranscript();
    clearError();
    speak('Listening. Please speak your answer.');
    startListening({ continuous: false });
  };

  const handleStopVoice = () => {
    stopListening();
    speak('Stopped listening.');
  };

  const confirmAnswer = () => {
    onChange(value ? value + ' ' + pendingTranscript : pendingTranscript);
    setPendingTranscript('');
    setShowConfirm(false);
    clearTranscript();
    speak('Answer saved.');
  };

  const discardAnswer = () => {
    setPendingTranscript('');
    setShowConfirm(false);
    clearTranscript();
    speak('Answer discarded.');
  };

  return (
    <div className="space-y-3" role="group" aria-label="Answer input area">
      {/* Text area */}
      <div>
        <label htmlFor={`answer-${questionId}`} className="sr-only">Your answer</label>
        <textarea
          id={`answer-${questionId}`}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={5}
          className="accessible-input resize-y leading-relaxed"
          aria-label="Type your answer here"
          aria-describedby={error ? `stt-error-${questionId}` : undefined}
        />
      </div>

      {/* Voice controls */}
      {isSupported && (
        <div className="flex flex-wrap gap-2 items-center">
          {!isListening ? (
            <button
              type="button"
              onClick={handleStartVoice}
              className="accessible-btn bg-green-600 text-white hover:bg-green-700 focus-visible:ring-green-500 gap-2"
              aria-label="Start speaking your answer. Microphone will be activated."
            >
              <span aria-hidden="true" className="text-xl">🎤</span>
              Start Speaking
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopVoice}
              className="accessible-btn bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500 gap-2 relative recording-indicator"
              aria-label="Stop speaking. Click to stop recording."
              aria-live="assertive"
            >
              <span aria-hidden="true" className="text-xl">⏹</span>
              Stop Speaking
              <span className="ml-2 text-sm opacity-80 animate-pulse">● Recording...</span>
            </button>
          )}

          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                speak('Answer cleared.');
              }}
              className="accessible-btn bg-gray-100 text-gray-700 hover:bg-gray-200 gap-1"
              aria-label="Clear your answer"
            >
              <span aria-hidden="true">✕</span> Clear
            </button>
          )}
        </div>
      )}

      {!isSupported && (
        <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3" role="alert">
          Voice input is not available in this browser. Please use Google Chrome for voice features, or type your answer above.
        </p>
      )}

      {/* Error message */}
      {error && (
        <p
          id={`stt-error-${questionId}`}
          role="alert"
          className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3"
        >
          <strong>Voice Error:</strong> {error}
        </p>
      )}

      {/* Confirmation dialog */}
      {showConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          className="border-2 border-blue-300 bg-blue-50 rounded-xl p-4 space-y-3"
        >
          <h3 id="confirm-title" className="font-semibold text-blue-900">Voice Input Received</h3>
          <p className="text-blue-800 italic text-lg">"{pendingTranscript}"</p>
          <p className="text-sm text-blue-700">Do you want to add this to your answer?</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={confirmAnswer}
              autoFocus
              className="accessible-btn bg-green-600 text-white hover:bg-green-700 focus-visible:ring-green-500"
              aria-label="Yes, add this to my answer"
            >
              ✓ Yes, Add Answer
            </button>
            <button
              type="button"
              onClick={discardAnswer}
              className="accessible-btn bg-gray-200 text-gray-700 hover:bg-gray-300 focus-visible:ring-gray-400"
              aria-label="No, discard this voice input"
            >
              ✕ Discard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoiceAnswerInput;
