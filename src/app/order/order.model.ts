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
  /** Ignored for collection. */
  address: string;
  when: string;
  notes: string;
}

/** The JSON sent to the order endpoint. */
export interface OrderPayload extends OrderDetails {
  mode: OrderMode;
  items: BasketLine[];
  total: number;
}

/** A sent order, kept for the thank-you view after the basket empties. */
export interface SentOrder {
  phone: string;
  items: BasketLine[];
  total: number;
}

/** "45 lei", "12.50 lei". */
export function lei(amount: number): string {
  return `${Number.isInteger(amount) ? amount : amount.toFixed(2)} lei`;
}
