import { gsap, EASE, prefersReducedMotion } from '../../animations/gsapConfig.js';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * One accessible glass dialog used for vehicle panels and the enquiry form.
 * - role="dialog", aria-modal, labelled by the content's heading
 * - focus is trapped inside and returned to the opener on close
 * - Escape and the backdrop close it
 * - page scroll is locked without moving it, so the film frame and scroll
 *   position are exactly where the visitor left them
 */
export class GlassModal {
  constructor({ onOpen, onClose } = {}) {
    this.onOpenCb = onOpen;
    this.onCloseCb = onClose;
    this.isOpen = false;
    this.opener = null;

    this.el = document.createElement('div');
    this.el.className = 'modal';
    this.el.hidden = true;
    this.el.innerHTML = `
      <div class="modal__backdrop" data-close></div>
      <div class="modal__panel glass glass--strong" role="dialog" aria-modal="true" tabindex="-1">
        <button type="button" class="modal__close" data-close data-cursor="button" aria-label="Close">
          <span></span><span></span>
        </button>
        <div class="modal__body"></div>
      </div>`;
    document.body.appendChild(this.el);
    this.panel = this.el.querySelector('.modal__panel');
    this.body = this.el.querySelector('.modal__body');

    this.onKey = this.onKey.bind(this);
    this.el.addEventListener('click', (e) => {
      if (e.target.closest('[data-close]')) this.close();
    });
  }

  /** content: Element. variant: 'side' | 'center'. */
  open(content, { variant = 'side', opener = document.activeElement } = {}) {
    const swapping = this.isOpen;
    this.body.replaceChildren(content);
    this.panel.dataset.variant = variant;
    const heading = content.querySelector('h2, h3');
    if (heading) {
      heading.id ||= `modal-title-${Math.random().toString(36).slice(2, 7)}`;
      this.panel.setAttribute('aria-labelledby', heading.id);
    }
    this.body.scrollTop = 0;
    if (swapping) {
      gsap.fromTo(this.body, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5 });
      this.focusFirst();
      return;
    }
    this.opener = opener;
    this.isOpen = true;
    this.el.hidden = false;
    document.documentElement.classList.add('is-locked');
    document.addEventListener('keydown', this.onKey);
    this.onOpenCb?.();

    const fromX = variant === 'side' && window.innerWidth > 820 ? 60 : 0;
    const fromY = fromX ? 0 : 40;
    const d = prefersReducedMotion() ? 0.01 : 0.8;
    gsap.killTweensOf([this.el, this.panel]);
    gsap.fromTo(this.el.querySelector('.modal__backdrop'), { autoAlpha: 0 }, { autoAlpha: 1, duration: d * 0.6 });
    gsap.fromTo(
      this.panel,
      { autoAlpha: 0, x: fromX, y: fromY, rotateY: fromX ? -6 : 0 },
      { autoAlpha: 1, x: 0, y: 0, rotateY: 0, duration: d, ease: EASE.out }
    );
    gsap.fromTo(
      this.body.querySelectorAll('[data-stagger]'),
      { autoAlpha: 0, y: 18 },
      { autoAlpha: 1, y: 0, stagger: 0.05, delay: d * 0.25, duration: d * 0.8 }
    );
    this.focusFirst();
  }

  focusFirst() {
    requestAnimationFrame(() => this.panel.focus({ preventScroll: true }));
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    document.removeEventListener('keydown', this.onKey);
    const d = prefersReducedMotion() ? 0.01 : 0.45;
    gsap.to(this.el.querySelector('.modal__backdrop'), { autoAlpha: 0, duration: d });
    gsap.to(this.panel, {
      autoAlpha: 0,
      x: this.panel.dataset.variant === 'side' && window.innerWidth > 820 ? 40 : 0,
      y: this.panel.dataset.variant === 'side' && window.innerWidth > 820 ? 0 : 30,
      duration: d,
      ease: EASE.in,
      onComplete: () => {
        this.el.hidden = true;
        this.body.replaceChildren();
        document.documentElement.classList.remove('is-locked');
        this.onCloseCb?.();
        if (this.opener?.isConnected) this.opener.focus({ preventScroll: true });
      },
    });
  }

  onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); this.close(); return; }
    if (e.key !== 'Tab') return;
    const nodes = [...this.panel.querySelectorAll(FOCUSABLE)].filter((n) => n.offsetParent !== null);
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === this.panel)) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }
}
