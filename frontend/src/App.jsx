import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoadingScreen from './components/common/LoadingScreen';

// Lazy-loaded pages
const LandingPage       = lazy(() => import('./pages/LandingPage'));
const LoginPage         = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage      = lazy(() => import('./pages/auth/RegisterPage'));
const PatientDashboard  = lazy(() => import('./pages/patient/Dashboard'));
const DoctorDashboard   = lazy(() => import('./pages/doctor/Dashboard'));
const AdminDashboard    = lazy(() => import('./pages/admin/Dashboard'));
const DoctorSearch      = lazy(() => import('./pages/patient/DoctorSearch'));
const BookAppointment   = lazy(() => import('./pages/patient/BookAppointment'));
const MyAppointments    = lazy(() => import('./pages/patient/MyAppointments'));
const MedicalRecords    = lazy(() => import('./pages/patient/MedicalRecords'));
const Prescriptions     = lazy(() => import('./pages/patient/Prescriptions'));
const SymptomChecker    = lazy(() => import('./pages/ai/SymptomChecker'));
const Chatbot           = lazy(() => import('./pages/ai/Chatbot'));
const HealthRisk        = lazy(() => import('./pages/ai/HealthRisk'));
const DoctorAppointments= lazy(() => import('./pages/doctor/Appointments'));
const DoctorAvailability= lazy(() => import('./pages/doctor/Availability'));
const AdminUsers        = lazy(() => import('./pages/admin/Users'));
const AdminAnalytics    = lazy(() => import('./pages/admin/Analytics'));
const AdminDoctors      = lazy(() => import('./pages/admin/Doctors'));
const NotificationsPage = lazy(() => import('./pages/Notifications'));
const DoctorProfile     = lazy(() => import('./pages/DoctorProfile'));

// ── Protected Route ───────────────────────────────────────────────────────────
const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/unauthorized" replace />;
  return children;
};

// ── Route guard: redirect authenticated users away from login ─────────────────
const PublicRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (isAuthenticated) {
    const dashboards = { patient: '/patient/dashboard', doctor: '/doctor/dashboard', admin: '/admin/dashboard' };
    return <Navigate to={dashboards[user?.role] || '/'} replace />;
  }
  return children;
};

function AppRoutes() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/doctors/:id" element={<DoctorProfile />} />
        <Route path="/ai/symptom-checker" element={<SymptomChecker />} />
        <Route path="/ai/chatbot" element={<Chatbot />} />

        {/* Patient */}
        <Route path="/patient/dashboard"    element={<ProtectedRoute roles={['patient']}><PatientDashboard /></ProtectedRoute>} />
        <Route path="/patient/doctors"      element={<ProtectedRoute roles={['patient']}><DoctorSearch /></ProtectedRoute>} />
        <Route path="/patient/book/:doctorId" element={<ProtectedRoute roles={['patient']}><BookAppointment /></ProtectedRoute>} />
        <Route path="/patient/appointments" element={<ProtectedRoute roles={['patient']}><MyAppointments /></ProtectedRoute>} />
        <Route path="/patient/records"      element={<ProtectedRoute roles={['patient']}><MedicalRecords /></ProtectedRoute>} />
        <Route path="/patient/prescriptions"element={<ProtectedRoute roles={['patient']}><Prescriptions /></ProtectedRoute>} />
        <Route path="/patient/health-risk"  element={<ProtectedRoute roles={['patient']}><HealthRisk /></ProtectedRoute>} />

        {/* Doctor */}
        <Route path="/doctor/dashboard"     element={<ProtectedRoute roles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
        <Route path="/doctor/appointments"  element={<ProtectedRoute roles={['doctor']}><DoctorAppointments /></ProtectedRoute>} />
        <Route path="/doctor/availability"  element={<ProtectedRoute roles={['doctor']}><DoctorAvailability /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin/dashboard"  element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users"      element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/analytics"  element={<ProtectedRoute roles={['admin']}><AdminAnalytics /></ProtectedRoute>} />
        <Route path="/admin/doctors"    element={<ProtectedRoute roles={['admin']}><AdminDoctors /></ProtectedRoute>} />

        {/* Shared */}
        <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="/unauthorized" element={
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-slate-800 mb-4">403</h1>
              <p className="text-slate-600">You don't have permission to access this page.</p>
            </div>
          </div>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { fontFamily: '"DM Sans", sans-serif', fontSize: '14px', borderRadius: '12px' },
          success: { iconTheme: { primary: '#10b981', secondary: 'white' } },
          error: { iconTheme: { primary: '#ef4444', secondary: 'white' } },
        }}
      />
    </AuthProvider>
  );
}
