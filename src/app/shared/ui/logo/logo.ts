import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The Haveli seal in one of the brand colours:
 * - red: default mark (intro, footer, map pin, order drawer)
 * - yogurt: on dark and crimson grounds
 * - charcoal: on cream
 */
export type LogoVariant = 'red' | 'yogurt' | 'charcoal';

/** The seal's colours, as in the brand files `assets/logo/haveli-<variant>.svg`. */
const COLOURS: Record<LogoVariant, string> = {
  red: '#d4533d',
  yogurt: '#f5efe6',
  charcoal: '#1b1e20',
};

/**
 * The seal is a single-colour drawing, so every variant paints the same file (the red
 * one, which the page preloads) through a mask: one download for all of them.
 */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': 'alt() ? "img" : null',
    '[attr.aria-label]': 'alt() || null',
    '[attr.aria-hidden]': 'alt() ? null : "true"',
    '[style.--logo-colour]': 'colour()',
  },
  styles: `
    :host {
      display: block;
      width: var(--logo-size, 60px);
      height: var(--logo-size, 60px);
      flex: none;
    }
    /* Masked on an inner box so a drop-shadow filter on the host still shows. */
    span {
      display: block;
      width: 100%;
      height: 100%;
      background: var(--logo-colour);
      mask: url('/assets/logo/haveli-red.svg') center / contain no-repeat;
    }
  `,
  template: `<span></span>`,
})
export class Logo {
  readonly variant = input<LogoVariant>('red');
  /** Leave empty when the logo is decorative or the surrounding link already has a label. */
  readonly alt = input('');

  protected colour(): string {
    return COLOURS[this.variant()];
  }
}
