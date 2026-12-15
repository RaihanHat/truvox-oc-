import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Demo login. Real version: phone/email + OTP/JWT from the backend.
export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/oc/dashboard';

  if (user?.role === 'OC') return <Navigate to={from} replace />;

  return (
    <div className="tv-auth-page">
      <div className="tv-sheet-padded tv-auth-card">
        <span className="tv-wordmark" style={{ marginBottom: '1rem' }}>
          <img src="/assets/logos/truvox-mark.svg" width="28" height="28" alt="" />
          <span className="tv-wordmark-text">tru<span className="accent">VOX</span></span>
        </span>
        <h1 style={{ fontSize: '1.3rem', marginBottom: '0.3rem' }}>Station workspace sign in</h1>
        <p style={{ color: 'var(--secondary-text)', fontSize: '0.9rem' }}>Demo mode. Choose a role to continue.</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1rem' }}>
          <button type="button" className="tv-btn tv-btn-primary" onClick={() => { login('OC'); navigate(from, { replace: true }); }}>
            Sign in as Officer in Charge
          </button>
          <button type="button" className="tv-btn tv-btn-secondary" onClick={() => { login('CITIZEN'); navigate('/oc/dashboard'); }}>
            Sign in as Citizen (tests route protection)
          </button>
        </div>
      </div>
    </div>
  );
}
