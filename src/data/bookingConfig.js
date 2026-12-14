/**
 * BOOKING CONFIGURATION
 *
 * ⚠ SAMPLE TIMETABLE. The club's real timetable was not supplied. The weekly
 * pattern below exists so the booking flow can be used and tested end to end.
 * Replace `schedule` with the real sessions before launch.
 *
 * Days: 0 = Sunday … 6 = Saturday. Times are local, 24 h.
 */
export const bookingConfig = {
  /**
   * Where booking requests go. When null, requests are kept in this browser's
   * localStorage only (demo mode), and the confirmation screen says so.
   * Set to an HTTPS endpoint that accepts JSON (see README, "Booking
   * integration"), e.g. '/api/booking-requests'.
   */
  endpoint: null,

  /** How far ahead visitors can request a session. */
  windowDays: 21,
  /** Minimum notice before a session starts. */
  leadMinutes: 120,
  /** Places per session; a slot with this many requests becomes unavailable. */
  defaultCapacity: 12,
  /** Dates the club is closed (YYYY-MM-DD). */
  closedDates: ['2026-12-25', '2026-12-26', '2027-01-01'],

  schedule: {
    strength: { days: [1, 3, 5], times: ['07:00', '12:15', '18:30'], capacity: 8 },
    hiit: { days: [1, 2, 4], times: ['06:30', '19:30'] },
    functional: { days: [2, 4, 6], times: ['08:00', '18:00'] },
    cardio: { days: [1, 3, 6], times: ['09:30', '17:30'] },
    personal: { days: [1, 2, 3, 4, 5, 6], times: ['07:00', '09:00', '11:00', '14:00', '16:00', '18:00'], capacity: 1 },
    group: { days: [2, 4], times: ['12:00', '18:45'], capacity: 10 },
    core: { days: [1, 3, 5], times: ['13:00', '17:45'] },
    recovery: { days: [0, 3, 6], times: ['10:00', '19:00'] },
    intro: { days: [1, 2, 3, 4, 5, 6], times: ['10:00', '15:00', '17:00'], capacity: 2 },
  },
};
