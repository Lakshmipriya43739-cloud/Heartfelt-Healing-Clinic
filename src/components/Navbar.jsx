import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ChevronDown,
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
  const [signInOpen, setSignInOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setSignInOpen(false);
  }, [location.pathname, location.hash, location.search]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setSignInOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setSignInOpen(false);
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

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

  const isDisplayPage = location.pathname === '/display';
  const isDoctorPage = location.pathname === '/doctor';
  const isDeskPage = location.pathname === '/desk';

  const renderRoleSignInDropdown = () => (
    <div className="signin-dropdown" ref={dropdownRef}>
      <button
        type="button"
        className="btn btn-primary btn-sm signin-trigger"
        aria-expanded={signInOpen}
        aria-haspopup="menu"
        onClick={() => setSignInOpen((prev) => !prev)}
      >
        <span>Sign In</span>
        <ChevronDown size={15} className={signInOpen ? 'chevron-rotated' : ''} />
      </button>

      {signInOpen && (
        <div className="signin-menu" role="menu" aria-label="Sign in options">
          <Link
            to="/login?role=doctor"
            role="menuitem"
            className="signin-menu-item"
            onClick={() => {
              setSignInOpen(false);
              setMenuOpen(false);
            }}
          >
            <Stethoscope size={16} className="menu-icon-pink" />
            <span>Doctor Login</span>
          </Link>
          <Link
            to="/login?role=desk"
            role="menuitem"
            className="signin-menu-item"
            onClick={() => {
              setSignInOpen(false);
              setMenuOpen(false);
            }}
          >
            <Users size={16} className="menu-icon-blue" />
            <span>Receptionist Login (Front Desk)</span>
          </Link>
        </div>
      )}
    </div>
  );

  const renderSignedInControls = () => (
    <>
      <div className="user-chip">
        <span className={`role-dot ${role === 'doctor' ? 'pink' : 'blue'}`} />
        <span className="user-email">{user.email}</span>
        {role && (
          <span className="role-pill">
            {role === 'desk' ? 'Receptionist' : 'Doctor'}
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
  );

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-icon" aria-hidden="true">
            <Activity size={20} strokeWidth={2.5} />
          </span>
          <span className="brand-text">
            <span className="brand-name">Heartfelt – Healing Clinic</span>
            <span className="brand-tagline">Healthcare Queue System</span>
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
            {isDoctorPage && user && role === 'doctor' ? (
              <>
                <Link
                  to="/doctor"
                  className={`nav-link ${isActive('/doctor') ? 'active' : ''}`}
                >
                  <Stethoscope size={16} />
                  <span>Doctor Dashboard</span>
                </Link>
                <Link
                  to="/display"
                  className={`nav-link ${isActive('/display') ? 'active' : ''}`}
                >
                  <Monitor size={16} />
                  <span>Public Display</span>
                </Link>
              </>
            ) : isDeskPage && user && role === 'desk' ? (
              <>
                <Link
                  to="/desk"
                  className={`nav-link ${isActive('/desk') ? 'active' : ''}`}
                >
                  <Users size={16} />
                  <span>Receptionist Dashboard</span>
                </Link>
                <Link
                  to="/display"
                  className={`nav-link ${isActive('/display') ? 'active' : ''}`}
                >
                  <Monitor size={16} />
                  <span>Public Display</span>
                </Link>
              </>
            ) : isDisplayPage ? (
              <>
                <Link to="/" className="nav-link">
                  <span>Home</span>
                </Link>
                <Link
                  to="/display"
                  className={`nav-link ${isActive('/display') ? 'active' : ''}`}
                >
                  <Monitor size={16} />
                  <span>Public Display</span>
                </Link>
                {user && role === 'doctor' && (
                  <Link to="/doctor" className="nav-link">
                    <Stethoscope size={16} />
                    <span>Doctor Dashboard</span>
                  </Link>
                )}
                {user && role === 'desk' && (
                  <Link to="/desk" className="nav-link">
                    <Users size={16} />
                    <span>Receptionist Dashboard</span>
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/#home"
                  className={`nav-link ${isHomeSection('#home') ? 'active' : ''}`}
                >
                  <span>Home</span>
                </Link>
                <Link
                  to="/#about"
                  className={`nav-link ${isHomeSection('#about') ? 'active' : ''}`}
                >
                  <span>About Us</span>
                </Link>
                <Link
                  to="/#contact"
                  className={`nav-link ${isHomeSection('#contact') ? 'active' : ''}`}
                >
                  <span>Contact</span>
                </Link>
                <Link
                  to="/display"
                  className={`nav-link ${isActive('/display') ? 'active' : ''}`}
                >
                  <Monitor size={16} />
                  <span>Public Display</span>
                </Link>
                {user && role === 'doctor' && (
                  <Link to="/doctor" className="nav-link">
                    <Stethoscope size={16} />
                    <span>Doctor Dashboard</span>
                  </Link>
                )}
                {user && role === 'desk' && (
                  <Link to="/desk" className="nav-link">
                    <Users size={16} />
                    <span>Receptionist Dashboard</span>
                  </Link>
                )}
              </>
            )}
          </nav>

          <div className="nav-actions">
            {isDisplayPage && (
              <Link to="/" className="btn btn-soft-pink btn-sm">
                <ArrowLeft size={15} />
                <span>Back to Home</span>
              </Link>
            )}

            {user ? renderSignedInControls() : renderRoleSignInDropdown()}
          </div>
        </div>
      </div>
    </header>
  );
}
