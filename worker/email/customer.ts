import { EMAIL_COPY, emailLang } from './copy';
import {
  brandHeader,
  C,
  DISPLAY,
  esc,
  escLines,
  footer,
  itemsTable,
  money,
  page,
  pairs,
  sectionTitle,
  TEXT,
  totalRow,
} from './layout';
import type { EmailOrder, RenderedEmail } from './order-email';

/**
 * The guest's confirmation, in the language they ordered in (English if the emails
 * don't have it yet, see `emailLang`): thank you, the call to
 * confirm, the order with prices, the details and their notes.
 */
export function customerEmail(order: EmailOrder): RenderedEmail {
  const lang = emailLang(order.lang);
  const t = EMAIL_COPY[lang];
  const c = t.customer;
  const mode = order.mode === 'delivery' ? t.delivery : t.collection;
  const when = t.whenOptions[order.when];
  const firstName = order.name.split(' ')[0];
  const where = order.mode === 'delivery' ? order.address : t.address;
  /** Keeps the number on one line. */
  const phone = order.phone.replace(/ /g, '\u00a0');

  const body = `
${brandHeader(t.city)}
<tr><td class="pad" style="padding:40px 40px 8px;">
  <p style="margin:0 0 14px;font-family:${TEXT};font-size:12px;line-height:1;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.crimson};">${esc(c.eyebrow(order.ref))}</p>
  <h1 class="h1" style="margin:0;font-family:${DISPLAY};font-weight:400;font-size:36px;line-height:1.08;color:${C.ink};">${esc(c.title(firstName))}</h1>
  <p style="margin:12px 0 0;font-family:${TEXT};font-size:18px;line-height:1.55;color:${C.ink2};">${esc(c.lead)}</p>
</td></tr>

<tr><td class="pad" style="padding:24px 40px 8px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.night};border-left:4px solid ${C.gold};">
  <tr><td style="padding:20px 22px;">
    <p style="margin:0 0 6px;font-family:${DISPLAY};font-size:20px;line-height:1.2;color:${C.yogurt};">${esc(c.callTitle)}</p>
    <p style="margin:0;font-family:${TEXT};font-size:15px;line-height:1.6;color:rgba(245,239,230,0.82);">${esc(c.call(phone))}</p>
  </td></tr>
  </table>
</td></tr>

<tr><td class="pad" style="padding:32px 40px 0;">
  ${sectionTitle(c.yourOrder)}
  ${itemsTable(order.lines)}
  <div style="height:12px;line-height:12px;">&nbsp;</div>
  ${pairs([
    [t.subtotal, money(order.total)],
    [order.mode === 'delivery' ? t.deliveryCost : t.collection, order.mode === 'delivery' ? t.freeInZone : t.free],
  ])}
  ${totalRow(t.total, order.total)}
</td></tr>

<tr><td class="pad" style="padding:36px 40px 0;">
  ${sectionTitle(c.details)}
  ${pairs([
    [t.how, mode],
    [t.when, when],
    [order.mode === 'delivery' ? t.address_ : t.collection, where],
    [t.phone, order.phone],
  ])}
</td></tr>

${
  order.notes
    ? `<tr><td class="pad" style="padding:32px 40px 0;">
  ${sectionTitle(c.notes)}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.yogurt};border-left:3px solid ${C.gold};">
  <tr><td style="padding:14px 18px;font-family:${TEXT};font-size:15px;line-height:1.6;font-style:italic;color:${C.ink};">${escLines(order.notes)}</td></tr>
  </table>
</td></tr>`
    : ''
}

<tr><td class="pad" style="padding:36px 40px 40px;">
  <p style="margin:0;font-family:${TEXT};font-size:15px;line-height:1.6;color:${C.ink2};">${esc(c.questions)} <a href="tel:+40212110390" style="color:${C.crimson};font-weight:600;text-decoration:none;">021 211 03 90</a>.</p>
</td></tr>

${footer({ address: t.address, hours: t.hours, note: c.why })}`;

  const text = [
    c.eyebrow(order.ref),
    '',
    c.title(firstName),
    c.lead,
    '',
    c.callTitle.toUpperCase(),
    c.call(order.phone),
    '',
    c.yourOrder.toUpperCase(),
    ...order.lines.map((l) => `${l.qty} × ${l.name} — ${money(l.qty * l.price)}`),
    '',
    `${t.subtotal}: ${money(order.total)}`,
    `${order.mode === 'delivery' ? t.deliveryCost : t.collection}: ${order.mode === 'delivery' ? t.freeInZone : t.free}`,
    `${t.total}: ${money(order.total)}`,
    '',
    c.details.toUpperCase(),
    `${t.how}: ${mode}`,
    `${t.when}: ${when}`,
    `${order.mode === 'delivery' ? t.address_ : t.collection}: ${where}`,
    `${t.phone}: ${order.phone}`,
    ...(order.notes ? ['', c.notes.toUpperCase(), order.notes] : []),
    '',
    `${c.questions} 021 211 03 90.`,
    '',
    `Haveli · ${t.address}`,
    t.hours,
  ].join('\n');

  return {
    subject: c.subject(order.ref),
    html: page({ lang, title: c.subject(order.ref), preheader: c.preheader(order.phone), body }),
    text,
  };
}
