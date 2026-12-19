import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Env } from './env';
import worker from './index';

/**
 * End to end through the real worker: an order and a table request go in, and we look
 * at exactly what reaches Resend. Only the network is faked (Resend, Turnstile), so
 * this checks that both forms are delivered the same way.
 */

const SITE = 'https://haveli.example';
/** Friday 18 December 2026, 15:10 in Bucharest. */
const NOW = new Date('2026-12-18T13:10:00Z');

interface ResendCall {
  headers: Record<string, string>;
  body: {
    from: string;
    to: string[];
    subject: string;
    html: string;
    text: string;
    reply_to?: string;
    attachments?: { filename: string; content: string; content_type: string; content_id: string }[];
  };
}

let resend: ResendCall[];
/** Make the nth Resend call (0-based) fail. */
let failResendCall: number | null;
let turnstileAction: string;

function env(overrides: Partial<Env> = {}): Env {
  const limiter = { limit: async () => ({ success: true }) } as unknown as RateLimit;
  return {
    ASSETS: {
      // The built site, read from public/ (menu.csv, the email logo).
      fetch: async (input: RequestInfo | URL) => {
        const path = new URL(String(input instanceof Request ? input.url : input)).pathname;
        try {
          return new Response(await readFile(join(__dirname, '../public', path)));
        } catch {
          return new Response('not found', { status: 404 });
        }
      },
    } as unknown as Fetcher,
    ORDER_IP_LIMIT: limiter,
    ORDER_EMAIL_LIMIT: limiter,
    ORDER_GLOBAL_LIMIT: limiter,
    RESEND_API_KEY: 're_live_key',
    ORDER_TO: 'kitchen@haveli.example',
    ORDER_FROM: 'Haveli <orders@haveli.example>',
    TURNSTILE_SECRET: '0x4AAAAAAAreal-secret',
    ...overrides,
  };
}

/** An incoming request, as the worker sees it (the `cf` details don't matter here). */
function post(path: string, body: unknown): Request<unknown, IncomingRequestCfProperties> {
  return new Request(`${SITE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: SITE, 'CF-Connecting-IP': '203.0.113.7' },
    body: JSON.stringify(body),
  }) as Request<unknown, IncomingRequestCfProperties>;
}

const order = {
  lang: 'en',
  mode: 'collection',
  name: 'Ana Popescu',
  phone: '0721 123 456',
  email: 'ana@example.com',
  address: '',
  when: 'asap',
  notes: '',
  items: [{ id: 'chicken-tikka', qty: 2 }],
  token: 'tok',
  website: '',
};

const reservation = {
  lang: 'en',
  name: 'Ana Popescu',
  phone: '0721 123 456',
  email: 'ana@example.com',
  date: '2026-12-19',
  time: '19:30',
  guests: 4,
  notes: 'Birthday',
  token: 'tok',
  website: '',
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(NOW);
  resend = [];
  failResendCall = null;
  vi.stubGlobal('fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url.startsWith('https://challenges.cloudflare.com/')) {
      return Response.json({ success: true, hostname: 'haveli.example', action: turnstileAction });
    }
    if (url === 'https://api.resend.com/emails') {
      const call: ResendCall = {
        headers: init?.headers as Record<string, string>,
        body: JSON.parse(String(init?.body)),
      };
      resend.push(call);
      return resend.length - 1 === failResendCall
        ? new Response('{"message":"boom"}', { status: 500 })
        : Response.json({ id: `email-${resend.length}` });
    }
    throw new Error(`Unexpected fetch: ${url}`);
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function send(path: string, body: unknown, e = env()) {
  turnstileAction = path === '/api/order' ? 'order' : 'reservation';
  const res = await worker.fetch(post(path, body), e);
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
}

/** What a Resend call looks like with the per-email text taken out. */
const shape = (c: ResendCall) => ({
  auth: c.headers['Authorization'],
  type: c.headers['Content-Type'],
  hasKey: !!c.headers['Idempotency-Key'],
  from: c.body.from,
  to: c.body.to,
  replyTo: c.body.reply_to,
  hasHtml: c.body.html.startsWith('<!doctype html>'),
  hasText: c.body.text.length > 0,
  attachments: c.body.attachments?.map(({ content, ...rest }) => ({ ...rest, hasContent: content.length > 100 })),
});

describe('orders and table requests are delivered the same way', () => {
  it('sends the restaurant email, then the guest confirmation, for both', async () => {
    const o = await send('/api/order', order);
    expect(o.status).toBe(200);
    expect(o.body).toMatchObject({ emailed: true });
    const orderCalls = resend.splice(0);

    const r = await send('/api/reservation', reservation);
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ emailed: true });
    expect(r.body['ref']).toMatch(/^HR-[2-9A-HJ-NP-Z]{5}$/);
    const reservationCalls = resend.splice(0);

    // Two emails each: restaurant first, then guest. Identical apart from the content.
    expect(orderCalls).toHaveLength(2);
    expect(reservationCalls).toHaveLength(2);
    expect(reservationCalls.map(shape)).toEqual(orderCalls.map(shape));

    const [restaurant, guest] = reservationCalls;
    expect(shape(restaurant)).toMatchObject({
      auth: 'Bearer re_live_key',
      from: 'Haveli <orders@haveli.example>',
      to: ['kitchen@haveli.example'],
      replyTo: 'ana@example.com',
      attachments: [{ filename: 'haveli.png', content_type: 'image/png', content_id: 'haveli-seal', hasContent: true }],
    });
    expect(restaurant.body.subject).toBe('Table request · Sat 19 Dec 19:30 · 4 guests · Ana Popescu');
    expect(restaurant.body.html).toContain('cid:haveli-seal');
    expect(restaurant.headers['Idempotency-Key']).toBe(`${r.body['ref']}-restaurant`);

    expect(shape(guest)).toMatchObject({ to: ['ana@example.com'], replyTo: undefined });
    expect(guest.body.subject).toBe('Your table request at Haveli – Sat 19 Dec, 19:30');
    expect(guest.headers['Idempotency-Key']).toBe(`${r.body['ref']}-guest`);
  });

  it('sends table requests to RESERVATION_TO when it is set', async () => {
    await send('/api/reservation', reservation, env({ RESERVATION_TO: 'bookings@haveli.example' }));
    expect(resend[0].body.to).toEqual(['bookings@haveli.example']);
  });

  it.each([
    ['/api/order', order],
    ['/api/reservation', reservation],
  ])('%s: if the restaurant email fails, the guest gets nothing and sees an error', async (path, body) => {
    failResendCall = 0;
    const res = await send(path, body);
    expect(res).toEqual({ status: 502, body: { error: 'send' } });
    expect(resend).toHaveLength(1);
  });

  it.each([
    ['/api/order', order],
    ['/api/reservation', reservation],
  ])('%s: if only the guest email fails, it still succeeds with emailed: false', async (path, body) => {
    failResendCall = 1;
    const res = await send(path, body);
    expect(res.status).toBe(200);
    expect(res.body['emailed']).toBe(false);
  });

  it('refuses a token made for the other form', async () => {
    turnstileAction = 'order';
    const res = await worker.fetch(post('/api/reservation', reservation), env());
    // `send` sets the action itself, so call the worker directly with the order's action.
    expect(res.status).toBe(403);
    expect(resend).toHaveLength(0);
  });

  it('sends nothing when email is not configured', async () => {
    const res = await send('/api/reservation', reservation, env({ RESEND_API_KEY: '' }));
    expect(res).toEqual({ status: 503, body: { error: 'send' } });
    expect(resend).toHaveLength(0);
  });
});

describe('guests reading Urdu, Hindi or Arabic', () => {
  it.each(['ur', 'hi', 'ar'])('%s: orders and table requests go through, with English emails for now', async (lang) => {
    const o = await send('/api/order', { ...order, lang });
    expect(o.status).toBe(200);
    const r = await send('/api/reservation', { ...reservation, lang });
    expect(r.status).toBe(200);

    const [kitchen, guest, restaurant, reservationGuest] = resend;
    // The guest's emails fall back to English…
    expect(guest.body.subject).toMatch(/^Your Haveli order/);
    expect(reservationGuest.body.subject).toMatch(/^Your table request at Haveli/);
    expect(guest.body.html).toContain('<html lang="en"');
    // …and the restaurant is told which language the guest reads.
    const name = { ur: 'Urdu', hi: 'Hindi', ar: 'Arabic' }[lang];
    expect(kitchen.body.text).toContain(`Guest’s language: ${name}`);
    expect(restaurant.body.text).toContain(`Guest’s language: ${name}`);
    // Dishes are named in English in both order emails, so the kitchen can read them…
    expect(kitchen.body.text).toContain('2 × Chicken tikka');
    expect(guest.body.text).toContain('2 × Chicken tikka');
    // …while the thank-you screen keeps the guest's own language.
    expect((o.body['items'] as { name: string }[])[0].name).not.toBe('Chicken tikka');
  });

  it('refuses a language the site does not have', async () => {
    expect((await send('/api/order', { ...order, lang: 'fr' })).status).toBe(400);
    expect((await send('/api/reservation', { ...reservation, lang: 'fr' })).status).toBe(400);
  });
});
