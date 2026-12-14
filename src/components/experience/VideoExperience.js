import { gsap, ScrollTrigger, prefersReducedMotion } from '../../animations/gsapConfig.js';

/**
 * Maps page scroll onto video time.
 *
 * Every section inside .experience declares the slice of the film it owns:
 *   <section data-video="31,53">
 * The section's scroll distance (from its top reaching the viewport top to the
 * next section doing the same) is mapped linearly onto that slice, so text and
 * footage stay choreographed whatever the section's height.
 *
 * GSAP ScrollTrigger drives a proxy value with `scrub`, which gives the
 * smoothed, reversible, pause-when-you-stop behaviour; the proxy is converted
 * to seconds and handed to the VideoController.
 */
export function initVideoScroll({ controller, root }) {
  const sections = [...root.querySelectorAll('[data-video]')];
  let table = [];
  let total = 1;

  function build() {
    const rootTop = root.getBoundingClientRect().top + window.scrollY;
    total = Math.max(1, root.offsetHeight - window.innerHeight);
    table = sections.map((sec, i) => {
      const [t0, t1] = sec.dataset.video.split(',').map(Number);
      const y0 = sec.getBoundingClientRect().top + window.scrollY - rootTop;
      return { sec, t0, t1, y0, y1: 0, i };
    });
    table.forEach((row, i) => {
      row.y1 = i < table.length - 1 ? table[i + 1].y0 : total;
    });
  }

  function timeAt(y) {
    if (!table.length) return 0;
    const row = table.find((r) => y < r.y1) || table[table.length - 1];
    const span = Math.max(1, row.y1 - row.y0);
    const p = Math.min(1, Math.max(0, (y - row.y0) / span));
    if (prefersReducedMotion()) {
      // Static alternative: each section shows one representative frame.
      return row.t0 + (row.t1 - row.t0) * 0.55;
    }
    return row.t0 + (row.t1 - row.t0) * p;
  }

  /** Inverse: the page scroll position at which the film reaches time t. */
  function scrollForTime(t) {
    const rootTop = root.getBoundingClientRect().top + window.scrollY;
    const row = table.find((r) => t >= r.t0 && t <= r.t1) || table[table.length - 1];
    const p = (t - row.t0) / Math.max(0.001, row.t1 - row.t0);
    return rootTop + row.y0 + (row.y1 - row.y0) * p;
  }

  const proxy = { y: 0 };
  build();

  const tween = gsap.to(proxy, {
    y: () => total,
    ease: 'none',
    scrollTrigger: {
      id: 'video-scrub',
      trigger: root,
      start: 'top top',
      end: 'bottom bottom',
      scrub: prefersReducedMotion() ? true : 0.6,
      invalidateOnRefresh: true,
      onRefreshInit: build,
    },
    onUpdate: () => controller.setTarget(timeAt(proxy.y)),
  });

  controller.setTarget(timeAt(0));

  return {
    scrollForTime,
    refresh: () => ScrollTrigger.refresh(),
    destroy: () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    },
  };
}

/**
 * Computes the rendered box of an object-fit: cover video, with an optional
 * horizontal focus (0..1) used on narrow screens to keep a car in frame.
 * Applies the same geometry to the video (object-position) and to the hotspot
 * stage so their coordinates always agree.
 */
export function createCoverLayout({ video, stage, aspect = 16 / 9 }) {
  let focus = 0.5;
  let current = 0.5;
  let box = { w: 0, h: 0, x: 0, y: 0 };
  let raf = 0;

  // The film's frame may be shorter than the viewport (portrait phones), so
  // measure the frame itself rather than the window.
  const frame = video.parentElement;

  function measure() {
    const vw = frame.clientWidth || window.innerWidth;
    const vh = frame.clientHeight || window.innerHeight;
    const scale = Math.max(vw / aspect, vh);
    const w = scale * aspect;
    const h = scale;
    box = { w, h, x: (vw - w) * current, y: (vh - h) / 2 };
    stage.style.width = `${w}px`;
    stage.style.height = `${h}px`;
    stage.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
    video.style.objectPosition = `${current * 100}% 50%`;
  }

  function animate() {
    raf = 0;
    const d = focus - current;
    if (Math.abs(d) < 0.001) { current = focus; measure(); return; }
    current += d * 0.08;
    measure();
    raf = requestAnimationFrame(animate);
  }

  /** Only matters when the video is cropped horizontally (portrait screens). */
  function setFocus(x) {
    const cropped = frame.clientWidth / frame.clientHeight < aspect * 0.8;
    focus = cropped ? Math.min(1, Math.max(0, x)) : 0.5;
    if (!raf) raf = requestAnimationFrame(animate);
  }

  const onResize = () => measure();
  window.addEventListener('resize', onResize, { passive: true });
  measure();

  return {
    setFocus,
    get box() { return box; },
    destroy: () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
    },
  };
}
