/**
 * COACHING TEAM — role profiles, not people.
 *
 * No trainer names, biographies or qualifications were supplied, so nothing
 * here describes a real person. Each entry is a coaching role RACK offers,
 * with `name`, `experience` and `credentials` left null. When a coach's real
 * details are confirmed, fill them in: the cards and profile panels show a
 * name, experience and credentials automatically once they are not null, and
 * the "Profile pending" tag disappears.
 *
 * Photography is discipline imagery from the supplied assets, not portraits
 * of the coaches.
 */
export const trainers = [
  {
    id: 'strength-coach',
    name: null,
    role: 'Strength & power coach',
    specialisms: ['Barbell technique', 'Powerlifting', 'Progressive programming'],
    classIds: ['strength', 'core', 'personal'],
    bio: 'Leads the rack room. Builds technique on the big lifts and writes the progressions behind every strength block.',
    experience: null,
    credentials: null,
    image: 'coach-strength',
    alt: 'Athlete crouched between two heavy dumbbells',
  },
  {
    id: 'conditioning-coach',
    name: null,
    role: 'Conditioning coach',
    specialisms: ['Intervals', 'Engine building', 'Cable & rig work'],
    classIds: ['hiit', 'cardio', 'functional', 'group'],
    bio: 'Runs the conditioning room. Designs intervals that are hard for a reason and scaled so everyone finishes.',
    experience: null,
    credentials: null,
    image: 'coach-conditioning',
    alt: 'Athlete pulling a cable rope towards her face',
  },
  {
    id: 'movement-coach',
    name: null,
    role: 'Mobility & recovery coach',
    specialisms: ['Mobility', 'Movement quality', 'Recovery'],
    classIds: ['recovery', 'functional', 'core'],
    bio: 'Keeps members moving well. Assesses range, fixes positions and plans the sessions that make hard training sustainable.',
    experience: null,
    credentials: null,
    image: 'class-recovery',
    alt: 'Athlete sitting on the gym floor between sets',
  },
  {
    id: 'personal-coach',
    name: null,
    role: 'Personal training coach',
    specialisms: ['Assessment', 'Body composition', 'Individual programming'],
    classIds: ['personal', 'strength', 'intro'],
    bio: 'Works one to one. Starts with an assessment, writes your plan and adjusts it every week based on what the numbers say.',
    experience: null,
    credentials: null,
    image: 'class-personal',
    alt: 'Athlete curling a dumbbell in front of a dumbbell rack',
  },
];

export const trainerById = Object.fromEntries(trainers.map((t) => [t.id, t]));
export const trainerName = (t) => t.name || t.role;
