import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * The Haveli seal, using the brand files unchanged.
 * - red: default mark (intro, footer, map pin, order drawer)
 * - yogurt: on dark and crimson grounds
 * - charcoal: on cream
 */
export type LogoVariant = 'red' | 'yogurt' | 'charcoal';

@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
      width: var(--logo-size, 60px);
      height: var(--logo-size, 60px);
      flex: none;
    }
    img {
      width: 100%;
      height: 100%;
    }
  `,
  template: `<img [src]="'assets/logo/haveli-' + variant() + '.svg'" [alt]="alt()" width="200" height="200" />`,
})
export class Logo {
  readonly variant = input<LogoVariant>('red');
  /** Leave empty when the logo is decorative or the surrounding link already has a label. */
  readonly alt = input('');
}
