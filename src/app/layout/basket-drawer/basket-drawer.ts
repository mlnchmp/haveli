import {
  AnimationCallbackEvent,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { matches, REDUCED_MOTION } from '../../core/media';
import { ScrollService } from '../../core/scroll.service';
import { BasketService } from '../../order/basket.service';
import { lei, OrderDetails, SentOrder } from '../../order/order.model';
import { Button } from '../../shared/ui/button/button';
import { DeliveryToggle } from '../../shared/ui/delivery-toggle/delivery-toggle';
import { Field } from '../../shared/ui/field/field';
import { Icon } from '../../shared/ui/icon/icon';
import { Logo } from '../../shared/ui/logo/logo';
import { Tiffin } from '../../shared/ui/tiffin/tiffin';
import { BasketLine } from './basket-line';
import { OrderReceipt } from './order-receipt';
import { SuggestionTile } from './suggestion-tile';

type View = 'list' | 'checkout' | 'done';
type Required = 'name' | 'phone' | 'address';

const TITLES: Record<View, string> = { list: 'Your tiffin', checkout: 'Checkout', done: 'Thank you' };
const EASE_OUT = 'cubic-bezier(.23, 1, .32, 1)';
/** Matches the panel's slide-out. */
const CLOSE_MS = 520;

export const WHEN_OPTIONS = [
  'As soon as possible',
  'In 1 hour',
  'In 2 hours',
  'This evening, 19:00',
  'This evening, 20:00',
];

const blankDetails = (): OrderDetails => ({
  name: '',
  phone: '',
  address: '',
  when: WHEN_OPTIONS[0],
  notes: '',
});

/**
 * The order drawer: the tiffin. A cream sheet that slides in from the right (a
 * bottom sheet on phones) with three views that slide in turn: the list of dishes
 * with "goes well with" quick adds and delivery or collection, the checkout form,
 * and the thank-you with the seal stamped on it. The dark receipt and the crimson
 * action sit at the foot. Open and close it through `BasketService`.
 */
@Component({
  selector: 'dialog[app-basket-drawer]',
  imports: [
    BasketLine,
    SuggestionTile,
    OrderReceipt,
    DeliveryToggle,
    Field,
    Button,
    Icon,
    Logo,
    Tiffin,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './basket-drawer.html',
  styleUrl: './basket-drawer.scss',
  host: {
    'aria-labelledby': 'drawer-title',
    '[class.is-open]': 'shown()',
    '[attr.data-view]': 'view()',
    '[attr.data-empty]': 'basket.isEmpty()',
    '[attr.data-mode]': 'basket.mode()',
    '(cancel)': 'onCancel($event)',
    '(click)': 'onBackdrop($event)',
  },
})
export class BasketDrawer {
  protected readonly basket = inject(BasketService);
  private readonly scroll = inject(ScrollService);
  private readonly doc = inject(DOCUMENT);
  private readonly dialog = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
  private readonly reduce = matches(this.doc.defaultView, REDUCED_MOTION);

  protected readonly whenOptions = WHEN_OPTIONS;
  protected readonly lei = lei;
  protected readonly view = signal<View>('list');
  /** The heading as shown; it rolls over to the new view's title. */
  protected readonly title = signal(TITLES.list);
  /** Drives the slide-in; lags `showModal()` by a frame so the transition runs. */
  protected readonly shown = signal(false);
  protected readonly details = signal<OrderDetails>(blankDetails());
  protected readonly invalid = signal<ReadonlySet<Required>>(new Set());
  protected readonly error = signal('');
  protected readonly sending = signal(false);
  protected readonly sent = signal<SentOrder | null>(null);

  protected readonly itemWord = computed(() => (this.basket.count() === 1 ? 'item' : 'items'));
  protected readonly note = computed(() => {
    if (this.basket.mode() === 'collection') {
      return 'Collect from Strada Episcopul Radu 3. We’ll tell you when it’s ready.';
    }
    const short = this.basket.shortfall();
    return short
      ? `Add ${lei(short)} more for delivery. The minimum order is ${lei(this.basket.config.minimum)}.`
      : 'Free inside our delivery zone. Further out, we confirm the cost when we call.';
  });
  protected readonly ctaLabel = computed(() => {
    const total = lei(this.basket.total());
    if (this.view() === 'checkout') {
      return `Place order · ${total}`;
    }
    return this.basket.isEmpty() ? 'Checkout' : `Checkout · ${total}`;
  });
  protected readonly ctaDisabled = computed(
    () => this.basket.isEmpty() || this.basket.shortfall() > 0 || this.sending(),
  );
  protected readonly sentTotal = computed(() => lei(this.sent()?.total ?? 0));

  private readonly titleEl = viewChild.required<ElementRef<HTMLElement>>('titleText');
  private readonly checkoutView = viewChild.required<ElementRef<HTMLElement>>('checkout');
  private readonly doneView = viewChild.required<ElementRef<HTMLElement>>('done');
  private afterClose: (() => void) | null = null;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    effect(() => {
      const open = this.basket.isOpen();
      untracked(() => (open ? this.show() : this.hide()));
    });
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
  }

  protected close(then?: () => void): void {
    this.afterClose = then ?? null;
    this.basket.close();
  }

  protected browseMenu(event: Event): void {
    event.preventDefault();
    this.close(() => this.scroll.scrollTo('menu'));
  }

  protected setView(view: View): void {
    if (view === this.view()) {
      return;
    }
    this.view.set(view);
    this.swapTitle(TITLES[view]);
    this.later(() => {
      if (view === 'checkout') {
        this.checkoutView().nativeElement.querySelector('input')?.focus({ preventScroll: true });
      } else if (view === 'done') {
        this.doneView().nativeElement.focus({ preventScroll: true });
      }
    }, this.reduce ? 0 : 420);
  }

  protected onCta(): void {
    // In checkout the button submits the form instead.
    if (this.view() === 'list') {
      this.setView('checkout');
    }
  }

  protected update(key: keyof OrderDetails, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.details.update((d) => ({ ...d, [key]: value }));
    if (this.invalid().has(key as Required) && value.trim().length > 1) {
      this.invalid.update((set) => new Set([...set].filter((k) => k !== key)));
    }
  }

  protected async placeOrder(event: Event): Promise<void> {
    event.preventDefault();
    if (this.ctaDisabled()) {
      return;
    }
    const details = this.details();
    const required: Required[] =
      this.basket.mode() === 'delivery' ? ['name', 'phone', 'address'] : ['name', 'phone'];
    const bad = required.filter((key) => details[key].trim().length < 2);
    // Clear first so a field that is still wrong shakes again.
    this.invalid.set(new Set());
    if (bad.length) {
      requestAnimationFrame(() => this.invalid.set(new Set(bad)));
      this.error.set('Please fill in the highlighted fields.');
      this.doc.getElementById(`o-${bad[0]}`)?.focus();
      return;
    }
    this.error.set('');
    this.sending.set(true);
    try {
      this.sent.set(await this.basket.send(details));
    } catch {
      this.error.set(
        `We couldn’t send your order. Please try again, or call ${this.basket.config.phone}.`,
      );
      return;
    } finally {
      this.sending.set(false);
    }
    this.details.set(blankDetails());
    this.setView('done');
  }

  /** Lines fold away only while the drawer is showing; otherwise they go at once. */
  protected leave(event: AnimationCallbackEvent): void {
    const el = event.target as HTMLElement;
    if (this.reduce || !this.dialog.open) {
      event.animationComplete();
      return;
    }
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        event.animationComplete();
      }
    };
    el.classList.add('line-out');
    el.addEventListener('animationend', finish, { once: true });
    this.later(finish, 480);
  }

  protected onCancel(event: Event): void {
    event.preventDefault();
    if (this.view() === 'checkout') {
      this.setView('list');
    } else {
      this.close();
    }
  }

  protected onBackdrop(event: MouseEvent): void {
    // The dialog box itself is transparent: a click that lands on it is on the backdrop.
    if (event.target === this.dialog) {
      this.close();
    }
  }

  private show(): void {
    if (this.dialog.open) {
      return;
    }
    if (this.view() === 'done') {
      this.resetView();
    }
    this.dialog.showModal?.();
    this.doc.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => this.shown.set(true)));
  }

  private hide(): void {
    if (!this.dialog.open) {
      return;
    }
    this.shown.set(false);
    this.later(() => {
      this.dialog.close();
      this.doc.documentElement.style.overflow = '';
      if (this.view() === 'done') {
        this.resetView();
      }
      const then = this.afterClose;
      this.afterClose = null;
      then?.();
    }, this.reduce ? 0 : CLOSE_MS);
  }

  private resetView(): void {
    this.view.set('list');
    this.title.set(TITLES.list);
    this.sent.set(null);
  }

  /** The old title rolls up and out; the new one rolls in from below. */
  private swapTitle(text: string): void {
    const el = this.titleEl().nativeElement;
    if (this.reduce || typeof el.animate !== 'function') {
      this.title.set(text);
      return;
    }
    el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], {
      duration: 160,
      easing: 'ease-in',
    }).onfinish = () => {
      this.title.set(text);
      el.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'none', opacity: 1 }], {
        duration: 300,
        easing: EASE_OUT,
      });
    };
  }

  private later(fn: () => void, ms: number): void {
    this.timers.push(setTimeout(fn, ms));
  }
}
