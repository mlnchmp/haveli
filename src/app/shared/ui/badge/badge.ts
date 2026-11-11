import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon } from '../icon/icon';

let nextId = 0;

/**
 * Round crimson seal with text running around it and a brass star in the middle.
 * The ring turns slowly; the star spins on hover. With `reveal`, it spins in
 * once it turns true. Decorative: hidden from assistive tech.
 */
@Component({
  selector: 'app-badge',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './badge.scss',
  host: {
    'aria-hidden': 'true',
    '[attr.data-reveal]': 'reveal()',
  },
  template: `
    <svg class="ring" viewBox="0 0 200 200">
      <defs>
        <path
          [attr.id]="pathId"
          d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0"
        />
      </defs>
      <circle cx="100" cy="100" r="99" />
      <text>
        <textPath [attr.href]="'#' + pathId" textLength="448">{{ text() }}</textPath>
      </text>
    </svg>
    <app-icon class="star" name="star" />
  `,
})
export class Badge {
  readonly text = input('Fresh from the tandoor ✦ Haveli Bucharest ✦');
  /** undefined: no entrance; false: waiting; true: spun in. */
  readonly reveal = input<boolean | undefined>(undefined);

  protected readonly pathId = `badge-path-${nextId++}`;
}
