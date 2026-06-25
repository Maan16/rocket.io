import React, { useEffect, useState } from 'react';

const WebcamMonitor = ({ webcamRef, onStart, status }) => {
  const [isMinimized, setIsMinimized] = useState(false);

  return (
    <div
      className={`fixed bottom-4 right-4 z-40 bg-white rounded-xl shadow-xl border-2 border-gray-300 overflow-hidden
        transition-all duration-300 ${isMinimized ? 'w-16 h-16' : 'w-52'}`}
      role="region"
      aria-label="Webcam monitor"
    >
      {/* Header */}
      <div className="bg-gray-800 text-white text-xs px-2 py-1 flex items-center justify-between">
        {!isMinimized && (
          <span className="flex items-center gap-1">
            <span className={`w-2 h-2 rounded-full ${status === 'active' ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} aria-hidden="true" />
            {status === 'active' ? 'Cam Active' : 'No Cam'}
          </span>
        )}
        <button
          onClick={() => setIsMinimized(!isMinimized)}
          aria-label={isMinimized ? 'Show webcam' : 'Minimize webcam'}
          className="ml-auto text-gray-300 hover:text-white focus-visible:ring-1 focus-visible:ring-white rounded"
        >
          {isMinimized ? '⤢' : '⤡'}
        </button>
      </div>

      {!isMinimized && (
        <div className="bg-black">
          <video
            ref={webcamRef}
            autoPlay
            muted
            playsInline
            className="w-full h-36 object-cover"
            aria-label="Your webcam feed"
          />
          {status !== 'active' && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-80">
              <button
                onClick={onStart}
                className="text-white text-xs bg-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-700 focus-visible:ring-2 focus-visible:ring-blue-400"
                aria-label="Enable webcam for proctoring"
              >
                Enable Webcam
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WebcamMonitor;
