import { EMAIL_COPY } from './copy';
import {
  button,
  C,
  DISPLAY,
  esc,
  escLines,
  footer,
  itemsTable,
  LOGO_CID,
  money,
  page,
  pairs,
  sectionTitle,
  TEXT,
  totalRow,
} from './layout';
import type { EmailOrder, RenderedEmail } from './order-email';

/**
 * The kitchen's copy of a new order, built to be read at a glance on a phone at the
 * pass: what, how, when and who to call, with a one-tap call button.
 */
export function kitchenEmail(order: EmailOrder, lang: 'en' | 'ro'): RenderedEmail {
  const t = EMAIL_COPY[lang];
  const k = t.kitchen;
  const mode = order.mode === 'delivery' ? t.delivery : t.collection;
  const when = t.whenOptions[order.when];
  const count = order.lines.reduce((n, l) => n + l.qty, 0);
  const tel = `tel:${order.phone.replace(/[^\d+]/g, '')}`;
  const placed = new Intl.DateTimeFormat(t.locale, {
    timeZone: 'Europe/Bucharest',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(order.placedAt);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${order.address}, București`)}`;

  const body = `
<tr><td class="pad" style="background:${C.night};padding:28px 40px 30px;border-bottom:3px solid ${C.crimson};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
    <td valign="middle">
      <span style="display:inline-block;padding:6px 10px;background:${C.crimson};font-family:${TEXT};font-size:12px;line-height:1;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.yogurtHi};">${esc(k.badge)}</span>
      <h1 class="h1" style="margin:14px 0 0;font-family:${DISPLAY};font-weight:400;font-size:38px;line-height:1;color:${C.yogurt};">${esc(order.ref)}</h1>
      <p style="margin:10px 0 0;font-family:${TEXT};font-size:17px;line-height:1.4;color:${C.goldHi};">${esc(mode)} &middot; ${esc(when)} &middot; ${esc(k.items(count))} &middot; <strong style="color:${C.yogurt};">${money(order.total)}</strong></p>
    </td>
    <td valign="top" align="right" width="64"><img src="cid:${LOGO_CID}" width="56" height="56" alt="Haveli" style="display:block;width:56px;height:56px;border:0;"></td>
  </tr></table>
</td></tr>

<tr><td class="pad" style="padding:32px 40px 0;">
  ${sectionTitle(k.guest)}
  <p style="margin:0;font-family:${DISPLAY};font-size:26px;line-height:1.15;color:${C.ink};">${esc(order.name)}</p>
  <p style="margin:6px 0 18px;font-family:${TEXT};font-size:18px;line-height:1.4;"><a href="${esc(tel)}" style="color:${C.crimson};font-weight:600;text-decoration:none;">${esc(order.phone)}</a></p>
  ${button(tel, k.callNow(order.name))}
  <div style="height:18px;line-height:18px;">&nbsp;</div>
  ${pairs(
    [
      [t.email, `<a href="mailto:${esc(order.email)}" style="color:${C.ink};">${esc(order.email)}</a>`],
      ...(order.mode === 'delivery'
        ? ([
            [
              t.address_,
              `${esc(order.address)}<br><a href="${esc(mapUrl)}" style="font-size:13px;color:${C.crimson};">${esc(k.map)}</a>`,
            ],
          ] as [string, string][])
        : []),
      [t.how, esc(mode)],
      [t.when, esc(when)],
    ],
    { html: true },
  )}
</td></tr>

<tr><td class="pad" style="padding:32px 40px 0;">
  ${sectionTitle(k.order)}
  ${itemsTable(order.lines)}
  ${totalRow(t.total, order.total)}
</td></tr>

<tr><td class="pad" style="padding:32px 40px 0;">
  ${sectionTitle(k.notes)}
  ${
    order.notes
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.saffronBg};border-left:4px solid ${C.saffron};">
  <tr><td style="padding:14px 18px;font-family:${TEXT};font-size:16px;line-height:1.6;color:${C.ink};">${escLines(order.notes)}</td></tr>
  </table>`
      : `<p style="margin:0;font-family:${TEXT};font-size:15px;color:${C.ink2};">${esc(k.noNotes)}</p>`
  }
</td></tr>

<tr><td class="pad" style="padding:28px 40px 36px;">
  ${pairs([
    [k.placed, placed],
    [k.language, k.languages[order.lang]],
  ])}
  <p style="margin:14px 0 0;font-family:${TEXT};font-size:13px;line-height:1.5;color:${C.ink2};">${esc(k.reply)}</p>
</td></tr>

${footer({ address: t.address, hours: t.hours })}`;

  const text = [
    `${k.badge.toUpperCase()} ${order.ref}`,
    `${mode} · ${when} · ${money(order.total)}`,
    '',
    `${k.guest}: ${order.name}`,
    `${t.phone}: ${order.phone}`,
    `${t.email}: ${order.email}`,
    ...(order.mode === 'delivery' ? [`${t.address_}: ${order.address}`] : []),
    '',
    k.order.toUpperCase(),
    ...order.lines.map((l) => `${l.qty} × ${l.name} — ${money(l.qty * l.price)}`),
    `${t.total}: ${money(order.total)}`,
    '',
    k.notes.toUpperCase(),
    order.notes || k.noNotes,
    '',
    `${k.placed}: ${placed}`,
    `${k.language}: ${k.languages[order.lang]}`,
  ].join('\n');

  const subject = k.subject(order.ref, mode, money(order.total), order.name);
  return {
    subject,
    html: page({ lang, title: subject, preheader: k.preheader(order.name, order.phone), body }),
    text,
  };
}
