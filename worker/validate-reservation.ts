import { isLang, type Lang } from '../src/app/core/languages';
import { EMAIL_PATTERN, isPhone } from '../src/app/order/order.rules';
import { MAX_GUESTS, RESERVE_LIMITS, SEATINGS } from '../src/app/reserve/reserve.rules';
import { clean } from './validate';

/** A table request that passed every shape check, with its text cleaned. */
export interface ValidReservation {
  lang: Lang;
  name: string;
  phone: string;
  email: string;
  /** "YYYY-MM-DD"; whether it can be booked is `checkSlot`'s job. */
  date: string;
  /** One of `SEATINGS`. */
  time: string;
  guests: number;
  notes: string;
  token: string;
}

export type ReservationValidation =
  | { ok: true; reservation: ValidReservation }
  | { ok: false; bot?: true };

/** Checks the shape and content of a table request. Never trusts the browser. */
export function validateReservation(body: unknown): ReservationValidation {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false };
  }
  const b = body as Record<string, unknown>;

  // The honeypot: a field hidden from people. Only bots fill it in.
  if (typeof b['website'] !== 'string' || b['website'] !== '') {
    return { ok: false, bot: true };
  }

  const lang = isLang(b['lang']) ? b['lang'] : null;
  const name = clean(b['name'], RESERVE_LIMITS.name);
  const phone = clean(b['phone'], RESERVE_LIMITS.phone);
  const email = clean(b['email'], RESERVE_LIMITS.email)?.toLowerCase() ?? null;
  const notes = clean(b['notes'], RESERVE_LIMITS.notes, true);
  const date = typeof b['date'] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b['date']) ? b['date'] : null;
  const time = typeof b['time'] === 'string' && SEATINGS.includes(b['time']) ? b['time'] : null;
  const guests = b['guests'];
  const token = typeof b['token'] === 'string' && b['token'].length <= 2048 ? b['token'] : null;

  if (
    !lang ||
    !token ||
    !date ||
    !time ||
    typeof guests !== 'number' ||
    !Number.isInteger(guests) ||
    guests < 1 ||
    guests > MAX_GUESTS ||
    name === null ||
    name.length < 2 ||
    phone === null ||
    !isPhone(phone) ||
    email === null ||
    !EMAIL_PATTERN.test(email) ||
    notes === null
  ) {
    return { ok: false };
  }

  return { ok: true, reservation: { lang, name, phone, email, date, time, guests, notes, token } };
}
