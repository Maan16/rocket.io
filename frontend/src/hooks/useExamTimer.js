import { useState, useEffect, useRef, useCallback } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';

const useExamTimer = ({ durationMins, extraMins = 0, startedAt, onTimeUp }) => {
  const { speak } = useAccessibility();
  const totalSecs = (durationMins + extraMins) * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSecs);
  const [isExpired, setIsExpired] = useState(false);
  const warned10 = useRef(false);
  const warned5 = useRef(false);
  const warned1 = useRef(false);
  const intervalRef = useRef(null);

  const calculateSecondsLeft = useCallback(() => {
    if (!startedAt) return totalSecs;
    const elapsed = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000);
    return Math.max(0, totalSecs - elapsed);
  }, [totalSecs, startedAt]);

  useEffect(() => {
    const tick = () => {
      const left = calculateSecondsLeft();
      setSecondsLeft(left);

      // Audio warnings
      if (left <= 10 * 60 && left > 9 * 60 && !warned10.current) {
        warned10.current = true;
        speak('Warning: 10 minutes remaining in your exam.');
      }
      if (left <= 5 * 60 && left > 4 * 60 && !warned5.current) {
        warned5.current = true;
        speak('Warning: 5 minutes remaining. Please review your answers.');
      }
      if (left <= 60 && left > 0 && !warned1.current) {
        warned1.current = true;
        speak('Final warning: 1 minute remaining. Please submit your exam.');
      }
      if (left <= 0 && !isExpired) {
        setIsExpired(true);
        speak('Time is up. Your exam is being submitted automatically.');
        clearInterval(intervalRef.current);
        if (onTimeUp) onTimeUp();
      }
    };

    intervalRef.current = setInterval(tick, 1000);
    tick(); // run immediately

    return () => clearInterval(intervalRef.current);
  }, [calculateSecondsLeft, speak, isExpired, onTimeUp]);

  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const isWarning = secondsLeft <= 5 * 60;
  const isDanger = secondsLeft <= 60;

  return { secondsLeft, isExpired, isWarning, isDanger, formatTime };
};

export default useExamTimer;
