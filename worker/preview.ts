import { customerEmail } from './email/customer';
import { kitchenEmail } from './email/kitchen';
import { LOGO_CID } from './email/layout';
import type { EmailOrder } from './email/order-email';
import {
  type EmailReservation,
  reservationGuestEmail,
  reservationRestaurantEmail,
} from './email/reservation-email';
import { addDays, bucharestNow, isOpenDay } from '../src/app/reserve/reserve.rules';

/** A sample order for previews. */
function sample(lang: 'en' | 'ro', mode: 'delivery' | 'collection'): EmailOrder {
  const ro = lang === 'ro';
  return {
    ref: 'HV-7K3QX',
    lang,
    mode,
    name: 'Ana Popescu',
    phone: '0721 123 456',
    email: 'ana@example.com',
    address: mode === 'delivery' ? 'Strada Vasile Lascăr 42, ap. 7, Sector 2' : '',
    when: '1h',
    notes: ro
      ? 'Extra picant la butter chicken, vă rog.\nSunați de două ori la interfon.'
      : 'Extra spicy on the butter chicken, please.\nRing the bell twice.',
    lines: [
      { id: 'butter-chicken', name: 'Butter chicken', price: 52, qty: 2 },
      { id: 'garlic-naan', name: ro ? 'Naan cu usturoi' : 'Garlic naan', price: 17, qty: 2 },
      { id: 'vegetable-samosa', name: ro ? 'Samosa cu legume' : 'Vegetable samosa', price: 28, qty: 1 },
      { id: 'mango-lassi', name: ro ? 'Lassi dulce' : 'Sweet lassi', price: 18, qty: 1 },
    ],
    total: 52 * 2 + 17 * 2 + 28 + 18,
    placedAt: new Date(),
  };
}

/** A sample table request for previews: the next open day, 19:30, four guests. */
function sampleReservation(lang: 'en' | 'ro'): EmailReservation {
  let date = addDays(bucharestNow().date, 7);
  while (!isOpenDay(date)) {
    date = addDays(date, 1);
  }
  return {
    ref: 'HR-4MW8T',
    lang,
    name: 'Ana Popescu',
    phone: '0721 123 456',
    email: 'ana@example.com',
    date,
    time: '19:30',
    guests: 4,
    notes:
      lang === 'ro'
        ? 'E ziua mamei mele. Unul dintre noi e alergic la nuci.'
        : 'It’s my mum’s birthday. One of us is allergic to nuts.',
    placedAt: new Date(),
  };
}

/**
 * Local development only (DEV_MODE):
 * /api/email-preview?kind=customer|kitchen|reservation-guest|reservation-restaurant&lang=en|ro&mode=delivery|collection
 * renders an email with sample data. Nothing is sent.
 */
export function previewEmail(request: Request): Response {
  const params = new URL(request.url).searchParams;
  const lang = params.get('lang') === 'ro' ? 'ro' : 'en';
  const mode = params.get('mode') === 'collection' ? 'collection' : 'delivery';
  const kind = params.get('kind');
  const mail =
    kind === 'reservation-guest'
      ? reservationGuestEmail(sampleReservation(lang))
      : kind === 'reservation-restaurant'
        ? reservationRestaurantEmail(sampleReservation(lang), lang)
        : kind === 'kitchen'
          ? kitchenEmail(sample(lang, mode), lang)
          : customerEmail(sample(lang, mode));
  // In the browser, show the logo from the site instead of the email attachment.
  const html = mail.html.replaceAll(`cid:${LOGO_CID}`, '/assets/email/haveli-seal.png');
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
