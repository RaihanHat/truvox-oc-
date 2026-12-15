import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  getComplaint, getOfficers, changeComplaintStatus, requestMoreInfo,
  addComplaintNote, recordGD, createCaseFromComplaint,
} from '../../services/api.js';
import Modal from '../../components/Modal.jsx';
import StatusBadge, { Badge } from '../../components/StatusBadge.jsx';
import { canTransition, PRIORITIES } from '../../utils/constants.js';
import { formatDateTime } from '../../utils/format.js';

export default function ComplaintReview() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: c, loading, error, reload } = useFetch(() => getComplaint(id), [id]);

  const [modal, setModal] = useState(null); // 'reject' | 'gd' | 'case'
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(null); // { type, text }
  const [infoText, setInfoText] = useState('');
  const [noteText, setNoteText] = useState('');

  // Runs an API action, shows success/error, then refreshes the page data.
  async function run(action, okText) {
    setBusy(true);
    setFlash(null);
    try {
      await action();
      setFlash({ type: 'success', text: okText });
      setModal(null);
      await reload();
      return true;
    } catch (e) {
      setFlash({ type: 'danger', text: e.message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <>
        <Link to="/oc/complaints" className="tv-btn tv-btn-ghost tv-btn-sm" style={{ marginBottom: '0.75rem' }}>← Back to Complaints</Link>
        <div className="tv-notice tv-notice-danger" role="alert">{error}</div>
      </>
    );
  }
  if (loading && !c) return <div role="status">Loading complaint…</div>;

  const s = c.status;
  const hasCase = Boolean(c.caseId);

  return (
    <>
      <Link to="/oc/complaints" className="tv-btn tv-btn-ghost tv-btn-sm" style={{ marginBottom: '0.75rem' }}>← Back to Complaints</Link>

      {flash && <div className={`tv-notice tv-notice-${flash.type}`} role={flash.type === 'danger' ? 'alert' : 'status'}>{flash.text}</div>}

      {/* Header */}
      <div className="tv-sheet-padded" style={{ borderTop: '3px solid var(--ink-navy)', marginBottom: '1.15rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.55rem', marginBottom: '0.55rem' }}>
              <span className="mono tv-ref-pill">{c.ref}</span>
              <StatusBadge status={s} />
              {c.gd && <Badge tone="info">GD {c.gd.number}</Badge>}
            </div>
            <h1 style={{ fontSize: '1.45rem', marginBottom: '0.25rem' }}>{c.subject}</h1>
            <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>{c.category} · Submitted {formatDateTime(c.submittedAt)}</p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" className="tv-btn tv-btn-secondary tv-btn-sm" disabled={busy || !canTransition(s, 'UNDER_REVIEW')} onClick={() => run(() => changeComplaintStatus(c.id, 'UNDER_REVIEW', {}, user.name), 'Complaint marked under review.')}>Mark Under Review</button>
            <button type="button" className="tv-btn tv-btn-primary tv-btn-sm" disabled={busy || !canTransition(s, 'ACCEPTED_FOR_PROCESSING')} onClick={() => run(() => changeComplaintStatus(c.id, 'ACCEPTED_FOR_PROCESSING', {}, user.name), 'Complaint accepted for processing.')}>Accept for Processing</button>
            <button type="button" className="tv-btn tv-btn-danger tv-btn-sm" disabled={busy || !canTransition(s, 'REJECTED')} onClick={() => setModal('reject')}>Reject</button>
            <button type="button" className="tv-btn tv-btn-secondary tv-btn-sm" disabled={busy || Boolean(c.gd)} onClick={() => setModal('gd')}>{c.gd ? 'GD Recorded' : 'Record GD Entry'}</button>
            {hasCase ? (
              <Link to={`/oc/cases/${c.caseId}`} className="tv-btn tv-btn-primary tv-btn-sm">Open Case {c.caseRef}</Link>
            ) : (
              <button type="button" className="tv-btn tv-btn-primary tv-btn-sm" disabled={busy || s !== 'ACCEPTED_FOR_PROCESSING'} onClick={() => setModal('case')} title={s !== 'ACCEPTED_FOR_PROCESSING' ? 'Accept the complaint first' : undefined}>Create Case Record</button>
            )}
          </div>
        </div>
      </div>

      <div className="tv-split-grid">
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.7rem' }}>Complaint statement &amp; reporter</h2>
            <p style={{ whiteSpace: 'pre-wrap', fontSize: '0.92rem' }}>{c.description}</p>
            <hr className="tv-divider" />
            <div className="tv-grid-2" style={{ fontSize: '0.84rem' }}>
              <div><strong>Citizen:</strong> {c.citizen}</div>
              <div><strong>Mobile:</strong> <span className="mono">{c.mobile}</span></div>
              <div><strong>Incident date:</strong> {formatDateTime(c.incidentDate)}</div>
              <div><strong>Location:</strong> {c.location}</div>
              <div><strong>Witnesses:</strong> {c.witnesses}</div>
              <div><strong>Ongoing:</strong> {c.ongoing ? 'Yes' : 'No'}</div>
            </div>
          </div>

          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.08rem', marginBottom: '0.75rem' }}>Submitted evidence</h2>
            {c.evidence.length === 0 ? (
              <p style={{ margin: 0, color: 'var(--secondary-text)', fontSize: '0.9rem' }}>The citizen attached no evidence files.</p>
            ) : (
              <div className="tv-table-wrap">
                <table className="tv-table">
                  <thead><tr><th>Evidence ID &amp; file</th><th>Type / size</th><th>SHA-256 fingerprint</th><th>Status</th></tr></thead>
                  <tbody>
                    {c.evidence.map((e) => (
                      <tr key={e.id}>
                        <td><span className="mono">{e.id}</span><div style={{ fontSize: '0.8rem' }}>{e.file}</div></td>
                        <td>{e.type}<div style={{ fontSize: '0.8rem' }}>{e.size}</div></td>
                        <td><span className="mono" title={e.sha256}>{e.sha256.slice(0, 16)}…</span></td>
                        <td><Badge tone={e.status === 'VERIFIED' ? 'ok' : 'danger'}>{e.status === 'VERIFIED' ? 'Verified' : 'Hash mismatch'}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <form
            className="tv-sheet-padded"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await run(() => requestMoreInfo(c.id, infoText, user.name), 'Information request sent to the citizen.')) setInfoText('');
            }}
          >
            <h2 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>Request additional information from citizen</h2>
            <div className="tv-field">
              <label className="tv-label" htmlFor="pr-info">What is needed?</label>
              <textarea id="pr-info" className="tv-textarea" placeholder="Specify documents, dates or clarifications needed (min 5 characters)…" value={infoText} onChange={(e) => setInfoText(e.target.value)} />
            </div>
            <button type="submit" className="tv-btn tv-btn-secondary tv-btn-sm" disabled={busy || !canTransition(s, 'ADDITIONAL_INFORMATION_REQUIRED')}>Send information request</button>
            {c.infoRequests.length > 0 && (
              <div style={{ marginTop: '0.85rem', fontSize: '0.84rem' }}>
                <strong>Previous requests</strong>
                <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.1rem' }}>
                  {c.infoRequests.map((r) => <li key={r.id}>{r.text} <span style={{ color: 'var(--secondary-text)' }}>({formatDateTime(r.at)})</span></li>)}
                </ul>
              </div>
            )}
          </form>
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div className="tv-sheet-padded" style={{ background: '#FAF9F6' }}>
            <h2 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>Internal investigation notes (officer only)</h2>
            <p style={{ fontSize: '0.78rem', color: 'var(--secondary-text)', marginBottom: '0.75rem' }}>Hidden from the citizen portal and public tracking views.</p>
            <form
              style={{ marginBottom: '0.85rem' }}
              onSubmit={async (e) => {
                e.preventDefault();
                if (await run(() => addComplaintNote(c.id, noteText, user.name), 'Internal note saved.')) setNoteText('');
              }}
            >
              <textarea className="tv-textarea" aria-label="Internal note" placeholder="Add a confidential internal review note…" value={noteText} onChange={(e) => setNoteText(e.target.value)} />
              <button type="submit" className="tv-btn tv-btn-primary tv-btn-sm" style={{ marginTop: 6 }} disabled={busy}>Save internal note</button>
            </form>
            {c.notes.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--secondary-text)' }}>No internal notes yet.</p>
            ) : (
              c.notes.map((n) => (
                <div key={n.id} className="tv-note">
                  <div style={{ fontSize: '0.88rem' }}>{n.text}</div>
                  <div className="tv-note-meta">{n.by} · {formatDateTime(n.at)}</div>
                </div>
              ))
            )}
          </div>

          <div className="tv-sheet-padded">
            <h2 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Timeline</h2>
            <ol className="tv-timeline">
              {[...c.timeline].reverse().map((t) => (
                <li key={t.id}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{t.title}</div>
                  <div style={{ fontSize: '0.84rem' }}>{t.description}</div>
                  <div className="tv-note-meta">
                    {t.by} · {formatDateTime(t.at)} · {t.visibility === 'CITIZEN_VISIBLE' ? 'Visible to citizen' : 'Internal only'}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <RejectModal open={modal === 'reject'} busy={busy} onClose={() => setModal(null)} onSubmit={(reason) => run(() => changeComplaintStatus(c.id, 'REJECTED', { reason }, user.name), 'Complaint rejected.')} />
      <GdModal open={modal === 'gd'} busy={busy} onClose={() => setModal(null)} onSubmit={(v) => run(() => recordGD(c.id, v, user.name), 'GD entry recorded.')} />
      <CaseModal open={modal === 'case'} busy={busy} defaultTitle={c.subject} onClose={() => setModal(null)} onSubmit={(v) => run(() => createCaseFromComplaint(c.id, v, user.name), 'Investigation case created.')} />
    </>
  );
}

function RejectModal({ open, busy, onClose, onSubmit }) {
  const [reason, setReason] = useState('');
  return (
    <Modal open={open} title="Reject complaint (reason required)" onClose={onClose}>
      <div className="tv-field">
        <label className="tv-label" htmlFor="m-reject">Rejection reason <span className="tv-required">*</span></label>
        <textarea id="m-reject" className="tv-textarea" placeholder="Explain why this complaint is being rejected (min 5 characters)…" value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
      <div className="tv-modal-actions">
        <button type="button" className="tv-btn tv-btn-secondary" onClick={onClose}>Cancel</button>
        <button type="button" className="tv-btn tv-btn-danger" disabled={busy || reason.trim().length < 5} onClick={() => onSubmit(reason)}>Confirm rejection</button>
      </div>
    </Modal>
  );
}

function GdModal({ open, busy, onClose, onSubmit }) {
  const [number, setNumber] = useState('');
  const [notes, setNotes] = useState('');
  return (
    <Modal open={open} title="Record separate General Diary (GD) entry" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onSubmit({ number, notes }); }}>
        <div className="tv-field">
          <label className="tv-label" htmlFor="m-gd-num">GD reference number (leave blank to auto-generate)</label>
          <input id="m-gd-num" className="tv-input mono" placeholder="e.g. TRV-GD-2026-000002" value={number} onChange={(e) => setNumber(e.target.value)} />
        </div>
        <div className="tv-field">
          <label className="tv-label" htmlFor="m-gd-notes">Duty desk GD notes</label>
          <textarea id="m-gd-notes" className="tv-textarea" placeholder="Station General Diary entry details (does not open a criminal FIR)…" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>
        <div className="tv-modal-actions">
          <button type="button" className="tv-btn tv-btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="tv-btn tv-btn-primary" disabled={busy}>Save GD entry</button>
        </div>
      </form>
    </Modal>
  );
}

function CaseModal({ open, busy, defaultTitle, onClose, onSubmit }) {
  const { data: officers } = useFetch(getOfficers, []);
  const [title, setTitle] = useState(defaultTitle);
  const [priority, setPriority] = useState('MEDIUM');
  const [officerId, setOfficerId] = useState('');
  const [summary, setSummary] = useState('');

  // Show workload next to each officer and suggest the least-loaded one.
  const least = officers ? Math.min(...officers.map((o) => o.activeCases)) : null;

  return (
    <Modal open={open} title="Create investigation case record" onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); onSubmit({ title, priority, officerId, summary }); }}>
        <div className="tv-field">
          <label className="tv-label" htmlFor="mc-title">Case title <span className="tv-required">*</span></label>
          <input id="mc-title" required className="tv-input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="tv-grid-2">
          <div className="tv-field">
            <label className="tv-label" htmlFor="mc-priority">Priority</label>
            <select id="mc-priority" className="tv-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p[0] + p.slice(1).toLowerCase()}</option>)}
            </select>
          </div>
          <div className="tv-field">
            <label className="tv-label" htmlFor="mc-officer">Initial officer (optional)</label>
            <select id="mc-officer" className="tv-select" value={officerId} onChange={(e) => setOfficerId(e.target.value)}>
              <option value="">Leave unassigned for OC assignment</option>
              {officers?.map((o) => (
                <option key={o.id} value={o.id}>{o.name} ({o.activeCases} active){o.activeCases === least ? ' · lightest load' : ''}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="tv-field">
          <label className="tv-label" htmlFor="mc-summary">Case summary</label>
          <textarea id="mc-summary" className="tv-textarea" value={summary} onChange={(e) => setSummary(e.target.value)} />
        </div>
        <div className="tv-modal-actions">
          <button type="button" className="tv-btn tv-btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="tv-btn tv-btn-primary" disabled={busy}>Create case</button>
        </div>
      </form>
    </Modal>
  );
}
