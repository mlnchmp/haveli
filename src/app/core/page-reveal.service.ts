import { Injectable, signal } from '@angular/core';

/**
 * Whether the page is visible and its entrance animations may start: right away
 * when there is no intro, or as the gate intro begins to fade.
 */
@Injectable({ providedIn: 'root' })
export class PageReveal {
  readonly ready = signal(false);

  start(): void {
    this.ready.set(true);
  }
}
