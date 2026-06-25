import React, { createContext, useContext, useState, useEffect } from 'react';

const AccessibilityContext = createContext(null);

export const AccessibilityProvider = ({ children }) => {
  const [fontSize, setFontSize] = useState(() => {
    return parseInt(localStorage.getItem('a11y_fontSize') || '16');
  });
  const [highContrast, setHighContrast] = useState(() => {
    return localStorage.getItem('a11y_highContrast') === 'true';
  });
  const [ttsEnabled, setTtsEnabled] = useState(() => {
    return localStorage.getItem('a11y_tts') !== 'false';
  });
  const [autoRead, setAutoRead] = useState(() => {
    return localStorage.getItem('a11y_autoRead') === 'true';
  });
  const [ttsRate, setTtsRate] = useState(() => {
    return parseFloat(localStorage.getItem('a11y_ttsRate') || '1');
  });
  const [ttsPitch, setTtsPitch] = useState(() => {
    return parseFloat(localStorage.getItem('a11y_ttsPitch') || '1');
  });
  const [ttsVoice, setTtsVoice] = useState(null);
  const [availableVoices, setAvailableVoices] = useState([]);

  // Apply font size to root
  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}px`;
    localStorage.setItem('a11y_fontSize', fontSize);
  }, [fontSize]);

  // Apply high contrast class
  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
    localStorage.setItem('a11y_highContrast', highContrast);
  }, [highContrast]);

  useEffect(() => {
    localStorage.setItem('a11y_tts', ttsEnabled);
  }, [ttsEnabled]);

  useEffect(() => {
    localStorage.setItem('a11y_autoRead', autoRead);
  }, [autoRead]);

  useEffect(() => {
    localStorage.setItem('a11y_ttsRate', ttsRate);
  }, [ttsRate]);

  // Load available voices
  useEffect(() => {
    const loadVoices = () => {
      const voices = window.speechSynthesis?.getVoices() || [];
      setAvailableVoices(voices);
      // Prefer an English voice
      const preferred = voices.find(v => v.lang.startsWith('en') && v.localService);
      if (preferred && !ttsVoice) setTtsVoice(preferred);
    };
    loadVoices();
    window.speechSynthesis?.addEventListener('voiceschanged', loadVoices);
    return () => window.speechSynthesis?.removeEventListener('voiceschanged', loadVoices);
  }, []);

  const speak = (text, { interrupt = true } = {}) => {
    if (!ttsEnabled || !window.speechSynthesis) return;
    if (interrupt) window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = ttsRate;
    utterance.pitch = ttsPitch;
    if (ttsVoice) utterance.voice = ttsVoice;
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
  };

  const increaseFontSize = () => setFontSize(prev => Math.min(prev + 2, 28));
  const decreaseFontSize = () => setFontSize(prev => Math.max(prev - 2, 12));
  const resetFontSize = () => setFontSize(16);

  const isTtsSupported = 'speechSynthesis' in window;

  return (
    <AccessibilityContext.Provider value={{
      fontSize, setFontSize, increaseFontSize, decreaseFontSize, resetFontSize,
      highContrast, setHighContrast,
      ttsEnabled, setTtsEnabled,
      autoRead, setAutoRead,
      ttsRate, setTtsRate,
      ttsPitch, setTtsPitch,
      ttsVoice, setTtsVoice,
      availableVoices,
      speak, stopSpeaking,
      isTtsSupported,
    }}>
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used inside AccessibilityProvider');
  return ctx;
};
