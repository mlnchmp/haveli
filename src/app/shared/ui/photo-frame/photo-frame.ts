import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * A sharp square photograph with a 1px brass outline offset behind it.
 * - `diamonds`: two small crimson diamonds at opposite corners of the outline (hero).
 * - `reveal`: when true the photo unveils bottom-up, settles from a slight zoom, and
 *   the outline slides out. Leave it unset for a photo that is simply there.
 * - `offsetX` / `offsetY`: where the outline sits relative to the photo, in px
 *   (12 to 20 by design; the hero nudges it with the pointer).
 *
 * Anything projected inside (e.g. a badge) sits above the photo.
 */
@Component({
  selector: 'app-photo-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './photo-frame.scss',
  host: {
    '[attr.data-reveal]': 'reveal()',
    '[class.has-diamonds]': 'diamonds()',
    '[style.--fx.px]': 'offsetX()',
    '[style.--fy.px]': 'offsetY()',
  },
  template: `
    <span class="line" aria-hidden="true"></span>
    <div class="img">
      <img
        [src]="src()"
        [alt]="alt()"
        [attr.width]="width()"
        [attr.height]="height()"
        [attr.fetchpriority]="priority() ? 'high' : null"
        [attr.loading]="priority() ? null : 'lazy'"
        decoding="async"
      />
    </div>
    <ng-content />
  `,
})
export class PhotoFrame {
  readonly src = input.required<string>();
  readonly alt = input.required<string>();
  readonly width = input<number | null>(null);
  readonly height = input<number | null>(null);
  /** Load eagerly with high priority (the hero photo). */
  readonly priority = input(false);
  readonly diamonds = input(false);
  /** undefined: no entrance; false: waiting; true: revealed. */
  readonly reveal = input<boolean | undefined>(undefined);
  readonly offsetX = input(20);
  readonly offsetY = input(20);
}
