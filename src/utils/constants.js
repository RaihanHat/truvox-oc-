// Status maps. `tone` decides the badge colour (see .tone-* in style.css).
export const COMPLAINT_STATUS = {
  SUBMITTED: { label: 'Submitted', tone: 'info' },
  UNDER_REVIEW: { label: 'Under Review', tone: 'warn' },
  ADDITIONAL_INFORMATION_REQUIRED: { label: 'Additional Info Required', tone: 'warn' },
  ACCEPTED_FOR_PROCESSING: { label: 'Accepted', tone: 'ok' },
  ASSIGNED: { label: 'Assigned', tone: 'ok' },
  IN_PROGRESS: { label: 'In Progress', tone: 'ok' },
  CLOSED: { label: 'Closed', tone: 'muted' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
};

export const CASE_STATUS = {
  OPEN: { label: 'Open', tone: 'info' },
  ASSIGNED: { label: 'Assigned', tone: 'ok' },
  INVESTIGATING: { label: 'Investigating', tone: 'ok' },
  REPORT_SUBMITTED: { label: 'Report Submitted', tone: 'warn' },
  CLOSED: { label: 'Closed', tone: 'muted' },
};

export const CATEGORIES = [
  'General Complaint',
  'Missing Property',
  'Theft-related Complaint',
  'Harassment-related Complaint',
  'Fraud-related Complaint',
  'Other',
];

export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

// Which status can an OC move a complaint to, from the current one.
export const COMPLAINT_TRANSITIONS = {
  SUBMITTED: ['UNDER_REVIEW', 'ADDITIONAL_INFORMATION_REQUIRED', 'ACCEPTED_FOR_PROCESSING', 'REJECTED'],
  UNDER_REVIEW: ['ADDITIONAL_INFORMATION_REQUIRED', 'ACCEPTED_FOR_PROCESSING', 'REJECTED'],
  ADDITIONAL_INFORMATION_REQUIRED: ['UNDER_REVIEW', 'ACCEPTED_FOR_PROCESSING', 'REJECTED'],
  ACCEPTED_FOR_PROCESSING: [],
  ASSIGNED: [],
  IN_PROGRESS: [],
  CLOSED: [],
  REJECTED: [],
};

export const canTransition = (from, to) => (COMPLAINT_TRANSITIONS[from] || []).includes(to);
