import { useState, useRef, useCallback } from 'react';

const useSpeechToText = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const [isSupported] = useState(() => 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
  const recognitionRef = useRef(null);

  const startListening = useCallback(({ onResult, onEnd, continuous = false, append = false } = {}) => {
    if (!isSupported) {
      setError('Speech recognition is not supported in your browser. Please use Google Chrome.');
      return;
    }

    setError(null);
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = continuous;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += result;
        } else {
          interimTranscript += result;
        }
      }

      const combined = finalTranscript || interimTranscript;
      if (append) {
        setTranscript(prev => prev + (prev ? ' ' : '') + combined);
      } else {
        setTranscript(combined);
      }
      if (finalTranscript && onResult) onResult(finalTranscript);
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      switch (event.error) {
        case 'no-speech':
          setError('No speech detected. Please speak clearly into the microphone.');
          break;
        case 'audio-capture':
          setError('Microphone not found. Please check your microphone settings.');
          break;
        case 'not-allowed':
          setError('Microphone access denied. Please allow microphone access in your browser settings.');
          break;
        case 'network':
          setError('Network error occurred during speech recognition.');
          break;
        default:
          setError(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      if (onEnd) onEnd();
    };

    recognition.start();
  }, [isSupported]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  const clearTranscript = useCallback(() => setTranscript(''), []);
  const clearError = useCallback(() => setError(null), []);

  return {
    isListening, transcript, error, isSupported,
    startListening, stopListening, clearTranscript, clearError,
  };
};

export default useSpeechToText;
