import { gsap, EASE, prefersReducedMotion } from '../../animations/gsapConfig.js';

/**
 * The route rail: a vertical line for the fly-through with each zone of the
 * club as a stop. Clicking a stop flies the visitor to that point in the film.
 * Driven by the frame actually on screen (controller time), not raw scroll.
 */
export function initScrollProgress({ el, controller, stops, scrollForTime }) {
  const fill = el.querySelector('.rail__fill');
  const time = el.querySelector('.rail__time');
  const list = el.querySelector('.rail__stops');
  let duration = controller.duration || 80;

  list.innerHTML = stops
    .map(
      (s, i) => `<li><button type="button" class="rail__stop" data-t="${s.t}" data-cursor="link"
        style="--pos:${(s.t / duration) * 100}%" aria-label="Fly to ${s.name}">
        <span class="rail__dot" aria-hidden="true"></span>
        <span class="rail__label"><span class="rail__n">${String(i + 1).padStart(2, '0')}</span>${s.name}</span>
      </button></li>`
    )
    .join('');

  const buttons = [...list.querySelectorAll('.rail__stop')];
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const y = scrollForTime(Number(b.dataset.t) + 0.4);
      gsap.to(window, { scrollTo: { y, autoKill: true }, duration: prefersReducedMotion() ? 0 : 1.6, ease: EASE.inOut });
    })
  );

  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  let current = -1;
  const unsubscribe = controller.subscribe((t, d) => {
    duration = d || duration;
    fill.style.transform = `scaleY(${Math.min(1, t / duration)})`;
    time.textContent = fmt(t);
    let idx = 0;
    stops.forEach((s, i) => { if (t >= s.t) idx = i; });
    if (idx !== current) {
      current = idx;
      buttons.forEach((b, i) => {
        b.classList.toggle('is-current', i === idx);
        b.classList.toggle('is-passed', i < idx);
        if (i === idx) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
    }
  });

  return { destroy: unsubscribe };
}
