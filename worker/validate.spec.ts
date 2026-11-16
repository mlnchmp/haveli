import { describe, expect, it } from 'vitest';
import { customerEmail } from './email/customer';
import { kitchenEmail } from './email/kitchen';
import type { EmailOrder } from './email/order-email';
import { validate } from './validate';

const good = {
  lang: 'en',
  mode: 'delivery',
  name: 'Ana Popescu',
  phone: '0721 123 456',
  email: 'Ana@Example.com',
  address: 'Strada Test 1',
  when: '1h',
  notes: 'Ring twice',
  items: [{ id: 'butter-chicken', qty: 2 }],
  token: 'tok',
  website: '',
};

describe('validate', () => {
  it('accepts a good order and cleans it', () => {
    const r = validate({ ...good, name: '  Ana \u0000 Popescu\r\n ' });
    expect(r).toMatchObject({ ok: true, order: { name: 'Ana Popescu', email: 'ana@example.com' } });
  });

  it('drops the address for collection', () => {
    const r = validate({ ...good, mode: 'collection', address: 'ignored' });
    expect(r.ok && r.order.address).toBe('');
  });

  it.each([
    ['honeypot filled', { website: 'http://spam' }],
    ['bad email', { email: 'nope' }],
    ['header injection in email', { email: 'a@b.com\nBcc: x@y.com' }],
    ['bad phone', { phone: '12' }],
    ['unknown "when"', { when: 'tomorrow' }],
    ['no items', { items: [] }],
    ['too many of a dish', { items: [{ id: 'naan', qty: 31 }] }],
    ['fractional qty', { items: [{ id: 'naan', qty: 1.5 }] }],
    ['duplicate dish', { items: [{ id: 'naan', qty: 1 }, { id: 'naan', qty: 1 }] }],
    ['odd dish id', { items: [{ id: '../menu', qty: 1 }] }],
    ['notes too long', { notes: 'x'.repeat(501) }],
    ['missing token', { token: undefined }],
    ['no address for delivery', { address: '' }],
  ])('rejects %s', (_, change) => {
    expect(validate({ ...good, ...change }).ok).toBe(false);
  });

  it('flags the honeypot as a bot', () => {
    expect(validate({ ...good, website: 'x' })).toEqual({ ok: false, bot: true });
  });
});

describe('order emails', () => {
  const order: EmailOrder = {
    ref: 'HV-ABCDE',
    lang: 'en',
    mode: 'delivery',
    name: '<script>alert(1)</script>',
    phone: '0721 123 456',
    email: 'ana@example.com',
    address: '<img src=x onerror=alert(1)>',
    when: '1h',
    notes: 'Line one\n<b>bold</b>',
    lines: [{ id: 'naan', name: 'Naan', price: 10, qty: 3 }],
    total: 30,
    placedAt: new Date('2026-11-16T18:00:00Z'),
  };

  it('escapes everything the guest typed', () => {
    for (const mail of [customerEmail(order), kitchenEmail(order, 'en')]) {
      expect(mail.html).not.toContain('<script>');
      expect(mail.html).not.toContain('<img src=x');
      expect(mail.html).not.toContain('<b>bold</b>');
      expect(mail.html).toContain('&lt;b&gt;bold&lt;/b&gt;');
    }
  });

  it('shows the order, total and the call to confirm', () => {
    const mail = customerEmail({ ...order, name: 'Ana Popescu' });
    expect(mail.subject).toContain('HV-ABCDE');
    expect(mail.html).toContain('Thank you, Ana.');
    expect(mail.text).toContain('3 × Naan — 30 lei');
    expect(mail.text).toContain('will call you on 0721 123 456');
    expect(mail.html).toContain('0721\u00a0123\u00a0456'); // kept on one line
  });
});
