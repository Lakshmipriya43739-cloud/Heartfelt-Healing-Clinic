import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  LogIn,
  LogOut,
  Menu,
  Monitor,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, role, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      setMenuOpen(false);
      navigate('/login');
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  const isActive = (path) => location.pathname === path;
  const isHomeSection = (hash) =>
    location.pathname === '/' &&
    (location.hash === hash || (!location.hash && hash === '#home'));

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon" aria-hidden="true">
            <Activity size={20} strokeWidth={2.5} />
          </span>
          <span className="brand-text">
            <span className="brand-name">Heartfelt – Healing Clinic</span>
            <span className="brand-tagline">Patient Management</span>
          </span>
        </Link>

        <button
          type="button"
          className="nav-menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <div className={`navbar-collapse ${menuOpen ? 'open' : ''}`}>
          <nav className="nav-links" aria-label="Primary navigation">
            <Link
              to="/#home"
              onClick={closeMenu}
              className={`nav-link ${isHomeSection('#home') ? 'active' : ''}`}
            >
              <span>Home</span>
            </Link>

            <Link
              to="/#about"
              onClick={closeMenu}
              className={`nav-link ${isHomeSection('#about') ? 'active' : ''}`}
            >
              <span>About Us</span>
            </Link>

            <Link
              to="/#services"
              onClick={closeMenu}
              className={`nav-link ${isHomeSection('#services') ? 'active' : ''}`}
            >
              <span>Services</span>
            </Link>

            <Link
              to="/#contact"
              onClick={closeMenu}
              className={`nav-link ${isHomeSection('#contact') ? 'active' : ''}`}
            >
              <span>Contact</span>
            </Link>

            {role === 'desk' && (
              <Link
                to="/desk"
                onClick={closeMenu}
                className={`nav-link ${isActive('/desk') ? 'active' : ''}`}
              >
                <Users size={16} />
                <span>Front Desk</span>
              </Link>
            )}

            {role === 'doctor' && (
              <Link
                to="/doctor"
                onClick={closeMenu}
                className={`nav-link ${isActive('/doctor') ? 'active' : ''}`}
              >
                <Stethoscope size={16} />
                <span>Doctor Portal</span>
              </Link>
            )}

            <Link
              to="/display"
              onClick={closeMenu}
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
                  <span
                    className={`role-dot ${role === 'doctor' ? 'pink' : 'blue'}`}
                  />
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
              <Link
                to="/login"
                onClick={closeMenu}
                className="btn btn-primary btn-sm"
              >
                <LogIn size={15} />
                <span>Staff Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
