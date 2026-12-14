/**
 * CLASSES & PROGRAMS — draft content for RACK.
 *
 * The categories follow the brief. Durations, levels and descriptions are
 * draft copy for the club to confirm; nothing here is a published timetable.
 * Session times live in data/bookingConfig.js.
 *
 * `zone` points at a facility in data/facilities.js: the part of the club
 * (as seen in the supplied fly-through footage) where the session runs.
 * `filter` drives the program filters in the class showcase.
 */
export const classFilters = [
  { id: 'all', label: 'All sessions' },
  { id: 'strength', label: 'Strength' },
  { id: 'conditioning', label: 'Conditioning' },
  { id: 'movement', label: 'Movement & recovery' },
  { id: 'coaching', label: 'Coached 1:1 & small group' },
];

export const classes = [
  {
    id: 'strength',
    name: 'Strength Training',
    filter: 'strength',
    format: 'Small group',
    duration: 60,
    level: 'All levels',
    focus: ['Compound lifts', 'Progressive overload', 'Technique'],
    summary: 'Build muscle and real-world strength around the squat, hinge, press and pull.',
    description:
      'Structured strength blocks on the racks and platforms. Every session follows a progression, so the weight on the bar goes up for a reason. Coaches cue technique on each working set.',
    image: 'class-strength',
    alt: 'Athlete pressing heavy dumbbells on an incline bench in a dark gym',
    zone: 'racks',
  },
  {
    id: 'hiit',
    name: 'HIIT',
    filter: 'conditioning',
    format: 'Group',
    duration: 45,
    level: 'Intermediate',
    focus: ['Intervals', 'Cardiovascular capacity', 'Work capacity'],
    summary: 'Short, hard intervals that raise your engine and your ceiling.',
    description:
      'High-intensity intervals with planned rest, scaled to the room. Expect sleds, bikes, kettlebells and bodyweight work, with every interval timed and every effort counted.',
    image: 'class-hiit',
    alt: 'Athlete in a cap gripping dumbbells mid-set on a gym floor',
    zone: 'conditioning',
  },
  {
    id: 'functional',
    name: 'Functional Fitness',
    filter: 'conditioning',
    format: 'Group',
    duration: 50,
    level: 'All levels',
    focus: ['Mobility', 'Stability', 'Coordination'],
    summary: 'Movement-based training for the way your body actually works.',
    description:
      'Carries, lunges, cable work and rig-based movement that build stability and coordination. Strength that transfers outside the gym.',
    image: 'class-functional',
    alt: 'Athlete performing a split-stance cable row next to a training rig',
    zone: 'functional',
  },
  {
    id: 'cardio',
    name: 'Cardio Conditioning',
    filter: 'conditioning',
    format: 'Group',
    duration: 40,
    level: 'Beginner friendly',
    focus: ['Endurance', 'Heart health', 'Pacing'],
    summary: 'Steady-state and tempo work that builds an engine you can rely on.',
    description:
      'Rope, kettlebell and machine-based conditioning at controlled intensities. Ideal on recovery days or as the foundation for harder work.',
    image: 'class-cardio',
    alt: 'Kettlebell, hex dumbbells and a jump rope on a training mat',
    zone: 'studio',
  },
  {
    id: 'personal',
    name: 'Personal Training',
    filter: 'coaching',
    format: '1:1',
    duration: 60,
    level: 'Tailored',
    focus: ['Individual goals', 'Assessment', 'Programming'],
    summary: 'One coach, one plan, built around your body and your goals.',
    description:
      'Starts with an assessment of movement, history and goals. Your coach writes the program, runs the sessions and adjusts week by week.',
    image: 'class-personal',
    alt: 'Athlete curling a dumbbell beside a dumbbell rack',
    zone: 'free-weights',
  },
  {
    id: 'group',
    name: 'Group Training',
    filter: 'coaching',
    format: 'Small group',
    duration: 55,
    level: 'All levels',
    focus: ['Coaching', 'Accountability', 'Community'],
    summary: 'Coached sessions with a small crew that expects you to show up.',
    description:
      'A capped group, one coach, one plan for the session. The structure of personal training with the energy of a team.',
    image: 'class-group',
    alt: 'Athlete in a hoodie stepping into a lunge on the gym floor',
    zone: 'studio',
  },
  {
    id: 'core',
    name: 'Core & Conditioning',
    filter: 'strength',
    format: 'Group',
    duration: 30,
    level: 'All levels',
    focus: ['Core stability', 'Bracing', 'Body control'],
    summary: 'Thirty focused minutes on the muscles that hold everything together.',
    description:
      'Anti-rotation, carries, holds and loaded trunk work. A stronger core shows up in every other lift you do.',
    image: 'class-core',
    alt: 'Athlete lifting dumbbells in a dimly lit free-weights area',
    zone: 'functional',
  },
  {
    id: 'recovery',
    name: 'Recovery & Mobility',
    filter: 'movement',
    format: 'Group',
    duration: 45,
    level: 'All levels',
    focus: ['Flexibility', 'Mobility', 'Movement quality'],
    summary: 'Restore range, move better and come back stronger next session.',
    description:
      'Guided mobility flows, breathing and soft-tissue work in the studio. The session that keeps the rest of your training going.',
    image: 'class-recovery',
    alt: 'Athlete sitting on the gym floor resting between sets',
    zone: 'studio',
  },
];

/** Not a class: the first visit for new members and membership enquiries. */
export const introSession = {
  id: 'intro',
  name: 'Intro Session & Tour',
  filter: 'coaching',
  format: '1:1',
  duration: 30,
  level: 'New members',
  focus: ['Club tour', 'Goal setting', 'Membership options'],
  summary: 'Walk the floor with a coach, talk goals and find the right membership.',
  image: 'mood-floor',
  alt: 'Dark gym floor lined with dumbbell racks',
};

export const bookable = [...classes, introSession];
export const classById = Object.fromEntries(bookable.map((c) => [c.id, c]));
