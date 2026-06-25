import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AccessibilityProvider } from './context/AccessibilityContext';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CreateExamPage from './pages/CreateExamPage';
import ExamAttemptPage from './pages/ExamAttemptPage';
import SubmissionReviewPage from './pages/SubmissionReviewPage';
import ResultsPage from './pages/ResultsPage';
import AccessibilitySettingsPage from './pages/AccessibilitySettingsPage';
import NotFoundPage from './pages/NotFoundPage';

// Components
import LoadingScreen from './components/ui/LoadingScreen';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
};

const DashboardRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  switch (user.role) {
    case 'STUDENT': return <Navigate to="/student" replace />;
    case 'TEACHER': return <Navigate to="/teacher" replace />;
    case 'ADMIN': return <Navigate to="/admin" replace />;
    case 'PROCTOR': return <Navigate to="/admin" replace />;
    default: return <Navigate to="/login" replace />;
  }
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/student" element={
        <ProtectedRoute roles={['STUDENT']}>
          <StudentDashboard />
        </ProtectedRoute>
      } />

      <Route path="/teacher" element={
        <ProtectedRoute roles={['TEACHER']}>
          <TeacherDashboard />
        </ProtectedRoute>
      } />

      <Route path="/admin" element={
        <ProtectedRoute roles={['ADMIN', 'PROCTOR']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />

      <Route path="/exams/create" element={
        <ProtectedRoute roles={['ADMIN', 'TEACHER']}>
          <CreateExamPage />
        </ProtectedRoute>
      } />

      <Route path="/exam/:examId/attempt" element={
        <ProtectedRoute roles={['STUDENT']}>
          <ExamAttemptPage />
        </ProtectedRoute>
      } />

      <Route path="/submissions/:submissionId" element={
        <ProtectedRoute>
          <SubmissionReviewPage />
        </ProtectedRoute>
      } />

      <Route path="/exams/:examId/results" element={
        <ProtectedRoute roles={['ADMIN', 'TEACHER']}>
          <ResultsPage />
        </ProtectedRoute>
      } />

      <Route path="/accessibility-settings" element={
        <ProtectedRoute>
          <AccessibilitySettingsPage />
        </ProtectedRoute>
      } />

      <Route path="/unauthorized" element={
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center p-8">
            <h1 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h1>
            <p className="text-gray-600">You do not have permission to view this page.</p>
          </div>
        </div>
      } />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AccessibilityProvider>
          <AppRoutes />
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 5000,
              style: {
                fontSize: '1rem',
                padding: '14px 20px',
                maxWidth: '500px',
              },
              success: { style: { background: '#d1fae5', color: '#065f46' } },
              error: { style: { background: '#fee2e2', color: '#991b1b' } },
            }}
          />
        </AccessibilityProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
