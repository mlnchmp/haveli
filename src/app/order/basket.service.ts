import { HttpClient } from '@angular/common/http';
import { computed, DOCUMENT, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MenuItem } from '../menu/menu.model';
import { MenuService } from '../menu/menu.service';
import { ORDER_CONFIG } from './order.config';
import { BasketLine, OrderDetails, OrderMode, OrderPayload, SentOrder } from './order.model';
import { recommend } from './recommend';

const STORAGE_KEY = 'haveli.basket';
/** Most of one dish a single order can hold. */
export const MAX_QTY = 30;

interface Stored {
  lines: BasketLine[];
  mode: OrderMode;
}

/** A dish was added from somewhere on the page; the fly layer sends a token from here. */
export interface BasketAdd {
  from: DOMRect;
  seq: number;
}

/**
 * The tiffin: what the guest has picked, how they want it, and whether the order
 * drawer is open. Remembered in localStorage between visits. Once the menu has
 * loaded, dishes that are no longer on it are dropped and prices are refreshed.
 *
 * ```ts
 * protected readonly basket = inject(BasketService);
 * basket.change(item, +1, button);   // add one, flying a token from the button
 * ```
 */
@Injectable({ providedIn: 'root' })
export class BasketService {
  private readonly doc = inject(DOCUMENT);
  private readonly menu = inject(MenuService);
  private readonly http = inject(HttpClient);
  readonly config = inject(ORDER_CONFIG);

  private readonly stored = this.restore();

  /** Dishes in the order they were first added. */
  readonly lines = signal<BasketLine[]>(this.stored.lines);
  readonly mode = signal<OrderMode>(this.stored.mode);
  readonly isOpen = signal(false);
  /** The latest add made from the page (not from the drawer's own steppers). */
  readonly lastAdd = signal<BasketAdd | null>(null);

  /** Total number of items. */
  readonly count = computed(() => this.lines().reduce((n, line) => n + line.qty, 0));
  /** Subtotal in lei. Delivery inside the zone and collection are both free. */
  readonly total = computed(() => this.lines().reduce((sum, line) => sum + line.qty * line.price, 0));
  readonly isEmpty = computed(() => this.count() === 0);
  /** Lei still needed to reach the delivery minimum; 0 once reached, and always 0 for collection. */
  readonly shortfall = computed(() =>
    this.mode() === 'delivery' && this.config.minimum
      ? Math.max(0, this.config.minimum - this.total())
      : 0,
  );
  /** Up to three "goes well with" dishes chosen for what is in the tiffin (see `recommend`). */
  readonly suggestions = computed<MenuItem[]>(() =>
    recommend(
      this.lines().map((line) => line.id),
      this.menu.availableItems(),
      this.config.suggestions,
    ),
  );

  private readonly qtyById = computed(() => new Map(this.lines().map((line) => [line.id, line.qty])));
  private seq = 0;

  constructor() {
    effect(() => this.save({ lines: this.lines(), mode: this.mode() }));

    // Once the menu is in, drop dishes that left it and pick up current names and prices.
    effect(() => {
      const items = this.menu.availableItems();
      if (!items.length) {
        return;
      }
      const byId = new Map(items.map((item) => [item.id, item]));
      untracked(() =>
        this.lines.update((lines) =>
          lines
            .filter((line) => byId.has(line.id))
            .map((line) => {
              const item = byId.get(line.id)!;
              return { ...line, name: item.name, price: item.priceRon };
            }),
        ),
      );
    });
  }

  /** How many of this dish are in the tiffin. */
  qty(id: string): number {
    return this.qtyById().get(id) ?? 0;
  }

  /**
   * Add (+1) or remove (-1) one of a dish. Pass the element that was pressed to
   * send a token flying from it into the basket.
   */
  change(item: Pick<MenuItem, 'id' | 'name' | 'priceRon'>, delta: number, from?: Element): void {
    const before = this.qty(item.id);
    this.setQty(item.id, before + delta, item);
    if (from && this.qty(item.id) > before) {
      this.lastAdd.set({ from: from.getBoundingClientRect(), seq: ++this.seq });
    }
  }

  /** Set a dish's quantity (0 removes it). `item` is needed only to add a new dish. */
  setQty(id: string, qty: number, item?: Pick<MenuItem, 'name' | 'priceRon'>): void {
    const next = Math.max(0, Math.min(MAX_QTY, Math.round(qty)));
    this.lines.update((lines) => {
      const index = lines.findIndex((line) => line.id === id);
      if (next === 0) {
        return index < 0 ? lines : lines.filter((line) => line.id !== id);
      }
      if (index >= 0) {
        return lines[index].qty === next
          ? lines
          : lines.map((line, i) => (i === index ? { ...line, qty: next } : line));
      }
      return item ? [...lines, { id, name: item.name, price: item.priceRon, qty: next }] : lines;
    });
  }

  setMode(mode: OrderMode): void {
    this.mode.set(mode);
  }

  clear(): void {
    this.lines.set([]);
  }

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  /**
   * Send the order to the configured endpoint (or, with none, just accept it),
   * then empty the tiffin. Rejects if the endpoint fails; the basket is kept.
   */
  async send(details: OrderDetails): Promise<SentOrder> {
    const mode = this.mode();
    const items = this.lines();
    const total = this.total();
    const payload: OrderPayload = {
      ...details,
      address: mode === 'delivery' ? details.address : '',
      mode,
      items,
      total,
    };
    if (this.config.endpoint) {
      await firstValueFrom(this.http.post(this.config.endpoint, payload));
    }
    this.clear();
    return { phone: details.phone, items, total };
  }

  private restore(): Stored {
    const fallback: Stored = { lines: [], mode: 'delivery' };
    try {
      const raw = JSON.parse(this.doc.defaultView?.localStorage.getItem(STORAGE_KEY) ?? 'null');
      if (!raw || typeof raw !== 'object') {
        return fallback;
      }
      const lines = Array.isArray(raw.lines)
        ? raw.lines.filter(
            (l: Partial<BasketLine>): l is BasketLine =>
              typeof l?.id === 'string' &&
              typeof l.name === 'string' &&
              typeof l.price === 'number' &&
              typeof l.qty === 'number' &&
              l.qty > 0,
          )
        : [];
      return { lines, mode: raw.mode === 'collection' ? 'collection' : 'delivery' };
    } catch {
      return fallback;
    }
  }

  private save(state: Stored): void {
    try {
      this.doc.defaultView?.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }
}
