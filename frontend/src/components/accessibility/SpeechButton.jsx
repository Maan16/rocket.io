import React from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';

/**
 * Button that reads provided text aloud via text-to-speech.
 * Accessible: announces itself to screen readers.
 */
const SpeechButton = ({ text, label, className = '', size = 'md' }) => {
  const { speak, isTtsSupported } = useAccessibility();

  if (!isTtsSupported) return null;

  const sizes = {
    sm: 'px-3 py-1.5 text-sm min-h-[36px]',
    md: 'px-4 py-2 text-base min-h-[44px]',
    lg: 'px-5 py-3 text-lg min-h-[52px]',
  };

  return (
    <button
      type="button"
      onClick={() => speak(text)}
      aria-label={label || `Read aloud: ${text.substring(0, 50)}...`}
      title="Read aloud"
      className={`inline-flex items-center gap-2 bg-blue-100 text-blue-800 font-medium rounded-lg
        hover:bg-blue-200 active:bg-blue-300 focus-visible:ring-2 focus-visible:ring-blue-500
        transition-colors ${sizes[size]} ${className}`}
    >
      <span aria-hidden="true" className="text-lg">🔊</span>
      <span>{label || 'Read Aloud'}</span>
    </button>
  );
};

export default SpeechButton;
