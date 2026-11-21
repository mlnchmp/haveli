import { allergenList } from '../../../menu/allergens';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { en } from '../../../core/i18n/en';
import { matches, REDUCED_MOTION } from '../../../core/media';
import type { MenuItem } from '../../../menu/menu.model';
import { BasketService } from '../../../order/basket.service';
import { DishMark } from '../dish-mark/dish-mark';
import { Qty, QtyStep } from '../qty/qty';
import { I18n } from '../../../core/i18n/i18n.service';

const EASE_OUT = 'cubic-bezier(.23, 1, .32, 1)';
const BURST_COLOURS = ['var(--crimson)', 'var(--saffron)', 'var(--gold)'];

/** 45 → "45", 12.5 → "12.50". */
export function formatPrice(lei: number): string {
  return Number.isInteger(lei) ? String(lei) : lei.toFixed(2);
}

/** "150 g", "2 pieces", "330 ml" — whichever the item has, joined with " · ". */
export function servingText(
  item: Pick<MenuItem, 'pieces' | 'weightG' | 'volumeMl'>,
  pieces: (n: number) => string = en.dish.pieces,
): string {
  return [
    item.pieces ? pieces(item.pieces) : '',
    item.weightG ? `${item.weightG} g` : '',
    item.volumeMl ? `${item.volumeMl} ml` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

/**
 * One line of the menu: name with its marks, a dotted leader, the price in lei,
 * and the description with the serving size underneath. On hover the name
 * shifts and turns crimson. `dim` fades rows that don't match the current filter;
 * `picked` highlights the row the dish picker chose. The + at the end adds the dish
 * to the tiffin and unfolds into a stepper; while it is in the basket the name
 * stays crimson with a dot beside it.
 */
@Component({
  selector: 'li[app-dish-row]',
  imports: [DishMark, Qty],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './dish-row.scss',
  host: {
    '[class.is-dim]': 'dim()',
    '[class.is-picked]': 'picked()',
    '[class.in-basket]': 'qty() > 0',
    '[attr.aria-hidden]': 'dim() ? "true" : null',
  },
  template: `
    <div class="top">
      <span class="name" #name>
        {{ nameParts().head }}
        <!-- the last word and the marks never part across a line break -->
        <span class="tail"
          >{{ nameParts().last }}
          @if (item().vegetarian) {
            <app-dish-mark kind="vegetarian" />
          }
          @if (item().favourite) {
            <app-dish-mark kind="favourite" />
          }
        </span>
      </span>
      <span class="lead" aria-hidden="true"></span>
      <span class="price">{{ price() }}<small> lei</small></span>
      <app-qty class="qty" [name]="item().name" [qty]="qty()" (step)="order($event)" />
    </div>
    @if (details()) {
      <p class="desc">{{ details() }}</p>
    }
    @if (allergens()) {
      <p class="allergens">{{ allergens() }}</p>
    }
  `,
})
export class DishRow {
  private readonly t = inject(I18n).t;
  readonly item = input.required<MenuItem>();
  readonly dim = input(false);
  readonly picked = input(false);

  private readonly basket = inject(BasketService);
  protected readonly qty = computed(() => this.basket.qty(this.item().id));
  protected readonly price = computed(() => formatPrice(this.item().priceRon));
  /** "Samosa cu legume" → head "Samosa cu", last "legume". */
  protected readonly nameParts = computed(() => {
    const words = this.item().name.trim().split(/\s+/);
    return { head: words.slice(0, -1).join(' '), last: words.at(-1) ?? '' };
  });
  /** "Contains gluten, milk", or empty when the dish has none of the 14. */
  protected readonly allergens = computed(() => {
    const codes = this.item().allergens ?? [];
    return codes.length ? this.t().allergens.contains(allergenList(codes, this.t().allergens.names)) : '';
  });
  protected readonly details = computed(() =>
    [this.item().description, servingText(this.item(), this.t().dish.pieces)]
      .filter(Boolean)
      .join(' · '),
  );

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly nameEl = viewChild.required<ElementRef<HTMLElement>>('name');
  private readonly win = inject(DOCUMENT).defaultView;

  protected order({ delta, source }: QtyStep): void {
    this.basket.change(this.item(), delta, delta > 0 ? source : undefined);
  }

  /** Bring the row into view if needed. Resolves once it has settled there. */
  async bringIntoView(): Promise<void> {
    const win = this.win;
    if (!win) {
      return;
    }
    const r = this.host.getBoundingClientRect();
    if (r.top >= 90 && r.bottom <= win.innerHeight - 90) {
      return;
    }
    const reduce = matches(win, REDUCED_MOTION);
    win.scrollTo({
      top: win.scrollY + r.top - win.innerHeight / 2 + r.height / 2,
      behavior: reduce ? 'auto' : 'smooth',
    });
    await new Promise((resolve) => setTimeout(resolve, reduce ? 0 : 520));
  }

  /** A burst of little stars from the end of the dish name. */
  celebrate(): void {
    if (!this.win || matches(this.win, REDUCED_MOTION)) {
      return;
    }
    const doc = this.host.ownerDocument;
    const anchor = this.nameEl().nativeElement.getBoundingClientRect();
    const box = this.host.getBoundingClientRect();
    const burst = doc.createElement('span');
    burst.className = 'burst';
    burst.style.left = `${anchor.right - box.left - 4}px`;
    burst.style.top = `${anchor.top - box.top + anchor.height / 2 - 4}px`;

    for (let i = 0; i < 9; i++) {
      const star = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      star.setAttribute('viewBox', '0 0 24 24');
      star.innerHTML =
        '<path fill="currentColor" d="M12 1.5l2.6 4.2 4.8-1.1-1.1 4.8 4.2 2.6-4.2 2.6 1.1 4.8-4.8-1.1L12 22.5l-2.6-4.2-4.8 1.1 1.1-4.8L1.5 12l4.2-2.6-1.1-4.8 4.8 1.1z"/>';
      star.style.color = BURST_COLOURS[i % 3];
      burst.appendChild(star);
      const angle = (i / 9) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 34 + Math.random() * 26;
      star.animate(
        [
          { transform: 'translate(0, 0) scale(.4) rotate(0deg)', opacity: 1 },
          {
            transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(1.1) rotate(${120 + Math.random() * 120}deg)`,
            opacity: 1,
            offset: 0.6,
          },
          {
            transform: `translate(${Math.cos(angle) * dist * 1.25}px, ${Math.sin(angle) * dist * 1.25 + 10}px) scale(0) rotate(260deg)`,
            opacity: 0,
          },
        ],
        { duration: 900, easing: EASE_OUT, fill: 'forwards' },
      );
    }
    this.host.appendChild(burst);
    setTimeout(() => burst.remove(), 1000);
  }
}
