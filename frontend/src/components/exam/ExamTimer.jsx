import React from 'react';
import useExamTimer from '../../hooks/useExamTimer';

const ExamTimer = ({ durationMins, extraMins, startedAt, onTimeUp }) => {
  const { secondsLeft, isWarning, isDanger, formatTime } = useExamTimer({
    durationMins, extraMins, startedAt, onTimeUp,
  });

  return (
    <div
      role="timer"
      aria-live="off"
      aria-label={`Time remaining: ${formatTime(secondsLeft)}`}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-xl
        ${isDanger
          ? 'bg-red-100 text-red-800 border-2 border-red-400 timer-warning'
          : isWarning
          ? 'bg-yellow-100 text-yellow-800 border-2 border-yellow-400'
          : 'bg-green-100 text-green-800 border-2 border-green-300'
        }`}
    >
      <span aria-hidden="true" className="text-2xl">
        {isDanger ? '🚨' : isWarning ? '⚠️' : '⏱️'}
      </span>
      <span>
        {formatTime(secondsLeft)}
      </span>
      {isWarning && !isDanger && (
        <span className="text-sm font-normal ml-1">low</span>
      )}
    </div>
  );
};

export default ExamTimer;
