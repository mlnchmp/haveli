import { allergenList, sortAllergens } from '../../menu/allergens';
import { MenuService } from '../../menu/menu.service';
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
import { BasketService, OrderError } from '../../order/basket.service';
import { lei, OrderDetails, SentOrder } from '../../order/order.model';
import { EMAIL_PATTERN, isPhone, LIMITS, WHEN_KEYS } from '../../order/order.rules';
import { Button } from '../../shared/ui/button/button';
import { DeliveryToggle } from '../../shared/ui/delivery-toggle/delivery-toggle';
import { Field } from '../../shared/ui/field/field';
import { Icon } from '../../shared/ui/icon/icon';
import { Link } from '../../shared/ui/link/link';
import { Logo } from '../../shared/ui/logo/logo';
import { Tiffin } from '../../shared/ui/tiffin/tiffin';
import { Turnstile } from '../../shared/ui/turnstile/turnstile';
import { BasketLine } from './basket-line';
import { OrderReceipt } from './order-receipt';
import { SuggestionTile } from './suggestion-tile';
import { I18n } from '../../core/i18n/i18n.service';

type View = 'list' | 'checkout' | 'done';
type Required = 'name' | 'phone' | 'email' | 'address';

const EASE_OUT = 'cubic-bezier(.23, 1, .32, 1)';
/** "What's a tiffin?" in the drawer's foot. */
const TIFFIN_URL = 'https://en.wikipedia.org/wiki/Tiffin_carrier';
/** Matches the panel's slide-out. */
const CLOSE_MS = 520;

type Details = OrderDetails;

const blankDetails = (): Details => ({
  name: '',
  phone: '',
  email: '',
  address: '',
  when: WHEN_KEYS[0],
  notes: '',
});

/** A field holds something usable (the worker checks again, more strictly). */
function fieldOk(key: Required, value: string): boolean {
  const v = value.trim();
  switch (key) {
    case 'email':
      return EMAIL_PATTERN.test(v);
    case 'phone':
      return isPhone(v);
    default:
      return v.length >= 2;
  }
}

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
    Link,
    Logo,
    Tiffin,
    Turnstile,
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
  private readonly menu = inject(MenuService);
  private readonly scroll = inject(ScrollService);
  private readonly doc = inject(DOCUMENT);
  private readonly dialog = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
  private readonly reduce = matches(this.doc.defaultView, REDUCED_MOTION);

  private readonly i18n = inject(I18n);
  protected readonly t = this.i18n.t;
  protected readonly i18nLang = this.i18n.lang;
  protected readonly whenOptions = WHEN_KEYS;
  protected readonly limits = LIMITS;
  /** The bot check loads only once a guest reaches checkout. */
  protected readonly checking = signal(false);
  protected readonly tiffinUrl = TIFFIN_URL;
  protected readonly lei = lei;
  protected readonly view = signal<View>('list');
  /** The heading as shown; it rolls over to the new view's title. */
  protected readonly title = signal(this.t().basket.titles.list);
  /** Drives the slide-in; lags `showModal()` by a frame so the transition runs. */
  protected readonly shown = signal(false);
  protected readonly details = signal<Details>(blankDetails());
  protected readonly invalid = signal<ReadonlySet<Required>>(new Set());
  protected readonly error = signal('');
  protected readonly sending = signal(false);
  protected readonly sent = signal<SentOrder | null>(null);

  protected readonly itemWord = computed(() => this.t().basket.items(this.basket.count()));
  protected readonly note = computed(() => {
    const copy = this.t().basket;
    if (this.basket.mode() === 'collection') {
      return copy.collect;
    }
    const short = this.basket.shortfall();
    return short ? copy.short(lei(short), lei(this.basket.config.minimum)) : copy.freeNote;
  });
  protected readonly ctaLabel = computed(() => {
    const copy = this.t().basket;
    const total = lei(this.basket.total());
    if (this.view() === 'checkout') {
      return copy.place(total);
    }
    return this.basket.isEmpty() ? copy.checkout : copy.checkoutTotal(total);
  });
  protected readonly ctaDisabled = computed(
    () => this.basket.isEmpty() || this.basket.shortfall() > 0 || this.sending(),
  );
  protected readonly sentTotal = computed(() => lei(this.sent()?.total ?? 0));
  /** The allergens in everything in the tiffin, from the menu (EU: shown before ordering). */
  protected readonly orderAllergens = computed(() => {
    const byId = new Map(this.menu.items().map((item) => [item.id, item]));
    const codes = sortAllergens(this.basket.lines().flatMap((line) => byId.get(line.id)?.allergens ?? []));
    const a = this.t().allergens;
    return codes.length ? a.order(allergenList(codes, a.names)) : a.orderNone;
  });

  private readonly titleEl = viewChild.required<ElementRef<HTMLElement>>('titleText');
  private readonly checkoutView = viewChild.required<ElementRef<HTMLElement>>('checkout');
  private readonly doneView = viewChild.required<ElementRef<HTMLElement>>('done');
  private readonly turnstile = viewChild(Turnstile);
  private afterClose: (() => void) | null = null;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    effect(() => {
      const open = this.basket.isOpen();
      untracked(() => (open ? this.show() : this.hide()));
    });
    // A language switch retitles the current view in place.
    effect(() => {
      const titles = this.t().basket.titles;
      untracked(() => this.title.set(titles[this.view()]));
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
    if (view === 'checkout') {
      this.checking.set(true);
    }
    this.swapTitle(this.t().basket.titles[view]);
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

  protected update(key: keyof Details, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.details.update((d) => ({ ...d, [key]: value }));
    if (this.invalid().has(key as Required) && fieldOk(key as Required, value)) {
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
      this.basket.mode() === 'delivery'
        ? ['name', 'phone', 'email', 'address']
        : ['name', 'phone', 'email'];
    const bad = required.filter((key) => !fieldOk(key, details[key]));
    // Clear first so a field that is still wrong shakes again.
    this.invalid.set(new Set());
    if (bad.length) {
      requestAnimationFrame(() => this.invalid.set(new Set(bad)));
      this.error.set(this.t().basket.missing);
      this.doc.getElementById(`o-${bad[0]}`)?.focus();
      return;
    }
    this.error.set('');
    this.sending.set(true);
    const turnstile = this.turnstile();
    try {
      const token = (await turnstile?.getToken()) ?? '';
      if (!token) {
        throw new OrderError('verify');
      }
      const form = event.target as HTMLFormElement;
      const website = (form.elements.namedItem('website') as HTMLInputElement | null)?.value ?? '';
      this.sent.set(
        await this.basket.send(
          { ...details, email: details.email.trim() },
          { lang: this.i18n.lang(), token, website },
        ),
      );
    } catch (error) {
      const code = error instanceof OrderError ? error.code : 'send';
      const copy = this.t().basket.errors;
      this.error.set(code === 'send' ? copy.send(this.basket.config.phone) : copy[code]);
      return;
    } finally {
      // Each bot-check token works once.
      turnstile?.reset();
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
    this.title.set(this.t().basket.titles.list);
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
