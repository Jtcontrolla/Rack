import { gsap, SplitText, EASE, prefersReducedMotion } from './gsapConfig.js';

/**
 * Loader: the bar is loaded plate by plate as the film downloads (real
 * progress). On exit the wordmark lifts and the curtain wipes upward.
 */
export function createLoader(el) {
  const pct = el.querySelector('.loader__pct');
  const word = el.querySelector('.loader__word');
  const plates = [...el.querySelectorAll('.loader__plates--l rect')].map((l, i) => [l, el.querySelectorAll('.loader__plates--r rect')[i]]);
  const reduced = prefersReducedMotion();

  gsap.set(plates.flat(), { autoAlpha: 0 });
  gsap.set(plates.map((p) => p[0]), { x: -18 });
  gsap.set(plates.map((p) => p[1]), { x: 18 });
  gsap.fromTo(el.querySelector('.loader__mark'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: reduced ? 0 : 1 });

  let shown = -1;
  let loaded = 0;
  return {
    progress(p) {
      const v = Math.round(p * 100);
      if (v === shown) return;
      shown = v;
      pct.textContent = `${v}%`;
      const n = Math.min(plates.length, Math.floor(p * plates.length + 0.001));
      while (loaded < n) {
        gsap.to(plates[loaded], { autoAlpha: 1, x: 0, duration: reduced ? 0 : 0.5, ease: 'back.out(1.6)' });
        loaded++;
      }
    },
    exit() {
      this.progress(1);
      const d = reduced ? 0.01 : 1;
      return gsap
        .timeline({ delay: reduced ? 0 : 0.35 })
        .to(el.querySelector('.loader__text'), { autoAlpha: 0, duration: 0.3 * d, ease: EASE.in })
        .to(el.querySelector('.loader__bar'), { y: -14, duration: 0.35 * d, ease: 'power2.out' }, '<')
        .to(el.querySelector('.loader__bar'), { y: 0, duration: 0.3 * d, ease: 'power2.in' })
        .to(word, { letterSpacing: '0.5em', autoAlpha: 0, duration: 0.6 * d, ease: EASE.in }, '-=0.1')
        .to(el.querySelector('.loader__bar'), { autoAlpha: 0, scaleX: 1.15, duration: 0.5 * d, ease: EASE.in }, '<')
        .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 1.1 * d, ease: EASE.inOut }, '-=0.2')
        .set(el, { display: 'none' });
    },
  };
}

/** Hero: film fades up, headline rises character by character, then CTAs. */
export function heroIntro(hero, video) {
  const title = hero.querySelector('.hero__title');
  const reduced = prefersReducedMotion();
  const split = reduced ? null : SplitText.create(title, { type: 'words,chars', charsClass: 'char', wordsClass: 'word', mask: 'words', aria: 'auto' });

  const tl = gsap.timeline({ defaults: { ease: EASE.out } });
  tl.fromTo(video, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: reduced ? 0.01 : 2.4, ease: 'power2.out' }, 0);
  tl.fromTo('.nav', { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 1 }, 0.6);
  if (split) {
    tl.fromTo(split.chars, { yPercent: 115, rotate: 6 }, { yPercent: 0, rotate: 0, stagger: 0.035, duration: 1.2 }, 0.45);
  }
  tl.fromTo(hero.querySelectorAll('.hero__lead > *'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1 }, 1.05);
  tl.fromTo(hero.querySelectorAll('.hero__ctas > *'), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.1, duration: 1 }, 1.25);
  tl.fromTo(hero.querySelector('.hero__note'), { autoAlpha: 0, x: 30, filter: 'blur(8px)' }, { autoAlpha: 1, x: 0, filter: 'blur(0px)', duration: 1.1 }, 1.6);
  tl.fromTo(['.rail', '.hero__scroll'], { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 1.8);
  if (reduced) tl.progress(1);
  return tl;
}
