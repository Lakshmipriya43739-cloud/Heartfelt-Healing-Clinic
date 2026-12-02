import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Activity, AlertCircle, Lock, Mail, Monitor } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { session, role, loading, isConfigured, signIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loginTitle =
    requestedRole === 'doctor'
      ? 'Doctor Login'
      : requestedRole === 'desk'
        ? 'Receptionist Login (Front Desk)'
        : 'Staff Sign In';

  const loginSubtitle =
    requestedRole === 'doctor'
      ? 'Sign in with your doctor account to view your consultation queue'
      : requestedRole === 'desk'
        ? 'Sign in with your receptionist account to register patients and monitor queues'
        : 'Sign in with your clinic account to access your dashboard';

  useEffect(() => {
    if (loading || !session || !role) return;
    if (role === 'desk') {
      navigate('/desk', { replace: true });
    } else if (role === 'doctor') {
      navigate('/doctor', { replace: true });
    }
  }, [loading, session, role, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const result = await signIn(email, password);
      if (result.role === 'desk') {
        navigate('/desk', { replace: true });
      } else if (result.role === 'doctor') {
        navigate('/doctor', { replace: true });
      } else {
        setError('Signed in, but no valid clinic role was found for this account.');
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-layout">
      <div className="login-hero">
        <div className="login-brand">
          <span className="brand-icon lg" aria-hidden="true">
            <Activity size={26} strokeWidth={2.5} />
          </span>
          <div>
            <h1>Heartfelt – Healing Clinic</h1>
            <p>Patient Management System</p>
          </div>
        </div>

        <p className="login-intro">
          Streamline front desk patient registration, live doctor consultations,
          and waiting room token displays in one unified portal.
        </p>

        <div className="login-highlights">
          <div className="highlight-item">
            <span className="highlight-dot blue" />
            <div>
              <strong>Receptionist (Front Desk)</strong>
              <span>Register walk-ins, assign tokens, and monitor doctor queues.</span>
            </div>
          </div>
          <div className="highlight-item">
            <span className="highlight-dot pink" />
            <div>
              <strong>Doctor Portal</strong>
              <span>View assigned patients, call next token, and mark consultations done.</span>
            </div>
          </div>
          <div className="highlight-item">
            <span className="highlight-dot blue" />
            <div>
              <strong>Public Display</strong>
              <span>Live waiting-room screen showing now serving &amp; next up tokens.</span>
            </div>
          </div>
        </div>

        <Link to="/display" className="btn btn-soft-pink">
          <Monitor size={17} />
          <span>Open Public Display</span>
        </Link>
      </div>

      <section className="login-card" aria-labelledby="login-heading">
        <h2 id="login-heading">{loginTitle}</h2>
        <p className="card-subtitle">{loginSubtitle}</p>

        {!isConfigured && (
          <div className="alert alert-warning">
            <AlertCircle size={18} />
            <div>
              <strong>Supabase key missing:</strong> Set{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> in your <code>.env</code> file
              and restart the dev server.
            </div>
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-field">
            <label htmlFor="login-email">Email Address</label>
            <div className="input-icon-wrap">
              <Mail size={16} className="input-icon" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="name@clinic.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <div className="input-icon-wrap">
              <Lock size={16} className="input-icon" aria-hidden="true" />
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-block"
            disabled={submitting || !isConfigured}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </section>
    </main>
  );
}
