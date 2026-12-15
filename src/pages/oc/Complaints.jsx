import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import { getComplaints } from '../../services/api.js';
import DataTable from '../../components/DataTable.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { CATEGORIES, COMPLAINT_STATUS } from '../../utils/constants.js';
import { formatDate } from '../../utils/format.js';

const COLUMNS = [
  { key: 'ref', header: 'Reference ID', render: (r) => <span className="mono">{r.ref}</span> },
  { key: 'subject', header: 'Subject' },
  { key: 'citizen', header: 'Citizen' },
  { key: 'category', header: 'Category' },
  { key: 'submittedAt', header: 'Submitted', render: (r) => formatDate(r.submittedAt) },
  { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  { key: 'officerName', header: 'Assigned Officer', render: (r) => r.officerName || '—' },
  { key: 'action', header: 'Action', render: (r) => <Link to={`/oc/complaints/${r.id}`} className="tv-btn tv-btn-secondary tv-btn-sm">Review</Link> },
];

export default function Complaints() {
  const { data, loading, error } = useFetch(getComplaints, []);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('desc');

  const rows = useMemo(() => {
    if (!data) return null;
    const q = search.trim().toLowerCase();
    return data
      .filter((c) => !status || c.status === status)
      .filter((c) => !category || c.category === category)
      .filter((c) => !q || [c.ref, c.subject, c.citizen, c.category].some((v) => v.toLowerCase().includes(q)))
      .sort((a, b) => (sort === 'desc' ? 1 : -1) * (new Date(b.submittedAt) - new Date(a.submittedAt)));
  }, [data, search, status, category, sort]);

  return (
    <>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '0.85rem' }}>Station Complaint Supervision Queue</h1>

      <div className="tv-sheet-padded tv-filter-bar">
        <input type="search" className="tv-input" style={{ flex: 1, minWidth: 200 }} placeholder="Search reference ID, subject, citizen…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search complaints" />
        <select className="tv-select" style={{ width: 185 }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All Statuses</option>
          {Object.entries(COMPLAINT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <select className="tv-select" style={{ width: 185 }} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category">
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="tv-select" style={{ width: 150 }} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort order">
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      <DataTable
        columns={COLUMNS}
        rows={rows}
        loading={loading}
        error={error}
        pageSize={8}
        emptyTitle="No complaints match these filters."
        emptyText="Clear a filter, or check back when new citizen submissions arrive."
      />
    </>
  );
}
