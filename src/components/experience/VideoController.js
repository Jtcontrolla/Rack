/**
 * VideoController — owns the single <video> element and keeps its frame in
 * step with a target time set by scroll.
 *
 * - The source is fetched once, with progress, and played from an in-memory
 *   blob so every seek is served locally (no network round-trips while
 *   scrubbing). If that is slow or fails, it falls back to streaming the file
 *   directly with preload="auto".
 * - Seeks are rate-limited by the browser itself: a new currentTime is only
 *   written after the previous seek has finished (`seeked`), driven by
 *   requestAnimationFrame. Rapid scroll events therefore never pile up seeks.
 * - Listeners receive the *displayed* time (after each seek lands), which is
 *   what hotspots must follow so they stay glued to the frame on screen.
 */
export class VideoController {
  constructor(video, { sources, fetchTimeout = 9000 } = {}) {
    this.video = video;
    this.sources = sources;
    this.fetchTimeout = fetchTimeout;
    this.duration = 0;
    this.target = 0;
    this.frozen = false;
    this.ready = false;
    this.listeners = new Set();
    this.raf = 0;
    this.seekStart = 0;
    this.seekSamples = [];
    this.slowSeeking = false;
    this.objectUrl = null;

    this.tick = this.tick.bind(this);
    this.onSeeked = this.onSeeked.bind(this);
    this.onSeeking = () => { this.seekStart = performance.now(); };

    video.muted = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.addEventListener('seeking', this.onSeeking);
    video.addEventListener('seeked', this.onSeeked);
  }

  /** Narrow or touch-first screens get the lighter encode. */
  pickSource() {
    const small = window.matchMedia('(max-width: 820px), (pointer: coarse)').matches;
    return small ? this.sources.small : this.sources.large;
  }

  /**
   * Loads the video. Resolves once metadata and the first frame are available.
   * onProgress receives 0..1 (download progress when measurable).
   */
  async load(onProgress = () => {}) {
    const url = this.pickSource();
    let src = url;
    try {
      src = await this.fetchAsBlob(url, onProgress);
    } catch {
      // Streaming fallback: the browser fetches ranges as it needs them.
      this.video.preload = 'auto';
      onProgress(1);
    }
    this.video.src = src;
    await this.waitFor('loadedmetadata');
    this.duration = this.video.duration || 0;
    if (this.video.readyState < 2) await this.waitFor('loadeddata');
    this.ready = true;
    this.emit();
    return this;
  }

  async fetchAsBlob(url, onProgress) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), this.fetchTimeout);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok || !res.body) throw new Error('fetch failed');
      const total = Number(res.headers.get('content-length')) || 0;
      const reader = res.body.getReader();
      const chunks = [];
      let received = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.length;
        if (total) onProgress(received / total);
      }
      onProgress(1);
      const blob = new Blob(chunks, { type: 'video/mp4' });
      this.objectUrl = URL.createObjectURL(blob);
      return this.objectUrl;
    } finally {
      clearTimeout(timer);
    }
  }

  waitFor(event) {
    return new Promise((resolve, reject) => {
      const ok = () => { cleanup(); resolve(); };
      const fail = () => { cleanup(); reject(new Error('video error')); };
      const cleanup = () => {
        this.video.removeEventListener(event, ok);
        this.video.removeEventListener('error', fail);
      };
      this.video.addEventListener(event, ok, { once: true });
      this.video.addEventListener('error', fail, { once: true });
    });
  }

  /** Set the time the video should show. Cheap to call on every scroll update. */
  setTarget(t) {
    if (!this.duration) { this.target = Math.max(0, t); return; }
    this.target = Math.min(Math.max(0, t), this.duration - 0.05);
    if (!this.raf && !this.frozen) this.raf = requestAnimationFrame(this.tick);
  }

  tick() {
    this.raf = 0;
    if (this.frozen || !this.ready) return;
    const v = this.video;
    const diff = Math.abs(v.currentTime - this.target);
    if (diff < 0.02) return; // settled — stop the loop until the next setTarget
    if (!v.seeking) v.currentTime = this.target;
    this.raf = requestAnimationFrame(this.tick);
  }

  onSeeked() {
    const dt = performance.now() - this.seekStart;
    this.seekSamples.push(dt);
    if (this.seekSamples.length > 20) this.seekSamples.shift();
    if (this.seekSamples.length === 20) {
      const avg = this.seekSamples.reduce((a, b) => a + b, 0) / 20;
      const slow = avg > 220;
      if (slow !== this.slowSeeking) {
        this.slowSeeking = slow;
        document.documentElement.classList.toggle('is-slow-seek', slow);
      }
    }
    this.emit();
  }

  get time() {
    return this.video.currentTime || 0;
  }

  /** While a panel is open the frame must not move. */
  freeze() {
    this.frozen = true;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  unfreeze() {
    this.frozen = false;
    this.setTarget(this.target);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    const t = this.time;
    this.listeners.forEach((fn) => fn(t, this.duration));
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.video.removeEventListener('seeking', this.onSeeking);
    this.video.removeEventListener('seeked', this.onSeeked);
    this.listeners.clear();
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
  }
}
