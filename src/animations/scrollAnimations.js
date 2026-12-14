import { gsap, ScrollTrigger, SplitText, EASE, isTouch, prefersReducedMotion } from './gsapConfig.js';

/**
 * Section choreography over the film. Entrances animate children; exits
 * animate the parent block, so the two never fight over the same property.
 *
 * - [data-dim]       how dark the film overlay is while a section is on stage
 * - [data-split]     headline reveals word by word from a mask
 * - .tenet           philosophy lines fill from outline to solid as you scroll
 * - [data-depth]     parallax relative to the film
 * - [data-count]     counters
 * - [data-exit]      blocks that lift away as they leave the top
 */
export function initScrollAnimations({ root, dimmer }) {
  const reduced = prefersReducedMotion();
  const touch = isTouch();
  const splits = [];

  const ctx = gsap.context(() => {
    // Film dimming per section
    root.querySelectorAll('[data-dim]').forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec,
        start: 'top 55%',
        end: 'bottom 55%',
        onToggle: (self) => {
          if (self.isActive) gsap.to(dimmer, { opacity: Number(sec.dataset.dim), duration: 1.2, ease: EASE.inOut, overwrite: true });
        },
      });
    });

    if (reduced) return;

    // Hero leaves as the film begins
    const hero = root.querySelector('.hero');
    gsap.to(hero.querySelectorAll('.hero__inner > *, .hero__note'), {
      autoAlpha: 0, y: -100, stagger: 0.04, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 30%', scrub: true },
    });
    gsap.to(hero.querySelector('.hero__title'), {
      scale: 1.05, transformOrigin: 'left bottom', ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    });

    // Headlines
    root.querySelectorAll('[data-split]').forEach((h) => {
      const split = SplitText.create(h, { type: 'words', wordsClass: 'word', mask: 'words', aria: 'auto' });
      splits.push(split);
      gsap.fromTo(split.words, { yPercent: 110 }, {
        yPercent: 0, stagger: 0.06, duration: 1.1, ease: EASE.out,
        scrollTrigger: { trigger: h, start: 'top 85%', toggleActions: 'play none none reverse' },
      });
    });

    // Philosophy tenets: slide in from alternating sides and fill solid
    root.querySelectorAll('.tenet').forEach((t, i) => {
      gsap.fromTo(t, { xPercent: i % 2 ? 12 : -12, autoAlpha: 0.15 }, {
        xPercent: 0, autoAlpha: 1, ease: 'none',
        scrollTrigger: { trigger: t, start: 'top 95%', end: 'top 55%', scrub: true },
      });
      gsap.fromTo(t, { '--fill': '0%' }, {
        '--fill': '100%', ease: 'none',
        scrollTrigger: { trigger: t, start: 'top 70%', end: 'top 35%', scrub: true },
      });
    });

    // Glass panels: arrive out of a blur
    root.querySelectorAll('.about__panel, .training__copy, .coaching__copy, .membership__head p, .booking__intro p, .booking__panel').forEach((p) => {
      gsap.fromTo(p, { autoAlpha: 0, y: 60, filter: 'blur(12px)' }, {
        autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 1.2, ease: EASE.out, clearProps: 'filter',
        scrollTrigger: { trigger: p, start: 'top 88%', toggleActions: 'play none none reverse' },
      });
    });

    // Exits
    root.querySelectorAll('[data-exit]').forEach((b) => {
      gsap.to(b, {
        autoAlpha: 0, y: -60, ease: 'none',
        scrollTrigger: { trigger: b, start: 'bottom 30%', end: 'bottom -5%', scrub: true },
      });
    });

    // Parallax
    root.querySelectorAll('[data-depth]').forEach((el) => {
      const d = Number(el.dataset.depth) * (touch ? 0.4 : 1);
      gsap.fromTo(el, { yPercent: 25 * d }, {
        yPercent: -25 * d, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    // Cards: coaches and plans rise with a slight 3D tilt, in batches
    const batchIn = (sel, from) => {
      const els = root.querySelectorAll(sel);
      if (!els.length) return;
      gsap.set(els, { autoAlpha: 0, ...from });
      ScrollTrigger.batch(els, {
        start: 'top 90%',
        // Only cards that start clipped get a clip-path; the rest stay unclipped.
        onEnter: (b) => gsap.to(b, {
          autoAlpha: 1, y: 0, rotateX: 0, ...(from.clipPath ? { clipPath: 'inset(0% 0% 0% 0%)' } : {}),
          stagger: 0.1, duration: 1.1, ease: EASE.out, overwrite: true,
        }),
        onLeaveBack: (b) => gsap.to(b, { autoAlpha: 0, ...from, stagger: 0.04, duration: 0.5, ease: EASE.in, overwrite: true }),
      });
    };
    batchIn('.coach', { y: 80, rotateX: 14 });
    batchIn('.plan', { y: 70, rotateX: 10 });
    batchIn('.gallery__item', { y: 40, clipPath: 'inset(12% 0% 12% 0%)' });

    // Class cards: arrive as the showcase comes into view
    const showcase = root.querySelector('.showcase');
    if (showcase) {
      gsap.fromTo(showcase.querySelectorAll('.class-card'), { autoAlpha: 0, x: 120, rotateY: -14 }, {
        autoAlpha: 1, x: 0, rotateY: 0, stagger: 0.07, duration: 1.1, ease: EASE.out,
        scrollTrigger: { trigger: showcase, start: 'top 70%', toggleActions: 'play none none reverse' },
      });
    }

    // Zone card glides in as the facilities tour starts
    const zone = root.querySelector('.zone-card');
    if (zone) {
      gsap.fromTo(zone, { autoAlpha: 0, x: -60, filter: 'blur(10px)' }, {
        autoAlpha: 1, x: 0, filter: 'blur(0px)', duration: 1.1, clearProps: 'filter',
        scrollTrigger: { trigger: '.facilities__tour', start: 'top 60%', toggleActions: 'play none none reverse' },
      });
    }

    // Finale: the line grows into place
    const fin = root.querySelector('.finale__title');
    if (fin) {
      gsap.fromTo(fin, { scale: 0.82, autoAlpha: 0.2, letterSpacing: '0.08em' }, {
        scale: 1, autoAlpha: 1, letterSpacing: '0em', ease: 'none',
        scrollTrigger: { trigger: fin, start: 'top 95%', end: 'top 45%', scrub: true },
      });
    }
  }, root);

  // Counters (run in reduced motion too, instantly)
  const counters = [...root.querySelectorAll('[data-count]')].map((el) => {
    const to = Number(el.dataset.count);
    const obj = { v: 0 };
    return ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => gsap.to(obj, { v: to, duration: reduced ? 0 : 1.6, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(obj.v); } }),
    });
  });

  return {
    destroy() {
      counters.forEach((t) => t.kill());
      splits.forEach((s) => s.revert());
      ctx.revert();
    },
  };
}
