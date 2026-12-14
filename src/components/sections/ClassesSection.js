import { gsap, ScrollTrigger, EASE, isTouch, prefersReducedMotion } from '../../animations/gsapConfig.js';
import { classes, classFilters } from '../../data/classes.js';
import { img, esc } from '../ui/media.js';

/**
 * Class discovery: program filters + an editorial card track.
 * - Desktop: the stage is sticky and vertical scroll drives the track
 *   sideways (scrubbed; the film keeps playing underneath).
 * - Touch / narrow / reduced motion: a native swipeable track with snap.
 * Filtering rebuilds the scroll distance and refreshes ScrollTrigger.
 */
export function initClassesSection({ root, onOpen, onBook }) {
  const track = root.querySelector('.showcase__track');
  const viewport = root.querySelector('.showcase__viewport');
  const filtersEl = root.querySelector('.filters');
  const countEl = root.querySelector('.showcase__count');
  const bar = root.querySelector('.showcase__progress span');

  filtersEl.innerHTML = classFilters
    .map((f, i) => `<button type="button" class="filter" data-filter="${f.id}" aria-pressed="${i === 0}" data-cursor="button">${esc(f.label)}</button>`)
    .join('');

  track.innerHTML = classes
    .map(
      (c) => `
      <li class="class-card" data-filter="${c.filter}" data-id="${c.id}">
        <article class="class-card__inner">
          <figure class="class-card__media">${img(c.image, c.alt, { sizes: '(max-width: 820px) 78vw, 360px' })}</figure>
          <div class="class-card__body">
            <p class="class-card__meta"><span>${c.duration} min</span><span>${esc(c.format)}</span><span>${esc(c.level)}</span></p>
            <h4 class="class-card__name">${esc(c.name)}</h4>
            <p class="class-card__summary">${esc(c.summary)}</p>
            <p class="class-card__focus">${c.focus.map(esc).join(', ')}</p>
            <div class="class-card__actions">
              <button type="button" class="class-card__explore" data-open-class="${c.id}" data-cursor="explore" data-cursor-label="Explore"
                aria-label="Explore ${esc(c.name)}">Explore</button>
              <button type="button" class="btn btn--glass btn--sm" data-book="${c.id}" data-cursor="book" data-cursor-label="Book"
                aria-label="Book ${esc(c.name)}">Book this class</button>
            </div>
          </div>
        </article>
      </li>`
    )
    .join('');

  track.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open-class]');
    if (b) onOpen(b.dataset.openClass, b);
  });

  const mm = gsap.matchMedia();
  let tween = null;
  const horizontal = () => window.matchMedia('(min-width: 900px)').matches && !isTouch() && !prefersReducedMotion();

  const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

  function setHeight() {
    root.style.setProperty('--showcase-extra', horizontal() ? `${distance()}px` : '0px');
  }

  mm.add({ wide: '(min-width: 900px)', motion: '(prefers-reduced-motion: no-preference)' }, (ctx) => {
    if (!ctx.conditions.wide || !ctx.conditions.motion || isTouch()) return;
    root.classList.add('is-horizontal');
    setHeight();
    tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        start: 'top top',
        end: () => `+=${distance()}`,
        scrub: 0.7,
        invalidateOnRefresh: true,
        onRefreshInit: setHeight,
        onUpdate: (self) => { bar.style.transform = `scaleX(${self.progress})`; },
      },
    });
    return () => {
      root.classList.remove('is-horizontal');
      root.style.setProperty('--showcase-extra', '0px');
      gsap.set(track, { clearProps: 'x' });
      tween = null;
    };
  });

  // Native swipe track: progress bar follows scrollLeft.
  viewport.addEventListener('scroll', () => {
    if (root.classList.contains('is-horizontal')) return;
    const max = viewport.scrollWidth - viewport.clientWidth;
    bar.style.transform = `scaleX(${max > 0 ? viewport.scrollLeft / max : 0})`;
  }, { passive: true });

  // Pointer tilt on cards (fine pointers only).
  if (!isTouch() && !prefersReducedMotion()) {
    track.querySelectorAll('.class-card__inner').forEach((card) => {
      const rx = gsap.quickTo(card, 'rotateX', { duration: 0.6, ease: 'power3.out' });
      const ry = gsap.quickTo(card, 'rotateY', { duration: 0.6, ease: 'power3.out' });
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        ry(px * 6); rx(-py * 6);
        card.style.setProperty('--mx', `${(px + 0.5) * 100}%`);
        card.style.setProperty('--my', `${(py + 0.5) * 100}%`);
      });
      card.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }

  // Filters
  const cards = [...track.children];
  function applyFilter(id) {
    filtersEl.querySelectorAll('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === id)));
    const show = cards.filter((c) => id === 'all' || c.dataset.filter === id);
    const hide = cards.filter((c) => !show.includes(c));
    countEl.textContent = `${show.length} ${show.length === 1 ? 'session' : 'sessions'}`;
    const reduced = prefersReducedMotion();
    gsap.to(cards.filter((c) => !c.hidden), {
      autoAlpha: 0, y: 20, duration: reduced ? 0 : 0.25, ease: EASE.in, stagger: 0.02,
      onComplete() {
        hide.forEach((c) => { c.hidden = true; });
        show.forEach((c) => { c.hidden = false; });
        if (tween) {
          // Keep the visitor at the start of the track when the set changes.
          const st = tween.scrollTrigger;
          ScrollTrigger.refresh();
          if (window.scrollY > st.start) window.scrollTo({ top: st.start, behavior: 'instant' });
        } else {
          viewport.scrollLeft = 0;
          ScrollTrigger.refresh();
        }
        gsap.fromTo(show, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: reduced ? 0 : 0.6, stagger: 0.05, ease: EASE.out });
      },
    });
  }
  filtersEl.addEventListener('click', (e) => {
    const b = e.target.closest('.filter');
    if (b && b.getAttribute('aria-pressed') !== 'true') applyFilter(b.dataset.filter);
  });
  countEl.textContent = `${cards.length} sessions`;

  return { destroy: () => mm.revert() };
}
