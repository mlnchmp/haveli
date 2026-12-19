import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ScrollService } from '../../core/scroll.service';

/** Thin reading-progress bar along the top: cream over dark sections, night over cream. */
@Component({
  selector: 'app-scroll-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    'data-nav-chrome': '',
    '[attr.data-tone]': 'scroll.tone()',
  },
  styles: `
    :host {
      position: fixed;
      inset: 0 0 auto;
      z-index: 35;
      display: block;
      height: 3px;
      pointer-events: none;
    }
    span {
      display: block;
      height: 100%;
      background: var(--yogurt);
      opacity: 0.85;
      transform-origin: 0 50%;
      transition: background-color 300ms var(--ease-ui);
    }
    :host([data-tone='light']) span {
      background: var(--night);
      opacity: 0.7;
    }
    /* Progress fills in reading direction: from the right edge in RTL. */
    :host-context([dir='rtl']) span {
      transform-origin: 100% 50%;
    }
  `,
  template: `<span [style.transform]="'scaleX(' + scroll.progress() + ')'"></span>`,
})
export class ScrollProgress {
  protected readonly scroll = inject(ScrollService);
}
