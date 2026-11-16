import { InjectionToken } from '@angular/core';
import { environment } from '../../environments/environment';
import { DELIVERY_MINIMUM } from './order.rules';

export interface OrderConfig {
  /** URL of the order worker (`worker/`), which checks the order and emails it. */
  endpoint: string;
  /** Cloudflare Turnstile site key (public) for the bot check at checkout. */
  turnstileSiteKey: string;
  /** Minimum order for delivery, in lei. 0 for no minimum. */
  minimum: number;
  /** Phone number shown when sending fails. */
  phone: string;
  /**
   * Menu item ids used to top up "Goes well with" when the pairings in
   * `pairings.ts` find fewer than three, in order of preference.
   */
  suggestions: readonly string[];
}

export const DEFAULT_ORDER_CONFIG: OrderConfig = {
  endpoint: '/api/order',
  turnstileSiteKey: environment.turnstileSiteKey,
  minimum: DELIVERY_MINIMUM,
  phone: '021 211 03 90',
  suggestions: [
    'garlic-naan',
    'raita',
    'mango-kulfi',
    'butter-naan',
    'gulab-jamun',
    'indian-dips',
    'cheese-naan',
    'gajar-ka-halwa',
  ],
};

/** Override with `{ provide: ORDER_CONFIG, useValue: { ...DEFAULT_ORDER_CONFIG, endpoint } }`. */
export const ORDER_CONFIG = new InjectionToken<OrderConfig>('ORDER_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_ORDER_CONFIG,
});
