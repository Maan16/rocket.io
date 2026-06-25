import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const DISABILITY_OPTIONS = [
  { value: 'BLIND', label: 'Blind (cannot see)' },
  { value: 'LOW_VISION', label: 'Low Vision (partially sighted)' },
  { value: 'AMPUTEE', label: 'Amputee (limb difference)' },
  { value: 'HEARING_IMPAIRED', label: 'Hearing Impaired' },
  { value: 'OTHER', label: 'Other disability' },
  { value: 'NONE', label: 'No disability' },
];

const INPUT_OPTIONS = [
  { value: 'KEYBOARD', label: 'Keyboard' },
  { value: 'VOICE', label: 'Voice / Speech' },
  { value: 'SCREEN_READER', label: 'Screen Reader (e.g. NVDA, JAWS)' },
  { value: 'MIXED', label: 'Mixed (keyboard + voice)' },
];

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', confirmPassword: '',
    role: 'STUDENT', disabilityType: 'NONE', preferredInput: 'KEYBOARD',
    institution: '', studentId: '',
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const update = (key, value) => setForm(f => ({ ...f, [key]: value }));

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required.';
    if (!form.email) e.email = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email.';
    if (!form.password) e.password = 'Password is required.';
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters.';
    else if (!/(?=.*[A-Z])(?=.*[0-9])/.test(form.password)) e.password = 'Password must contain at least one uppercase letter and one number.';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    try {
      const user = await register({
        fullName: form.fullName, email: form.email, password: form.password,
        role: form.role, disabilityType: form.disabilityType,
        preferredInput: form.preferredInput,
      });
      toast.success('Account created! Welcome.');
      navigate(user.role === 'STUDENT' ? '/student' : user.role === 'TEACHER' ? '/teacher' : '/admin');
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed.';
      setErrors({ form: msg });
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white flex items-center justify-center px-4 py-12">
      <main id="main-content" className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <span className="text-5xl" role="img" aria-label="Graduation cap">🎓</span>
          <h1 className="mt-3 text-3xl font-bold text-gray-900">Create Your Account</h1>
          <p className="mt-2 text-gray-600">Join the Accessible Exam Platform</p>
        </div>

        <div className="card p-8">
          {errors.form && (
            <div role="alert" className="mb-4 p-4 bg-red-50 border-2 border-red-300 rounded-lg text-red-700">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Full Name */}
              <div className="md:col-span-2">
                <label htmlFor="fullName" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Full Name <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="fullName" type="text" autoComplete="name"
                  value={form.fullName} onChange={e => update('fullName', e.target.value)}
                  aria-required="true" aria-invalid={!!errors.fullName}
                  aria-describedby={errors.fullName ? 'name-err' : undefined}
                  className={`accessible-input ${errors.fullName ? 'border-red-500' : ''}`}
                  placeholder="Ahmed Ali"
                />
                {errors.fullName && <p id="name-err" role="alert" className="mt-1 text-sm text-red-600">{errors.fullName}</p>}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="reg-email" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Email Address <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="reg-email" type="email" autoComplete="email"
                  value={form.email} onChange={e => update('email', e.target.value)}
                  aria-required="true" aria-invalid={!!errors.email}
                  className={`accessible-input ${errors.email ? 'border-red-500' : ''}`}
                  placeholder="ahmed@example.com"
                />
                {errors.email && <p role="alert" className="mt-1 text-sm text-red-600">{errors.email}</p>}
              </div>

              {/* Role */}
              <div>
                <label htmlFor="role" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  I am a <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <select
                  id="role" value={form.role} onChange={e => update('role', e.target.value)}
                  className="accessible-input"
                  aria-label="Select your role"
                >
                  <option value="STUDENT">Student</option>
                  <option value="TEACHER">Teacher / Examiner</option>
                  <option value="PROCTOR">Proctor / Invigilator</option>
                </select>
              </div>

              {/* Password */}
              <div>
                <label htmlFor="reg-password" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Password <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <input
                    id="reg-password" type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.password} onChange={e => update('password', e.target.value)}
                    aria-required="true" aria-invalid={!!errors.password}
                    aria-describedby="pw-hint"
                    className={`accessible-input pr-12 ${errors.password ? 'border-red-500' : ''}`}
                    placeholder="Min 8 chars, 1 uppercase, 1 number"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 p-1 rounded focus-visible:ring-2 focus-visible:ring-primary-500">
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
                <p id="pw-hint" className="mt-1 text-xs text-gray-500">At least 8 characters, one uppercase letter, one number</p>
                {errors.password && <p role="alert" className="mt-1 text-sm text-red-600">{errors.password}</p>}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirm-password" className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Confirm Password <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                  id="confirm-password" type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)}
                  aria-required="true" aria-invalid={!!errors.confirmPassword}
                  className={`accessible-input ${errors.confirmPassword ? 'border-red-500' : ''}`}
                  placeholder="Repeat your password"
                />
                {errors.confirmPassword && <p role="alert" className="mt-1 text-sm text-red-600">{errors.confirmPassword}</p>}
              </div>
            </div>

            {/* Student-specific fields */}
            {form.role === 'STUDENT' && (
              <fieldset className="border-2 border-blue-100 rounded-xl p-5 space-y-4">
                <legend className="px-2 font-semibold text-blue-800 text-sm">Accessibility Information</legend>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="disability" className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Disability Type
                    </label>
                    <select id="disability" value={form.disabilityType}
                      onChange={e => update('disabilityType', e.target.value)}
                      className="accessible-input"
                      aria-label="Select your disability type for accessibility accommodations"
                    >
                      {DISABILITY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="input-method" className="block text-sm font-semibold text-gray-700 mb-1.5">
                      Preferred Input Method
                    </label>
                    <select id="input-method" value={form.preferredInput}
                      onChange={e => update('preferredInput', e.target.value)}
                      className="accessible-input"
                    >
                      {INPUT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="institution" className="block text-sm font-semibold text-gray-700 mb-1.5">Institution Name</label>
                    <input id="institution" type="text" value={form.institution}
                      onChange={e => update('institution', e.target.value)}
                      className="accessible-input" placeholder="University of Karachi"
                    />
                  </div>

                  <div>
                    <label htmlFor="studentId" className="block text-sm font-semibold text-gray-700 mb-1.5">Student ID / Roll No.</label>
                    <input id="studentId" type="text" value={form.studentId}
                      onChange={e => update('studentId', e.target.value)}
                      className="accessible-input" placeholder="UOK-2024-001"
                    />
                  </div>
                </div>
              </fieldset>
            )}

            <button type="submit" disabled={loading} className="accessible-btn-primary w-full text-lg" aria-busy={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                  Creating account...
                </span>
              ) : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-center text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-700 font-semibold hover:underline">Sign In</Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default RegisterPage;
