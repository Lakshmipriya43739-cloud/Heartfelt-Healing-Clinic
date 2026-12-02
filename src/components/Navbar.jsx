import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  LogIn,
  LogOut,
  Monitor,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, role, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={role === 'doctor' ? '/doctor' : role === 'desk' ? '/desk' : '/display'} className="brand">
          <span className="brand-icon" aria-hidden="true">
            <Activity size={20} strokeWidth={2.5} />
          </span>
          <span className="brand-text">
            <span className="brand-name">Heartfelt – Healing Clinic</span>
            <span className="brand-tagline">Patient Management</span>
          </span>
        </Link>

        <nav className="nav-links" aria-label="Primary navigation">
          {role === 'desk' && (
            <Link
              to="/desk"
              className={`nav-link ${isActive('/desk') ? 'active' : ''}`}
            >
              <Users size={16} />
              <span>Front Desk</span>
            </Link>
          )}

          {role === 'doctor' && (
            <Link
              to="/doctor"
              className={`nav-link ${isActive('/doctor') ? 'active' : ''}`}
            >
              <Stethoscope size={16} />
              <span>Doctor Portal</span>
            </Link>
          )}

          <Link
            to="/display"
            className={`nav-link ${isActive('/display') ? 'active' : ''}`}
          >
            <Monitor size={16} />
            <span>Public Queue</span>
          </Link>
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <div className="user-chip">
                <span className={`role-dot ${role === 'doctor' ? 'pink' : 'blue'}`} />
                <span className="user-email">{user.email}</span>
                {role && (
                  <span className="role-pill">
                    {role === 'desk' ? 'Front Desk' : 'Doctor'}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="btn btn-outline btn-sm"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              <LogIn size={15} />
              <span>Staff Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
