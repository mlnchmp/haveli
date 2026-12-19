import { DELIVERY_MINIMUM } from '../src/app/order/order.rules';
import type { OrderErrorCode, OrderResponse } from '../src/app/order/order.model';
import { emailLang } from './email/copy';
import { customerEmail } from './email/customer';
import { kitchenEmail } from './email/kitchen';
import type { EmailOrder } from './email/order-email';
import { deliver } from './email/send';
import type { Env } from './env';
import { price } from './menu';
import { previewEmail } from './preview';
import { fail as failWith, json, makeRef, readForm } from './http';
import { handleReservation } from './reservation';
import { isDev, verifyHuman, withinLimits } from './security';
import { validate } from './validate';

const fail = (error: OrderErrorCode, status: number) => failWith(error, status);

async function handleOrder(request: Request, env: Env): Promise<Response> {
  if (!env.RESEND_API_KEY || !env.ORDER_TO || !env.ORDER_FROM) {
    console.error('Order email is not configured: set RESEND_API_KEY, ORDER_TO and ORDER_FROM.');
    return fail('send', 503);
  }
  // 1. Only the site itself, only JSON, only small bodies.
  const form = await readForm(request, env);
  if ('response' in form) {
    return form.response;
  }

  // 2. Shape, honeypot and field checks.
  const checked = validate(form.body);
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
  const ref = makeRef('HV');
  // The emails name the dishes in the language they're written in (the guest's, or
  // English, see `emailLang`), so the kitchen never gets dish names it can't read.
  const mailLang = emailLang(order.lang);
  const mailed = mailLang === order.lang ? priced : await price(env, request, order.items, mailLang);
  const lines = mailed.ok ? mailed.lines : priced.lines;
  const email: EmailOrder = { ...order, ref, lines, total: priced.total, placedAt: new Date() };
  const kitchenLang = env.KITCHEN_LANG === 'ro' ? 'ro' : 'en';
  const sent = await deliver(env, request, {
    ref,
    label: 'Kitchen',
    restaurant: { ...kitchenEmail(email, kitchenLang), to: env.ORDER_TO, replyTo: order.email, key: `${ref}-kitchen` },
    guest: { ...customerEmail(email), to: order.email },
  });
  if (!sent.ok) {
    return fail('send', 502);
  }
  const emailed = sent.emailed;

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

    if (pathname === '/api/reservation') {
      if (request.method !== 'POST') {
        return new Response(null, { status: 405, headers: { Allow: 'POST' } });
      }
      try {
        return await handleReservation(request, env);
      } catch (error) {
        console.error('Table request failed:', error);
        return failWith('send', 500);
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
