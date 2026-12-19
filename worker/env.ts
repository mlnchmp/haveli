/** Bindings and secrets the order worker runs with (see wrangler.jsonc and .dev.vars). */
export interface Env {
  /** The built site (dist/haveli/browser), for the menu CSV and the email logo. */
  ASSETS: Fetcher;
  ORDER_IP_LIMIT: RateLimit;
  ORDER_EMAIL_LIMIT: RateLimit;
  ORDER_GLOBAL_LIMIT: RateLimit;

  /** Resend API key (secret). */
  RESEND_API_KEY: string;
  /** The restaurant inbox that receives orders (secret: never sent to the browser). */
  ORDER_TO: string;
  /**
   * Optional inbox for table requests (secret). Falls back to ORDER_TO, so set it only
   * if bookings should go somewhere other than orders.
   */
  RESERVATION_TO?: string;
  /** Sender, e.g. `Haveli <orders@haveli.ro>`; the domain must be verified in Resend. */
  ORDER_FROM: string;
  /** Cloudflare Turnstile secret key (secret). */
  TURNSTILE_SECRET: string;

  /** Extra origins allowed to post orders, comma-separated (local dev: the ng serve origin). */
  ALLOWED_ORIGINS?: string;
  /** Language of the kitchen and restaurant emails: `en` (default) or `ro`. */
  KITCHEN_LANG?: string;
  /**
   * `true` only in local development: accepts Cloudflare's Turnstile test keys and
   * serves email previews at /api/email-preview. Never set in production.
   */
  DEV_MODE?: string;
}
