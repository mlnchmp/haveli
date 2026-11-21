export const environment = {
  production: true,
  /**
   * Cloudflare Turnstile site key (public; the matching secret lives only in the
   * worker's TURNSTILE_SECRET). Add new hostnames to the widget in the Cloudflare
   * dashboard, not here.
   */
  turnstileSiteKey: '0x4AAAAAAGF0NNcoNCo1ddb8',
};
