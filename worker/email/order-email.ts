import type { Lang } from '../../src/app/core/languages';
import type { BasketLine, OrderMode } from '../../src/app/order/order.model';
import type { WhenKey } from '../../src/app/order/order.rules';

/** Everything the emails show about one order (already validated and priced). */
export interface EmailOrder {
  ref: string;
  lang: Lang;
  mode: OrderMode;
  name: string;
  phone: string;
  email: string;
  address: string;
  when: WhenKey;
  notes: string;
  lines: BasketLine[];
  total: number;
  placedAt: Date;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  /** Plain-text version, for clients that don't show HTML (and better deliverability). */
  text: string;
}
