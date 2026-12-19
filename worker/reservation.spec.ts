import { describe, expect, it } from 'vitest';
import { checkSlot, isOpenDay, SEATINGS, seatingsOn } from '../src/app/reserve/reserve.rules';
import {
  type EmailReservation,
  reservationGuestEmail,
  reservationRestaurantEmail,
} from './email/reservation-email';
import { validateReservation } from './validate-reservation';

/** Friday 18 December 2026, 15:10 in Bucharest (UTC+2 in winter). */
const NOW = new Date('2026-12-18T13:10:00Z');

describe('reservation rules', () => {
  it('lists seatings from 12:00 to 21:30 every half hour', () => {
    expect(SEATINGS[0]).toBe('12:00');
    expect(SEATINGS.at(-1)).toBe('21:30');
    expect(SEATINGS).toHaveLength(20);
  });

  it('knows we close on Mondays', () => {
    expect(isOpenDay('2026-12-21')).toBe(false); // Monday
    expect(isOpenDay('2026-12-22')).toBe(true);
  });

  it('offers only seatings at least an hour away today', () => {
    expect(seatingsOn('2026-12-18', NOW)[0]).toBe('16:30');
    expect(seatingsOn('2026-12-19', NOW)[0]).toBe('12:00');
  });

  it.each([
    ['a good slot', '2026-12-19', '19:30', null],
    ['later today', '2026-12-18', '20:00', null],
    ['too soon today', '2026-12-18', '16:00', 'time'],
    ['yesterday', '2026-12-17', '19:30', 'date'],
    ['a Monday', '2026-12-21', '19:30', 'closed'],
    ['too far ahead', '2027-04-01', '19:30', 'date'],
    ['not a date', '2026-02-30', '19:30', 'date'],
    ['not a seating', '2026-12-19', '19:45', 'time'],
  ])('%s', (_, date, time, problem) => {
    expect(checkSlot(date, time, NOW)).toBe(problem);
  });
});

const good = {
  lang: 'en',
  name: 'Ana Popescu',
  phone: '0721 123 456',
  email: 'Ana@Example.com',
  date: '2026-12-19',
  time: '19:30',
  guests: 4,
  notes: 'Birthday',
  token: 'tok',
  website: '',
};

describe('validateReservation', () => {
  it('accepts a good request and cleans it', () => {
    const r = validateReservation({ ...good, name: '  Ana \u0000 Popescu\r\n ' });
    expect(r).toMatchObject({
      ok: true,
      reservation: { name: 'Ana Popescu', email: 'ana@example.com', guests: 4 },
    });
  });

  it.each([
    ['honeypot filled', { website: 'http://spam' }],
    ['bad email', { email: 'nope' }],
    ['header injection in email', { email: 'a@b.com\nBcc: x@y.com' }],
    ['bad phone', { phone: '12' }],
    ['no guests', { guests: 0 }],
    ['too many guests', { guests: 13 }],
    ['fractional guests', { guests: 2.5 }],
    ['guests as text', { guests: '4' }],
    ['odd time', { time: '19:31' }],
    ['bad date shape', { date: '19/12/2026' }],
    ['no token', { token: undefined }],
    ['unknown language', { lang: 'fr' }],
    ['long notes', { notes: 'x'.repeat(501) }],
  ])('refuses %s', (_, patch) => {
    expect(validateReservation({ ...good, ...patch }).ok).toBe(false);
  });
});

describe('reservation emails', () => {
  const r: EmailReservation = {
    ref: 'HR-4MW8T',
    lang: 'en',
    name: 'Ana <b>Popescu</b>',
    phone: '0721 123 456',
    email: 'ana@example.com',
    date: '2026-12-19',
    time: '19:30',
    guests: 4,
    notes: 'Nut allergy\n<script>x</script>',
    placedAt: NOW,
  };

  it('tells the guest what they asked for, escaped', () => {
    const mail = reservationGuestEmail(r);
    expect(mail.subject).toContain('19:30');
    expect(mail.html).toContain('Saturday, 19 December 2026');
    expect(mail.html).toContain('4 guests');
    expect(mail.html).not.toContain('<script>');
    expect(mail.html).not.toContain('<b>Popescu');
    expect(mail.text).toContain('Nut allergy');
  });

  it('gives the restaurant a call button and the note, in its language', () => {
    const mail = reservationRestaurantEmail(r, 'ro');
    expect(mail.subject).toMatch(/^Cerere de rezervare/);
    expect(mail.html).toContain('tel:0721123456');
    expect(mail.html).toContain('4 persoane');
    expect(mail.html).toContain('&lt;script&gt;');
  });

  it('speaks Romanian to a Romanian guest', () => {
    const mail = reservationGuestEmail({ ...r, lang: 'ro', guests: 1 });
    expect(mail.html).toContain('1 persoană');
    expect(mail.html).toContain('decembrie');
  });
});
