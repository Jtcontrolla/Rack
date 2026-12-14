import { gsap, EASE, prefersReducedMotion } from '../../animations/gsapConfig.js';
import { bookable, classById } from '../../data/classes.js';
import { trainers, trainerById, trainerName } from '../../data/trainers.js';
import { memberships } from '../../data/memberships.js';
import {
  bookingWindow, dayStatus, sessionsOn, toISODate, fromISODate,
  submitBookingRequest, isDemoMode, EMAIL_RE, isValidPhone,
} from './bookingService.js';
import { esc } from '../ui/media.js';

const STEPS = ['Session', 'Date & time', 'Your details', 'Review'];
const longDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
const shortDate = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
const monthFmt = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });
const REASON = { past: 'Too soon', full: 'Full', closed: 'Closed' };

let uid = 0;

/**
 * Multi-step booking request: session → date & time → details → review.
 * Used inline in the booking section and inside the glass modal.
 * Booking logic lives in bookingService.js; this file is UI only.
 */
export function createBookingFlow(initial = {}) {
  const id = `bk${++uid}`;
  const plan = memberships.find((p) => p.id === initial.plan);
  const state = {
    step: 0,
    classId: classById[initial.classId] ? initial.classId : '',
    trainerId: trainerById[initial.trainerId] ? initial.trainerId : '',
    date: initial.date || '',
    time: initial.time || '',
    name: '', email: '', phone: '',
    notes: initial.notes || (plan ? `Interested in the ${plan.name} membership.` : ''),
    sending: false,
  };
  // A pre-picked slot that is no longer open is dropped.
  if (state.date && !sessionsOn(state.classId, state.date).some((s) => s.time === state.time && s.available)) {
    state.date = ''; state.time = '';
  }
  if (state.classId && state.date && state.time) state.step = 2;
  else if (state.classId) state.step = initial.trainerId || initial.classId ? 1 : 0;

  const root = document.createElement('div');
  root.className = 'bk';
  root.innerHTML = `
    <ol class="bk__steps">${STEPS.map((s, i) => `<li class="bk__step" data-i="${i}"><span class="bk__dot">${i + 1}</span><span class="bk__label">${s}</span></li>`).join('')}</ol>
    <div class="bk__view"></div>
    <p class="bk__error" role="alert" id="${id}-err"></p>
    <div class="bk__nav">
      <button type="button" class="btn btn--ghost" data-bk="back" data-cursor="button">Back</button>
      <button type="button" class="btn btn--solid" data-bk="next" data-cursor="button">Continue</button>
    </div>`;
  const view = root.querySelector('.bk__view');
  const errEl = root.querySelector('.bk__error');
  const backBtn = root.querySelector('[data-bk="back"]');
  const nextBtn = root.querySelector('[data-bk="next"]');

  const setError = (msg) => { errEl.textContent = msg || ''; };

  // ---------------------------------------------------------------- views
  function viewSession() {
    const coaches = trainers.filter((t) => !state.classId || t.classIds.includes(state.classId));
    if (state.trainerId && !coaches.some((t) => t.id === state.trainerId)) state.trainerId = '';
    return `
      <h3 class="bk__title" tabindex="-1">Choose a session</h3>
      <div class="bk__options" role="radiogroup" aria-label="Session">
        ${bookable.map((c) => `
          <label class="bk-opt" data-cursor="button">
            <input type="radio" name="${id}-class" value="${c.id}" ${state.classId === c.id ? 'checked' : ''}>
            <span class="bk-opt__name">${esc(c.name)}</span>
            <span class="bk-opt__meta">${c.duration} min, ${esc(c.format)}</span>
          </label>`).join('')}
      </div>
      <div class="field">
        <label for="${id}-coach">Preferred coach <span class="field__opt">(optional)</span></label>
        <select id="${id}-coach" name="coach">
          <option value="">No preference</option>
          ${coaches.map((t) => `<option value="${t.id}" ${state.trainerId === t.id ? 'selected' : ''}>${esc(trainerName(t))}</option>`).join('')}
        </select>
      </div>`;
  }

  function viewDate() {
    const { start, end } = bookingWindow();
    // Grid starts on the Monday of the first week.
    const first = new Date(start);
    first.setDate(first.getDate() - ((first.getDay() + 6) % 7));
    const days = [];
    for (let d = new Date(first); d <= end; d.setDate(d.getDate() + 1)) days.push(new Date(d));
    while (days.length % 7) { const d = new Date(days[days.length - 1]); d.setDate(d.getDate() + 1); days.push(d); }

    const months = [...new Set(days.filter((d) => d >= start && d <= end).map((d) => monthFmt.format(d)))].join(' – ');
    const cells = days.map((d) => {
      const iso = toISODate(d);
      const status = dayStatus(state.classId, iso);
      const open = status === 'open';
      const label = `${longDate.format(d)}, ${{ open: 'sessions available', full: 'fully booked', closed: 'club closed', none: 'no sessions', past: 'unavailable', outside: 'not yet bookable' }[status]}`;
      return `<button type="button" class="cal__day is-${status}${state.date === iso ? ' is-selected' : ''}" data-date="${iso}"
        ${open ? '' : 'disabled'} aria-pressed="${state.date === iso}" aria-label="${label}" ${open ? 'data-cursor="button"' : ''}>
        <span>${d.getDate()}</span></button>`;
    }).join('');

    const sessions = state.date ? sessionsOn(state.classId, state.date) : [];
    return `
      <h3 class="bk__title" tabindex="-1">Pick a date and time</h3>
      <p class="bk__sub">${esc(classById[state.classId]?.name || '')}. ${months}</p>
      <div class="cal">
        <div class="cal__head" aria-hidden="true">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((w) => `<span>${w}</span>`).join('')}</div>
        <div class="cal__grid">${cells}</div>
      </div>
      <fieldset class="times" ${state.date ? '' : 'hidden'}>
        <legend>${state.date ? `Times on ${esc(longDate.format(fromISODate(state.date)))}` : 'Times'}</legend>
        <div class="times__list">
          ${sessions.map((s) => `<button type="button" class="time${state.time === s.time ? ' is-selected' : ''}" data-time="${s.time}"
            ${s.available ? 'data-cursor="button"' : 'disabled'} aria-pressed="${state.time === s.time}"
            aria-label="${s.time}${s.available ? '' : `, ${REASON[s.reason]}`}">
            <strong>${s.time}</strong>${s.available ? '' : `<small>${REASON[s.reason]}</small>`}</button>`).join('')}
        </div>
      </fieldset>
      <p class="bk__fine">Sample timetable for demonstration. Final times are confirmed by the RACK team.</p>`;
  }

  function field(name, label, type, auto, opt = false) {
    const tag = type === 'textarea'
      ? `<textarea id="${id}-${name}" name="${name}" rows="3">${esc(state[name])}</textarea>`
      : `<input id="${id}-${name}" name="${name}" type="${type}" autocomplete="${auto}" value="${esc(state[name])}" ${opt ? '' : 'required aria-required="true"'}
          ${type === 'tel' ? 'inputmode="tel"' : ''}>`;
    return `<div class="field${type === 'textarea' ? ' field--full' : ''}">
      <label for="${id}-${name}">${label}${opt ? ' <span class="field__opt">(optional)</span>' : ''}</label>
      ${tag}<p class="field__error" id="${id}-${name}-err"></p></div>`;
  }

  function viewDetails() {
    return `
      <h3 class="bk__title" tabindex="-1">Your details</h3>
      <form class="bk__form" novalidate>
        ${field('name', 'Full name', 'text', 'name')}
        ${field('email', 'Email address', 'email', 'email')}
        ${field('phone', 'Phone number', 'tel', 'tel')}
        ${field('notes', 'Anything we should know?', 'textarea', 'off', true)}
        <button type="submit" hidden></button>
      </form>`;
  }

  function viewReview() {
    const c = classById[state.classId];
    const t = trainerById[state.trainerId];
    const row = (k, v, step) => `<div><dt>${k}</dt><dd>${v}</dd>${step != null ? `<button type="button" class="link-btn" data-goto="${step}" data-cursor="link" aria-label="Change ${k.toLowerCase()}">Change</button>` : ''}</div>`;
    return `
      <h3 class="bk__title" tabindex="-1">Review your request</h3>
      <dl class="summary">
        ${row('Session', `${esc(c.name)} <small>${c.duration} min</small>`, 0)}
        ${row('Coach', t ? esc(trainerName(t)) : 'No preference', 0)}
        ${row('Date', esc(longDate.format(fromISODate(state.date))), 1)}
        ${row('Time', esc(state.time), 1)}
        ${row('Name', esc(state.name), 2)}
        ${row('Email', esc(state.email), 2)}
        ${row('Phone', esc(state.phone), 2)}
        ${state.notes ? row('Notes', esc(state.notes), 2) : ''}
      </dl>
      <p class="bk__fine">This sends a booking request. Your place is held once the RACK team confirms it by email.</p>`;
  }

  function viewDone(result) {
    const c = classById[state.classId];
    const when = `${shortDate.format(fromISODate(state.date))}, ${state.time}`;
    const demo = result.status === 'demo';
    return `
      <div class="bk__done">
        <span class="bk__check" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
        <h3 class="bk__title" tabindex="-1">${demo ? 'Request recorded' : 'Request sent'}</h3>
        <p class="bk__status">Pending confirmation</p>
        <p>${esc(c.name)}, ${esc(when)}. Reference <strong>${esc(result.reference)}</strong>.</p>
        ${result.duplicate ? '<p>You already requested this session, so we kept your original request.</p>' : ''}
        ${demo
          ? '<p class="bk__fine">Demo mode: no booking service is connected yet, so this request is saved in this browser only and the RACK team has not been notified.</p>'
          : `<p>We’ll email ${esc(state.email)} to confirm your place or suggest another time.</p>`}
        <button type="button" class="btn btn--glass" data-bk="again" data-cursor="button">Book another session</button>
      </div>`;
  }

  // ---------------------------------------------------------------- render
  function render({ focus = true } = {}) {
    setError('');
    const views = [viewSession, viewDate, viewDetails, viewReview];
    view.innerHTML = views[state.step]();
    root.querySelectorAll('.bk__step').forEach((li, i) => {
      li.classList.toggle('is-done', i < state.step);
      li.classList.toggle('is-current', i === state.step);
      if (i === state.step) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
    backBtn.hidden = state.step === 0;
    nextBtn.textContent = state.step === 3 ? 'Send booking request' : 'Continue';
    nextBtn.dataset.cursor = state.step === 3 ? 'book' : 'button';
    nextBtn.dataset.cursorLabel = state.step === 3 ? 'Book' : '';
    root.querySelector('.bk__nav').hidden = false;
    bindView();
    if (!prefersReducedMotion()) gsap.fromTo(view, { autoAlpha: 0, x: 16 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: EASE.out });
    if (focus) view.querySelector('.bk__title')?.focus({ preventScroll: true });
  }

  function bindView() {
    view.querySelectorAll(`input[name="${id}-class"]`).forEach((r) =>
      r.addEventListener('change', () => {
        if (state.classId !== r.value) { state.date = ''; state.time = ''; }
        state.classId = r.value;
        const scroll = view.querySelector('.bk__options').scrollTop;
        render({ focus: false });
        view.querySelector('.bk__options').scrollTop = scroll;
        view.querySelector(`input[value="${r.value}"]`)?.focus();
      })
    );
    view.querySelector(`#${id}-coach`)?.addEventListener('change', (e) => { state.trainerId = e.target.value; });

    view.querySelectorAll('.cal__day').forEach((b) =>
      b.addEventListener('click', () => {
        state.date = b.dataset.date; state.time = '';
        render({ focus: false });
        view.querySelector('.times .time:not([disabled])')?.focus();
      })
    );
    view.querySelectorAll('.time').forEach((b) =>
      b.addEventListener('click', () => {
        state.time = b.dataset.time;
        view.querySelectorAll('.time').forEach((x) => {
          x.classList.toggle('is-selected', x === b);
          x.setAttribute('aria-pressed', String(x === b));
        });
        setError('');
      })
    );

    const form = view.querySelector('.bk__form');
    if (form) {
      form.addEventListener('input', (e) => { state[e.target.name] = e.target.value; });
      form.querySelectorAll('input').forEach((inp) => inp.addEventListener('blur', () => inp.value && validateField(inp.name)));
      form.addEventListener('submit', (e) => { e.preventDefault(); next(); });
    }
    view.querySelectorAll('[data-goto]').forEach((b) => b.addEventListener('click', () => { state.step = Number(b.dataset.goto); render(); }));
  }

  const RULES = {
    name: [(v) => v.trim().length >= 2, 'Enter your full name.'],
    email: [(v) => EMAIL_RE.test(v.trim()), 'Enter an email address like name@example.com.'],
    phone: [(v) => isValidPhone(v), 'Enter a phone number with 7 to 15 digits, for example +31 6 1234 5678.'],
  };
  function validateField(name) {
    const inp = view.querySelector(`#${id}-${name}`);
    const err = view.querySelector(`#${id}-${name}-err`);
    const [test, msg] = RULES[name];
    const ok = test(inp.value);
    inp.setAttribute('aria-invalid', String(!ok));
    err.textContent = ok ? '' : msg;
    if (ok) inp.removeAttribute('aria-describedby');
    else inp.setAttribute('aria-describedby', err.id);
    return ok;
  }

  // ---------------------------------------------------------------- steps
  function validateStep() {
    if (state.step === 0 && !state.classId) return 'Choose a session to continue.';
    if (state.step === 1) {
      if (!state.date) return 'Choose a date. Dates with open sessions are highlighted.';
      if (!state.time) return 'Choose a time to continue.';
      const slot = sessionsOn(state.classId, state.date).find((s) => s.time === state.time);
      if (!slot?.available) return 'That time is no longer available. Choose another.';
    }
    if (state.step === 2) {
      const bad = Object.keys(RULES).filter((k) => !validateField(k));
      if (bad.length) {
        view.querySelector(`#${id}-${bad[0]}`).focus();
        return 'Check the highlighted fields.';
      }
    }
    return null;
  }

  async function next() {
    if (state.sending) return;
    const problem = validateStep();
    if (problem) { setError(problem); return; }
    if (state.step < 3) { state.step += 1; render(); return; }

    state.sending = true;
    nextBtn.disabled = true;
    backBtn.disabled = true;
    nextBtn.setAttribute('aria-busy', 'true');
    nextBtn.textContent = 'Sending request…';
    try {
      const result = await submitBookingRequest({
        classId: state.classId, trainerId: state.trainerId || null, date: state.date, time: state.time,
        name: state.name.trim(), email: state.email.trim(), phone: state.phone.trim(), notes: state.notes.trim(),
        plan: initial.plan || null,
      });
      root.querySelector('.bk__nav').hidden = true;
      root.querySelectorAll('.bk__step').forEach((li) => { li.classList.add('is-done'); li.classList.remove('is-current'); li.removeAttribute('aria-current'); });
      view.innerHTML = viewDone(result);
      view.querySelector('[data-bk="again"]').addEventListener('click', reset);
      if (!prefersReducedMotion()) {
        gsap.fromTo(view.querySelector('.bk__check'), { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: 'back.out(2)' });
        gsap.fromTo(view.querySelectorAll('.bk__done > *:not(.bk__check)'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.6, delay: 0.15 });
      }
      view.querySelector('.bk__title').focus({ preventScroll: true });
    } catch (err) {
      setError(err.message);
      // A slot taken in the meantime sends the visitor back to pick a time.
      if (/time|session/i.test(err.message)) { state.step = 1; state.time = ''; render({ focus: false }); setError(err.message); }
    } finally {
      state.sending = false;
      nextBtn.disabled = false;
      backBtn.disabled = false;
      nextBtn.removeAttribute('aria-busy');
      if (state.step === 3) nextBtn.textContent = 'Send booking request';
    }
  }

  function reset() {
    Object.assign(state, { step: 0, date: '', time: '', sending: false });
    render();
  }

  backBtn.addEventListener('click', () => { if (state.step > 0) { state.step -= 1; render(); } });
  nextBtn.addEventListener('click', next);

  render({ focus: false });
  if (isDemoMode()) root.dataset.demo = '';
  return root;
}
