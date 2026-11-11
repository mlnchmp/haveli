import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '../icon/icon';

/**
 * Text link with a hairline underline; on hover a solid underline draws across
 * and the arrow nudges right.
 * - dark: on night/room grounds
 * - light: on cream (crimson underline)
 * - cream: on crimson grounds
 *
 * `<a app-link href="#menu">See all 80 dishes</a>`
 */
@Component({
  selector: 'a[app-link], button[app-link]',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './link.scss',
  host: { '[attr.data-tone]': 'tone()' },
  template: `<ng-content />
    @if (arrow()) {
      <app-icon name="arrow" />
    }`,
})
export class Link {
  readonly tone = input<'dark' | 'light' | 'cream'>('dark');
  readonly arrow = input(true);
}
