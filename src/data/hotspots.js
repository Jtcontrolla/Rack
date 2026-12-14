/**
 * VIDEO HOTSPOTS — hand-measured against the supplied fly-through
 * (assets/gym.mp4, 80 s, 2560×1440).
 *
 * How these were made: frames were extracted every 0.5 s with a 10 % grid
 * drawn over them and each target's bounding box was read off the grid.
 * The browser does not recognise equipment: each box follows its target by
 * linear interpolation between these hand-placed keyframes.
 *
 * Keyframe format:  [time (s), left %, top %, right %, bottom %]
 *   Percentages are of the full video frame. The hotspot layer shares the
 *   video's object-fit: cover geometry, so they land on the same pixels at
 *   any screen size.
 *
 * To adjust: open the site with ?debug in the URL (shows the boxes and the
 * current film time), scrub to the moment, edit the numbers.
 *
 * `target` decides what a click opens: a facility or a class panel.
 */
export const hotspots = [
  {
    id: 'machine-floor',
    label: 'Machine floor',
    caption: 'Selectorised strength',
    target: { type: 'facility', id: 'machines' },
    cta: 'See the zone',
    keyframes: [
      [6.3, 19, 28, 41, 76],
      [6.7, 24, 30, 44, 78],
      [7.1, 30, 33, 47, 80],
    ],
  },
  {
    id: 'free-weights',
    label: 'Free weights',
    caption: 'Plate-loaded & barbells',
    target: { type: 'facility', id: 'free-weights' },
    cta: 'See the zone',
    keyframes: [
      [12.6, 35, 64, 49, 88],
      [13.0, 49, 44, 61, 66],
      [13.5, 48.5, 45, 61.5, 69],
      [14.0, 43, 48, 57, 74],
      [14.5, 42.5, 49, 57.5, 77],
      [15.0, 41, 55, 59, 85],
      [15.5, 46, 60, 66, 92],
    ],
  },
  {
    id: 'rig',
    label: 'Training rig',
    caption: 'Functional fitness',
    target: { type: 'class', id: 'functional' },
    cta: 'View class',
    keyframes: [
      [35.4, 30, 28, 70, 65],
      [36.0, 40, 28, 76, 72],
      [36.5, 42, 14, 86, 84],
      [36.7, 44, 10, 90, 88],
    ],
  },
  {
    id: 'power-rack',
    label: 'Power rack',
    caption: 'Strength training',
    target: { type: 'class', id: 'strength' },
    cta: 'View class',
    keyframes: [
      [43.4, 40, 8, 68, 95],
      [44.0, 47, 18, 68, 86],
      [44.5, 51, 6, 76, 88],
      [44.75, 53, 4, 80, 90],
    ],
  },
  {
    id: 'platform',
    label: 'Lifting platform',
    caption: 'Bumpers & barbell',
    target: { type: 'facility', id: 'racks' },
    cta: 'See the zone',
    keyframes: [
      [45.4, 28, 52, 64, 78],
      [46.0, 36, 50, 88, 76],
      [46.5, 38, 52, 95, 82],
    ],
  },
  {
    id: 'conditioning-rig',
    label: 'Conditioning room',
    caption: 'HIIT & intervals',
    target: { type: 'class', id: 'hiit' },
    cta: 'View class',
    keyframes: [
      [53.3, 36, 24, 56, 62],
      [54.0, 32, 16, 55, 68],
      [54.5, 24, 15, 45, 70],
      [54.8, 18, 14, 40, 72],
    ],
  },
  {
    id: 'studio-kit',
    label: 'Group studio',
    caption: 'Steps, mats & weights',
    target: { type: 'class', id: 'group' },
    cta: 'View class',
    keyframes: [
      [57.4, 30, 40, 70, 62],
      [58.0, 29, 40, 67, 62],
      [58.5, 29, 39, 69, 60],
      [59.5, 39, 34, 63, 62],
      [60.0, 53, 38, 74, 67],
      [60.5, 51, 35, 86, 69],
      [61.0, 57, 35, 99, 76],
    ],
  },
];

/** Interpolated box for time t, or null when the hotspot is not on screen. */
export function boxAt(hotspot, t) {
  const k = hotspot.keyframes;
  if (t < k[0][0] || t > k[k.length - 1][0]) return null;
  let i = 0;
  while (i < k.length - 2 && t > k[i + 1][0]) i++;
  const a = k[i];
  const b = k[i + 1] || a;
  const span = b[0] - a[0] || 1;
  const p = Math.min(1, Math.max(0, (t - a[0]) / span));
  const l = a[1] + (b[1] - a[1]) * p;
  const tp = a[2] + (b[2] - a[2]) * p;
  const r = a[3] + (b[3] - a[3]) * p;
  const bt = a[4] + (b[4] - a[4]) * p;
  return { x: l, y: tp, w: r - l, h: bt - tp, cx: (l + r) / 2, cy: (tp + bt) / 2 };
}
