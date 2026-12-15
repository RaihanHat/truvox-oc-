// Seed data for the demo. Replace with real API calls later (see services/api.js).
const HOUR = 3600000;
const DAY = 24 * HOUR;
const now = Date.now();
const iso = (offsetMs) => new Date(now + offsetMs).toISOString();

export const STATION = { id: 'STN-VAT', code: 'VAT', name: 'Vatara Police Station', district: 'Dhaka' };

const ev = (id, file, type, size, sha, status = 'VERIFIED') => ({ id, file, type, size, sha256: sha, status });

export function seed() {
  return {
    officers: [
      { id: 'OFF-101', name: 'SI Rahim Uddin', rank: 'Sub-Inspector' },
      { id: 'OFF-102', name: 'SI Nusrat Jahan', rank: 'Sub-Inspector' },
      { id: 'OFF-103', name: 'ASI Kamal Hossain', rank: 'Assistant Sub-Inspector' },
      { id: 'OFF-104', name: 'SI Tanvir Ahmed', rank: 'Sub-Inspector' },
    ],

    cases: [
      { id: 'CASE-1', ref: 'TRV-CASE-2026-000001', title: 'Wallet theft on bus', officerId: 'OFF-101', status: 'INVESTIGATING', priority: 'MEDIUM', slaDue: iso(5 * HOUR), escalated: false, complaintId: 'CMP-6' },
      { id: 'CASE-2', ref: 'TRV-CASE-2026-000002', title: 'Land document forgery', officerId: 'OFF-102', status: 'INVESTIGATING', priority: 'HIGH', slaDue: iso(-2 * DAY), escalated: false, complaintId: 'CMP-7' },
      { id: 'CASE-3', ref: 'TRV-CASE-2026-000003', title: 'Chain snatching incident', officerId: null, status: 'OPEN', priority: 'URGENT', slaDue: iso(5 * DAY), escalated: false, complaintId: null },
      { id: 'CASE-4', ref: 'TRV-CASE-2026-000004', title: 'Garment shop arson attempt', officerId: 'OFF-103', status: 'INVESTIGATING', priority: 'URGENT', slaDue: iso(-6 * DAY), escalated: true, complaintId: null },
      { id: 'CASE-5', ref: 'TRV-CASE-2026-000005', title: 'Bike theft (resolved)', officerId: 'OFF-101', status: 'CLOSED', priority: 'LOW', slaDue: iso(-10 * DAY), escalated: false, complaintId: 'CMP-10' },
    ],

    complaints: [
      mk(1, 'Mobile phone snatched near Vatara market', 'Theft-related Complaint', 'SUBMITTED', -1 * DAY, 'Sabbir Hasan', 'Phone snatched by two men on a motorbike around 8:30 PM near the market gate. I could see the bike was black with no number plate.', 'Vatara Market Gate 2', 'Two shopkeepers', false, [ev('EV-001', 'cctv-screenshot.png', 'image/png', '612 KB', '9f2c41ab77d0e3f6c8b1a5d94e02f7aa18c3b6d5e9f0a4c7b2d1e8f3a6b9c0d4')]),
      mk(2, 'Online payment fraud via fake seller', 'Fraud-related Complaint', 'SUBMITTED', -2 * DAY, 'Mitu Akter', 'Paid BDT 18,500 via bKash to a Facebook seller. After payment the page was deleted and the number is switched off.', 'Online / Dhaka', 'None', false, [ev('EV-002', 'bkash-receipt.pdf', 'application/pdf', '184 KB', '3b7a90de12c4f8561a0be7c93d4f2e68b1a70c5d9e3f4a8b6c2d0e7f1a5b9c34')]),
      mk(3, 'Repeated harassment by neighbour', 'Harassment-related Complaint', 'UNDER_REVIEW', -4 * DAY, 'Farzana Yasmin', 'My neighbour has been verbally threatening me and my family for three weeks and follows me to the bus stop.', 'Block C, House 14, Vatara', 'Landlord', true, []),
      mk(4, 'Missing bicycle from apartment parking', 'Missing Property', 'ADDITIONAL_INFORMATION_REQUIRED', -6 * DAY, 'Imran Chowdhury', 'My bicycle was taken from the building parking overnight. The lock was cut.', 'Road 5, Vatara', 'Security guard', false, [], [{ id: 'IR-1', text: 'Please share the purchase receipt or a photo of the bicycle with its frame number.', at: iso(-5 * DAY), by: 'Insp. Farhan Karim' }]),
      mk(5, 'Shop break-in overnight', 'Theft-related Complaint', 'ACCEPTED_FOR_PROCESSING', -3 * DAY, 'Rashed Mia', 'Shutter lock was broken and cash plus two mobile phones were stolen from my shop overnight.', 'Vatara Bazar, Shop 22', 'Neighbouring shopkeeper', false, [ev('EV-005', 'shop-door-photo.jpg', 'image/jpeg', '1.2 MB', 'a14f6c2e8d093b57e1c4a8f0d2b6937e5c1a4f8b0d3e7926c5a1f4b8d0e3c729')]),
      mk(6, 'Wallet theft on bus', 'Theft-related Complaint', 'ASSIGNED', -8 * DAY, 'Nazmul Haque', 'Wallet with NID and cards stolen from my back pocket on the Mirpur–Vatara bus.', 'Bus route 21', 'None', false, [], [], 'CASE-1'),
      mk(7, 'Land document forgery complaint', 'Fraud-related Complaint', 'IN_PROGRESS', -12 * DAY, 'Abdul Karim', 'A forged deed was used to claim our family plot. We have the original deed and survey papers.', 'Vatara, Plot 108', 'Two family elders', false, [ev('EV-007', 'original-deed.pdf', 'application/pdf', '2.4 MB', 'c8d1f3a5b7e9024681acebd02468ace13579bdf02468ace13579bdf024681ace', 'MISMATCH')], [], 'CASE-2'),
      mk(8, 'Noise complaint (duplicate)', 'General Complaint', 'REJECTED', -9 * DAY, 'Shirin Sultana', 'Loud music every night from the community hall.', 'Vatara Community Hall', 'None', true, []),
      mk(9, 'Lost passport near station road', 'Missing Property', 'SUBMITTED', -5 * HOUR, 'Tasnim Rahman', 'Lost my passport somewhere between the station road and the bus counter this afternoon.', 'Station Road', 'None', false, []),
      mk(10, 'Bike theft (resolved)', 'Theft-related Complaint', 'CLOSED', -20 * DAY, 'Jahid Hasan', 'Motorbike stolen from outside my office. It was later recovered.', 'Vatara Industrial Area', 'Office guard', false, [], [], 'CASE-5'),
    ],

    activity: [
      { id: 'ACT-1', at: iso(-1 * HOUR), ref: 'TRV-CMP-2026-000009', update: 'New complaint submitted', actor: 'Citizen portal' },
      { id: 'ACT-2', at: iso(-6 * HOUR), ref: 'TRV-CASE-2026-000004', update: 'Level 3 escalation raised (overdue)', actor: 'SLA monitor' },
      { id: 'ACT-3', at: iso(-1 * DAY), ref: 'TRV-CMP-2026-000001', update: 'New complaint submitted', actor: 'Citizen portal' },
      { id: 'ACT-4', at: iso(-2 * DAY), ref: 'TRV-CASE-2026-000002', update: 'Deadline passed, marked overdue', actor: 'SLA monitor' },
      { id: 'ACT-5', at: iso(-5 * DAY), ref: 'TRV-CMP-2026-000004', update: 'Additional information requested', actor: 'Insp. Farhan Karim' },
    ],
  };
}

function mk(n, subject, category, status, ageMs, citizen, description, location, witnesses, ongoing, evidence, infoRequests = [], caseId = null) {
  const pad = String(n).padStart(6, '0');
  const at = iso(ageMs);
  return {
    id: `CMP-${n}`,
    ref: `TRV-CMP-2026-${pad}`,
    subject,
    category,
    status,
    citizen,
    mobile: `01${7 + (n % 3)}${String(10000000 + n * 137731).slice(0, 8)}`,
    description,
    location,
    witnesses,
    ongoing,
    incidentDate: iso(ageMs - 3 * HOUR),
    submittedAt: at,
    evidence,
    infoRequests,
    notes: [],
    gd: null,
    caseId,
    timeline: [{ id: `TL-${n}-1`, title: 'Complaint submitted', description: 'Submitted through the citizen portal.', visibility: 'CITIZEN_VISIBLE', at, by: 'Citizen' }],
  };
}
