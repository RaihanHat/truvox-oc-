import { Link } from 'react-router-dom';

export default function ComingSoon({ title, week }) {
  return (
    <>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.85rem' }}>{title}</h1>
      <div className="tv-sheet tv-empty-state">
        <h4 style={{ color: 'var(--ink-navy)' }}>This page is planned for {week}.</h4>
        <p style={{ margin: '0 0 0.85rem', fontSize: '0.9rem' }}>The route and menu link already work. Build the page in src/pages/oc and swap it in App.jsx.</p>
        <Link to="/oc/dashboard" className="tv-btn tv-btn-secondary tv-btn-sm">Back to overview</Link>
      </div>
    </>
  );
}
