import { computed, DestroyRef, DOCUMENT, inject, Injectable, signal } from '@angular/core';
import { Tone } from '../shared/ui/tone';
import { matches, REDUCED_MOTION } from './media';

/** The nav hides on the way down only once the page is scrolled past this. */
const HIDE_AFTER = 320;
/** Vertical point (from the top of the viewport) used to decide the ground under the nav. */
const TONE_PROBE_Y = 36;

/**
 * One scroll loop for everything scroll-linked (nav state, progress, current section),
 * throttled to one update per frame.
 *
 * Sections declare a cream ground with `data-theme="light"`; anything else counts as dark.
 * Fixed chrome that should be ignored when probing marks itself with `data-nav-chrome`.
 */
@Injectable({ providedIn: 'root' })
export class ScrollService {
  private readonly doc = inject(DOCUMENT);
  private readonly win = this.doc.defaultView;

  /** Scroll position in px. */
  readonly y = signal(0);
  /** 0 to 1 through the page. */
  readonly progress = signal(0);
  /** Ground under the nav bar. */
  readonly tone = signal<Tone>('dark');
  /** True after scrolling down quickly; false on the way up or near the top. */
  readonly hidden = signal(false);
  /** Id of the section in the middle of the viewport, from those passed to `watchSections`. */
  readonly activeSection = signal<string | null>(null);
  readonly scrolled = computed(() => this.y() > 24);

  private sections: readonly string[] = [];
  private lastY = 0;
  private frame = 0;

  constructor() {
    const win = this.win;
    if (!win) {
      return;
    }
    const schedule = () => {
      if (!this.frame) {
        this.frame = win.requestAnimationFrame(() => this.update());
      }
    };
    win.addEventListener('scroll', schedule, { passive: true });
    win.addEventListener('resize', schedule);
    schedule();

    inject(DestroyRef).onDestroy(() => {
      win.removeEventListener('scroll', schedule);
      win.removeEventListener('resize', schedule);
      win.cancelAnimationFrame(this.frame);
    });
  }

  /** Track which of these section ids is currently in view. */
  watchSections(ids: readonly string[]): void {
    this.sections = ids;
    this.update();
  }

  /**
   * Smooth-scroll to a section by id (instant under reduced motion) and update the URL hash.
   * Returns false if no such section exists, so callers can let the link behave normally.
   */
  scrollTo(id: string): boolean {
    const target = this.doc.getElementById(id);
    if (!target || !this.win) {
      return false;
    }
    const reduce = matches(this.win, REDUCED_MOTION);
    target.scrollIntoView?.({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    this.win.history.replaceState(null, '', `#${id}`);
    return true;
  }

  /** Force the nav visible (e.g. while the phone menu is open). */
  reveal(): void {
    this.hidden.set(false);
    this.doc.documentElement.classList.remove('nav-hidden');
  }

  private update(): void {
    this.frame = 0;
    const win = this.win!;
    const y = win.scrollY;
    const velocity = y - this.lastY;
    const max = this.doc.documentElement.scrollHeight - win.innerHeight;

    this.y.set(y);
    this.progress.set(max > 0 ? Math.min(1, y / max) : 0);
    this.tone.set(this.probeTone(win));
    this.activeSection.set(this.findActive(win));

    if (velocity > 2 && y > HIDE_AFTER) {
      this.hidden.set(true);
    } else if (velocity < -2 || y < HIDE_AFTER) {
      this.hidden.set(false);
    }
    this.doc.documentElement.classList.toggle('nav-hidden', this.hidden());

    this.lastY = y;
  }

  private probeTone(win: Window): Tone {
    if (typeof this.doc.elementsFromPoint !== 'function') {
      return 'dark';
    }
    for (const el of this.doc.elementsFromPoint(win.innerWidth / 2, TONE_PROBE_Y)) {
      if (el.closest('[data-nav-chrome]')) {
        continue;
      }
      return el.closest('[data-theme]')?.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    }
    return 'dark';
  }

  /** The section crossing the 45–50% band of the viewport. */
  private findActive(win: Window): string | null {
    const top = win.innerHeight * 0.45;
    const bottom = win.innerHeight * 0.5;
    for (const id of this.sections) {
      const rect = this.doc.getElementById(id)?.getBoundingClientRect();
      if (rect && rect.top <= bottom && rect.bottom >= top) {
        return id;
      }
    }
    return null;
  }
}
