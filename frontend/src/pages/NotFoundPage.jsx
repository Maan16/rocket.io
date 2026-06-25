import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
    <div className="text-center">
      <span className="text-7xl" role="img" aria-label="Page not found">🔍</span>
      <h1 className="mt-4 text-3xl font-bold text-gray-900">Page Not Found</h1>
      <p className="mt-2 text-gray-600">The page you are looking for does not exist.</p>
      <Link to="/" className="accessible-btn-primary mt-6 inline-flex">Go to Dashboard</Link>
    </div>
  </div>
);

export default NotFoundPage;
