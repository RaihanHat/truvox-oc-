// ---------------------------------------------------------------------------
// Mock API layer.
// Every page talks ONLY to these functions. When the Node/Express/MySQL backend
// is ready, replace the body of each function with a fetch()/axios call and
// the pages will not need to change.
// ---------------------------------------------------------------------------
import { seed, STATION } from '../data/mockData.js';
import { canTransition } from '../utils/constants.js';
import { slaInfo, isActiveCase, isDueSoonToday } from '../utils/sla.js';

const KEY = 'truvox_oc_mock_v1';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore broken storage */ }
  return seed();
}
let db = load();

const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* ignore */ }
};
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const stamp = () => new Date().toISOString();
const year = () => new Date().getFullYear();

function findComplaint(id) {
  const c = db.complaints.find((x) => x.id === id);
  if (!c) throw new Error('Complaint not found or outside your authorized scope.');
  return c;
}
function log(ref, update, actor) {
  db.activity.unshift({ id: `ACT-${Date.now()}`, at: stamp(), ref, update, actor });
}
function addTimeline(c, title, description, visibility, actor) {
  c.timeline.push({ id: `TL-${c.id}-${Date.now()}`, title, description, visibility, at: stamp(), by: actor });
}
const activeCount = (officerId) => db.cases.filter((k) => k.officerId === officerId && isActiveCase(k)).length;

// ---- reads -----------------------------------------------------------------
export async function getStation() {
  await wait(50);
  return clone(STATION);
}

export async function getOfficers() {
  await wait(150);
  return db.officers.map((o) => ({ ...o, activeCases: activeCount(o.id) }));
}

export async function getDashboard() {
  await wait();
  const awaiting = db.complaints.filter((c) => c.status === 'SUBMITTED');
  const active = db.cases.filter(isActiveCase);
  const unassigned = active.filter((k) => !k.officerId);
  const overdue = active.filter((k) => ['OVERDUE', 'ESCALATED'].includes(slaInfo(k).state));
  const dueToday = active.filter((k) => isDueSoonToday(k));

  const actions = [
    ...awaiting.map((c) => ({ key: c.id, tone: 'info', label: 'Needs review', text: c.subject, ref: c.ref, to: `/oc/complaints/${c.id}` })),
    ...unassigned.map((k) => ({ key: k.id, tone: 'warn', label: 'Unassigned case', text: k.title, ref: k.ref, to: '/oc/assignments' })),
    ...overdue.map((k) => ({ key: k.id + '-od', tone: 'danger', label: slaInfo(k).label, text: k.title, ref: k.ref, to: '/oc/escalations' })),
  ];

  return clone({
    stats: { awaiting: awaiting.length, unassigned: unassigned.length, active: active.length, dueToday: dueToday.length, overdue: overdue.length },
    actions,
    activity: db.activity.slice(0, 8),
  });
}

export async function getComplaints() {
  await wait();
  return clone(
    db.complaints.map((c) => {
      const k = db.cases.find((x) => x.id === c.caseId);
      const officer = k && db.officers.find((o) => o.id === k.officerId);
      return {
        id: c.id, ref: c.ref, subject: c.subject, citizen: c.citizen, category: c.category,
        submittedAt: c.submittedAt, status: c.status, officerName: officer ? officer.name : null, caseId: c.caseId,
      };
    })
  );
}

export async function getComplaint(id) {
  await wait();
  const c = clone(findComplaint(id));
  const k = db.cases.find((x) => x.id === c.caseId);
  c.caseRef = k ? k.ref : null;
  return c;
}

// ---- writes ----------------------------------------------------------------
export async function changeComplaintStatus(id, status, { reason } = {}, actor = 'OC') {
  await wait();
  const c = findComplaint(id);
  if (!canTransition(c.status, status)) throw new Error(`Cannot move a complaint from ${c.status} to ${status}.`);
  if (status === 'REJECTED' && (!reason || reason.trim().length < 5)) throw new Error('A rejection reason of at least 5 characters is required.');

  c.status = status;
  const titles = {
    UNDER_REVIEW: 'Complaint marked under review',
    ACCEPTED_FOR_PROCESSING: 'Complaint accepted for processing',
    REJECTED: 'Complaint rejected',
    ADDITIONAL_INFORMATION_REQUIRED: 'Additional information required',
  };
  addTimeline(c, titles[status] || 'Status updated', status === 'REJECTED' ? `Reason: ${reason.trim()}` : `Status changed to ${status}.`, 'CITIZEN_VISIBLE', actor);
  log(c.ref, titles[status] || 'Status updated', actor);
  save();
  return true;
}

export async function requestMoreInfo(id, text, actor = 'OC') {
  await wait();
  const c = findComplaint(id);
  if (!text || text.trim().length < 5) throw new Error('Please describe what is needed (at least 5 characters).');
  if (!canTransition(c.status, 'ADDITIONAL_INFORMATION_REQUIRED')) throw new Error('Information can only be requested before a complaint is accepted.');

  c.infoRequests.push({ id: `IR-${Date.now()}`, text: text.trim(), at: stamp(), by: actor });
  c.status = 'ADDITIONAL_INFORMATION_REQUIRED';
  addTimeline(c, 'Additional information requested', text.trim(), 'CITIZEN_VISIBLE', actor);
  log(c.ref, 'Additional information requested', actor);
  save();
  return true;
}

export async function addComplaintNote(id, text, actor = 'OC') {
  await wait(150);
  const c = findComplaint(id);
  if (!text || text.trim().length < 3) throw new Error('Write a note before saving.');
  c.notes.unshift({ id: `N-${Date.now()}`, text: text.trim(), at: stamp(), by: actor });
  save();
  return true;
}

export async function recordGD(id, { number, notes } = {}, actor = 'OC') {
  await wait();
  const c = findComplaint(id);
  if (c.gd) throw new Error('A GD entry is already recorded for this complaint.');
  const used = db.complaints.filter((x) => x.gd).length + 1;
  const num = number && number.trim() ? number.trim() : `TRV-GD-${year()}-${String(used).padStart(6, '0')}`;
  c.gd = { number: num, notes: (notes || '').trim(), at: stamp(), by: actor };
  addTimeline(c, 'General Diary entry recorded', `GD ${num} recorded. This does not open an FIR.`, 'CITIZEN_VISIBLE', actor);
  log(c.ref, `GD entry ${num} recorded`, actor);
  save();
  return true;
}

export async function createCaseFromComplaint(id, { title, priority, officerId, summary }, actor = 'OC') {
  await wait();
  const c = findComplaint(id);
  if (c.status !== 'ACCEPTED_FOR_PROCESSING') throw new Error('Accept the complaint before creating a case record.');
  if (c.caseId) throw new Error('A case already exists for this complaint.');
  if (!title || !title.trim()) throw new Error('Case title is required.');

  const n = db.cases.length + 1;
  const k = {
    id: `CASE-${n}`,
    ref: `TRV-CASE-${year()}-${String(n).padStart(6, '0')}`,
    title: title.trim(),
    officerId: officerId || null,
    status: officerId ? 'ASSIGNED' : 'OPEN',
    priority: priority || 'MEDIUM',
    summary: (summary || '').trim(),
    slaDue: new Date(Date.now() + 7 * 86400000).toISOString(),
    escalated: false,
    complaintId: c.id,
  };
  db.cases.push(k);
  c.caseId = k.id;
  if (officerId) c.status = 'ASSIGNED';
  addTimeline(c, 'Investigation case created', `Case ${k.ref} created${officerId ? ' and assigned to an investigating officer' : ''}.`, 'CITIZEN_VISIBLE', actor);
  log(c.ref, `Case ${k.ref} created`, actor);
  save();
  return clone(k);
}

export function resetDemoData() {
  db = seed();
  save();
}
