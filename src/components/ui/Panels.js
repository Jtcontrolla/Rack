import { classById, classes } from '../../data/classes.js';
import { facilityById } from '../../data/facilities.js';
import { trainers, trainerName } from '../../data/trainers.js';
import { nextSessions, fromISODate } from '../booking/bookingService.js';
import { img, esc } from './media.js';

const dayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

function el(html) {
  const d = document.createElement('div');
  d.innerHTML = html.trim();
  return d.firstElementChild;
}

/** Class details: description, training info, next sessions, booking CTA. */
export function createClassPanel(c, { onBook, onFacility }) {
  const sessions = nextSessions(c.id, 4);
  const zone = facilityById[c.zone];
  const coaches = trainers.filter((t) => t.classIds.includes(c.id));
  const node = el(`
    <article class="panel">
      <figure class="panel__media" data-stagger>${img(c.image, c.alt, { sizes: '(max-width: 820px) 100vw, 520px', eager: true })}</figure>
      <div class="panel__body">
        <p class="panel__kind" data-stagger>${esc(c.format)} session</p>
        <h2 class="panel__title" data-stagger>${esc(c.name)}</h2>
        <p class="panel__lead" data-stagger>${esc(c.description || c.summary)}</p>
        <dl class="facts" data-stagger>
          <div><dt>Duration</dt><dd>${c.duration} min</dd></div>
          <div><dt>Level</dt><dd>${esc(c.level)}</dd></div>
          <div><dt>Format</dt><dd>${esc(c.format)}</dd></div>
        </dl>
        <div class="panel__block" data-stagger>
          <h3 class="panel__h">Training focus</h3>
          <ul class="chips">${c.focus.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        </div>
        ${zone ? `<div class="panel__block" data-stagger>
          <h3 class="panel__h">Where it runs</h3>
          <button type="button" class="link-btn" data-zone="${zone.id}" data-cursor="link">${esc(zone.name)}</button>
        </div>` : ''}
        ${coaches.length ? `<div class="panel__block" data-stagger>
          <h3 class="panel__h">Coached by</h3>
          <p class="panel__text">${coaches.map((t) => esc(trainerName(t))).join(', ')}</p>
        </div>` : ''}
        <div class="panel__block" data-stagger>
          <h3 class="panel__h">Next available sessions</h3>
          ${sessions.length
            ? `<ul class="sessions">${sessions.map((s) => `<li><button type="button" class="session-btn" data-date="${s.date}" data-time="${s.time}" data-cursor="book" data-cursor-label="Book">
                <span>${dayFmt.format(fromISODate(s.date))}</span><strong>${s.time}</strong></button></li>`).join('')}</ul>
               <p class="panel__fine">Sample timetable. Times are confirmed by the RACK team.</p>`
            : '<p class="panel__text">No sessions are open in the next three weeks. Send a request and the team will suggest a time.</p>'}
        </div>
        <div class="panel__actions" data-stagger>
          <button type="button" class="btn btn--solid" data-panel-book data-cursor="book" data-cursor-label="Book">Book this class</button>
        </div>
      </div>
    </article>`);

  node.querySelector('[data-panel-book]').addEventListener('click', () => onBook({ classId: c.id }));
  node.querySelectorAll('.session-btn').forEach((b) =>
    b.addEventListener('click', () => onBook({ classId: c.id, date: b.dataset.date, time: b.dataset.time }))
  );
  node.querySelector('[data-zone]')?.addEventListener('click', (e) => onFacility(e.currentTarget.dataset.zone));
  return node;
}

/** A zone of the club, with what can be seen there and related sessions. */
export function createFacilityPanel(f, { onClass, onBook }) {
  const related = classes.filter((c) => c.zone === f.id || c.id === f.classId);
  const node = el(`
    <article class="panel">
      <figure class="panel__media panel__media--wide" data-stagger>${img(f.image, f.alt, { sizes: '(max-width: 820px) 100vw, 560px', eager: true })}</figure>
      <div class="panel__body">
        <p class="panel__kind" data-stagger>Facility</p>
        <h2 class="panel__title" data-stagger>${esc(f.name)}</h2>
        <p class="panel__lead" data-stagger>${esc(f.summary)}</p>
        ${f.features.length ? `<div class="panel__block" data-stagger>
          <h3 class="panel__h">In this zone</h3>
          <ul class="ticks">${f.features.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>` : ''}
        ${related.length ? `<div class="panel__block" data-stagger>
          <h3 class="panel__h">Sessions here</h3>
          <ul class="mini-list">${related.map((c) => `<li><button type="button" class="mini" data-class="${c.id}" data-cursor="explore" data-cursor-label="Explore">
            <span>${esc(c.name)}</span><small>${c.duration} min</small></button></li>`).join('')}</ul>
        </div>` : ''}
        <div class="panel__actions" data-stagger>
          <button type="button" class="btn btn--solid" data-panel-book data-cursor="book" data-cursor-label="Book">Book a tour</button>
        </div>
      </div>
    </article>`);
  node.querySelectorAll('[data-class]').forEach((b) => b.addEventListener('click', () => onClass(b.dataset.class, b)));
  node.querySelector('[data-panel-book]').addEventListener('click', () => onBook({ classId: 'intro', notes: `I'd like to see the ${f.name.toLowerCase()}.` }));
  return node;
}

/** Coach profile. Shows real details only when they exist in data/trainers.js. */
export function createCoachPanel(t, { onBook, onClass }) {
  const pending = !t.name;
  const node = el(`
    <article class="panel">
      <figure class="panel__media" data-stagger>${img(t.image, t.alt, { sizes: '(max-width: 820px) 100vw, 520px', eager: true })}
        <figcaption class="panel__caption">Discipline imagery, not a coach portrait.</figcaption></figure>
      <div class="panel__body">
        <p class="panel__kind" data-stagger>${pending ? 'Coaching role' : esc(t.role)}</p>
        <h2 class="panel__title" data-stagger>${esc(trainerName(t))}</h2>
        ${pending ? '<p class="tag" data-stagger>Profile pending</p>' : ''}
        <p class="panel__lead" data-stagger>${esc(t.bio)}</p>
        ${t.experience ? `<dl class="facts" data-stagger><div><dt>Experience</dt><dd>${esc(t.experience)}</dd></div></dl>` : ''}
        ${t.credentials ? `<div class="panel__block" data-stagger><h3 class="panel__h">Credentials</h3><p class="panel__text">${esc(t.credentials)}</p></div>` : ''}
        <div class="panel__block" data-stagger>
          <h3 class="panel__h">Specialisms</h3>
          <ul class="chips">${t.specialisms.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        </div>
        <div class="panel__block" data-stagger>
          <h3 class="panel__h">Sessions</h3>
          <ul class="mini-list">${t.classIds.filter((id) => classById[id]).map((id) => `<li><button type="button" class="mini" data-class="${id}" data-cursor="explore" data-cursor-label="Explore">
            <span>${esc(classById[id].name)}</span><small>${classById[id].duration} min</small></button></li>`).join('')}</ul>
        </div>
        ${pending ? '<p class="panel__fine" data-stagger>Coach names, experience and credentials will be published once confirmed.</p>' : ''}
        <div class="panel__actions" data-stagger>
          <button type="button" class="btn btn--solid" data-panel-book data-cursor="book" data-cursor-label="Book">Book with this coach</button>
        </div>
      </div>
    </article>`);
  node.querySelectorAll('[data-class]').forEach((b) => b.addEventListener('click', () => onClass(b.dataset.class, b)));
  node.querySelector('[data-panel-book]').addEventListener('click', () => onBook({ classId: t.classIds[0], trainerId: t.id }));
  return node;
}
