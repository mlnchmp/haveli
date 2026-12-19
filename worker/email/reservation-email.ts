import type { Lang } from '../../src/app/core/languages';
import { parseDate } from '../../src/app/reserve/reserve.rules';
import { EMAIL_COPY, emailLang } from './copy';
import {
  brandHeader,
  button,
  C,
  DISPLAY,
  esc,
  escLines,
  footer,
  LOGO_CID,
  page,
  pairs,
  sectionTitle,
  TEXT,
} from './layout';
import type { RenderedEmail } from './order-email';
import { RESERVATION_COPY } from './reservation-copy';

/** Everything the emails show about one table request (already validated). */
export interface EmailReservation {
  ref: string;
  lang: Lang;
  name: string;
  phone: string;
  email: string;
  /** "YYYY-MM-DD". */
  date: string;
  /** "19:30". */
  time: string;
  guests: number;
  notes: string;
  placedAt: Date;
}

const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=Haveli%2C%20Strada%20Episcopul%20Radu%203%2C%20Bucure%C8%99ti';

/** "Saturday, 27 December 2026" / "sâmbătă, 27 decembrie 2026". */
export function longDate(date: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseDate(date)!);
}

/** "Sat 27 Dec" / "sâm., 27 dec.": for subject lines. */
function shortDate(date: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(parseDate(date)!);
}

/** The booking at a glance: three tiles, date · time · party, in the display face. */
function tableCard(cells: [string, string][]): string {
  /** The date is long ("Saturday, 26 December 2026"); the time and party are short. */
  const widths = [48, 24, 28];
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.yogurt};border:1px solid ${C.line};border-top:3px solid ${C.crimson};">
<tr>${cells
    .map(
      ([label, value], i) => `<td class="stack" width="${widths[i]}%" valign="top" style="padding:18px 20px;${i ? `border-left:1px solid ${C.line};` : ''}">
  <p style="margin:0 0 8px;font-family:${TEXT};font-size:11px;line-height:1;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.ink2};">${esc(label)}</p>
  <p style="margin:0;font-family:${DISPLAY};font-size:22px;line-height:1.2;color:${C.ink};">${esc(value)}</p>
</td>`,
    )
    .join('')}</tr>
</table>`;
}

/**
 * The guest's confirmation that the request arrived, in their language: thank you,
 * the call to confirm, the table asked for, their details and how to find us.
 */
export function reservationGuestEmail(r: EmailReservation): RenderedEmail {
  const lang = emailLang(r.lang);
  const t = EMAIL_COPY[lang];
  const rc = RESERVATION_COPY[lang];
  const g = rc.guest;
  const firstName = r.name.split(' ')[0];
  const date = longDate(r.date, t.locale);
  /** Keeps the number on one line. */
  const phone = r.phone.replace(/ /g, ' ');

  const body = `
${brandHeader(t.city)}
<tr><td class="pad" style="padding:40px 40px 8px;">
  <p style="margin:0 0 14px;font-family:${TEXT};font-size:12px;line-height:1;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.crimson};">${esc(g.eyebrow(r.ref))}</p>
  <h1 class="h1" style="margin:0;font-family:${DISPLAY};font-weight:400;font-size:36px;line-height:1.08;color:${C.ink};">${esc(g.title(firstName))}</h1>
  <p style="margin:12px 0 0;font-family:${TEXT};font-size:18px;line-height:1.55;color:${C.ink2};">${esc(g.lead)}</p>
</td></tr>

<tr><td class="pad" style="padding:28px 40px 0;">
  ${sectionTitle(g.yourTable)}
  ${tableCard([
    [rc.date, date],
    [rc.time, r.time],
    [rc.party, rc.guests(r.guests)],
  ])}
</td></tr>

<tr><td class="pad" style="padding:24px 40px 8px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.night};border-left:4px solid ${C.gold};">
  <tr><td style="padding:20px 22px;">
    <p style="margin:0 0 6px;font-family:${DISPLAY};font-size:20px;line-height:1.2;color:${C.yogurt};">${esc(g.confirmTitle)}</p>
    <p style="margin:0;font-family:${TEXT};font-size:15px;line-height:1.6;color:rgba(245,239,230,0.82);">${esc(g.confirm(phone))}</p>
  </td></tr>
  </table>
</td></tr>

<tr><td class="pad" style="padding:32px 40px 0;">
  ${sectionTitle(g.details)}
  ${pairs([
    [rc.name, r.name],
    [t.phone, r.phone],
    [t.email, r.email],
  ])}
</td></tr>

${
  r.notes
    ? `<tr><td class="pad" style="padding:32px 40px 0;">
  ${sectionTitle(g.notes)}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.yogurt};border-left:3px solid ${C.gold};">
  <tr><td style="padding:14px 18px;font-family:${TEXT};font-size:15px;line-height:1.6;font-style:italic;color:${C.ink};">${escLines(r.notes)}</td></tr>
  </table>
</td></tr>`
    : ''
}

<tr><td class="pad" style="padding:32px 40px 0;">
  ${sectionTitle(g.findUs)}
  <p style="margin:0;font-family:${TEXT};font-size:15px;line-height:1.6;color:${C.ink};">${esc(t.address)}<br><a href="${MAP_URL}" style="font-size:14px;color:${C.crimson};">${esc(g.map)}</a></p>
</td></tr>

<tr><td class="pad" style="padding:32px 40px 40px;">
  <p style="margin:0;font-family:${TEXT};font-size:15px;line-height:1.6;color:${C.ink2};">${esc(g.change)} <a href="tel:+40212110390" style="color:${C.crimson};font-weight:600;text-decoration:none;">021 211 03 90</a>.</p>
</td></tr>

${footer({ address: t.address, hours: t.hours, note: g.why })}`;

  const text = [
    g.eyebrow(r.ref),
    '',
    g.title(firstName),
    g.lead,
    '',
    g.yourTable.toUpperCase(),
    `${rc.date}: ${date}`,
    `${rc.time}: ${r.time}`,
    `${rc.party}: ${rc.guests(r.guests)}`,
    '',
    g.confirmTitle.toUpperCase(),
    g.confirm(r.phone),
    '',
    g.details.toUpperCase(),
    `${rc.name}: ${r.name}`,
    `${t.phone}: ${r.phone}`,
    `${t.email}: ${r.email}`,
    ...(r.notes ? ['', g.notes.toUpperCase(), r.notes] : []),
    '',
    g.findUs.toUpperCase(),
    t.address,
    MAP_URL,
    '',
    `${g.change} 021 211 03 90.`,
    '',
    `Haveli · ${t.address}`,
    t.hours,
  ].join('\n');

  const subject = g.subject(shortDate(r.date, t.locale), r.time);
  return {
    subject,
    html: page({ lang, title: subject, preheader: g.preheader(r.phone), body }),
    text,
  };
}

/**
 * The restaurant's copy of a table request, built to be handled from a phone: when,
 * how many, who to call, with a one-tap call button. Reply-to is the guest.
 */
export function reservationRestaurantEmail(r: EmailReservation, lang: 'en' | 'ro'): RenderedEmail {
  const t = EMAIL_COPY[lang];
  const rc = RESERVATION_COPY[lang];
  const k = rc.restaurant;
  const tel = `tel:${r.phone.replace(/[^\d+]/g, '')}`;
  const date = longDate(r.date, t.locale);
  const guests = rc.guests(r.guests);
  const placed = new Intl.DateTimeFormat(t.locale, {
    timeZone: 'Europe/Bucharest',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(r.placedAt);

  const body = `
<tr><td class="pad" style="background:${C.night};padding:28px 40px 30px;border-bottom:3px solid ${C.crimson};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
    <td valign="middle">
      <span style="display:inline-block;padding:6px 10px;background:${C.crimson};font-family:${TEXT};font-size:12px;line-height:1;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.yogurtHi};">${esc(k.badge)}</span>
      <h1 class="h1" style="margin:14px 0 0;font-family:${DISPLAY};font-weight:400;font-size:34px;line-height:1.1;color:${C.yogurt};">${esc(date)}</h1>
      <p style="margin:10px 0 0;font-family:${TEXT};font-size:17px;line-height:1.4;color:${C.goldHi};"><strong style="color:${C.yogurt};">${esc(r.time)}</strong> &middot; ${esc(guests)} &middot; ${esc(r.ref)}</p>
    </td>
    <td valign="top" align="right" width="64"><img src="cid:${LOGO_CID}" width="56" height="56" alt="Haveli" style="display:block;width:56px;height:56px;border:0;"></td>
  </tr></table>
</td></tr>

<tr><td class="pad" style="padding:32px 40px 0;">
  ${sectionTitle(k.guest)}
  <p style="margin:0;font-family:${DISPLAY};font-size:26px;line-height:1.15;color:${C.ink};">${esc(r.name)}</p>
  <p style="margin:6px 0 18px;font-family:${TEXT};font-size:18px;line-height:1.4;"><a href="${esc(tel)}" style="color:${C.crimson};font-weight:600;text-decoration:none;">${esc(r.phone)}</a></p>
  ${button(tel, k.callNow(r.name))}
  <div style="height:18px;line-height:18px;">&nbsp;</div>
  ${pairs(
    [
      [t.email, `<a href="mailto:${esc(r.email)}" style="color:${C.ink};">${esc(r.email)}</a>`],
      [rc.date, esc(date)],
      [rc.time, esc(r.time)],
      [rc.party, esc(guests)],
    ],
    { html: true },
  )}
</td></tr>

<tr><td class="pad" style="padding:32px 40px 0;">
  ${sectionTitle(k.notes)}
  ${
    r.notes
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.saffronBg};border-left:4px solid ${C.saffron};">
  <tr><td style="padding:14px 18px;font-family:${TEXT};font-size:16px;line-height:1.6;color:${C.ink};">${escLines(r.notes)}</td></tr>
  </table>`
      : `<p style="margin:0;font-family:${TEXT};font-size:15px;color:${C.ink2};">${esc(k.noNotes)}</p>`
  }
</td></tr>

<tr><td class="pad" style="padding:28px 40px 36px;">
  ${pairs([
    [k.placed, placed],
    [k.language, k.languages[r.lang]],
  ])}
  <p style="margin:14px 0 0;font-family:${TEXT};font-size:13px;line-height:1.5;color:${C.ink2};">${esc(k.reply)}</p>
</td></tr>

${footer({ address: t.address, hours: t.hours })}`;

  const text = [
    `${k.badge.toUpperCase()} ${r.ref}`,
    `${date} · ${r.time} · ${guests}`,
    '',
    `${k.guest}: ${r.name}`,
    `${t.phone}: ${r.phone}`,
    `${t.email}: ${r.email}`,
    '',
    k.notes.toUpperCase(),
    r.notes || k.noNotes,
    '',
    `${k.placed}: ${placed}`,
    `${k.language}: ${k.languages[r.lang]}`,
    '',
    k.reply,
  ].join('\n');

  const subject = k.subject(shortDate(r.date, t.locale), r.time, guests, r.name);
  return {
    subject,
    html: page({ lang, title: subject, preheader: k.preheader(r.name, r.phone), body }),
    text,
  };
}
