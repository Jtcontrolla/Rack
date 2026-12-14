import { gsap, EASE, prefersReducedMotion } from '../../animations/gsapConfig.js';
import { facilities, galleryZones } from '../../data/facilities.js';
import { img, esc } from '../ui/media.js';

/**
 * Facilities:
 * 1. The zone card follows the film. As the drone enters a zone, the sticky
 *    glass card swaps to that zone (driven by the frame on screen).
 * 2. A swipeable gallery of stills from the same footage, with buttons,
 *    keyboard support and a clip-path reveal on entry.
 */
export function initFacilitiesSection({ root, onOpen }) {
  const card = root.querySelector('.zone-card');
  const nameEl = card.querySelector('.zone-card__name');
  const nEl = card.querySelector('.zone-card__n');
  const summaryEl = card.querySelector('.zone-card__summary');
  const featuresEl = card.querySelector('.zone-card__features');
  const openBtn = card.querySelector('.zone-card__open');
  card.querySelector('.zone-card__total').textContent = String(facilities.length).padStart(2, '0');

  let currentId = null;
  function show(zone, animate = true) {
    if (!zone || zone.id === currentId) return;
    currentId = zone.id;
    const swap = () => {
      nameEl.textContent = zone.name;
      nEl.textContent = String(facilities.indexOf(zone) + 1).padStart(2, '0');
      summaryEl.textContent = zone.summary;
      featuresEl.innerHTML = zone.features.map((f) => `<li>${esc(f)}</li>`).join('');
      openBtn.setAttribute('aria-label', `Open ${zone.name}`);
    };
    if (!animate || prefersReducedMotion()) { swap(); return; }
    const parts = [nameEl, summaryEl, featuresEl, nEl];
    gsap.timeline()
      .to(parts, { autoAlpha: 0, y: -12, duration: 0.22, ease: EASE.in, stagger: 0.02 })
      .add(swap)
      .fromTo(parts, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.05, ease: EASE.out });
  }
  openBtn.addEventListener('click', () => onOpen(currentId, openBtn));

  function attach(controller) {
    const zoneAt = (t) => {
      let z = facilities[0];
      for (const f of facilities) if (t >= f.t) z = f;
      return z;
    };
    show(zoneAt(controller.time), false);
    return controller.subscribe((t) => show(zoneAt(t)));
  }
  show(facilities.find((f) => f.id === 'functional'), false);

  // ------------------------------------------------------------ gallery
  const track = root.querySelector('.gallery__track');
  track.innerHTML = galleryZones
    .map(
      (z, i) => `
      <li class="gallery__item">
        <button type="button" class="gallery__btn" data-zone="${z.id}" data-cursor="view" data-cursor-label="View" aria-label="View ${esc(z.name)}">
          <span class="gallery__media">${img(z.image, z.alt, { sizes: '(max-width: 820px) 82vw, 44vw' })}</span>
          <span class="gallery__label glass"><span class="gallery__n">${String(i + 1).padStart(2, '0')}</span>${esc(z.name)}</span>
        </button>
      </li>`
    )
    .join('');
  track.addEventListener('click', (e) => {
    const b = e.target.closest('[data-zone]');
    if (b) onOpen(b.dataset.zone, b);
  });

  // Step item by item: find the next item edge and glide there with GSAP
  // (snap is paused during the tween so the two don't fight).
  const items = () => [...track.querySelectorAll('.gallery__item')];
  const go = (dir) => {
    const pad = items()[0]?.offsetLeft || 0;
    const stops = items().map((it) => it.offsetLeft - pad);
    const max = track.scrollWidth - track.clientWidth;
    const now = track.scrollLeft;
    const next = dir > 0 ? stops.find((s) => s > now + 4) ?? max : [...stops].reverse().find((s) => s < now - 4) ?? 0;
    track.style.scrollSnapType = 'none';
    gsap.to(track, {
      scrollTo: { x: Math.min(max, Math.max(0, next)) },
      duration: prefersReducedMotion() ? 0 : 0.9,
      ease: EASE.inOut,
      overwrite: true,
      onComplete: () => { track.style.scrollSnapType = ''; },
    });
  };
  root.querySelector('[data-gallery="prev"]').addEventListener('click', () => go(-1));
  root.querySelector('[data-gallery="next"]').addEventListener('click', () => go(1));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });

  // Drag to scroll with a mouse (touch already swipes natively).
  let dragging = false, startX = 0, startLeft = 0, moved = 0;
  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragging = true; moved = 0; startX = e.clientX; startLeft = track.scrollLeft;
    track.classList.add('is-dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    moved = Math.abs(e.clientX - startX);
    track.scrollLeft = startLeft - (e.clientX - startX);
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    track.classList.remove('is-dragging');
  });
  // A drag should not count as a click on an image.
  track.addEventListener('click', (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);

  // Image parallax inside each frame while the track scrolls.
  const media = [...track.querySelectorAll('.gallery__media img')];
  const parallax = () => {
    const vw = window.innerWidth;
    media.forEach((m) => {
      const r = m.parentElement.getBoundingClientRect();
      const p = (r.left + r.width / 2 - vw / 2) / vw;
      m.style.transform = `translate3d(${(-p * 8).toFixed(2)}%,0,0) scale(1.18)`;
    });
  };
  if (!prefersReducedMotion()) {
    track.addEventListener('scroll', () => requestAnimationFrame(parallax), { passive: true });
    parallax();
  }

  return { attach };
}
