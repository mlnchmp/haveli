import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * An entry in the menu's category list: the name in Rozha One and a count.
 * In a vertical list (desktop) the current one turns crimson and shifts right;
 * in a horizontal rail (tablet and phone) it is a pill that fills crimson.
 * `flash` lights it briefly (the dish picker cycling through), `empty` fades it.
 *
 * `<a app-category-item href="#m-starters" [count]="12" [current]="true">Starters</a>`
 */
@Component({
  selector: 'a[app-category-item], button[app-category-item]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './category-item.scss',
  host: {
    '[attr.aria-current]': 'current() ? "true" : null',
    '[class.is-flash]': 'flash()',
    '[class.is-empty]': 'count() === 0',
  },
  template: `
    <span class="name"><ng-content /></span>
    <span class="count">{{ count() }}</span>
  `,
})
export class CategoryItem {
  readonly count = input(0);
  readonly current = input(false);
  readonly flash = input(false);
}
