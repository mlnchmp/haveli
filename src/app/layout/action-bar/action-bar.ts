import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  inject,
  signal,
} from '@angular/core';
import { ScrollService } from '../../core/scroll.service';
import { BOOK_ITEM } from '../navbar/nav-items';
import { BasketService } from '../../order/basket.service';
import { lei } from '../../order/order.model';
import { Button } from '../../shared/ui/button/button';
import { I18n } from '../../core/i18n/i18n.service';

/**
 * Phone only: a bar fixed to the bottom with "Book" and the basket. The basket
 * button reads "Order online" until the tiffin has something in it, then the
 * count and total. It steps aside while the booking section is on screen.
 */
@Component({
  selector: 'nav[app-action-bar]',
  imports: [Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './action-bar.scss',
  host: {
    '[attr.aria-label]': 't().navbar.quickActions',
    'data-nav-chrome': '',
    '[class.is-hidden]': 'hidden()',
  },
  template: `
    <a app-button class="book" variant="ghost" [label]="t().navbar.book" [icon]="null" [href]="'#' + book.id" (click)="go($event)"></a>
    <button
      app-button
      class="order"
      type="button"
      icon="basket"
      data-basket-target="bar"
      [label]="label()"
      (click)="basket.open()"
    ></button>
  `,
})
export class ActionBar {
  protected readonly t = inject(I18n).t;
  protected readonly basket = inject(BasketService);
  private readonly scroll = inject(ScrollService);
  protected readonly book = BOOK_ITEM;
  protected readonly hidden = signal(false);
  protected readonly label = computed(() =>
    this.basket.isEmpty() ? this.t().common.orderOnline : `${this.basket.count()} · ${lei(this.basket.total())}`,
  );

  constructor() {
    const doc = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const section = doc.getElementById(this.book.id);
      if (!section || typeof IntersectionObserver === 'undefined') {
        return;
      }
      const io = new IntersectionObserver(([entry]) => this.hidden.set(entry.isIntersecting), {
        threshold: 0.25,
      });
      io.observe(section);
      destroyRef.onDestroy(() => io.disconnect());
    });
  }

  protected go(event: Event): void {
    if (this.scroll.scrollTo(this.book.id)) {
      event.preventDefault();
    }
  }
}
