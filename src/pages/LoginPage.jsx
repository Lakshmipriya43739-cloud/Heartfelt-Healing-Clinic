import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Activity, AlertCircle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import loginReceptionBgImg from '../assets/login-reception-bg.jpg';
import { useAuth } from '../context/AuthContext';
import { formatAuthErrorMessage, RECEPTIONIST_EMAIL } from '../lib/supabase';

function buildRoleFailureMessage(result, expectedRole) {
  if (result.profileError) {
    const errLower = result.profileError.toLowerCase();
    if (errLower.includes('permission denied')) {
      return `Database permission error while checking role: ${result.profileError}`;
    }
    return `Unable to connect to Supabase profile service: ${result.profileError}`;
  }

  if (!result.role) {
    return `User profile not found for user ID ${result.userId} (my_role() returned null).`;
  }

  const resolvedRole = String(result.role).trim().toLowerCase();

  if (expectedRole === 'desk' && resolvedRole !== 'desk') {
    if (resolvedRole === 'doctor') {
      return "Unauthorized dashboard access: this account has role 'doctor'. Please use Doctor Login.";
    }
    return `User role is incorrect: database role is '${result.role}' (expected 'desk').`;
  }

  if (expectedRole === 'doctor' && resolvedRole !== 'doctor') {
    if (resolvedRole === 'desk') {
      return "Unauthorized dashboard access: this account has role 'desk'. Please use Receptionist / Front Desk Login.";
    }
    return `User role is incorrect: database role is '${result.role}' (expected 'doctor').`;
  }

  return 'Unauthorized dashboard access.';
}

export default function LoginPage() {
  const { session, user, role, doctorId, loading, isConfigured, signIn, signOut } =
    useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedRole = searchParams.get('role');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loginTitle =
    requestedRole === 'doctor'
      ? 'Doctor Sign In'
      : requestedRole === 'desk'
        ? 'Front Desk Sign In'
        : 'Staff Sign In';

  const loginBadge =
    requestedRole === 'doctor'
      ? 'Doctor Portal'
      : requestedRole === 'desk'
        ? null
        : 'Clinic Portal';

  const loginSubtitle =
    requestedRole === 'doctor'
      ? 'Sign in with your doctor account to view your consultation queue'
      : requestedRole === 'desk'
        ? ''
        : 'Sign in with your clinic account to access your dashboard';

  useEffect(() => {
    if (loading || !session || !role) return;
    const normalizedEmail = (user?.email || '').trim().toLowerCase();

    if (role === 'desk' && normalizedEmail === RECEPTIONIST_EMAIL) {
      if (requestedRole === 'doctor') return;
      navigate('/desk', { replace: true });
    } else if (role === 'doctor' && doctorId) {
      if (requestedRole === 'desk') return;
      navigate('/doctor', { replace: true });
    }
  }, [loading, session, user, role, doctorId, requestedRole, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const normalizedInputEmail = email.trim().toLowerCase();

    if (requestedRole === 'desk' && normalizedInputEmail !== RECEPTIONIST_EMAIL) {
      setError(
        `Unauthorized dashboard access: only ${RECEPTIONIST_EMAIL} can sign in as Receptionist / Front Desk.`
      );
      return;
    }

    setSubmitting(true);

    try {
      const result = await signIn(email, password);
      const signedEmail = (result.email || normalizedInputEmail).toLowerCase();

      if (requestedRole === 'desk') {
        if (signedEmail !== RECEPTIONIST_EMAIL) {
          await signOut();
          setError(
            `Unauthorized dashboard access: only ${RECEPTIONIST_EMAIL} is authorized for Receptionist / Front Desk.`
          );
          return;
        }
        if (result.role === 'desk') {
          navigate('/desk', { replace: true });
          return;
        }
        await signOut();
        setError(buildRoleFailureMessage(result, 'desk'));
        return;
      }

      if (requestedRole === 'doctor') {
        if (result.role === 'doctor') {
          if (!result.doctorId) {
            await signOut();
            setError(
              `User profile incomplete: doctor_id is missing for ${signedEmail}.`
            );
            return;
          }
          navigate('/doctor', { replace: true });
          return;
        }
        await signOut();
        setError(buildRoleFailureMessage(result, 'doctor'));
        return;
      }

      if (result.role === 'desk') {
        if (signedEmail === RECEPTIONIST_EMAIL) {
          navigate('/desk', { replace: true });
        } else {
          await signOut();
          setError(
            `Unauthorized dashboard access: only ${RECEPTIONIST_EMAIL} is authorized for the Receptionist / Front Desk Dashboard.`
          );
        }
      } else if (result.role === 'doctor') {
        if (!result.doctorId) {
          await signOut();
          setError(
            `User profile incomplete: doctor_id is missing for ${signedEmail}.`
          );
          return;
        }
        navigate('/doctor', { replace: true });
      } else {
        await signOut();
        setError(buildRoleFailureMessage(result, null));
      }
    } catch (err) {
      setError(formatAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      className="login-bg-page"
      style={{ backgroundImage: `url(${loginReceptionBgImg})` }}
    >
      <div className="login-bg-overlay">
        <div className="login-left-container">
          <section
            className="login-card login-glass-card"
            aria-labelledby="login-heading"
          >
            <div className="login-card-top">
              <div className="login-card-brand">
                <span className="brand-icon" aria-hidden="true">
                  <Activity size={19} strokeWidth={2.5} />
                </span>
                <div>
                  <span className="login-brand-title">
                    Heartfelt – Healing Clinic
                  </span>
                </div>
              </div>
              {loginBadge && (
                <span
                  className={`login-portal-pill ${
                    requestedRole === 'doctor' ? 'pink' : 'blue'
                  }`}
                >
                  {loginBadge}
                </span>
              )}
            </div>

            <h2 id="login-heading">{loginTitle}</h2>
            {loginSubtitle && <p className="card-subtitle">{loginSubtitle}</p>}

            {!isConfigured && (
              <div className="alert alert-warning">
                <AlertCircle size={18} />
                <div>
                  <strong>Unable to connect to Supabase:</strong> Set{' '}
                  <code>VITE_SUPABASE_ANON_KEY</code> in your <code>.env</code>{' '}
                  file and restart the dev server.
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
                    placeholder={
                      requestedRole === 'desk'
                        ? RECEPTIONIST_EMAIL
                        : 'name@clinic.com'
                    }
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="login-password">Password</label>
                <div className="input-icon-wrap input-password-wrap">
                  <Lock size={16} className="input-icon" aria-hidden="true" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg login-submit-btn"
                disabled={submitting || !isConfigured}
              >
                {submitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
