import { en } from '../../src/app/core/i18n/en';
import { ro } from '../../src/app/core/i18n/ro';

/** Email copy in English and Romanian. The "when" labels come from the site's copy. */
const EN = {
  locale: 'en-GB',
  whenOptions: en.basket.whenOptions,
  pieces: en.dish.pieces,
  restaurant: 'Haveli Indian Restaurant',
  city: 'Bucharest',
  address: 'Strada Episcopul Radu 3, Bucharest',
  hours: 'Tuesday to Sunday, 12:00 to 23:00',
  delivery: 'Delivery',
  collection: 'Collection',
  subtotal: 'Subtotal',
  deliveryCost: 'Delivery',
  freeInZone: 'Free in our zone',
  free: 'Free',
  total: 'Total',
  when: 'When',
  how: 'How',
  address_: 'Address',
  phone: 'Phone',
  email: 'Email',
  customer: {
    subject: (ref: string) => `Your Haveli order ${ref} – we’ll call to confirm`,
    preheader: (phone: string) =>
      `Thank you! We’ll call you on ${phone} in a few minutes to confirm your order.`,
    eyebrow: (ref: string) => `Order ${ref}`,
    title: (name: string) => `Thank you, ${name}.`,
    lead: 'Your order is with our kitchen.',
    callTitle: 'We’ll call you to confirm',
    call: (phone: string) =>
      `Someone from Haveli will call you on ${phone} in the next few minutes to confirm your order. Your order is placed once we’ve spoken.`,
    yourOrder: 'Your order',
    details: 'Details',
    notes: 'Your notes for the kitchen',
    questions: 'Questions or changes? Call us on',
    why: 'You’re receiving this email because you placed an order on the Haveli website.',
  },
  kitchen: {
    subject: (ref: string, mode: string, total: string, name: string) =>
      `New order ${ref} · ${mode} · ${total} · ${name}`,
    preheader: (name: string, phone: string) => `Call ${name} on ${phone} to confirm.`,
    badge: 'New order',
    items: (n: number) => `${n} ${n === 1 ? 'item' : 'items'}`,
    callNow: (name: string) => `Call ${name} to confirm`,
    guest: 'Guest',
    order: 'Order',
    notes: 'Notes from the guest',
    noNotes: 'No notes.',
    placed: 'Placed',
    language: 'Guest’s language',
    languages: { en: 'English', ro: 'Romanian', ur: 'Urdu', hi: 'Hindi', ar: 'Arabic' },
    map: 'Open in Google Maps',
    reply: 'Reply to this email to write to the guest.',
  },
};

export type EmailCopy = typeof EN;

const RO: EmailCopy = {
  locale: 'ro-RO',
  whenOptions: ro.basket.whenOptions,
  pieces: ro.dish.pieces,
  restaurant: 'Haveli Indian Restaurant',
  city: 'București',
  address: 'Strada Episcopul Radu 3, București',
  hours: 'De marți până duminică, 12:00 – 23:00',
  delivery: 'Livrare',
  collection: 'Ridicare',
  subtotal: 'Subtotal',
  deliveryCost: 'Livrare',
  freeInZone: 'Gratuită în zona noastră',
  free: 'Gratuit',
  total: 'Total',
  when: 'Când',
  how: 'Cum',
  address_: 'Adresa',
  phone: 'Telefon',
  email: 'Email',
  customer: {
    subject: (ref: string) => `Comanda ta Haveli ${ref} – te sunăm să confirmăm`,
    preheader: (phone: string) =>
      `Mulțumim! Te sunăm la ${phone} în câteva minute ca să confirmăm comanda.`,
    eyebrow: (ref: string) => `Comanda ${ref}`,
    title: (name: string) => `Mulțumim, ${name}.`,
    lead: 'Comanda ta a ajuns la bucătăria noastră.',
    callTitle: 'Te sunăm să confirmăm',
    call: (phone: string) =>
      `Cineva de la Haveli te va suna la ${phone} în următoarele minute ca să confirme comanda. Comanda e plasată după ce vorbim.`,
    yourOrder: 'Comanda ta',
    details: 'Detalii',
    notes: 'Notele tale pentru bucătărie',
    questions: 'Întrebări sau modificări? Sună-ne la',
    why: 'Primești acest email pentru că ai plasat o comandă pe site-ul Haveli.',
  },
  kitchen: {
    subject: (ref: string, mode: string, total: string, name: string) =>
      `Comandă nouă ${ref} · ${mode} · ${total} · ${name}`,
    preheader: (name: string, phone: string) => `Sună la ${phone} pentru confirmare (${name}).`,
    badge: 'Comandă nouă',
    items: (n: number) => `${n} ${n === 1 ? 'produs' : n % 100 >= 20 || n % 100 === 0 ? 'de produse' : 'produse'}`,
    callNow: (name: string) => `Sună pentru confirmare: ${name}`,
    guest: 'Client',
    order: 'Comanda',
    notes: 'Notele clientului',
    noNotes: 'Fără note.',
    placed: 'Plasată',
    language: 'Limba clientului',
    languages: { en: 'engleză', ro: 'română', ur: 'urdu', hi: 'hindi', ar: 'arabă' },
    map: 'Deschide în Google Maps',
    reply: 'Răspunde la acest email ca să-i scrii clientului.',
  },
};

export type EmailLang = 'en' | 'ro';

export const EMAIL_COPY: Record<EmailLang, EmailCopy> = { en: EN, ro: RO };

/**
 * The language a guest's email is written in: theirs if the emails have it, English
 * otherwise (Urdu, Hindi and Arabic guests get English emails for now).
 */
export const emailLang = (lang: string): EmailLang => (lang === 'ro' ? 'ro' : 'en');
