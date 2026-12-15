const HOUR = 3600000;
const DAY = 24 * HOUR;

// Demo SLA: educational simulation, not a statutory Bangladesh Police timeline.
export function slaInfo(c, now = Date.now()) {
  if (c.status === 'CLOSED') return { state: 'RESOLVED', label: 'Resolved', tone: 'muted' };
  if (c.escalated) return { state: 'ESCALATED', label: 'Escalated', tone: 'danger' };

  const diff = new Date(c.slaDue).getTime() - now;
  if (diff < 0) {
    const d = Math.max(1, Math.ceil(-diff / DAY));
    return { state: 'OVERDUE', label: `${d} day${d > 1 ? 's' : ''} overdue`, tone: 'danger' };
  }
  if (diff <= 2 * DAY) {
    const label = diff < DAY ? `${Math.max(1, Math.ceil(diff / HOUR))}h left` : `${Math.ceil(diff / DAY)} days left`;
    return { state: 'APPROACHING_DEADLINE', label, tone: 'warn' };
  }
  return { state: 'ON_TRACK', label: `${Math.ceil(diff / DAY)} days left`, tone: 'ok' };
}

export const isActiveCase = (c) => c.status !== 'CLOSED';
export const isDueSoonToday = (c, now = Date.now()) => {
  const diff = new Date(c.slaDue).getTime() - now;
  return isActiveCase(c) && diff >= 0 && diff < DAY;
};
