import { gsap, EASE, isTouch, prefersReducedMotion } from '../../animations/gsapConfig.js';
import { trainers, trainerName } from '../../data/trainers.js';
import { memberships, formatPrice } from '../../data/memberships.js';
import { classById } from '../../data/classes.js';
import { site } from '../../data/site.js';
import { img, esc } from '../ui/media.js';

/** Coaching team cards. Pending profiles are labelled as such. */
export function initTrainersSection({ list, onOpen }) {
  list.innerHTML = trainers
    .map(
      (t) => `
      <li class="coach">
        <article class="coach__inner">
          <figure class="coach__media">${img(t.image, t.alt, { sizes: '(max-width: 820px) 70vw, 24vw' })}</figure>
          <div class="coach__body glass">
            ${t.name ? '' : '<p class="tag tag--sm">Profile pending</p>'}
            <h4 class="coach__name">${esc(trainerName(t))}</h4>
            ${t.name ? `<p class="coach__role">${esc(t.role)}</p>` : ''}
            <p class="coach__spec">${t.specialisms.map(esc).join(', ')}</p>
            <button type="button" class="coach__open" data-coach="${t.id}" data-cursor="card" data-cursor-label="Profile"
              aria-label="View profile: ${esc(trainerName(t))}">View profile</button>
          </div>
        </article>
      </li>`
    )
    .join('');
  list.addEventListener('click', (e) => {
    const b = e.target.closest('[data-coach]');
    if (b) onOpen(b.dataset.coach, b);
  });
}

/** Membership plans with expandable benefits. Prices come only from data. */
export function initMembershipSection({ list }) {
  list.innerHTML = memberships
    .map((p) => {
      const price = formatPrice(p);
      return `
      <li class="plan${p.featured ? ' plan--featured' : ''}">
        <article class="plan__inner glass">
          ${p.featured ? '<p class="plan__badge">Most complete</p>' : ''}
          <h3 class="plan__name">${esc(p.name)}</h3>
          <p class="plan__summary">${esc(p.summary)}</p>
          <p class="plan__price">${price ? `<strong>${price}</strong> <span>${esc(p.billing)}</span>` : `<strong class="plan__price--ask">Rate on request</strong> <span>Billed ${esc(p.billing)}</span>`}</p>
          <h4 class="plan__h">Access</h4>
          <ul class="ticks">${p.access.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
          <button type="button" class="plan__toggle" aria-expanded="false" aria-controls="plan-${p.id}-more" data-cursor="button">
            What's included <span class="plan__plus" aria-hidden="true"></span>
          </button>
          <div class="plan__more" id="plan-${p.id}-more" hidden>
            <ul class="ticks">${p.benefits.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
          </div>
          <button type="button" class="btn ${p.featured ? 'btn--solid' : 'btn--glass'} plan__cta" data-book="intro" data-plan="${p.id}"
            data-cursor="book" data-cursor-label="Book">Book an intro</button>
        </article>
      </li>`;
    })
    .join('');

  list.addEventListener('click', (e) => {
    const t = e.target.closest('.plan__toggle');
    if (!t) return;
    const more = document.getElementById(t.getAttribute('aria-controls'));
    const open = t.getAttribute('aria-expanded') !== 'true';
    t.setAttribute('aria-expanded', String(open));
    if (prefersReducedMotion()) { more.hidden = !open; return; }
    if (open) {
      more.hidden = false;
      gsap.fromTo(more, { height: 0, autoAlpha: 0 }, { height: 'auto', autoAlpha: 1, duration: 0.5, ease: EASE.out });
    } else {
      gsap.to(more, { height: 0, autoAlpha: 0, duration: 0.35, ease: EASE.in, onComplete: () => { more.hidden = true; } });
    }
  });

  // Animated border light follows the pointer.
  if (!isTouch()) {
    list.querySelectorAll('.plan__inner').forEach((card) =>
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      })
    );
  }
}

/** Footer: class links and only the contact details that are configured. */
export function initFooter({ classesList, contact, year, onClass }) {
  year.textContent = String(new Date().getFullYear());
  classesList.innerHTML = Object.values(classById)
    .filter((c) => c.id !== 'intro')
    .map((c) => `<li><button type="button" class="footer__link" data-class="${c.id}" data-cursor="link">${esc(c.name)}</button></li>`)
    .join('');
  classesList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-class]');
    if (b) onClass(b.dataset.class, b);
  });

  const lines = [];
  if (site.address) lines.push(`<p>${site.address.map(esc).join('<br>')}</p>`);
  if (site.mapUrl) lines.push(`<p><a href="${esc(site.mapUrl)}" target="_blank" rel="noopener" data-cursor="link">Get directions<span class="visually-hidden"> (opens in a new tab)</span></a></p>`);
  if (site.hours) lines.push(`<p>${esc(site.hours)}</p>`);
  if (site.phone) lines.push(`<p><a href="tel:${esc(site.phone.replace(/\s/g, ''))}" data-cursor="link">${esc(site.phone)}</a></p>`);
  if (site.email) lines.push(`<p><a href="mailto:${esc(site.email)}" data-cursor="link">${esc(site.email)}</a></p>`);
  if (site.social.length)
    lines.push(`<ul class="footer__social">${site.social.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener" data-cursor="link">${esc(s.label)}<span class="visually-hidden"> (opens in a new tab)</span></a></li>`).join('')}</ul>`);
  if (!lines.length) {
    lines.push(`<p>Questions about training or membership? Send a request and the team will reply by email.</p>
      <p><button type="button" class="footer__link" data-book="intro" data-cursor="book" data-cursor-label="Book">Request an intro session</button></p>`);
  }
  contact.innerHTML = lines.join('');
}
