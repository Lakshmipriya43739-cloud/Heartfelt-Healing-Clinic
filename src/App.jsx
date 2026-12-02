import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './context/AuthContext';
import DeskDashboard from './pages/DeskDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import LoginPage from './pages/LoginPage';
import PublicDisplayPage from './pages/PublicDisplayPage';

function HomeRedirect() {
  const { session, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-center">
        <div className="loading-card">
          <div className="spinner" aria-hidden="true" />
          <p>Loading Heartfelt – Healing Clinic...</p>
        </div>
      </div>
    );
  }

  if (session && role === 'desk') return <Navigate to="/desk" replace />;
  if (session && role === 'doctor') return <Navigate to="/doctor" replace />;
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app-shell">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/desk"
              element={
                <ProtectedRoute allowedRoles={['desk']}>
                  <DeskDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor"
              element={
                <ProtectedRoute allowedRoles={['doctor']}>
                  <DoctorDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/display" element={<PublicDisplayPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
