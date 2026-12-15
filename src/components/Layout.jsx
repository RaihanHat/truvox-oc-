import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const NAV = [
  { to: '/oc/dashboard', label: 'Overview' },
  { to: '/oc/complaints', label: 'Complaints' },
  { to: '/oc/assignments', label: 'Case Assignment' },
  { to: '/oc/cases', label: 'Investigations' },
  { to: '/oc/escalations', label: 'Overdue & Escalations' },
  { to: '/oc/reports', label: 'Reports' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lang, setLang] = useState('en'); // TODO: connect to i18n (react-i18next) later

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="tv-workspace-shell">
      <header className="tv-topbar">
        <div className="tv-topbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button type="button" className="tv-mobile-menu-btn" aria-label="Toggle navigation menu" onClick={() => setMenuOpen((v) => !v)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
            <NavLink to="/oc/dashboard" style={{ textDecoration: 'none' }}>
              <span className="tv-wordmark tv-wordmark-dark">
                <img src="/assets/logos/truvox-mark.svg" width="24" height="24" alt="" />
                <span className="tv-wordmark-text compact">tru<span className="accent">VOX</span></span>
              </span>
            </NavLink>
            <span className="tv-workspace-badge">OC STATION WORKSPACE</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="tv-lang-toggle" role="group" aria-label="Language selector">
              <button type="button" className={`tv-lang-btn${lang === 'en' ? ' active' : ''}`} onClick={() => setLang('en')}>EN</button>
              <button type="button" className={`tv-lang-btn${lang === 'bn' ? ' active' : ''}`} onClick={() => setLang('bn')}>বাংলা</button>
            </div>
            <div className="tv-user-chip" style={{ textAlign: 'right', fontSize: '0.8rem' }}>
              <div style={{ fontWeight: 600, color: '#FFFFFF' }}>{user.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#A7C7C8' }}>{user.sub}</div>
            </div>
            <button type="button" className="tv-btn tv-btn-sm tv-btn-signout" onClick={onLogout}>Sign Out</button>
          </div>
        </div>
      </header>

      <div className="tv-workspace-body">
        {menuOpen && <div className="tv-sidebar-backdrop" aria-hidden="true" onClick={() => setMenuOpen(false)} />}
        <aside className={`tv-sidebar${menuOpen ? ' open' : ''}`} aria-label="OC navigation">
          <nav className="tv-sidebar-nav">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `tv-sidebar-link${isActive ? ' active' : ''}`} onClick={() => setMenuOpen(false)}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="tv-sidebar-footer"><div>OC Desk · Vatara Police Station</div></div>
        </aside>

        <main className="tv-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
