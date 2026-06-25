import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const { login } = useAuth();
  const { speak } = useAccessibility();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Please enter a valid email address.';
    if (!form.password) e.password = 'Password is required.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      speak('Please fix the errors in the form.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      speak(`Welcome back, ${user.fullName}.`);
      toast.success(`Welcome back, ${user.fullName}!`);
      const routes = { STUDENT: '/student', TEACHER: '/teacher', ADMIN: '/admin', PROCTOR: '/admin' };
      navigate(routes[user.role] || '/');
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed. Please check your email and password.';
      setErrors({ form: msg });
      speak(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white flex items-center justify-center px-4 py-12">
      <main id="main-content" className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <span className="text-6xl" role="img" aria-label="Graduation cap">🎓</span>
          <h1 className="mt-4 text-3xl font-bold text-gray-900">Accessible Exam Platform</h1>
          <p className="mt-2 text-gray-600 text-lg">Sign in to continue</p>
        </div>

        <div className="card p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Sign In to Your Account</h2>

          {errors.form && (
            <div role="alert" className="mb-4 p-4 bg-red-50 border-2 border-red-300 rounded-lg text-red-700">
              <strong>Error:</strong> {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Email Address <span className="text-red-500" aria-hidden="true">*</span>
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                aria-required="true"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                className={`accessible-input ${errors.email ? 'border-red-500' : ''}`}
                placeholder="your@email.com"
              />
              {errors.email && (
                <p id="email-error" role="alert" className="mt-1 text-sm text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Password <span className="text-red-500" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  aria-required="true"
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  className={`accessible-input pr-12 ${errors.password ? 'border-red-500' : ''}`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus-visible:ring-2 focus-visible:ring-primary-500 rounded p-1"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" role="alert" className="mt-1 text-sm text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="accessible-btn-primary w-full text-lg"
              aria-busy={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                  Signing in...
                </span>
              ) : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="text-primary-700 font-semibold hover:text-primary-800 underline"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>

        {/* Demo credentials */}
        <div className="mt-6 card p-4" aria-label="Demo login credentials">
          <h3 className="font-semibold text-gray-700 text-sm mb-2">Demo Accounts (for testing):</h3>
          <div className="grid grid-cols-1 gap-1 text-xs text-gray-600">
            <p><strong>Admin:</strong> admin@examplatform.pk / Admin@1234</p>
            <p><strong>Teacher:</strong> teacher@examplatform.pk / Teacher@1234</p>
            <p><strong>Student (Blind):</strong> student.blind@examplatform.pk / Student@1234</p>
            <p><strong>Student (Amputee):</strong> student.amputee@examplatform.pk / Student@1234</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
