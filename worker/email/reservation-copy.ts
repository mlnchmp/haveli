import type { EmailLang } from './copy';

/** Table-request email copy in English and Romanian. Shared words come from `copy.ts`. */
const EN = {
  guests: (n: number) => `${n} ${n === 1 ? 'guest' : 'guests'}`,
  date: 'Date',
  time: 'Time',
  party: 'Party',
  name: 'Name',
  guest: {
    subject: (date: string, time: string) => `Your table request at Haveli – ${date}, ${time}`,
    preheader: (phone: string) =>
      `Thank you! We’ll call you on ${phone} to confirm your table.`,
    eyebrow: (ref: string) => `Table request ${ref}`,
    title: (name: string) => `Thank you, ${name}.`,
    lead: 'Your table request is with us.',
    confirmTitle: 'We’ll call you to confirm',
    confirm: (phone: string) =>
      `Someone from Haveli will call you on ${phone} to confirm your table, usually within a few hours while we’re open. Your table is booked once we’ve spoken.`,
    yourTable: 'Your table',
    details: 'Your details',
    notes: 'Your note to us',
    findUs: 'Find us',
    map: 'Open in Google Maps',
    change: 'Need to change or cancel? Call us on',
    why: 'You’re receiving this email because you asked for a table on the Haveli website.',
  },
  restaurant: {
    subject: (date: string, time: string, guests: string, name: string) =>
      `Table request · ${date} ${time} · ${guests} · ${name}`,
    preheader: (name: string, phone: string) => `Call ${name} on ${phone} to confirm.`,
    badge: 'Table request',
    callNow: (name: string) => `Call ${name} to confirm`,
    guest: 'Guest',
    notes: 'Note from the guest',
    noNotes: 'No note.',
    placed: 'Sent',
    language: 'Guest’s language',
    languages: { en: 'English', ro: 'Romanian', ur: 'Urdu', hi: 'Hindi', ar: 'Arabic' },
    reply: 'Reply to this email to write to the guest. Nothing is booked until you confirm.',
  },
};

export type ReservationCopy = typeof EN;

const RO: ReservationCopy = {
  guests: (n: number) =>
    `${n} ${n === 1 ? 'persoană' : n % 100 >= 20 || n % 100 === 0 ? 'de persoane' : 'persoane'}`,
  date: 'Data',
  time: 'Ora',
  party: 'Persoane',
  name: 'Nume',
  guest: {
    subject: (date: string, time: string) => `Cererea ta de rezervare la Haveli – ${date}, ${time}`,
    preheader: (phone: string) => `Mulțumim! Te sunăm la ${phone} ca să confirmăm masa.`,
    eyebrow: (ref: string) => `Cerere de rezervare ${ref}`,
    title: (name: string) => `Mulțumim, ${name}.`,
    lead: 'Cererea ta de rezervare a ajuns la noi.',
    confirmTitle: 'Te sunăm să confirmăm',
    confirm: (phone: string) =>
      `Cineva de la Haveli te va suna la ${phone} ca să confirme masa, de obicei în câteva ore, în programul nostru. Masa e rezervată după ce vorbim.`,
    yourTable: 'Masa ta',
    details: 'Datele tale',
    notes: 'Mesajul tău',
    findUs: 'Unde ne găsești',
    map: 'Deschide în Google Maps',
    change: 'Vrei să schimbi sau să anulezi? Sună-ne la',
    why: 'Primești acest email pentru că ai cerut o masă pe site-ul Haveli.',
  },
  restaurant: {
    subject: (date: string, time: string, guests: string, name: string) =>
      `Cerere de rezervare · ${date} ${time} · ${guests} · ${name}`,
    preheader: (name: string, phone: string) => `Sună la ${phone} pentru confirmare (${name}).`,
    badge: 'Cerere de rezervare',
    callNow: (name: string) => `Sună pentru confirmare: ${name}`,
    guest: 'Client',
    notes: 'Mesajul clientului',
    noNotes: 'Fără mesaj.',
    placed: 'Trimisă',
    language: 'Limba clientului',
    languages: { en: 'engleză', ro: 'română', ur: 'urdu', hi: 'hindi', ar: 'arabă' },
    reply: 'Răspunde la acest email ca să-i scrii clientului. Nimic nu e rezervat până nu confirmi.',
  },
};

export const RESERVATION_COPY: Record<EmailLang, ReservationCopy> = { en: EN, ro: RO };
