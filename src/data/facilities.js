/**
 * FACILITIES — only what is visible in the supplied fly-through footage
 * (assets/gym.mp4, 80 s). `t` is the second of the film where the drone
 * reaches the zone; the route rail and the facilities captions use it.
 * Features list only equipment that can be seen on screen.
 */
export const facilities = [
  {
    id: 'reception',
    name: 'Reception & lounge',
    t: 0,
    image: 'zone-lounge',
    alt: 'Timber-clad lounge with sofas and plants next to the gym floor',
    summary: 'Check in, warm up your head, meet your coach.',
    features: ['Staffed reception', 'Lounge seating', 'Direct access to the floor'],
  },
  {
    id: 'machines',
    name: 'Machine floor',
    t: 3.6,
    image: 'zone-machines',
    alt: 'Long row of selectorised strength machines under a skylight',
    summary: 'Rows of selectorised and cable machines under natural light.',
    features: ['Selectorised strength machines', 'Cable stations', 'Natural light'],
    classId: 'strength',
  },
  {
    id: 'free-weights',
    name: 'Free weights',
    t: 11,
    image: 'zone-free-weights',
    alt: 'Plate-loaded barbell and benches in front of tall windows',
    summary: 'Benches, barbells and plate-loaded machines by the big windows.',
    features: ['Adjustable benches', 'Plate-loaded machines', 'Barbells and plates'],
    classId: 'personal',
  },
  {
    id: 'main-floor',
    name: 'Main floor',
    t: 23,
    image: 'zone-machines',
    alt: 'Gym floor with machines, plants and a staircase to the mezzanine',
    summary: 'The open floor, with a staircase to the mezzanine.',
    features: ['Strength machines', 'Mezzanine level', 'Open training space'],
  },
  {
    id: 'functional',
    name: 'Functional zone',
    t: 34,
    image: 'zone-functional',
    alt: 'Dark functional zone with a training rig and a marked turf lane',
    summary: 'A blacked-out room built around a rig and a marked sprint lane.',
    features: ['Multi-station training rig', 'Marked turf lane', 'Bands, kettlebells and slam balls'],
    classId: 'functional',
  },
  {
    id: 'racks',
    name: 'Power racks',
    t: 40.5,
    image: 'zone-racks',
    alt: 'Corridor of power racks on rubber flooring with timber platforms',
    summary: 'A dedicated rack room for squats, presses and heavy pulls.',
    features: ['Power racks', 'Lifting platforms', 'Bumper plates and barbells'],
    classId: 'strength',
  },
  {
    id: 'conditioning',
    name: 'Conditioning room',
    t: 50,
    image: 'zone-conditioning',
    alt: 'Dark conditioning room with a rig and a heavy bag',
    summary: 'Low light, high output. Rig, heavy bags and open floor.',
    features: ['Rig with pull-up stations', 'Heavy bag', 'Open floor space'],
    classId: 'hiit',
  },
  {
    id: 'studio',
    name: 'Group studio',
    t: 55.5,
    image: 'zone-studio',
    alt: 'Bright studio with a timber floor, mirrors and racks of steps and mats',
    summary: 'A sprung timber floor, mirrors and kit for every group session.',
    features: ['Timber studio floor', 'Full-length mirrors', 'Steps, mats and light weights'],
    classId: 'group',
  },
  {
    id: 'lounge',
    name: 'Back through the lounge',
    t: 63,
    image: 'zone-lounge',
    alt: 'Lounge with plants, timber benches and sofas',
    summary: 'Recover, refuel and catch your breath before the next set.',
    features: ['Lounge seating', 'Changing and apparel area'],
  },
  {
    id: 'overview',
    name: 'The whole club',
    t: 71.5,
    image: 'zone-machines',
    alt: 'Overview of the gym floor from above',
    summary: 'One building, every way to train.',
    features: [],
  },
];

export const facilityById = Object.fromEntries(facilities.map((f) => [f.id, f]));

/** The zones shown in the facilities gallery (no repeats). */
export const galleryZones = ['machines', 'free-weights', 'functional', 'racks', 'conditioning', 'studio', 'lounge'].map(
  (id) => facilityById[id]
);
