import { COMPLAINT_STATUS } from '../utils/constants.js';

export function Badge({ tone = 'muted', children }) {
  return <span className={`tv-status-stamp tone-${tone}`}>{children}</span>;
}

// map defaults to complaint statuses; pass CASE_STATUS for cases.
export default function StatusBadge({ status, map = COMPLAINT_STATUS }) {
  const s = map[status] || { label: status, tone: 'muted' };
  return <Badge tone={s.tone}>{s.label}</Badge>;
}
