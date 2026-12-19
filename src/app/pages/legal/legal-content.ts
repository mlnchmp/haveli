import { COMPANY } from '../../core/company';
import type { Lang } from '../../core/language.service';
import { DELIVERY_MINIMUM } from '../../order/order.rules';

/**
 * The privacy policy and order terms, in English and Romanian.
 * DRAFTS: written from how the site actually works; have them checked by your lawyer
 * or accountant. Company details come from `core/company.ts`.
 */
export type LegalDoc = 'privacy' | 'terms';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalText {
  title: string;
  /** One line under the title: what the page is about. */
  lead: string;
  updated: string;
  sections: LegalSection[];
}

const UPDATED = '21.11.2026';
const c = COMPANY;
const reg = c.registration ? `, ${c.registration}` : '';
/** The phone number never splits across lines. */
const phone = c.phone.replace(/ /g, '\u00a0');
const contactEn = c.email ? `${phone} or ${c.email}` : phone;
const contactRo = c.email ? `${phone} sau ${c.email}` : phone;

const privacyEn: LegalText = {
  title: 'Privacy policy',
  lead: 'What we do with your details when you order, and what we never do. No tracking, no ads.',
  updated: `Last updated ${UPDATED}`,
  sections: [
    {
      heading: 'Who we are',
      paragraphs: [
        `Haveli (Strada Episcopul Radu 3, Sector 2, Bucharest) is run by ${c.name}, CUI ${c.cui}${reg}, registered office ${c.office}. We are the controller of the personal data described here. Contact us at ${contactEn}.`,
      ],
    },
    {
      heading: 'Orders placed on this site',
      paragraphs: [
        'When you order, we ask for your name, phone number, email address, delivery address (for delivery) and any notes, together with the dishes you chose.',
        'We use them only to prepare and deliver your order, to send you a confirmation and to call you about it. The legal basis is the contract you ask us to perform (GDPR art. 6(1)(b)), and our legal accounting duties for the receipt (art. 6(1)(c)).',
        'Your order reaches us as an email. We keep order emails for up to 6 months to handle questions or complaints, then delete them; accounting records are kept for as long as Romanian law requires.',
      ],
    },
    {
      heading: 'Table requests',
      paragraphs: [
        'When you ask for a table with our form, we ask for your name, phone number and email address, the date, time and number of guests, and any note you add.',
        'We use them only to arrange your table, to send you a confirmation that your request arrived and to call you about it. The legal basis is the steps you ask us to take before a booking (GDPR art. 6(1)(b)).',
        'Your request reaches us as an email. We delete table-request emails within 3 months of the date you asked for. Booking through ialoc is covered by ialoc’s own privacy policy.',
      ],
    },
    {
      heading: 'Keeping the forms safe',
      paragraphs: [
        'To stop automated spam, the order and table-request forms use Cloudflare Turnstile and limit how many requests can be sent from one connection. This processes your IP address and basic browser information, on the basis of our legitimate interest in protecting the service (art. 6(1)(f)).',
      ],
    },
    {
      heading: 'What we keep on your device',
      paragraphs: [
        'We use no cookies for analytics or advertising, and no tracking of any kind.',
        'If you accept in the banner, we keep your tiffin (the dishes, quantities, and delivery or collection) and your language on your device between visits. If you refuse, they last only until you close the tab, and ordering works the same. We also remember your choice so we don’t ask again. You can change it any time with “Cookie settings” at the bottom of the page.',
        'Your name, phone, email and address are never stored on your device.',
      ],
    },
    {
      heading: 'Who else handles your data',
      paragraphs: [
        'Cloudflare, Inc. hosts the site and runs Turnstile. Resend, Inc. delivers the order, table-request and confirmation emails. Both may process data in the United States, under the EU–US Data Privacy Framework or the EU’s standard contractual clauses.',
        'When you view a map, your browser loads map images from OpenFreeMap (OpenStreetMap data), which receives your IP address.',
        'Our own staff see your order to cook and deliver it. We never sell your data or share it for marketing.',
      ],
    },
    {
      heading: 'Your rights',
      paragraphs: [
        `You can ask to see, correct or delete your data, to restrict or object to its use, to receive it in a portable form, and to withdraw your consent at any time. Contact us at ${contactEn}.`,
        'You can also complain to the Romanian data protection authority, ANSPDCP (www.dataprotection.ro).',
      ],
    },
  ],
};

const privacyRo: LegalText = {
  title: 'Politica de confidențialitate',
  lead: 'Ce facem cu datele tale când comanzi și ce nu facem niciodată. Fără urmărire, fără reclame.',
  updated: `Ultima actualizare ${UPDATED}`,
  sections: [
    {
      heading: 'Cine suntem',
      paragraphs: [
        `Haveli (Strada Episcopul Radu 3, Sector 2, București) este administrat de ${c.name}, CUI ${c.cui}${reg}, cu sediul social în ${c.office}. Noi suntem operatorul datelor personale descrise aici. Ne poți contacta la ${contactRo}.`,
      ],
    },
    {
      heading: 'Comenzile plasate pe site',
      paragraphs: [
        'Când comanzi, îți cerem numele, telefonul, adresa de email, adresa de livrare (pentru livrare) și eventualele observații, împreună cu felurile alese.',
        'Le folosim doar ca să pregătim și să livrăm comanda, să-ți trimitem confirmarea și să te sunăm în legătură cu ea. Temeiul legal este contractul pe care ne ceri să-l executăm (art. 6 alin. (1) lit. b) GDPR) și obligațiile noastre contabile pentru bon (art. 6 alin. (1) lit. c)).',
        'Comanda ajunge la noi prin email. Păstrăm emailurile cu comenzi cel mult 6 luni, pentru întrebări sau reclamații, apoi le ștergem; documentele contabile se păstrează cât cere legea.',
      ],
    },
    {
      heading: 'Cererile de rezervare',
      paragraphs: [
        'Când ceri o masă prin formularul nostru, îți cerem numele, telefonul și adresa de email, data, ora și numărul de persoane, plus orice mesaj adaugi.',
        'Le folosim doar ca să-ți pregătim masa, să-ți trimitem confirmarea că am primit cererea și să te sunăm în legătură cu ea. Temeiul legal sunt demersurile pe care ni le ceri înainte de o rezervare (art. 6 alin. (1) lit. b) GDPR).',
        'Cererea ajunge la noi prin email. Ștergem emailurile cu cereri de rezervare în cel mult 3 luni de la data cerută. Rezervările prin ialoc sunt acoperite de politica de confidențialitate a ialoc.',
      ],
    },
    {
      heading: 'Protecția formularelor',
      paragraphs: [
        'Ca să oprim mesajele automate, formularele de comandă și de rezervare folosesc Cloudflare Turnstile și limitează câte cereri pot fi trimise de pe aceeași conexiune. Asta prelucrează adresa IP și informații de bază despre browser, în baza interesului nostru legitim de a proteja serviciul (art. 6 alin. (1) lit. f)).',
      ],
    },
    {
      heading: 'Ce păstrăm pe dispozitivul tău',
      paragraphs: [
        'Nu folosim cookie-uri de analiză sau de publicitate și nu te urmărim în niciun fel.',
        'Dacă accepți în banner, păstrăm pe dispozitivul tău tiffinul (felurile, cantitățile, livrare sau ridicare) și limba aleasă între vizite. Dacă refuzi, ele rămân doar până închizi fila, iar comanda funcționează la fel. Reținem și alegerea ta, ca să nu te întrebăm din nou. O poți schimba oricând din „Setări cookie”, în josul paginii.',
        'Numele, telefonul, emailul și adresa ta nu sunt niciodată păstrate pe dispozitiv.',
      ],
    },
    {
      heading: 'Cine mai prelucrează datele',
      paragraphs: [
        'Cloudflare, Inc. găzduiește site-ul și rulează Turnstile. Resend, Inc. trimite emailurile cu comenzile, cererile de rezervare și confirmările. Ambele pot prelucra date în Statele Unite, în baza Cadrului UE–SUA privind protecția datelor sau a clauzelor contractuale standard ale UE.',
        'Când vezi o hartă, browserul încarcă imagini de la OpenFreeMap (date OpenStreetMap), care primește adresa ta IP.',
        'Personalul nostru vede comanda ca s-o gătească și s-o livreze. Nu vindem datele și nu le folosim pentru marketing.',
      ],
    },
    {
      heading: 'Drepturile tale',
      paragraphs: [
        `Poți cere acces la date, rectificarea sau ștergerea lor, restricționarea sau opoziția la prelucrare, portabilitatea lor și îți poți retrage oricând consimțământul. Scrie-ne sau sună-ne la ${contactRo}.`,
        'Poți depune și o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal, ANSPDCP (www.dataprotection.ro).',
      ],
    },
  ],
};

const termsEn: LegalText = {
  title: 'Order terms',
  lead: 'How ordering, delivery, payment and cancelling work when you order from Haveli.',
  updated: `Last updated ${UPDATED}`,
  sections: [
    {
      heading: 'Who you order from',
      paragraphs: [
        `${c.name}, CUI ${c.cui}${reg}, registered office ${c.office}, running Haveli at Strada Episcopul Radu 3, Sector 2, Bucharest. Phone ${contactEn}.`,
      ],
    },
    {
      heading: 'Placing an order',
      paragraphs: [
        'Choose your dishes, then delivery or collection, and send the order. We call to confirm it within a few minutes; the order is accepted once we confirm. If we can’t make something, we tell you on that call.',
        'Prices are in lei and include VAT. The price you pay is the one shown when you order.',
      ],
    },
    {
      heading: 'Delivery and collection',
      paragraphs: [
        `Delivery has a minimum order of ${DELIVERY_MINIMUM} lei. It is free inside our delivery zone; further out, we tell you the cost when we call, before you’re committed. Times are estimates.`,
        'For collection, pick your order up at Strada Episcopul Radu 3, Sector 2. We tell you when it’s ready.',
      ],
    },
    {
      heading: 'Payment',
      paragraphs: ['You pay by card or cash, to the courier on delivery or at the restaurant on collection. You receive a receipt.'],
    },
    {
      heading: 'Cancelling',
      paragraphs: [
        'You can cancel free of charge by phone until we start cooking. Because the food is made to order and perishable, the 14-day right of withdrawal does not apply (OUG 34/2014, art. 16 d).',
      ],
    },
    {
      heading: 'Allergens',
      paragraphs: [
        'The 14 major allergens are listed under every dish, and those in your order are shown before you send it. Everything is cooked in one kitchen, so traces of other allergens are possible. Tell us about any allergy in the notes or by phone.',
      ],
    },
    {
      heading: 'Complaints',
      paragraphs: [
        `If something isn’t right, call us at ${contactEn} and we’ll put it right. You can also turn to ANPC, including its alternative dispute resolution service (anpc.ro). Romanian law applies.`,
      ],
    },
  ],
};

const termsRo: LegalText = {
  title: 'Termenii comenzilor',
  lead: 'Cum funcționează comanda, livrarea, plata și anularea când comanzi de la Haveli.',
  updated: `Ultima actualizare ${UPDATED}`,
  sections: [
    {
      heading: 'De la cine comanzi',
      paragraphs: [
        `${c.name}, CUI ${c.cui}${reg}, cu sediul social în ${c.office}, care administrează Haveli, Strada Episcopul Radu 3, Sector 2, București. Telefon ${contactRo}.`,
      ],
    },
    {
      heading: 'Plasarea comenzii',
      paragraphs: [
        'Alegi felurile, apoi livrare sau ridicare, și trimiți comanda. Te sunăm în câteva minute s-o confirmăm; comanda e acceptată odată ce o confirmăm. Dacă nu putem pregăti ceva, îți spunem la telefon.',
        'Prețurile sunt în lei și includ TVA. Plătești prețul afișat în momentul comenzii.',
      ],
    },
    {
      heading: 'Livrare și ridicare',
      paragraphs: [
        `Livrarea are o comandă minimă de ${DELIVERY_MINIMUM} lei. Este gratuită în zona noastră de livrare; mai departe, îți spunem costul la telefon, înainte să te angajezi. Timpii sunt estimativi.`,
        'Pentru ridicare, vii la Strada Episcopul Radu 3, Sector 2. Îți spunem când e gata.',
      ],
    },
    {
      heading: 'Plata',
      paragraphs: ['Plătești cu cardul sau numerar, la curier la livrare sau în restaurant la ridicare. Primești bon fiscal.'],
    },
    {
      heading: 'Anularea',
      paragraphs: [
        'Poți anula gratuit, telefonic, până începem să gătim. Fiind preparate la comandă și perisabile, dreptul de retragere de 14 zile nu se aplică (OUG 34/2014, art. 16 lit. d).',
      ],
    },
    {
      heading: 'Alergeni',
      paragraphs: [
        'Cei 14 alergeni principali sunt trecuți la fiecare fel, iar cei din comanda ta îi vezi înainte s-o trimiți. Totul se gătește într-o singură bucătărie, deci pot exista urme de alți alergeni. Spune-ne despre orice alergie în observații sau la telefon.',
      ],
    },
    {
      heading: 'Reclamații',
      paragraphs: [
        `Dacă ceva nu e în regulă, sună-ne la ${contactRo} și rezolvăm. Te poți adresa și ANPC, inclusiv serviciului de soluționare alternativă a litigiilor (anpc.ro). Se aplică legea română.`,
      ],
    },
  ],
};

/**
 * The languages the legal texts exist in. They bind the company, so they are written
 * (and reviewed) by people, not machine translated: every other language shows the
 * English text, with a note saying why.
 */
export type LegalLang = 'en' | 'ro';

export const legalLang = (lang: Lang): LegalLang => (lang === 'ro' ? 'ro' : 'en');

export const LEGAL: Record<LegalDoc, Record<LegalLang, LegalText>> = {
  privacy: { en: privacyEn, ro: privacyRo },
  terms: { en: termsEn, ro: termsRo },
};
