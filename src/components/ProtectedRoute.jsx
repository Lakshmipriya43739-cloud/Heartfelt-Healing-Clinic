import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RECEPTIONIST_EMAIL } from '../lib/supabase';

export default function ProtectedRoute({ allowedRoles, children }) {
  const { session, user, role, doctorId, loading } = useAuth();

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

  const normalizedEmail = (user?.email || '').trim().toLowerCase();

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === 'desk' && normalizedEmail === RECEPTIONIST_EMAIL) {
      return <Navigate to="/desk" replace />;
    }
    if (role === 'doctor' && doctorId) {
      return <Navigate to="/doctor" replace />;
    }
    return (
      <div className="page-center">
        <div className="alert alert-error">
          Access denied. Your account role is not authorized for this page.
        </div>
      </div>
    );
  }

  if (
    allowedRoles?.includes('desk') &&
    (role !== 'desk' || normalizedEmail !== RECEPTIONIST_EMAIL)
  ) {
    return (
      <div className="page-center">
        <div className="alert alert-error">
          Access denied. Only the authorized receptionist account (
          <code>{RECEPTIONIST_EMAIL}</code>) with role <code>desk</code> can
          access the Receptionist Dashboard.
        </div>
      </div>
    );
  }

  if (allowedRoles?.includes('doctor') && (role !== 'doctor' || !doctorId)) {
    return (
      <div className="page-center">
        <div className="alert alert-error">
          Access denied. Your account is not linked to a valid doctor profile.
        </div>
      </div>
    );
  }

  return children;
}
