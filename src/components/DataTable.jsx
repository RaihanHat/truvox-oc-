import { useEffect, useState } from 'react';

// Table with loading / error / empty states and built-in pagination.
// columns: [{ key, header, render?(row) }]
export default function DataTable({ columns, rows, loading, error, rowKey = 'id', pageSize = 8, emptyTitle = 'No records found.', emptyText = '' }) {
  const [page, setPage] = useState(1);
  const total = rows ? rows.length : 0;
  const pages = Math.max(1, Math.ceil(total / pageSize));

  useEffect(() => { setPage(1); }, [total]);

  if (error) return <div className="tv-notice tv-notice-danger" role="alert">{error}</div>;
  if (loading && !rows) return <div className="tv-sheet tv-empty-state" role="status">Loading…</div>;
  if (!rows || rows.length === 0) {
    return (
      <div className="tv-sheet tv-empty-state">
        <h4 style={{ color: 'var(--ink-navy)' }}>{emptyTitle}</h4>
        {emptyText && <p style={{ margin: 0, fontSize: '0.9rem' }}>{emptyText}</p>}
      </div>
    );
  }

  const start = (page - 1) * pageSize;
  const visible = rows.slice(start, start + pageSize);

  return (
    <>
      <div className="tv-table-wrap">
        <table className="tv-table">
          <thead>
            <tr>{columns.map((c) => <th key={c.key}>{c.header}</th>)}</tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row[rowKey]}>
                {columns.map((c) => <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {total > pageSize && (
        <div className="tv-pagination">
          <span>Showing {start + 1}–{Math.min(start + pageSize, total)} of {total}</span>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary tv-btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span className="tv-page-indicator">Page {page} / {pages}</span>
            <button type="button" className="tv-btn tv-btn-secondary tv-btn-sm" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      )}
    </>
  );
}
