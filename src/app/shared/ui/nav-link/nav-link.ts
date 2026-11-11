import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Tone } from '../tone';

/**
 * A nav bar link. Hover draws a 1px underline; the current section gets a
 * diamond that pops in beside the word (gold on dark, crimson on cream).
 *
 * `<a app-nav-link href="#menu" [current]="true">Menu</a>`
 */
@Component({
  selector: 'a[app-nav-link]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './nav-link.scss',
  host: {
    '[attr.aria-current]': 'current() ? "true" : null',
    '[attr.data-tone]': 'tone()',
  },
  template: `<ng-content />`,
})
export class NavLink {
  readonly current = input(false);
  readonly tone = input<Tone>('dark');
}
