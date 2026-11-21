import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, DOCUMENT, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MenuItem } from '../menu/menu.model';
import { MenuService } from '../menu/menu.service';
import { ConsentService } from '../core/consent.service';
import { ORDER_CONFIG } from './order.config';
import {
  BasketLine,
  OrderDetails,
  OrderErrorCode,
  OrderMode,
  OrderRequest,
  OrderResponse,
  SentOrder,
} from './order.model';
import { MAX_QTY } from './order.rules';
import { recommend } from './recommend';

const STORAGE_KEY = 'haveli.basket';
export { MAX_QTY };

const ERROR_CODES: readonly OrderErrorCode[] = ['invalid', 'verify', 'rate', 'minimum', 'unavailable', 'send'];
const isErrorCode = (code: unknown): code is OrderErrorCode =>
  ERROR_CODES.includes(code as OrderErrorCode);

/** Sending failed; `code` says why, for the message shown to the guest. */
export class OrderError extends Error {
  constructor(readonly code: OrderErrorCode) {
    super(`Order not sent: ${code}`);
  }
}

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
 * drawer is open. Remembered on the device (between visits only if the visitor accepted;
 * see ConsentService). Once the menu has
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
  private readonly consent = inject(ConsentService);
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
   * Send the order to the order worker, which prices it, emails the kitchen and
   * emails the guest a confirmation; then empty the tiffin. If it fails the basket
   * is kept and this rejects with an `OrderError` saying why.
   */
  async send(
    details: OrderDetails,
    check: Pick<OrderRequest, 'lang' | 'token' | 'website'>,
  ): Promise<SentOrder> {
    const mode = this.mode();
    const request: OrderRequest = {
      ...details,
      ...check,
      address: mode === 'delivery' ? details.address : '',
      mode,
      items: this.lines().map(({ id, qty }) => ({ id, qty })),
    };
    let response: OrderResponse;
    try {
      response = await firstValueFrom(this.http.post<OrderResponse>(this.config.endpoint, request));
    } catch (error) {
      const code = error instanceof HttpErrorResponse ? error.error?.error : undefined;
      throw new OrderError(isErrorCode(code) ? code : 'send');
    }
    this.clear();
    return { ...response, phone: details.phone, email: details.email };
  }

  private restore(): Stored {
    const fallback: Stored = { lines: [], mode: 'delivery' };
    try {
      const raw = JSON.parse(this.consent.storage()?.getItem(STORAGE_KEY) ?? 'null');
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
      this.consent.storage()?.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }
}
