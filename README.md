# Haveli

The website for Haveli, an Indian restaurant in Bucharest. It shows the menu (in English,
Romanian, Urdu, Hindi and Arabic), takes delivery and collection orders and table requests, and emails each
one to the restaurant with a confirmation to the guest.

- **Site:** Angular 22 (`src/`), built into `dist/haveli/browser`.
- **Orders and table requests:** a Cloudflare Worker (`worker/`) that serves the site and handles
  `POST /api/order` and `POST /api/reservation`.
- **Email:** [Resend](https://resend.com). **Bot check:** Cloudflare Turnstile.
- **Hosting:** Cloudflare Workers (free plan), auto-deployed from GitHub on every push to `main`.

How orders are protected, and local email previews: see [`worker/README.md`](worker/README.md).

---

## Contents

1. [Updating the menu](#updating-the-menu)
2. [Running it locally](#running-it-locally)
3. [Deploying](#deploying)
4. [Production settings (secrets)](#production-settings-secrets)
5. [When the real domain arrives](#when-the-real-domain-arrives)
6. [Troubleshooting orders](#troubleshooting-orders)
7. [Languages](#languages)
8. [Other things you might change](#other-things-you-might-change)

---

## Updating the menu

The whole menu lives in two CSV files:

| File                         | What it holds                                            |
| ---------------------------- | -------------------------------------------------------- |
| `public/data/menu.csv`       | Every dish and drink: name, description, price, labels   |
| `public/data/categories.csv` | The sections (Starters, Rice, Desserts…) and their order |

The site and the order worker both read the same `menu.csv`, so a price you change here is
also the price charged. The browser never sends prices; the worker re-prices every order.

You can edit both in Excel, LibreOffice or Google Sheets. **Save as CSV (UTF-8)** so the
Romanian letters (ă, î, ș, ț) and the Urdu, Hindi and Arabic text survive. Then [deploy](#deploying) by committing and pushing.

### `menu.csv` columns

Columns are matched by their header name, so their order doesn't matter.

| Column           | Required | Example                       | Notes                                                                                                                                                                                                                                                                                                |
| ---------------- | -------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `category`       | yes      | `starters`                    | Must match an `id` in `categories.csv` (see below).                                                                                                                                                                                                                                                  |
| `item`           | yes      | `chicken-tikka`               | The dish's id: lowercase, words joined by `-`, unique. **Don't rename it once live** (see below).                                                                                                                                                                                                    |
| `price_ron`      | yes      | `48.00`                       | Price in lei, with a dot as the decimal separator.                                                                                                                                                                                                                                                   |
| `name`           |          | `Chicken tikka`               | English name. If empty, it is made from `item` (`chicken-tikka` → "Chicken tikka").                                                                                                                                                                                                                  |
| `description`    |          | `Marinated boneless chicken…` | English description.                                                                                                                                                                                                                                                                                 |
| `name_ro`        |          | `Pui tikka`                   | Romanian name. If empty, the English one is shown.                                                                                                                                                                                                                                                   |
| `description_ro` |          | `Pui dezosat marinat…`        | Romanian description.                                                                                                                                                                                                                                                                                |
| `name_ur`, `name_hi`, `name_ar` |  | `چکن تکہ`             | Urdu, Hindi and Arabic names. If empty, the English one is shown.                                                                                                                                                                                                                                    |
| `description_ur`, `description_hi`, `description_ar` | | | Urdu, Hindi and Arabic descriptions. If empty, the English one is shown.                                                                                                                                                                                                                  |
| `pieces`         |          | `2`                           | Shown as "2 pieces". Leave empty if not relevant.                                                                                                                                                                                                                                                    |
| `weight_g`       |          | `200`                         | Grams.                                                                                                                                                                                                                                                                                               |
| `volume_ml`      |          | `330`                         | Millilitres (drinks).                                                                                                                                                                                                                                                                                |
| `allergens`      |          | `gluten milk nuts`            | The EU's 14 declarable allergens in the dish, separated by spaces. Codes: `gluten crustaceans eggs fish peanuts soy milk nuts celery mustard sesame sulphites lupin molluscs`. Shown under the dish, on the QR menu and at checkout. Empty = none. **Keep this accurate: it's a legal requirement.** |
| `vegetarian`     |          | `yes` / `no`                  | Shows the vegetarian mark. Empty = not stated.                                                                                                                                                                                                                                                       |
| `favourite`      |          | `yes` / `no`                  | Shows the "house favourite" mark.                                                                                                                                                                                                                                                                    |
| `available`      |          | `yes` / `no`                  | `no` hides the dish and refuses orders for it. Empty = available.                                                                                                                                                                                                                                    |

`yes`, `y`, `true` and `1` all mean yes.

**Text with commas** must be in double quotes: `"Onion in spiced batter, fried crisp"`.
Spreadsheet programs do this for you when saving as CSV.

### Common jobs

- **Change a price:** edit `price_ron`.
- **Take a dish off for today / the season:** set `available` to `no`. Set it back to `yes`
  later; nothing else changes.
- **Add a dish:** add a row with a new, unique `item` id and an existing `category`.
  Dishes appear within their section in the same order as in the file.
- **Remove a dish for good:** delete its row. Also search `src/app/order/pairings.ts` and
  `src/app/order/order.config.ts` (`suggestions`) for its id and remove it there.
- **Rename a dish:** change `name` / `name_ro` (and the other languages), **not** `item`. The `item` id is used by the
  "Goes well with" pairings (`src/app/order/pairings.ts`), the suggestions list in
  `src/app/order/order.config.ts`, and baskets guests have saved in their browser.

### `categories.csv` columns

| Column           | Required | Example             | Notes                                               |
| ---------------- | -------- | ------------------- | --------------------------------------------------- |
| `id`             | yes      | `starters`          | What `menu.csv`'s `category` column refers to.      |
| `name`           | yes      | `Starters`          | English heading.                                    |
| `description`    |          | `From the tandoor…` | Line under the heading.                             |
| `name_ro`        |          | `Aperitive`         | Romanian heading.                                   |
| `description_ro` |          |                     | Romanian line under the heading.                    |
| `name_ur` … `description_ar` |   |                     | Same for Urdu (`ur`), Hindi (`hi`), Arabic (`ar`).  |
| `kind`           |          | `food` / `drinks`   | Which part of the menu it belongs to. Empty = food. |

- **Sections appear in the order of the rows in this file.** Move a row to move the section.
- A section with no available dishes is hidden automatically.
- A `category` used in `menu.csv` but missing here still shows (at the end, named from its id),
  but add it here so it has a proper heading and translation.

### Check before you push

```bash
npm start        # open http://localhost:4200 and look at the menu
```

If a row has a bad value (for example a price that isn't a number) the menu won't load. The
browser console shows the file and line number, e.g. `menu.csv line 14: "price_ron" is not a number`.

---

## Running it locally

Requires Node 24.

```bash
npm install
npm start               # site only, at http://localhost:4200
```

To also test ordering and emails locally, run the worker next to it:

```bash
cp .dev.vars.example .dev.vars   # once; fill in your Resend key and email (git-ignored)
npm run dev:api                  # terminal 1: builds the site, runs the worker on :8787
npm start                        # terminal 2: the site, sending /api to the worker
```

Locally, Turnstile uses Cloudflare's always-pass test keys and `DEV_MODE=true`, so you don't
need the real keys. Email previews: <http://localhost:8787/api/email-preview?kind=customer&lang=en>
(see [`worker/README.md`](worker/README.md)).

| Command                    | What it does                   |
| -------------------------- | ------------------------------ |
| `npm start`                | Dev server with live reload.   |
| `npm run build`            | Production build into `dist/`. |
| `npm test`                 | Site unit tests (Vitest).      |
| `npm run test:worker`      | Worker tests.                  |
| `npm run typecheck:worker` | Type-checks the worker.        |

---

## Deploying

**Push to `main` and it goes live.** Cloudflare builds and deploys it automatically, usually
within a couple of minutes:

```bash
git add public/data/menu.csv
git commit -m "Menu: new prices"
git push
```

Watch the build in the Cloudflare dashboard: **Workers & Pages → haveli → Deployments**.
If a build fails, the previous version stays live.

The build settings (already configured, for reference):

| Setting        | Value                 |
| -------------- | --------------------- |
| Repository     | GitHub, branch `main` |
| Build command  | `npm run build`       |
| Deploy command | `npx wrangler deploy` |
| Build variable | `NODE_VERSION=24`     |

The worker's config is `wrangler.jsonc` (name, static assets, rate limits). Stay on the free
plan: no single file in the build may be over 25 MB (images included).

---

## Production settings (secrets)

These live only in Cloudflare (**Workers & Pages → haveli → Settings → Variables and
Secrets**), never in the repo.

| Name               | Value now                          | Value once the domain is verified |
| ------------------ | ---------------------------------- | --------------------------------- |
| `RESEND_API_KEY`   | Resend API key (Sending access)    | same                              |
| `TURNSTILE_SECRET` | Secret key of the Turnstile widget | same                              |
| `ORDER_FROM`       | `Haveli <onboarding@resend.dev>`   | e.g. `Haveli <orders@haveli.ro>`  |
| `ORDER_TO`         | The Resend account's own email     | The restaurant's real inbox       |
| `RESERVATION_TO`   | (optional) not set                 | An inbox for table requests, if not `ORDER_TO` |
| `KITCHEN_LANG`     | `en` (optional)                    | `ro` for Romanian kitchen and table-request emails |

Rules:

- **Always choose type "Secret", never "Text".** Text variables are wiped on every deploy
  because `wrangler.jsonc` doesn't list them; secrets survive.
- When editing in the dashboard, click **Deploy**, not "Save version", or it won't be live.
- Secrets can't be read back. To change one, enter the new value.
- **Never set `DEV_MODE` or `ALLOWED_ORIGINS` in production.** They are for local development only.

From the terminal instead (after `npx wrangler login`):

```bash
npx wrangler secret list                 # names only
npx wrangler secret put ORDER_FROM       # asks for the value, live immediately
```

The Turnstile **site key** is public and lives in the code: `src/environments/environment.ts`.
(`environment.development.ts` holds the test key for local use.)

---

## When the real domain arrives

Nothing in the code refers to a domain, so the switch is all settings. Do it in this order;
the workers.dev address keeps working the whole time.

### 1. Put the domain on Cloudflare

Cloudflare dashboard → **Add a domain** → `haveli.ro` → Free plan. Cloudflare gives you two
nameservers; set them at the registrar where you bought the domain. Wait until Cloudflare
shows the domain as **Active** (minutes to a day).

### 2. Point the domain at the site

**Workers & Pages → haveli → Settings → Domains & Routes → Add → Custom domain**:
add `haveli.ro`, and again `www.haveli.ro`. Cloudflare creates the DNS records and the
HTTPS certificate itself.

### 3. Allow the domain in Turnstile

**Turnstile → the haveli widget → Settings → Hostnames**: add `haveli.ro` and `www.haveli.ro`
(keep the workers.dev one). Same widget, so the site key and secret don't change.
Without this, every order on the new domain is refused by the bot check.

### 4. Verify the domain in Resend

**Resend → Domains → Add domain** → `haveli.ro` (region: EU). Resend lists some DNS records
(SPF/MX for a `send` subdomain, a DKIM `TXT`, optionally DMARC). Add each in **Cloudflare →
haveli.ro → DNS → Records**, exactly as shown, with the proxy (orange cloud) **off**.
Resend may offer to add them for you automatically through Cloudflare. Wait until the
domain shows **Verified**.

### 5. Switch the email addresses

In the worker's secrets (see [above](#production-settings-secrets)), click **Deploy** after each:

- `ORDER_FROM` → `Haveli <orders@haveli.ro>` (any name `@haveli.ro` works; it doesn't need a mailbox)
- `ORDER_TO` → the restaurant's inbox that should receive orders

Now confirmations reach any guest, not just the Resend account's email.

### 6. Test

Place a real order on `https://haveli.ro` with your own email as the guest. Check that the
kitchen email arrives at `ORDER_TO` and the confirmation at your email (look in spam the first
time). Watch it live with `npx wrangler tail`.

### 7. Optional tidy-up

- Make `www.haveli.ro` redirect to `haveli.ro` (Cloudflare → haveli.ro → Rules → Redirect Rules).
- Turn off the workers.dev address (Worker → Settings → Domains & Routes) and remove its
  hostname from the Turnstile widget.
- Update the "Going live" notes in `worker/README.md` if anything changed.

---

## Troubleshooting orders

The site shows only a generic error (the response has a short code like `{"error":"send"}`).
The real reason is in the worker's logs:

```bash
npx wrangler tail          # live, then place an order
```

Or use the dashboard: **Workers & Pages → haveli → Logs**.

| What you see in the log                                   | Cause and fix                                                                                              |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `Order email is not configured`                           | A secret is missing. Check `npx wrangler secret list`.                                                     |
| `Resend 403 … domain is not verified`                     | `ORDER_FROM` uses a domain Resend hasn't verified (e.g. a typo like `resend.com` instead of `resend.dev`). |
| `Resend 403 … only send testing emails to your own email` | Domain not verified yet, so `ORDER_TO` (or the guest email) must be the Resend account's email.            |
| `Resend 401`                                              | `RESEND_API_KEY` is wrong or was deleted.                                                                  |
| `TURNSTILE_SECRET is a test key but DEV_MODE is off`      | Put the real Turnstile secret key in `TURNSTILE_SECRET`.                                                   |
| `Guest confirmation for HV-… failed`                      | The kitchen got the order; only the guest's email failed (usually the Resend domain).                      |
| Error `verify`, no log line                               | Turnstile failed: the hostname isn't on the widget, or the site still has the test site key.               |
| Error `rate`                                              | Rate limit hit (3 orders/min per visitor, 2 per email, 20 in total; table requests count separately). Wait a minute. |
| Error `slot` (table requests)                             | The date or time can't be booked: in the past, a Monday, under an hour away, or over 90 days ahead.         |
| `Restaurant email for HR-… failed`                        | A table request didn't reach the restaurant inbox. Same causes as the order emails above.                  |
| Error `unavailable`                                       | A dish in the basket is no longer in `menu.csv` or is `available = no`.                                    |
| Error `invalid`                                           | The request came from another site or the form data failed validation.                                     |

Resend's own log of every email it sent or refused: <https://resend.com/emails>.

---

## Languages

The site is in English, Romanian, Urdu, Hindi and Arabic. Visitors pick a language in the
navbar (it's remembered if they accept the cookie banner), or a link can set it with
`?lang=ar` (`en`, `ro`, `ur`, `hi`, `ar`).

- **Urdu and Arabic read right to left.** The whole page mirrors: `<html dir="rtl">`
  is set for them, and the styles use logical properties (`margin-inline-start`, not
  `margin-left`). When you add styles, use the logical ones, or check the page with
  `?lang=ar` afterwards.
- **Fonts:** Hindi uses the brand fonts (they include Devanagari). Arabic uses Amiri
  and Noto Naskh Arabic; Urdu uses Gulzar and Noto Nastaliq Urdu. Each downloads only for
  visitors reading that language.
- **Spacing:** Urdu and Arabic letters join, so letter-spacing is switched off for them
  (and for Hindi). Urdu titles and paragraphs get extra line height. All of this is
  in `src/styles/_scripts.scss`.
- **Translations** were written by AI and should be read by a native speaker before
  launch, especially the dish descriptions (allergen-relevant).
- **Not translated on purpose:** the privacy policy and order terms are shown in English
  to Urdu, Hindi and Arabic visitors (with a note saying why), and the order and
  table-request emails are in English for them.
- **New text:** add the key to `en.ts` first; the other files must have the same keys or
  the build fails.

## Other things you might change

| What                                                                          | Where                                                                                                                                                                                 |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| QR table menu (`/menu`, what the table QR codes open)                         | `src/app/pages/qr-menu/`; it reads the same `menu.csv`, its text is `qrMenu` in the i18n files                                                                                        |
| Nutrition facts PDF (linked from the menu legend, the footer and the QR menu) | Edit `nutrition/nutrition.txt`, then `npm run nutrition`: it rebuilds `public/assets/docs/haveli-nutrition.pdf` with the current year. The link is set in `src/app/menu/nutrition.ts` |
| Company details (footer, privacy policy, terms)                               | `src/app/core/company.ts`                                                                                                                                                             |
| Privacy policy and order terms (`/privacy`, `/terms`)                         | `src/app/pages/legal/legal-content.ts`                                                                                                                                                |
| Security headers (Content-Security-Policy etc.)                               | `public/_headers`: add any new outside service here or the browser blocks it                                                                                                          |
| All site text                                                                 | `src/app/core/i18n/`: `en.ts` (the source), `ro.ts`, `ur.ts`, `hi.ts`, `ar.ts`                                                                                                        |
| Languages (picker order, names, direction, date format)                       | `src/app/core/languages.ts`; per-script fonts and spacing in `src/styles/_scripts.scss`                                                                                               |
| Delivery minimum, max quantities, order times                                 | `src/app/order/order.rules.ts` (used by the site and the worker)                                                                                                                      |
| Phone number shown when ordering fails                                        | `src/app/order/order.config.ts` (and the text in the i18n files)                                                                                                                      |
| "Goes well with" pairings                                                     | `src/app/order/pairings.ts`                                                                                                                                                           |
| Glovo and Bolt Food links (delivery section)                                  | `DELIVERY_APPS` in `src/app/sections/delivery/delivery.ts`                                                                                                                            |
| Email templates                                                               | `worker/email/` (table requests: `reservation-email.ts`, text in `reservation-copy.ts`)                                                                                               |
| Table-request form (in the reserve section, under the ialoc button)           | `src/app/sections/reserve/reserve-form.*`; its text is `reserve.form` in the i18n files                                                                                               |
| Table-request rules: seating times, party size, closed day, how far ahead     | `src/app/reserve/reserve.rules.ts` (used by the site and the worker)                                                                                                                  |
| Images                                                                        | `public/assets/images/`                                                                                                                                                               |


### TODO'S 

- Fix tiny issues with spacing when Romanian language is selected

