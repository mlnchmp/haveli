import type { Env } from './env';

/** Cloudflare's always-pass Turnstile test secret: accepted only when DEV_MODE is on. */
const TEST_SECRETS = new Set([
  '1x0000000000000000000000000000000AA',
  '2x0000000000000000000000000000000AA',
  '3x0000000000000000000000000000000AA',
]);

export const isDev = (env: Env) => env.DEV_MODE === 'true';

/**
 * Only the site itself may post orders: the Origin header must be this worker's own
 * origin (or one listed in ALLOWED_ORIGINS, for local development).
 */
export function allowedOrigin(request: Request, env: Env): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) {
    return false;
  }
  const allowed = new Set([
    new URL(request.url).origin,
    ...(env.ALLOWED_ORIGINS ?? '')
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean),
  ]);
  return allowed.has(origin);
}

/**
 * Every limit must have room: per visitor IP, per guest email, and in total. Orders and
 * table requests share the limiters but count separately (`scope` prefixes the keys).
 */
export async function withinLimits(
  env: Env,
  ip: string,
  email: string,
  scope: 'order' | 'reservation' = 'order',
): Promise<boolean> {
  const prefix = scope === 'order' ? '' : `${scope}:`;
  const checks = await Promise.all([
    env.ORDER_IP_LIMIT.limit({ key: `${prefix}ip:${ip}` }),
    env.ORDER_EMAIL_LIMIT.limit({ key: `${prefix}email:${email}` }),
    env.ORDER_GLOBAL_LIMIT.limit({ key: `${prefix}all` }),
  ]);
  return checks.every((c) => c.success);
}

interface SiteVerify {
  success: boolean;
  hostname?: string;
  action?: string;
  'error-codes'?: string[];
}

/**
 * Asks Cloudflare whether the Turnstile token is genuine, unused, issued for this
 * site's hostname and for the form that sent it (`action`: the widget's action, 'order'
 * or 'reservation'). Tokens are single-use, so a token can't be replayed to send a
 * second email.
 */
export async function verifyHuman(
  env: Env,
  token: string,
  ip: string,
  request: Request,
  action: 'order' | 'reservation' = 'order',
): Promise<boolean> {
  const secret = env.TURNSTILE_SECRET;
  if (!secret) {
    return false;
  }
  const testing = TEST_SECRETS.has(secret);
  if (testing && !isDev(env)) {
    // A test key in production would let anyone through: refuse everything instead.
    console.error('TURNSTILE_SECRET is a test key but DEV_MODE is off; refusing orders.');
    return false;
  }
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  form.append('remoteip', ip);
  form.append('idempotency_key', crypto.randomUUID());
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form,
  });
  if (!res.ok) {
    return false;
  }
  const result = (await res.json()) as SiteVerify;
  if (!result.success) {
    return false;
  }
  if (testing) {
    return true; // test keys report a placeholder hostname and no action
  }
  return result.hostname === new URL(request.url).hostname && result.action === action;
}
