import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { session, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-center">
        <div className="loading-card">
          <div className="spinner" aria-hidden="true" />
          <p>Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === 'desk') return <Navigate to="/desk" replace />;
    if (role === 'doctor') return <Navigate to="/doctor" replace />;
    return (
      <div className="page-center">
        <div className="alert alert-error">
          Your account role could not be verified. Please contact an administrator.
        </div>
      </div>
    );
  }

  return children;
}
