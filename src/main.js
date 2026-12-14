import './styles/main.css';
import { gsap, ScrollTrigger } from './animations/gsapConfig.js';
import { VideoController } from './components/experience/VideoController.js';
import { initVideoScroll, createCoverLayout } from './components/experience/VideoExperience.js';
import { initVideoHotspots } from './components/experience/VideoHotspots.js';
import { initScrollProgress } from './components/experience/ScrollProgress.js';
import { initCustomCursor } from './components/cursor/CustomCursor.js';
import { initNavigation, scrollToSection } from './components/navigation/Navigation.js';
import { GlassModal } from './components/ui/GlassModal.js';
import { createClassPanel, createFacilityPanel, createCoachPanel } from './components/ui/Panels.js';
import { createBookingFlow } from './components/booking/BookingFlow.js';
import { initClassesSection } from './components/sections/ClassesSection.js';
import { initFacilitiesSection } from './components/sections/FacilitiesSection.js';
import { initTrainersSection, initMembershipSection, initFooter } from './components/sections/CoachesAndPlans.js';
import { initScrollAnimations } from './animations/scrollAnimations.js';
import { createLoader, heroIntro } from './animations/textAnimations.js';
import { classById } from './data/classes.js';
import { facilities, facilityById } from './data/facilities.js';
import { trainerById } from './data/trainers.js';
import { hotspots } from './data/hotspots.js';

const $ = (s) => document.querySelector(s);

// The film is tied to scroll position: always start at the entrance.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

const video = $('.film__video');
const controller = new VideoController(video, {
  sources: { large: '/media/rack-gym-1600.mp4', small: '/media/rack-gym-960.mp4' },
  fetchTimeout: 25000,
});

// ---------------------------------------------------------------- panels
const modal = new GlassModal({
  onOpen: () => controller.freeze(), // the frame stays exactly where it was
  onClose: () => controller.unfreeze(),
});

function openBooking(opts = {}, opener) {
  modal.open(createBookingFlow(opts), { variant: 'side', opener });
}

function openClass(id, opener) {
  const c = classById[id];
  if (!c) return;
  modal.open(createClassPanel(c, { onBook: (o) => openBooking(o), onFacility: (z) => openFacility(z) }), { variant: 'side', opener });
}

function openFacility(id, opener) {
  const f = facilityById[id];
  if (!f) return;
  modal.open(createFacilityPanel(f, { onClass: (c) => openClass(c), onBook: (o) => openBooking(o) }), { variant: 'side', opener });
}

function openCoach(id, opener) {
  const t = trainerById[id];
  if (!t) return;
  modal.open(createCoachPanel(t, { onBook: (o) => openBooking(o), onClass: (c) => openClass(c) }), { variant: 'side', opener });
}

// Every "Book" control on the page: data-book="<classId>" data-plan="<planId>"
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-book]');
  if (b) {
    if (b.closest('.menu')) nav.close();
    openBooking({ classId: b.dataset.book || undefined, plan: b.dataset.plan }, b);
    return;
  }
  if (e.target.closest('[data-to-top]')) scrollToSection('top');
});

// ---------------------------------------------------------------- static UI (works before the film loads)
const cursor = initCustomCursor();
const nav = initNavigation({ nav: $('.nav'), menu: $('#menu') });
initClassesSection({ root: $('.showcase'), onOpen: openClass });
const facilitiesUI = initFacilitiesSection({ root: $('#facilities'), onOpen: openFacility });
initTrainersSection({ list: $('.coaches'), onOpen: openCoach });
initMembershipSection({ list: $('.plans') });
initFooter({ classesList: $('.footer__classes'), contact: $('.footer__contact'), year: $('.footer__year'), onClass: openClass });
$('[data-booking-inline]').appendChild(createBookingFlow());
gsap.set(['.nav', '.rail', '.hero__scroll'], { autoAlpha: 0 });

// ---------------------------------------------------------------- boot
async function boot() {
  const loader = createLoader($('.loader'));
  const minimum = new Promise((r) => setTimeout(r, 1600));

  try {
    await controller.load((p) => loader.progress(p));
  } catch (err) {
    // Film unavailable: the poster stays as a still background, everything else works.
    console.warn('Club film could not be loaded:', err);
    document.documentElement.classList.add('no-film');
  }
  await minimum;

  const stage = $('.hotspots__stage');
  const layout = createCoverLayout({ video, stage, aspect: video.videoWidth / video.videoHeight || 16 / 9 });
  const scroll = initVideoScroll({ controller, root: $('.experience') });
  initVideoHotspots({ stage, controller, layout, hotspots, onOpen: (target, el) => (target.type === 'class' ? openClass(target.id, el) : openFacility(target.id, el)) });
  initScrollProgress({ el: $('.rail'), controller, stops: facilities, scrollForTime: scroll.scrollForTime });
  facilitiesUI.attach(controller);
  initScrollAnimations({ root: document.body, dimmer: $('.film__dim') });
  // The route rail belongs to the film; it steps aside over the footer.
  ScrollTrigger.create({
    trigger: '.footer',
    start: 'top 85%',
    onToggle: (self) => gsap.to('.rail', { autoAlpha: self.isActive ? 0 : 1, duration: 0.4, overwrite: true }),
  });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });

  // Debug handle (console / QA). Set before the exit animation so it's available immediately.
  window.__rack = { controller, scroll, cursor, gsap, ScrollTrigger };

  await loader.exit();
  heroIntro($('.hero'), video);

  if (location.hash.length > 1) setTimeout(() => scrollToSection(location.hash.slice(1)), 600);
}

boot();
