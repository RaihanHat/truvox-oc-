import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import { getDashboard } from '../../services/api.js';
import { Badge } from '../../components/StatusBadge.jsx';
import DataTable from '../../components/DataTable.jsx';
import { formatDateTime } from '../../utils/format.js';

const METRICS = [
  { key: 'awaiting', label: 'Awaiting Review', color: 'var(--amber)' },
  { key: 'unassigned', label: 'Unassigned Cases', color: 'var(--amber)' },
  { key: 'active', label: 'Active Cases', color: 'var(--deep-teal)' },
  { key: 'dueToday', label: 'Due Within 24h', color: 'var(--ink-navy)' },
  { key: 'overdue', label: 'Overdue / Escalated', color: 'var(--danger)' },
];

const ACTIVITY_COLUMNS = [
  { key: 'at', header: 'Time', render: (r) => formatDateTime(r.at) },
  { key: 'ref', header: 'Reference', render: (r) => <span className="mono">{r.ref}</span> },
  { key: 'update', header: 'Update' },
  { key: 'actor', header: 'Actor' },
];

export default function Dashboard() {
  const { data, loading, error } = useFetch(getDashboard, []);

  return (
    <>
      <div className="tv-page-header">
        <div>
          <h1 style={{ fontSize: '1.55rem', marginBottom: '0.2rem' }}>Officer in Charge Station Supervision</h1>
          <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>
            Review complaints, assign investigating officers, monitor SLA escalations and station reports.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <Link to="/oc/complaints" className="tv-btn tv-btn-primary tv-btn-sm">Review Complaints</Link>
          <Link to="/oc/assignments" className="tv-btn tv-btn-secondary tv-btn-sm">Case Assignment</Link>
          <Link to="/oc/escalations" className="tv-btn tv-btn-secondary tv-btn-sm">Overdue &amp; Escalations</Link>
        </div>
      </div>

      {error && <div className="tv-notice tv-notice-danger" role="alert">{error}</div>}

      <div className="tv-metric-strip">
        {METRICS.map((m) => (
          <div className="tv-metric-cell" key={m.key}>
            <div className="tv-metric-label">{m.label}</div>
            <div className="tv-metric-value" style={{ color: m.color }}>{loading && !data ? '…' : data?.stats[m.key] ?? 0}</div>
          </div>
        ))}
      </div>

      <div className="tv-sheet-padded" style={{ marginBottom: '1.15rem' }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.85rem' }}>Needs your action</h2>
        {loading && !data ? (
          <div role="status">Loading…</div>
        ) : data?.actions.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--secondary-text)' }}>Nothing is waiting on you right now.</p>
        ) : (
          <ul className="tv-action-list">
            {data.actions.map((a) => (
              <li key={a.key}>
                <Badge tone={a.tone}>{a.label}</Badge>
                <span className="tv-action-text">{a.text}</span>
                <span className="mono tv-action-ref">{a.ref}</span>
                <Link to={a.to} className="tv-btn tv-btn-secondary tv-btn-sm">Open</Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="tv-sheet-padded">
        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.85rem' }}>Recent station &amp; case activity</h2>
        <DataTable columns={ACTIVITY_COLUMNS} rows={data?.activity} loading={loading} pageSize={8} emptyTitle="No activity yet." />
      </div>
    </>
  );
}
