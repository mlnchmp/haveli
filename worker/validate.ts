import { isLang, type Lang } from '../src/app/core/languages';
import type { OrderMode } from '../src/app/order/order.model';
import {
  EMAIL_PATTERN,
  isPhone,
  LIMITS,
  MAX_LINES,
  MAX_QTY,
  WHEN_KEYS,
  WhenKey,
} from '../src/app/order/order.rules';

/** A request body that passed every check, with its text cleaned. */
export interface ValidOrder {
  lang: Lang;
  mode: OrderMode;
  name: string;
  phone: string;
  email: string;
  address: string;
  when: WhenKey;
  notes: string;
  items: { id: string; qty: number }[];
  token: string;
}

export type Validation = { ok: true; order: ValidOrder } | { ok: false; bot?: true };

/**
 * Trim, drop control characters (keeping line breaks in notes) and collapse runs of
 * whitespace, so nothing odd reaches an email header or body.
 */
export function clean(value: unknown, max: number, multiline = false): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  let text = value.normalize('NFC').replace(multiline ? /[^\P{C}\n]/gu : /\p{C}/gu, '');
  text = multiline
    ? text.replace(/[^\S\n]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim()
    : text.replace(/\s+/g, ' ').trim();
  return text.length <= max ? text : null;
}

/** Checks the shape and content of an order request. Never trusts the browser. */
export function validate(body: unknown): Validation {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false };
  }
  const b = body as Record<string, unknown>;

  // The honeypot: a field hidden from people. Only bots fill it in.
  if (typeof b['website'] !== 'string' || b['website'] !== '') {
    return { ok: false, bot: true };
  }

  const lang = isLang(b['lang']) ? b['lang'] : null;
  const mode = b['mode'] === 'delivery' || b['mode'] === 'collection' ? b['mode'] : null;
  const when = WHEN_KEYS.includes(b['when'] as WhenKey) ? (b['when'] as WhenKey) : null;
  const name = clean(b['name'], LIMITS.name);
  const phone = clean(b['phone'], LIMITS.phone);
  const email = clean(b['email'], LIMITS.email)?.toLowerCase() ?? null;
  const address = clean(b['address'], LIMITS.address);
  const notes = clean(b['notes'], LIMITS.notes, true);
  const token = typeof b['token'] === 'string' && b['token'].length <= 2048 ? b['token'] : null;

  if (
    !lang ||
    !mode ||
    !when ||
    !token ||
    name === null ||
    name.length < 2 ||
    phone === null ||
    !isPhone(phone) ||
    email === null ||
    !EMAIL_PATTERN.test(email) ||
    address === null ||
    (mode === 'delivery' && address.length < 4) ||
    notes === null
  ) {
    return { ok: false };
  }

  const raw = b['items'];
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_LINES) {
    return { ok: false };
  }
  const items: { id: string; qty: number }[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    const id = (entry as { id?: unknown })?.id;
    const qty = (entry as { qty?: unknown })?.qty;
    if (
      typeof id !== 'string' ||
      !/^[a-z0-9-]{1,64}$/.test(id) ||
      seen.has(id) ||
      typeof qty !== 'number' ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > MAX_QTY
    ) {
      return { ok: false };
    }
    seen.add(id);
    items.push({ id, qty });
  }

  return {
    ok: true,
    order: {
      lang,
      mode,
      name,
      phone,
      email,
      address: mode === 'delivery' ? address : '',
      when,
      notes,
      items,
      token,
    },
  };
}
