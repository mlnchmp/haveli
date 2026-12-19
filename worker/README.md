# Order worker

A Cloudflare Worker that serves the site and handles:

- `POST /api/order`: checks the order, prices it from `public/data/menu.csv`, emails it to
  the restaurant and emails the guest a confirmation (through [Resend](https://resend.com)).
- `POST /api/reservation`: a table request from the reserve section. Same protection as
  orders; it also checks the date and time can be booked (`src/app/reserve/reserve.rules.ts`).
  The restaurant gets the request at `RESERVATION_TO` (or `ORDER_TO`), with reply-to set to
  the guest, and the guest gets a confirmation that it arrived. Nothing is booked
  automatically: the restaurant calls the guest to confirm.

Nothing secret is in the website code or this repo. The restaurant inbox, the Resend
key and the Turnstile secret live only in the worker's environment.

## How an order is protected

Every request has to pass all of these before an email is sent:

1. **Same origin only.** The `Origin` header must be the site itself; other websites can't post orders.
2. **JSON only, 16 KB max.**
3. **Honeypot.** A hidden form field that people never see; bots fill it in and are refused.
4. **Strict validation.** Name, phone, email, address and notes are length-limited and cleaned
   of control characters (no email header tricks); dish ids and quantities are checked.
5. **Rate limits.** Max 3 orders a minute per visitor IP, 2 a minute per guest email, and 20 a
   minute in total, so the inbox can't be flooded.
6. **Cloudflare Turnstile.** Proves a person filled in the form. Tokens are single-use and tied to
   the site's hostname and the `order` action, so they can't be replayed or reused elsewhere.
7. **Server-side pricing.** The browser sends only dish ids and quantities; names and prices come
   from the menu, so totals can't be faked. The delivery minimum is checked again.
8. **Escaped output.** Everything the guest typed is HTML-escaped in both emails.

The guest's confirmation has no reply-to, so the restaurant inbox address is never shown to guests.

## Local development

1. Create a Resend account and an API key (Sending access): <https://resend.com/api-keys>.
2. `cp .dev.vars.example .dev.vars` and fill it in (`.dev.vars` is git-ignored).
   Until you verify a domain in Resend, keep `ORDER_FROM=Haveli <onboarding@resend.dev>`:
   it can only deliver to **your Resend account's own email**, so to test the guest
   confirmation, enter that same address in the checkout form.
3. In two terminals:
   ```bash
   npm run dev:api   # builds the site and runs the worker on :8787
   npm start         # ng serve on :4200, proxying /api to the worker
   ```
4. Email previews (no email sent):
   - <http://localhost:8787/api/email-preview?kind=customer&lang=en>
   - <http://localhost:8787/api/email-preview?kind=kitchen&lang=en>
   - <http://localhost:8787/api/email-preview?kind=reservation-guest&lang=en>
   - <http://localhost:8787/api/email-preview?kind=reservation-restaurant&lang=en>
   - add `&lang=ro` and/or `&mode=collection`.

Tests: `npm run test:worker`. Type check: `npm run typecheck:worker`.

## Going live

1. **Turnstile.** Cloudflare dashboard → Turnstile → Add widget for your domain (mode: Managed).
   Put the **site key** in `src/environments/environment.ts` (`turnstileSiteKey`; it's public).
   Keep the **secret key** for step 3. The test keys used locally are refused in production.
2. **Resend domain.** Resend → Domains → add e.g. `haveli.ro` and add the DNS records it shows.
   Then set `ORDER_FROM` to something like `Haveli <orders@haveli.ro>`. Without this, guest
   confirmations can't be delivered.
3. **Secrets** (each command asks for the value; it's stored encrypted by Cloudflare):
   ```bash
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put ORDER_TO
   npx wrangler secret put ORDER_FROM
   npx wrangler secret put TURNSTILE_SECRET
   ```
   Optional: `KITCHEN_LANG=ro` for the kitchen email in Romanian. Never set `DEV_MODE` in production.
4. `npm run deploy`, then attach your domain to the worker (Workers → haveli → Settings → Domains).
5. Watch orders and errors: `npx wrangler tail`.
