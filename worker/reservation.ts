import type {
  ReservationErrorCode,
  ReservationResponse,
} from '../src/app/reserve/reserve.model';
import { checkSlot } from '../src/app/reserve/reserve.rules';
import {
  type EmailReservation,
  reservationGuestEmail,
  reservationRestaurantEmail,
} from './email/reservation-email';
import { deliver } from './email/send';
import type { Env } from './env';
import { fail as failWith, json, makeRef, readForm } from './http';
import { verifyHuman, withinLimits } from './security';
import { validateReservation } from './validate-reservation';

const fail = (error: ReservationErrorCode, status: number) => failWith(error, status);

/**
 * `POST /api/reservation`: a table request from the reserve section. Same protection
 * as orders (origin, size, honeypot, validation, rate limits, Turnstile), then the
 * restaurant gets the request (must succeed) and the guest a confirmation that it
 * arrived (best effort). Nothing is booked automatically: the restaurant calls back.
 */
export async function handleReservation(request: Request, env: Env): Promise<Response> {
  const to = env.RESERVATION_TO || env.ORDER_TO;
  if (!env.RESEND_API_KEY || !to || !env.ORDER_FROM) {
    console.error('Reservation email is not configured: set RESEND_API_KEY, ORDER_TO and ORDER_FROM.');
    return fail('send', 503);
  }

  // 1. Only the site itself, only JSON, only small bodies.
  const form = await readForm(request, env);
  if ('response' in form) {
    return form.response;
  }

  // 2. Shape, honeypot and field checks.
  const checked = validateReservation(form.body);
  if (!checked.ok) {
    return fail('invalid', 400);
  }
  const reservation = checked.reservation;
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';

  // 3. Rate limits, then the human check (single-use token, bound to this site and form).
  if (!(await withinLimits(env, ip, reservation.email, 'reservation'))) {
    return fail('rate', 429);
  }
  if (!(await verifyHuman(env, reservation.token, ip, request, 'reservation'))) {
    return fail('verify', 403);
  }

  // 4. A day and time we can actually seat them: not past, not Monday, not too soon.
  if (checkSlot(reservation.date, reservation.time)) {
    return fail('slot', 422);
  }

  // 5. Email the restaurant (must succeed), then the guest (best effort).
  const ref = makeRef('HR');
  const { token: _token, ...details } = reservation;
  const email: EmailReservation = { ...details, ref, placedAt: new Date() };
  const lang = env.KITCHEN_LANG === 'ro' ? 'ro' : 'en';
  const sent = await deliver(env, request, {
    ref,
    label: 'Restaurant',
    restaurant: { ...reservationRestaurantEmail(email, lang), to, replyTo: reservation.email, key: `${ref}-restaurant` },
    guest: { ...reservationGuestEmail(email), to: reservation.email },
  });
  if (!sent.ok) {
    return fail('send', 502);
  }
  const emailed = sent.emailed;

  const response: ReservationResponse = { ref, emailed };
  return json(response);
}
