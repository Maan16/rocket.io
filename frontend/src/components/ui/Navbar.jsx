import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { highContrast, setHighContrast, increaseFontSize, decreaseFontSize, fontSize, speak } = useAccessibility();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    speak('You have been logged out.');
    navigate('/login');
    toast.success('Logged out successfully.');
  };

  const dashboardPath = {
    STUDENT: '/student',
    TEACHER: '/teacher',
    ADMIN: '/admin',
    PROCTOR: '/admin',
  }[user?.role] || '/';

  return (
    <nav
      className="bg-primary-800 text-white shadow-lg"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to={dashboardPath}
            className="flex items-center gap-2 font-bold text-xl text-white hover:text-primary-100 focus-visible:ring-2 focus-visible:ring-white rounded"
            aria-label="Accessible Exam Platform - Go to dashboard"
          >
            <span aria-hidden="true" className="text-2xl">🎓</span>
            <span className="hidden sm:block">Accessible Exam Platform</span>
            <span className="sm:hidden">AEP</span>
          </Link>

          {/* Desktop Controls */}
          <div className="flex items-center gap-2" role="toolbar" aria-label="Accessibility controls">
            {/* Font size */}
            <div className="hidden md:flex items-center gap-1 bg-primary-700 rounded-lg px-2 py-1">
              <button
                onClick={decreaseFontSize}
                aria-label="Decrease text size"
                title="Decrease text size"
                className="p-1.5 rounded hover:bg-primary-600 focus-visible:ring-2 focus-visible:ring-white min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <span aria-hidden="true" className="text-sm font-bold">A-</span>
              </button>
              <span className="text-xs text-primary-200 px-1" aria-live="polite" aria-label={`Text size: ${fontSize} pixels`}>
                {fontSize}px
              </span>
              <button
                onClick={increaseFontSize}
                aria-label="Increase text size"
                title="Increase text size"
                className="p-1.5 rounded hover:bg-primary-600 focus-visible:ring-2 focus-visible:ring-white min-h-[36px] min-w-[36px] flex items-center justify-center"
              >
                <span aria-hidden="true" className="text-base font-bold">A+</span>
              </button>
            </div>

            {/* High contrast toggle */}
            <button
              onClick={() => {
                setHighContrast(!highContrast);
                speak(highContrast ? 'High contrast mode off' : 'High contrast mode on');
              }}
              aria-pressed={highContrast}
              aria-label={highContrast ? 'Disable high contrast mode' : 'Enable high contrast mode'}
              title="Toggle high contrast"
              className={`hidden md:flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium
                focus-visible:ring-2 focus-visible:ring-white transition-colors min-h-[36px]
                ${highContrast ? 'bg-yellow-400 text-black' : 'bg-primary-700 hover:bg-primary-600 text-white'}`}
            >
              <span aria-hidden="true">◑</span>
              <span className="hidden lg:inline">{highContrast ? 'High Contrast: On' : 'Contrast'}</span>
            </button>

            {/* User menu */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label={`User menu for ${user.fullName}`}
                  className="flex items-center gap-2 bg-primary-700 hover:bg-primary-600 px-3 py-1.5 rounded-lg
                    focus-visible:ring-2 focus-visible:ring-white transition-colors min-h-[36px]"
                >
                  <span className="w-7 h-7 bg-white text-primary-800 rounded-full flex items-center justify-center font-bold text-sm" aria-hidden="true">
                    {user.fullName[0].toUpperCase()}
                  </span>
                  <span className="hidden sm:block text-sm">{user.fullName.split(' ')[0]}</span>
                  <span aria-hidden="true" className="text-xs">▾</span>
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    aria-label="User options"
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 z-50 py-1"
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget)) setMenuOpen(false);
                    }}
                  >
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-semibold text-gray-900">{user.fullName}</p>
                      <p className="text-sm text-gray-500 capitalize">{user.role.toLowerCase()}</p>
                    </div>
                    <Link
                      to="/accessibility-settings"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-gray-700 hover:bg-gray-50 text-sm w-full focus-visible:bg-gray-50"
                    >
                      <span aria-hidden="true">♿</span> Accessibility Settings
                    </Link>
                    <button
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2.5 text-red-600 hover:bg-red-50 text-sm w-full text-left focus-visible:bg-red-50"
                    >
                      <span aria-hidden="true">↩</span> Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
