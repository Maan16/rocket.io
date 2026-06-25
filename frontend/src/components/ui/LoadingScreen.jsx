import React from 'react';

const LoadingScreen = ({ message = 'Loading...' }) => (
  <div
    role="status"
    aria-live="polite"
    aria-label={message}
    className="flex flex-col items-center justify-center min-h-screen bg-white"
  >
    <div className="flex flex-col items-center gap-4">
      <div
        className="w-16 h-16 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin"
        aria-hidden="true"
      />
      <p className="text-gray-600 text-lg font-medium">{message}</p>
    </div>
  </div>
);

export default LoadingScreen;
