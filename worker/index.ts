import { DELIVERY_MINIMUM } from '../src/app/order/order.rules';
import type { OrderErrorCode, OrderResponse } from '../src/app/order/order.model';
import { customerEmail } from './email/customer';
import { kitchenEmail } from './email/kitchen';
import type { EmailOrder } from './email/order-email';
import { sendEmail } from './email/send';
import type { Env } from './env';
import { price } from './menu';
import { previewEmail } from './preview';
import { allowedOrigin, isDev, verifyHuman, withinLimits } from './security';
import { validate } from './validate';

/** Largest order body accepted, in bytes. A full tiffin is well under 4 KB. */
const MAX_BODY = 16 * 1024;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const fail = (error: OrderErrorCode, status: number) => json({ error }, status);

/** "HV-7K3QX": short, readable over the phone, no 0/O or 1/I to mix up. */
function orderRef(): string {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `HV-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')}`;
}

async function handleOrder(request: Request, env: Env): Promise<Response> {
  if (!env.RESEND_API_KEY || !env.ORDER_TO || !env.ORDER_FROM) {
    console.error('Order email is not configured: set RESEND_API_KEY, ORDER_TO and ORDER_FROM.');
    return fail('send', 503);
  }
  // 1. Only the site itself, only JSON, only small bodies.
  if (!allowedOrigin(request, env)) {
    return fail('invalid', 403);
  }
  if (!request.headers.get('Content-Type')?.startsWith('application/json')) {
    return fail('invalid', 415);
  }
  const raw = await request.text();
  if (raw.length > MAX_BODY) {
    return fail('invalid', 413);
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail('invalid', 400);
  }

  // 2. Shape, honeypot and field checks.
  const checked = validate(body);
  if (!checked.ok) {
    // Bots that filled the honeypot get a plain "invalid"; nothing tells them why.
    return fail('invalid', 400);
  }
  const order = checked.order;
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';

  // 3. Rate limits, then the human check (single-use token, bound to this site).
  if (!(await withinLimits(env, ip, order.email))) {
    return fail('rate', 429);
  }
  if (!(await verifyHuman(env, order.token, ip, request))) {
    return fail('verify', 403);
  }

  // 4. Price it from the menu; never trust the browser's names or prices.
  const priced = await price(env, request, order.items, order.lang);
  if (!priced.ok) {
    return fail('unavailable', 409);
  }
  if (order.mode === 'delivery' && priced.total < DELIVERY_MINIMUM) {
    return fail('minimum', 422);
  }

  // 5. Email the kitchen (must succeed), then the guest (best effort).
  const ref = orderRef();
  const email: EmailOrder = { ...order, ref, lines: priced.lines, total: priced.total, placedAt: new Date() };
  const kitchenLang = env.KITCHEN_LANG === 'ro' ? 'ro' : 'en';
  try {
    await sendEmail(env, request, {
      ...kitchenEmail(email, kitchenLang),
      to: env.ORDER_TO,
      replyTo: order.email,
      key: `${ref}-kitchen`,
    });
  } catch (error) {
    console.error(`Kitchen email for ${ref} failed:`, error);
    return fail('send', 502);
  }

  let emailed = true;
  try {
    // No reply-to: the restaurant inbox address is never shown to guests.
    await sendEmail(env, request, { ...customerEmail(email), to: order.email, key: `${ref}-guest` });
  } catch (error) {
    emailed = false;
    console.error(`Guest confirmation for ${ref} failed:`, error);
  }

  const response: OrderResponse = { ref, items: priced.lines, total: priced.total, emailed };
  return json(response);
}

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/order') {
      if (request.method !== 'POST') {
        return new Response(null, { status: 405, headers: { Allow: 'POST' } });
      }
      try {
        return await handleOrder(request, env);
      } catch (error) {
        console.error('Order failed:', error);
        return fail('send', 500);
      }
    }

    // Local development only: see the emails in the browser.
    if (pathname === '/api/email-preview' && isDev(env)) {
      return previewEmail(request);
    }

    if (pathname.startsWith('/api/')) {
      return new Response('Not found', { status: 404 });
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
