import type { Lang } from '../core/languages';
import type { WhenKey } from './order.rules';

/** How the order reaches the guest. */
export type OrderMode = 'delivery' | 'collection';

/** One dish in the tiffin. Name and price are kept so the basket survives a reload. */
export interface BasketLine {
  id: string;
  name: string;
  /** Unit price in lei. */
  price: number;
  qty: number;
}

/** What the guest fills in at checkout. */
export interface OrderDetails {
  name: string;
  phone: string;
  /** Where the order confirmation goes. */
  email: string;
  /** Ignored for collection. */
  address: string;
  when: WhenKey;
  notes: string;
}

/**
 * The JSON posted to the order worker. Prices and names are deliberately not sent:
 * the worker prices the order from the menu itself, so they can't be tampered with.
 */
export interface OrderRequest extends OrderDetails {
  lang: Lang;
  mode: OrderMode;
  items: { id: string; qty: number }[];
  /** Cloudflare Turnstile token proving a person filled in the form. */
  token: string;
  /** Honeypot field, hidden from people: anything in it marks the request as a bot. */
  website: string;
}

/** What the worker answers once both emails are on their way. */
export interface OrderResponse {
  /** Short order reference, e.g. "HV-7K3QX". */
  ref: string;
  /** The order as the worker priced it. */
  items: BasketLine[];
  total: number;
  /** False if the kitchen got the order but the guest's confirmation email failed. */
  emailed: boolean;
}

/** Why the worker turned an order down (`{ error }` in the response body). */
export type OrderErrorCode =
  | 'invalid'
  | 'verify'
  | 'rate'
  | 'minimum'
  | 'unavailable'
  | 'send';

/** A sent order, kept for the thank-you view after the basket empties. */
export interface SentOrder extends OrderResponse {
  phone: string;
  email: string;
}

/** "45 lei", "12.50 lei". */
export function lei(amount: number): string {
  return `${Number.isInteger(amount) ? amount : amount.toFixed(2)} lei`;
}
