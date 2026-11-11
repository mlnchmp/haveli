import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  signal,
} from '@angular/core';

/**
 * Adds `is-in` to the element the first time it scrolls into view.
 * Used plainly (`<p appReveal>`) it fades and rises in (see `_base.scss`).
 * Components can use it as a host directive to drive their own entrance styles.
 */
@Directive({
  selector: '[appReveal]',
  host: { '[class.is-in]': 'shown()' },
})
export class Reveal {
  protected readonly shown = signal(false);

  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        this.shown.set(true);
        return;
      }
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            this.shown.set(true);
            observer.disconnect();
          }
        },
        { threshold: 0.18, rootMargin: '0px 0px -6% 0px' },
      );
      observer.observe(el);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
