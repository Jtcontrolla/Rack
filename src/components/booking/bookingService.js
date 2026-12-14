import { bookingConfig as cfg } from '../../data/bookingConfig.js';

/**
 * BOOKING SERVICE — the only module that knows where booking requests go.
 * The UI (BookingFlow) calls these functions and never touches storage or the
 * network directly, so swapping in a real backend means editing this file
 * (and bookingConfig.endpoint) only.
 *
 * Every submission is a *request*. Nothing in this module confirms a place:
 * a request comes back with status 'pending' (sent to the endpoint) or
 * 'demo' (kept on this device because no endpoint is configured).
 */

const STORE = 'rack.bookingRequests.v1';

const pad = (n) => String(n).padStart(2, '0');
export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function fromISODate(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function readStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE) || '[]');
  } catch {
    return [];
  }
}

function writeStore(list) {
  try {
    localStorage.setItem(STORE, JSON.stringify(list.slice(-200)));
  } catch {
    /* storage full or disabled: the request is still returned to the UI */
  }
}

/** Requests already made from this device for a slot (demo-mode capacity). */
function takenPlaces(classId, date, time) {
  return readStore().filter((r) => r.classId === classId && r.date === date && r.time === time).length;
}

export function isDemoMode() {
  return !cfg.endpoint;
}

/** First and last day a visitor may pick. */
export function bookingWindow(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + cfg.windowDays);
  return { start, end };
}

/**
 * Sessions for a class on a date, each with availability and a reason when
 * unavailable: 'past' (too soon or over), 'full', 'closed'.
 */
export function sessionsOn(classId, isoDate, now = new Date()) {
  const plan = cfg.schedule[classId];
  if (!plan) return [];
  const date = fromISODate(isoDate);
  if (!plan.days.includes(date.getDay())) return [];
  const closed = cfg.closedDates.includes(isoDate);
  const capacity = plan.capacity ?? cfg.defaultCapacity;
  const cutoff = now.getTime() + cfg.leadMinutes * 60000;

  return plan.times.map((time) => {
    const [h, m] = time.split(':').map(Number);
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), h, m);
    let reason = null;
    if (closed) reason = 'closed';
    else if (start.getTime() < cutoff) reason = 'past';
    else if (takenPlaces(classId, isoDate, time) >= capacity) reason = 'full';
    return { time, available: !reason, reason };
  });
}

/** Whether a date has at least one bookable session for the class. */
export function dayStatus(classId, isoDate, now = new Date()) {
  const { start, end } = bookingWindow(now);
  const d = fromISODate(isoDate);
  if (d < start) return 'past';
  if (d > end) return 'outside';
  if (cfg.closedDates.includes(isoDate)) return 'closed';
  const sessions = sessionsOn(classId, isoDate, now);
  if (!sessions.length) return 'none';
  if (sessions.some((s) => s.available)) return 'open';
  return sessions.some((s) => s.reason === 'full') ? 'full' : 'past';
}

export function nextSessions(classId, count = 4, now = new Date()) {
  const out = [];
  const { start, end } = bookingWindow(now);
  for (let d = new Date(start); d <= end && out.length < count; d.setDate(d.getDate() + 1)) {
    const iso = toISODate(d);
    for (const s of sessionsOn(classId, iso, now)) {
      if (s.available) out.push({ date: iso, time: s.time });
      if (out.length >= count) break;
    }
  }
  return out;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export function isValidPhone(v) {
  const digits = v.replace(/\D/g, '');
  return /^\+?[\d\s().-]+$/.test(v.trim()) && digits.length >= 7 && digits.length <= 15;
}

/**
 * Validates a request server-side style (the UI validates too) so a request
 * can never be stored for a slot that is unavailable or in the past.
 */
function check(req) {
  if (!req.classId || !cfg.schedule[req.classId]) return 'Choose a session type.';
  const slot = sessionsOn(req.classId, req.date).find((s) => s.time === req.time);
  if (!slot) return 'That session does not exist. Choose another time.';
  if (!slot.available) return slot.reason === 'full' ? 'That session is now full. Choose another time.' : 'That time is no longer available. Choose another time.';
  if (!req.name?.trim()) return 'Enter your full name.';
  if (!EMAIL_RE.test(req.email || '')) return 'Enter a valid email address.';
  if (!isValidPhone(req.phone || '')) return 'Enter a valid phone number.';
  return null;
}

let inFlight = null;

/**
 * Submits a booking request. Resolves to
 *   { status: 'pending' | 'demo', reference, duplicate?: true }
 * or rejects with an Error whose message is safe to show.
 * Concurrent calls (double clicks) share the same promise.
 */
export function submitBookingRequest(req) {
  if (inFlight) return inFlight;
  inFlight = (async () => {
    const problem = check(req);
    if (problem) throw new Error(problem);

    // The same person asking for the same slot twice gets the first reference back.
    const existing = readStore().find(
      (r) => r.email.toLowerCase() === req.email.toLowerCase() && r.classId === req.classId && r.date === req.date && r.time === req.time
    );
    if (existing) return { status: existing.status, reference: existing.reference, duplicate: true };

    const reference = `RK-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const record = { ...req, reference, createdAt: new Date().toISOString() };

    if (cfg.endpoint) {
      const res = await fetch(cfg.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(record),
      }).catch(() => null);
      if (!res || !res.ok) throw new Error('The request could not be sent. Check your connection and try again.');
      const body = await res.json().catch(() => ({}));
      record.reference = body.reference || reference;
      record.status = 'pending';
    } else {
      record.status = 'demo';
    }
    writeStore([...readStore(), record]);
    return { status: record.status, reference: record.reference };
  })();
  inFlight.finally(() => { inFlight = null; }).catch(() => {});
  return inFlight;
}
