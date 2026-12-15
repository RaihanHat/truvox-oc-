import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function Unauthorized() {
  const { logout } = useAuth();
  return (
    <div className="tv-auth-page">
      <div className="tv-sheet-padded tv-auth-card">
        <h1 style={{ fontSize: '1.3rem' }}>You do not have access to this area</h1>
        <p style={{ color: 'var(--secondary-text)' }}>The OC workspace is only available to Officer in Charge accounts.</p>
        <Link to="/login" className="tv-btn tv-btn-primary" onClick={logout}>Sign in with another account</Link>
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="tv-auth-page">
      <div className="tv-sheet-padded tv-auth-card">
        <h1 style={{ fontSize: '1.3rem' }}>Page not found</h1>
        <p style={{ color: 'var(--secondary-text)' }}>The page you opened does not exist.</p>
        <Link to="/oc/dashboard" className="tv-btn tv-btn-primary">Go to overview</Link>
      </div>
    </div>
  );
}
