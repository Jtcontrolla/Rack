import { boxAt } from '../../data/hotspots.js';
import { isTouch } from '../../animations/gsapConfig.js';

/**
 * Renders the configurable hotspots on a stage that shares the video's
 * object-fit: cover geometry. Each hotspot is a real <button>, active only
 * while its target is on screen (driven by the frame the video is showing,
 * not by scroll), so boxes stay glued to the equipment.
 *
 * The layer ignores the pointer except on active hotspots; those keep
 * touch-action: pan-y so a swipe that starts on one still scrolls the page.
 * On touch screens the first tap reveals the tag, the second opens it.
 */
export function initVideoHotspots({ stage, controller, layout, hotspots, onOpen }) {
  const debug = new URLSearchParams(location.search).has('debug');
  const touch = isTouch();

  const items = hotspots.map((h) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'hotspot';
    el.tabIndex = -1;
    el.setAttribute('aria-hidden', 'true');
    el.setAttribute('aria-label', `${h.label}, ${h.caption}. ${h.cta}`);
    el.dataset.cursor = 'hotspot';
    el.dataset.cursorLabel = h.target.type === 'class' ? 'Explore' : 'View';
    el.innerHTML = `
      <span class="hotspot__frame" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span class="hotspot__pulse" aria-hidden="true"></span>
      <span class="hotspot__tag glass" aria-hidden="true">
        <span class="hotspot__name">${h.label}</span>
        <span class="hotspot__caption">${h.caption}</span>
        <span class="hotspot__cta">${h.cta}</span>
      </span>`;
    el.addEventListener('click', () => {
      if (touch && !el.classList.contains('is-hover')) {
        items.forEach((it) => it.el.classList.remove('is-hover'));
        el.classList.add('is-hover');
        return;
      }
      onOpen(h.target, el);
    });
    stage.appendChild(el);
    return { h, el, active: false };
  });

  if (debug) document.documentElement.classList.add('is-debug');
  const debugReadout = debug ? Object.assign(document.createElement('div'), { className: 'debug-time' }) : null;
  if (debugReadout) document.body.appendChild(debugReadout);

  function update(t) {
    for (const it of items) {
      const box = boxAt(it.h, t);
      const active = !!box;
      if (active !== it.active) {
        it.active = active;
        it.el.classList.toggle('is-active', active);
        it.el.tabIndex = active ? 0 : -1;
        it.el.setAttribute('aria-hidden', String(!active));
        if (!active) it.el.classList.remove('is-hover');
      }
      if (box) {
        const s = it.el.style;
        s.left = `${box.x}%`;
        s.top = `${box.y}%`;
        s.width = `${box.w}%`;
        s.height = `${box.h}%`;
        it.el.classList.toggle('tag-left', box.cx > 60);
      }
    }
    if (debugReadout) debugReadout.textContent = `t = ${t.toFixed(2)} s`;
  }

  // Proximity glow as the pointer approaches an active hotspot.
  let px = -1e4, py = -1e4, raf = 0;
  const near = () => {
    raf = 0;
    for (const it of items) {
      if (!it.active) continue;
      const r = it.el.getBoundingClientRect();
      const dx = Math.max(r.left - px, 0, px - r.right);
      const dy = Math.max(r.top - py, 0, py - r.bottom);
      it.el.style.setProperty('--near', Math.max(0, 1 - Math.hypot(dx, dy) / 240).toFixed(2));
    }
  };
  const onMove = (e) => {
    px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(near);
  };
  if (!touch) window.addEventListener('pointermove', onMove, { passive: true });

  const enter = (e) => e.currentTarget.classList.add('is-hover');
  const leave = (e) => e.currentTarget.classList.remove('is-hover');
  items.forEach(({ el }) => {
    if (!touch) {
      el.addEventListener('pointerenter', enter);
      el.addEventListener('pointerleave', leave);
    }
    el.addEventListener('focus', enter);
    el.addEventListener('blur', leave);
  });

  const unsubscribe = controller.subscribe((t) => update(t));
  update(controller.time);
  layout.setFocus(0.5);

  return {
    destroy() {
      unsubscribe();
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
      items.forEach(({ el }) => el.remove());
      debugReadout?.remove();
    },
  };
}
