import React, { useState } from 'react';
import useSpeechToText from '../../hooks/useSpeechToText';
import { useAccessibility } from '../../context/AccessibilityContext';

/**
 * MCQ option selector with keyboard, click, and voice navigation.
 * Voice: say "Option A", "A", "first option", etc.
 */
const MCQOptions = ({ options, selected, onSelect, questionId }) => {
  const { isListening, error, isSupported, startListening, stopListening, clearTranscript, clearError } = useSpeechToText();
  const { speak } = useAccessibility();
  const [voiceError, setVoiceError] = useState('');

  const handleVoiceSelect = () => {
    clearTranscript();
    clearError();
    setVoiceError('');
    speak('Please say Option A, B, C, or D');
    startListening({
      continuous: false,
      onResult: (transcript) => {
        const t = transcript.toLowerCase().trim();
        const found = options.find(opt => {
          const label = opt.optionLabel.toLowerCase();
          return (
            t.includes(`option ${label}`) ||
            t === label ||
            t.startsWith(label + ' ') ||
            t === `option ${label}` ||
            (label === 'a' && (t.includes('first') || t.includes('one'))) ||
            (label === 'b' && (t.includes('second') || t.includes('two'))) ||
            (label === 'c' && (t.includes('third') || t.includes('three'))) ||
            (label === 'd' && (t.includes('fourth') || t.includes('four')))
          );
        });

        if (found) {
          onSelect(found.id);
          speak(`Selected option ${found.optionLabel}: ${found.optionText}`);
        } else {
          setVoiceError(`Could not understand "${transcript}". Please try again saying Option A, B, C, or D.`);
          speak(`Sorry, I did not understand. Please say Option A, B, C, or D.`);
        }
      },
    });
  };

  return (
    <fieldset role="radiogroup" aria-labelledby={`q-label-${questionId}`} className="space-y-3">
      <legend className="sr-only">Choose one answer</legend>

      {options.map((option) => {
        const isSelected = selected === option.id;
        return (
          <label
            key={option.id}
            className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all
              hover:border-primary-400 hover:bg-primary-50 focus-within:border-primary-600
              ${isSelected
                ? 'border-primary-600 bg-primary-50 shadow-sm'
                : 'border-gray-200 bg-white'
              }`}
          >
            <input
              type="radio"
              name={`question-${questionId}`}
              value={option.id}
              checked={isSelected}
              onChange={() => {
                onSelect(option.id);
                speak(`Selected option ${option.optionLabel}: ${option.optionText}`);
              }}
              className="mt-1 w-5 h-5 text-primary-600 border-gray-300 focus:ring-primary-500 cursor-pointer flex-shrink-0"
              aria-label={`Option ${option.optionLabel}: ${option.optionText}`}
            />
            <div className="flex items-start gap-3 flex-1">
              <span
                className={`flex-shrink-0 w-9 h-9 rounded-full font-bold text-lg flex items-center justify-center
                  ${isSelected ? 'bg-primary-700 text-white' : 'bg-gray-100 text-gray-700'}`}
                aria-hidden="true"
              >
                {option.optionLabel}
              </span>
              <span className="text-gray-900 text-lg leading-snug pt-1">{option.optionText}</span>
            </div>
            {isSelected && (
              <span className="text-primary-700 font-bold text-xl flex-shrink-0" aria-hidden="true">✓</span>
            )}
          </label>
        );
      })}

      {/* Voice selection */}
      {isSupported && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          {!isListening ? (
            <button
              type="button"
              onClick={handleVoiceSelect}
              className="accessible-btn bg-green-600 text-white hover:bg-green-700 gap-2"
              aria-label="Select answer by voice. Say Option A, B, C, or D."
            >
              <span aria-hidden="true" className="text-xl">🎤</span>
              Select by Voice
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={stopListening}
                className="accessible-btn bg-red-600 text-white hover:bg-red-700 gap-2"
                aria-label="Stop voice selection"
              >
                <span aria-hidden="true">⏹</span>
                Stop Listening
              </button>
              <span className="text-green-700 font-medium animate-pulse" aria-live="assertive">
                🎤 Listening... Say Option A, B, C or D
              </span>
            </div>
          )}
          {(error || voiceError) && (
            <p className="mt-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-2" role="alert">
              {error || voiceError}
            </p>
          )}
        </div>
      )}
    </fieldset>
  );
};

export default MCQOptions;
