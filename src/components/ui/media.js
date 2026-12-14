/** Responsive <img> markup for the generated WebP sets in /public/images. */
const SETS = {
  zone: [640, 1280],
  default: [560, 1000],
};

export function img(name, alt, { sizes = '(max-width: 820px) 80vw, 30vw', eager = false, cls = '' } = {}) {
  const [s, l] = name.startsWith('zone-') ? SETS.zone : SETS.default;
  return `<img class="${cls}" src="/images/${name}-${l}.webp"
    srcset="/images/${name}-${s}.webp ${s}w, /images/${name}-${l}.webp ${l}w"
    sizes="${sizes}" alt="${alt.replace(/"/g, '&quot;')}" ${eager ? '' : 'loading="lazy"'} decoding="async">`;
}

export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
