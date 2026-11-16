export const environment = {
  production: true,
  /**
   * Cloudflare Turnstile site key (public). Replace with the real key from the
   * Cloudflare dashboard before going live. Until then this is Cloudflare's test
   * key, which the production worker rejects, so no order can slip through unverified.
   */
  turnstileSiteKey: '1x00000000000000000000AA',
};
