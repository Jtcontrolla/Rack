# RACK — Built for More

Immersive website for RACK, a performance fitness club. Vanilla JS + Vite + GSAP (ScrollTrigger, ScrollTo, SplitText). No Three.js, no framework.

```powershell
npm install
npm run dev      # http://localhost:5174 (port set in .claude/launch.json)
npm run build    # static output in dist/
```

## How the film works

One `<video>` (`public/media/rack-gym-*.mp4`, encoded from `assets/gym.mp4`) sits fixed behind every section.

- `VideoController` fetches the file once into memory (a blob URL) with real progress for the loader. Every seek is then served locally. A new `currentTime` is written only after the previous seek lands, driven by requestAnimationFrame. If the fetch is slow or fails, it falls back to streaming; if the video can't load at all, the poster stays as a still background.
- `VideoExperience.initVideoScroll` maps scroll onto film time. Every element with `data-video="t0,t1"` owns that slice of the film, so text and footage stay choreographed whatever the section height. Scrubbing, reversing and pausing all come from one ScrollTrigger (`scrub: 0.6`).
- Narrow screens and touch devices get the 960px encode. Reduced motion shows one still frame per section.

Re-encoding (short GOP, no B-frames, no audio: this is what makes scrubbing smooth):

```powershell
ffmpeg -i assets/gym.mp4 -an -vf "scale=1600:900" -c:v libx264 -crf 27 -g 8 -keyint_min 8 -bf 0 -sc_threshold 0 -pix_fmt yuv420p -movflags +faststart public/media/rack-gym-1600.mp4
```

The film and all photography keep their natural colour (no grade, no CSS greyscale). The original stays untouched in `assets/`.

## Hotspots

`src/data/hotspots.js`. Each hotspot is hand-keyframed against the footage as `[time, left%, top%, right%, bottom%]` and interpolated between keyframes. Open the site with `?debug` to see the boxes and the live film time. Hover (or tap once on touch) reveals the tag; click (or a second tap) opens the related class or facility.

## Content: what is real and what is a placeholder

Nothing on the site states something that wasn't supplied.

| Data | File | Status |
| --- | --- | --- |
| Facilities | `src/data/facilities.js` | Only zones and equipment visible in the footage |
| Classes | `src/data/classes.js` | Categories from the brief. Durations, levels and copy are drafts to confirm |
| Timetable | `src/data/bookingConfig.js` | **Sample**. Replace `schedule` with the real timetable |
| Coaches | `src/data/trainers.js` | Coaching *roles*, with `name`, `experience` and `credentials` set to null. Shown as "Profile pending" until filled in |
| Prices | `src/data/memberships.js` | `price: null` shows "Rate on request" |
| Contact, social | `src/data/site.js` | All null. The footer only shows lines that are set |

Photography: class and coach images come from `assets/` (cropped to remove a letterbox and a watermark, converted to WebP). Facility images are stills from the club footage. Coach cards use discipline imagery, not portraits, and the profile panel says so.

## Booking integration

UI: `src/components/booking/BookingFlow.js` (session → date & time → details → review). All logic: `src/components/booking/bookingService.js`.

- **Demo mode (current):** `bookingConfig.endpoint` is `null`. Requests are stored in `localStorage` (`rack.bookingRequests.v1`), and the confirmation screen states that nobody has been notified.
- **Live:** set `endpoint` to a URL that accepts `POST` JSON:

  ```json
  { "classId": "strength", "trainerId": null, "date": "2026-12-15", "time": "07:00",
    "name": "…", "email": "…", "phone": "…", "notes": "…", "plan": null,
    "reference": "RK-XXXXXX", "createdAt": "ISO-8601" }
  ```

  Respond with `2xx` and optionally `{ "reference": "…" }`. The UI then shows "Request sent, pending confirmation". It never shows a booking as confirmed. Email notifications and an admin view belong behind that endpoint.
- Built in: required-field, email and phone validation; past dates and slots within `leadMinutes` blocked; closed dates; per-slot capacity (in demo mode, counted from this device); double-submit protection; the same email and slot returns the original reference.
- For real availability, replace the body of `sessionsOn()` with data from your backend.

## QA notes

- `?debug` shows hotspot boxes and the film time.
- `?fine` forces the mouse experience (custom cursor, scrubbed horizontal class track) in emulators that report a touch pointer.
- `window.__rack` exposes the controller, scroll mapping, gsap and ScrollTrigger in development.
