import { ChangeDetectionStrategy, Component, input } from '@angular/core';

interface Ember {
  /** Start offset from the centre, as a % of the oven's width. */
  x: number;
  /** Size in px. */
  s: number;
  /** Duration and delay in s. */
  t: number;
  dl: number;
  /** Sideways wobble halfway up, in px. */
  sway: number;
}

// Fixed (not random) so every render matches.
const EMBERS: readonly Ember[] = [
  { x: -7.4, s: 5, t: 3.2, dl: 0, sway: 8 },
  { x: 3.7, s: 4, t: 4.1, dl: 0.4, sway: -10 },
  { x: -1.9, s: 6, t: 3.6, dl: 0.9, sway: 12 },
  { x: 8.5, s: 4, t: 3.9, dl: 1.3, sway: -6 },
  { x: -11.5, s: 3, t: 4.4, dl: 1.7, sway: 10 },
  { x: 0.7, s: 5, t: 3.1, dl: 2.1, sway: -12 },
  { x: 5.6, s: 3, t: 4.6, dl: 2.5, sway: 7 },
  { x: -5.2, s: 5, t: 3.5, dl: 2.9, sway: -9 },
  { x: 11.5, s: 4, t: 4.2, dl: 0.2, sway: 11 },
  { x: -9.3, s: 4, t: 3.8, dl: 1.1, sway: -8 },
  { x: 2.2, s: 3, t: 4.8, dl: 1.9, sway: 9 },
  { x: -0.7, s: 6, t: 3.3, dl: 2.7, sway: -11 },
  { x: 6.8, s: 3, t: 2.9, dl: 0.6, sway: 6 },
  { x: -3.4, s: 4, t: 5.1, dl: 3.3, sway: -7 },
];

/**
 * The tandoor, seen from above, burning: the coals flicker and glow through the
 * photo, embers lift off and drift up past the rim, and a crimson heat haloes the
 * clay. A brass dial rings the oven.
 *
 * Driven by an inherited `--p` custom property (0 to 1) set by the parent, so it
 * can follow scroll without change detection: the photo turns up to 140°, the heat
 * and embers build, and the dial fills. Size it with `--oven` (default 540px)
 * and `--ring-gap` (dial overhang, default 64px).
 *
 * Under reduced motion the fire is still and there are no embers.
 */
@Component({
  selector: 'app-tandoor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './tandoor.scss',
  host: { 'aria-hidden': 'true' },
  template: `
    <div class="oven">
      <span class="rim"></span>
      <div class="window">
        <div class="photo">
          <img [src]="src()" alt="" width="525" height="525" loading="lazy" decoding="async" />
          <span class="heat"></span>
          <span class="fire">
            <span class="coals coals--bed"></span>
            <span class="coals coals--core"></span>
          </span>
        </div>
      </div>
      <span class="embers">
        @for (e of embers; track $index) {
          <i
            [style.--x]="e.x"
            [style.--s.px]="e.s"
            [style.--t.s]="e.t"
            [style.--dl.s]="e.dl"
            [style.--sway.px]="e.sway"
          ></i>
        }
      </span>
    </div>
    <svg class="dial" viewBox="0 0 200 200">
      <circle class="track" cx="100" cy="100" r="96" />
      <circle class="fill" cx="100" cy="100" r="96" pathLength="1" />
    </svg>
  `,
})
export class Tandoor {
  readonly src = input('/assets/images/kitchen/tandoor-from-above.jpg');

  protected readonly embers = EMBERS;
}
