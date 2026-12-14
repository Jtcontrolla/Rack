import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText);

/** One motion language for the whole site. */
export const EASE = {
  out: 'expo.out', // arrivals
  inOut: 'power3.inOut', // transitions between states
  in: 'power2.in', // departures
};
export const DUR = { fast: 0.35, base: 0.7, slow: 1.2 };

gsap.defaults({ ease: EASE.out, duration: DUR.base });
ScrollTrigger.config({ ignoreMobileResize: true });

const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
export const prefersReducedMotion = () => rm.matches;
// ?fine in the URL forces the mouse experience (QA in emulated/touch-reporting browsers).
const forceFine = new URLSearchParams(location.search).has('fine');
export const isTouch = () => !forceFine && window.matchMedia('(hover: none), (pointer: coarse)').matches;

export { gsap, ScrollTrigger, SplitText };
