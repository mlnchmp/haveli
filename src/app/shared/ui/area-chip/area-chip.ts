import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * A neighbourhood chip on dark or crimson grounds. Lit (gold) while `hot` or focused.
 * Pair it with a map: point at it, focus it or tap it to light the matching place.
 *
 * `<button app-area-chip [hot]="hot() === 'obor'">Obor</button>`
 */
@Component({
  selector: 'button[app-area-chip]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    type: 'button',
    '[class.is-hot]': 'hot()',
    '[attr.aria-pressed]': 'hot()',
  },
  styles: `
    :host {
      padding: 9px 12px;
      border: 1px solid rgb(190 156 99 / 0.4);
      border-radius: var(--radius-xs);
      background: rgb(11 14 17 / 0.28);
      color: var(--yogurt);
      font: 500 14px/1 var(--text);
      cursor: pointer;
      transition:
        background-color 220ms var(--ease-ui),
        color 220ms var(--ease-ui),
        border-color 220ms,
        transform 160ms var(--ease-ui);
      -webkit-tap-highlight-color: transparent;
    }

    :host(.is-hot),
    :host(:focus-visible) {
      background: var(--gold);
      border-color: var(--gold);
      color: var(--night);
      outline: none;
    }

    :host(:active) {
      transform: scale(0.97);
    }
  `,
  template: `<ng-content />`,
})
export class AreaChip {
  readonly hot = input(false);
}
