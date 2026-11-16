/**
 * Building blocks for the order emails. Email clients need tables, inline styles and
 * web-safe fallbacks (Gmail drops <style> blocks in some views and ignores web fonts),
 * so every style here is inline and every font has a system fallback.
 */

/** The Haveli palette, from the site's design tokens. */
export const C = {
  crimson: '#a61c2e',
  crimsonDeep: '#861525',
  gold: '#be9c63',
  goldHi: '#d8bd8a',
  night: '#0b0e11',
  room: '#191c1e',
  yogurt: '#f5efe6',
  yogurtHi: '#fbf9f5',
  yogurt2: '#ebe1d1',
  ink: '#0b0e11',
  ink2: '#574e45',
  line: '#e3d8c6',
  saffron: '#e3a23b',
  saffronBg: '#fbf0dc',
} as const;

export const DISPLAY = `'Rozha One', Georgia, 'Times New Roman', serif`;
export const TEXT = `Mukta, 'Segoe UI', Helvetica, Arial, sans-serif`;

/** The seal, attached to the email inline (see send.ts), so it shows even offline. */
export const LOGO_CID = 'haveli-seal';

/** Escape text for HTML. Every value from the guest goes through this. */
export function esc(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Escaped, with line breaks kept (for notes). */
export const escLines = (value: string) => esc(value).replace(/\n/g, '<br>');

export const money = (amount: number) =>
  `${Number.isInteger(amount) ? amount : amount.toFixed(2)} lei`;

/** The whole email: page ground, a 600px card, hidden preheader text. */
export function page(opts: { lang: string; title: string; preheader: string; body: string }): string {
  return `<!doctype html>
<html lang="${esc(opts.lang)}" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${esc(opts.title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;500;600&family=Rozha+One&display=swap" rel="stylesheet">
<style>
  body { margin: 0; padding: 0; }
  a { color: ${C.crimson}; }
  @media (max-width: 620px) {
    .card { width: 100% !important; }
    .pad { padding-left: 24px !important; padding-right: 24px !important; }
    .h1 { font-size: 30px !important; }
    .stack { display: block !important; width: 100% !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:${C.yogurt};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(opts.preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.yogurt};">
<tr><td align="center" style="padding:32px 12px;">
<table role="presentation" class="card" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:${C.yogurtHi};border:1px solid ${C.line};">
${opts.body}
</table>
</td></tr>
</table>
</body>
</html>`;
}

/** A section heading: small, gold, letter-spaced, with a hairline. */
export function sectionTitle(text: string): string {
  return `<p style="margin:0 0 12px;font-family:${TEXT};font-size:12px;line-height:1;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.gold};">${esc(text)}</p>`;
}

/** The order lines: "2 × Butter chicken ........ 96 lei". */
export function itemsTable(lines: readonly { name: string; qty: number; price: number }[]): string {
  const rows = lines
    .map(
      (l) => `<tr>
  <td style="padding:12px 0;border-bottom:1px solid ${C.line};font-family:${TEXT};font-size:16px;line-height:1.4;color:${C.ink};">
    <span style="display:inline-block;min-width:34px;font-weight:600;color:${C.crimson};">${l.qty}&times;</span>${esc(l.name)}
    <br><span style="padding-left:34px;font-size:13px;color:${C.ink2};">${money(l.price)}</span>
  </td>
  <td align="right" valign="top" style="padding:12px 0;border-bottom:1px solid ${C.line};font-family:${TEXT};font-size:16px;line-height:1.4;font-weight:600;color:${C.ink};white-space:nowrap;">${money(l.qty * l.price)}</td>
</tr>`,
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`;
}

/** Label / value rows (subtotal, delivery, details). */
export function pairs(rows: readonly [string, string][], opts: { html?: boolean } = {}): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows
    .map(
      ([label, value]) => `<tr>
  <td valign="top" style="padding:6px 16px 6px 0;font-family:${TEXT};font-size:14px;line-height:1.5;color:${C.ink2};white-space:nowrap;">${esc(label)}</td>
  <td align="right" valign="top" style="padding:6px 0;font-family:${TEXT};font-size:14px;line-height:1.5;color:${C.ink};">${opts.html ? value : esc(value)}</td>
</tr>`,
    )
    .join('')}</table>`;
}

/** The total, large, in the display face. */
export function totalRow(label: string, amount: number): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;border-top:2px solid ${C.ink};">
<tr>
  <td style="padding:14px 0 0;font-family:${TEXT};font-size:15px;font-weight:600;color:${C.ink};">${esc(label)}</td>
  <td align="right" style="padding:10px 0 0;font-family:${DISPLAY};font-size:30px;line-height:1;color:${C.crimson};white-space:nowrap;">${money(amount)}</td>
</tr>
</table>`;
}

/** A notched-looking crimson button (a bulletproof table button: works in Outlook too). */
export function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td align="center" bgcolor="${C.crimson}" style="background:${C.crimson};border:1px solid ${C.crimsonDeep};">
  <a href="${esc(href)}" style="display:inline-block;padding:14px 26px;font-family:${TEXT};font-size:16px;font-weight:600;line-height:1;color:${C.yogurtHi};text-decoration:none;border:1px solid rgba(190,156,99,0.75);margin:4px;">${esc(label)}</a>
</td></tr></table>`;
}

/** The seal on a crimson band with the name beneath. */
export function brandHeader(city: string): string {
  return `<tr><td align="center" style="background:${C.crimson};padding:30px 24px 22px;border-bottom:3px solid ${C.gold};">
  <img src="cid:${LOGO_CID}" width="76" height="76" alt="Haveli" style="display:block;width:76px;height:76px;border:0;">
  <p style="margin:12px 0 0;font-family:${TEXT};font-size:12px;line-height:1;font-weight:600;letter-spacing:3px;text-transform:uppercase;color:${C.goldHi};">Haveli &middot; ${esc(city)}</p>
</td></tr>`;
}

/** Dark footer with the address, phone and hours. */
export function footer(lines: { address: string; hours: string; note?: string }): string {
  return `<tr><td class="pad" style="background:${C.night};padding:28px 40px;">
  <p style="margin:0 0 6px;font-family:${DISPLAY};font-size:20px;line-height:1.2;color:${C.yogurt};">Haveli</p>
  <p style="margin:0;font-family:${TEXT};font-size:14px;line-height:1.6;color:rgba(245,239,230,0.72);">
    ${esc(lines.address)}<br>
    <a href="tel:+40212110390" style="color:${C.goldHi};text-decoration:none;">021 211 03 90</a> &middot;
    <a href="tel:+40721721640" style="color:${C.goldHi};text-decoration:none;">0721 721 640</a><br>
    ${esc(lines.hours)}
  </p>
  ${lines.note ? `<p style="margin:16px 0 0;font-family:${TEXT};font-size:12px;line-height:1.5;color:rgba(245,239,230,0.45);">${esc(lines.note)}</p>` : ''}
</td></tr>`;
}
