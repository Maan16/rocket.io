import { useEffect, useRef, useCallback } from 'react';
import api from '../services/api';

const useProctoring = ({ submissionId, enabled = true }) => {
  const webcamRef = useRef(null);
  const streamRef = useRef(null);
  const snapshotIntervalRef = useRef(null);
  const canvasRef = useRef(document.createElement('canvas'));

  const logEvent = useCallback(async (eventType, description, severity = 1, snapshotData = null) => {
    if (!submissionId || !enabled) return;
    try {
      await api.post('/proctoring/log', {
        submissionId, eventType, description, severity, snapshotData,
      });
    } catch {
      // Proctoring log failures should not block the student
    }
  }, [submissionId, enabled]);

  // Capture webcam snapshot as base64
  const captureSnapshot = useCallback(() => {
    const video = webcamRef.current;
    if (!video || video.readyState < 2) return null;
    const canvas = canvasRef.current;
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, 320, 240);
    return canvas.toDataURL('image/jpeg', 0.5); // 50% quality to keep size small
  }, []);

  // Tab visibility
  useEffect(() => {
    if (!enabled) return;
    const handleVisibility = () => {
      if (document.hidden) {
        logEvent('TAB_SWITCH', 'Student switched to another tab or minimized window.', 2);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [enabled, logEvent]);

  // Window blur
  useEffect(() => {
    if (!enabled) return;
    const handleBlur = () => logEvent('WINDOW_BLUR', 'Exam window lost focus.', 2);
    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [enabled, logEvent]);

  // Copy/paste prevention
  useEffect(() => {
    if (!enabled) return;
    const handleCopy = (e) => {
      e.preventDefault();
      logEvent('COPY_ATTEMPT', 'Student attempted to copy text.', 2);
    };
    const handlePaste = (e) => {
      // Allow paste into answer boxes but log it
      logEvent('PASTE_ATTEMPT', 'Student pasted text into answer.', 1);
    };
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);
    return () => {
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
    };
  }, [enabled, logEvent]);

  // Periodic snapshots every 3 minutes
  const startSnapshots = useCallback(() => {
    if (!enabled) return;
    snapshotIntervalRef.current = setInterval(async () => {
      const snapshot = captureSnapshot();
      if (snapshot) {
        await logEvent('FACE_NOT_DETECTED', 'Scheduled proctoring snapshot', 1, snapshot);
      }
    }, 3 * 60 * 1000); // every 3 minutes
  }, [enabled, captureSnapshot, logEvent]);

  const stopSnapshots = useCallback(() => {
    if (snapshotIntervalRef.current) {
      clearInterval(snapshotIntervalRef.current);
    }
  }, []);

  const startWebcam = useCallback(async () => {
    if (!enabled) return { success: false, error: 'Proctoring disabled' };
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;
      if (webcamRef.current) {
        webcamRef.current.srcObject = stream;
      }
      startSnapshots();

      // Log webcam enabled
      await logEvent('EXAM_START', 'Webcam enabled for proctoring', 1);
      return { success: true };
    } catch (err) {
      await logEvent('WEBCAM_DISABLED', `Webcam access denied: ${err.message}`, 3);
      return { success: false, error: err.message };
    }
  }, [enabled, startSnapshots, logEvent]);

  const stopWebcam = useCallback(() => {
    stopSnapshots();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, [stopSnapshots]);

  // Handle webcam track ending (user disabled camera)
  useEffect(() => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (!track) return;
    const handleEnd = () => logEvent('WEBCAM_DISABLED', 'Webcam was turned off during exam.', 3);
    track.addEventListener('ended', handleEnd);
    return () => track.removeEventListener('ended', handleEnd);
  }, [logEvent]);

  return { webcamRef, startWebcam, stopWebcam, logEvent, captureSnapshot };
};

export default useProctoring;
