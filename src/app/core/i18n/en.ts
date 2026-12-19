/**
 * English copy: the source of truth. `ro.ts` must match this shape exactly
 * (the `Messages` type enforces it), so a missing translation is a build error.
 *
 * Plain strings for fixed copy; functions where a value goes into the sentence.
 * Dish names and descriptions live in `public/data/*.csv` (`name_ro`, `description_ro`).
 */
export const en = {
  meta: {
    title: 'Haveli Indian Restaurant',
    description:
      'Haveli is a Pakistani and Indian restaurant in Bucharest. Tandoor kebabs, karahi, biryani and fresh naan. Dine in, delivery and take-away.',
  },

  /** Section names, by section id. */
  nav: {
    menu: 'Menu',
    kitchen: 'Kitchen',
    gallery: 'Gallery',
    'find-us': 'Find us',
    delivery: 'Delivery',
    book: 'Book a table',
  },

  common: {
    address: 'Strada Episcopul Radu 3, Bucharest',
    orderOnline: 'Order online',
    close: 'Close',
    hours: 'Tuesday to Sunday',
    hoursTime: '12:00 to 23:00',
    nutrition: 'Nutrition facts (PDF, 3 MB)',
  },

  navbar: {
    skip: 'Skip to content',
    home: 'Haveli, back to top',
    sections: 'Sections',
    language: 'Language',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    quickActions: 'Quick actions',
    book: 'Book',
  },

  intro: {
    eyebrow: 'Haveli · Bucharest',
    /** Lines that take turns under the loader. */
    captions: ['Lighting the clay tandoor', 'Kneading the naan', 'Setting your table'],
    skip: 'Skip',
  },

  status: {
    open: 'Open now, until 23:00',
    later: 'Opens today at 12:00',
    monday: 'Closed on Mondays, opens Tuesday at 12:00',
    tuesday: 'Closed now, opens Tuesday at 12:00',
    tomorrow: 'Closed now, opens tomorrow at 12:00',
  },

  hero: {
    /** The headline, line by line. `*word` is set in gold, `~word` gets the crimson swash. */
    title: [['Tandoor,', 'karahi'], ['and', '*biryani', 'in'], ['the', 'heart', 'of'], ['~Bucharest']],
    lead: 'A Pakistani-owned kitchen with three Indian chefs, cooking over a clay tandoor on Strada Episcopul Radu. No alcohol, just very good naan.',
    seeAll: 'See all 80 dishes',
    photo: 'A copper karahi of butter chicken beside torn naan',
    badge: 'Fresh from the tandoor ✦ Haveli Bucharest ✦',
  },

  bands: {
    label: 'Some of our dishes',
    dishes: [
      'Seekh kebab',
      'Butter chicken',
      'Lamb roganjosh',
      'Garlic naan',
      'Chicken biryani',
      'Palak paneer',
      'Tandoori mix grill',
      'Gajar ka halwa',
      'Kadai lamb',
      'Mango kulfi',
    ],
    and: 'and',
  },

  menu: {
    title: 'The menu, with prices',
    intro: (dishes: number) =>
      `${dishes ? `${dishes} dishes, cooked to order.` : 'Every dish is cooked to order.'} Tell us how hot you like it and the kitchen will season to match. Prices in lei.`,
    vegOnly: 'Vegetarian only',
    pick: 'Pick a dish for me',
    errorBefore: 'The menu didn’t load. Refresh the page, or call us on',
    errorAfter: 'and we’ll read it to you.',
    sections: 'Menu sections',
    drinks: 'Drinks',
    noneVegetarian: (category: string) => `Nothing in ${category.toLowerCase()} is vegetarian.`,
    showAll: 'Show everything',
    favourite: 'House favourite',
    vegetarian: 'Vegetarian',
    allergies: 'Allergies: ask your server and we’ll walk you through every dish.',
  },

  /** The table menu that the QR codes open (/menu). */
  qrMenu: {
    pageTitle: 'Menu · Haveli Indian Restaurant',
    home: 'Haveli website',
    vat: 'All prices include VAT',
    titleBefore: 'The ',
    titleAfter: ' menu',
    intro: 'Punjabi cooking from the clay tandoor and the kadhai, made to order. Prices in lei, VAT included.',
    search: 'Search the menu',
    searchHint: 'Search: naan, paneer, lassi…',
    heat: 'Mild to very hot: tell your server',
    sections: 'Menu sections',
    count: (n: number, drinks: boolean) =>
      drinks ? `${n} ${n === 1 ? 'drink' : 'drinks'}` : `${n} ${n === 1 ? 'dish' : 'dishes'}`,
    noResults: (query: string) => `Nothing on the menu matches “${query}”.`,
    clear: 'Clear the search',
    allergiesTitle: 'Allergens & nutrition',
    allergies:
      'Allergens are listed under every dish. Please tell your server about any allergy before you order: everything is cooked in one kitchen, so traces of others are possible.',
    spiceTitle: 'How hot?',
    spice:
      'Every dish can be cooked from 1 (mild) to 5 (Indian hot). Tell your server how hot you’d like it, and ask for sliced green chillies and lemon on the side.',
    errorBefore: 'The menu didn’t load. Refresh the page, or ask your server for a printed menu.',
  },

  /** The EU's 14 declarable allergens, and how they're shown on the menu and at checkout. */
  allergens: {
    names: {
      gluten: 'gluten',
      crustaceans: 'crustaceans',
      eggs: 'eggs',
      fish: 'fish',
      peanuts: 'peanuts',
      soy: 'soy',
      milk: 'milk',
      nuts: 'nuts',
      celery: 'celery',
      mustard: 'mustard',
      sesame: 'sesame',
      sulphites: 'sulphites',
      lupin: 'lupin',
      molluscs: 'molluscs',
    },
    contains: (list: string) => `Contains ${list}`,
    label: 'Allergens',
    legend: 'Allergens are listed under every dish. Everything is cooked in one kitchen, so traces of others are possible.',
    order: (list: string) => `Your order contains ${list}.`,
    orderNone: 'Nothing in your order contains any of the 14 main allergens.',
    orderNote: 'Allergic to something? Tell us in the notes or call before ordering. Everything is cooked in one kitchen, so traces of other allergens are possible.',
  },

  /** The banner asking to remember things on this device. */
  consent: {
    title: 'Remember your tiffin?',
    text: 'With your OK we keep your tiffin and your language on this device between visits. No tracking, no ads, and ordering works either way.',
    more: 'Privacy policy',
    accept: 'Accept',
    refuse: 'Refuse',
    settings: 'Cookie settings',
  },

  /** The privacy and terms pages. */
  legal: {
    eyebrow: 'Haveli · The small print',
    contents: 'On this page',
    company: 'The company behind Haveli',
    phone: 'Phone',
    other: { privacy: 'Read our order terms', terms: 'Read our privacy policy' },
    toTop: 'Back to top',
    englishOnly:
      'Our privacy policy and order terms are legal documents, so they’re available in English and Romanian only. Shown here in English.',
  },

  dish: {
    pieces: (n: number) => `${n} ${n === 1 ? 'piece' : 'pieces'}`,
    add: (name: string) => `Add ${name}`,
    less: (name: string) => `One less ${name}`,
    more: (name: string) => `One more ${name}`,
  },

  kitchen: {
    title: 'From the clay tandoor to your table',
    steps: [
      {
        title: 'Marinated in yoghurt and spice',
        text: 'Chicken, lamb and paneer rest in yoghurt, ginger, garlic and ground spice before they meet the fire.',
      },
      {
        title: 'Into the clay tandoor',
        text: 'Skewers drop into the heat, and naan is slapped onto the clay walls until it blisters.',
      },
      {
        title: 'Straight to your table',
        text: 'Brushed with butter, finished at the pass and carried out still sizzling.',
      },
    ],
    facts: ['Pakistani-owned', 'Three Indian chefs', 'No alcohol served', 'Delivery and take-away'],
  },

  gallery: {
    title: 'A look through the windows',
    intro: 'Twelve windows onto the kitchen, the dining room and the table. Open any one for a closer look.',
    open: 'Open',
    openPhoto: (n: number, alt: string) => `Open photo ${n}: ${alt}`,
    viewer: 'Gallery',
    previous: 'Previous photo',
    next: 'Next photo',
    /** Photo descriptions, by file name. */
    photos: {
      'tandoori-chicken-platter': 'A platter of tandoori chicken on lettuce',
      'candlelit-table': 'Rice dishes beside a brass jug and a lit candle',
      'dining-room-arch': 'A carved arch opening onto tables laid with orange cloths',
      'samosas-by-candlelight': 'Samosas and salad by candlelight, a garden fountain behind',
      'rice-and-tandoori-spread': 'Tandoori chicken and two rice dishes by lantern light',
      'bar-counter': 'The dark wood bar counter under a warm pendant lamp',
      'vegetable-pulao': 'Vegetable pulao with peas, carrot and fresh mint',
      'carved-wooden-screen': 'A carved wooden screen beside a table against floral wallpaper',
      'dining-room-floral-wall': 'Tables laid for dinner along a gold floral wall',
      'onion-bhaji-platter': 'A platter of onion bhaji on lettuce',
      'dining-room-garden-windows': 'A bright dining room with tall windows and coral tablecloths',
      'table-with-brass-vase': 'A table for two beside a tall brass vase',
    },
  },

  findUs: {
    title: 'Find us',
    area: 'Mihai Eminescu area, Sector 2, Bucharest',
    call: 'Call or order',
    takeaway: 'Delivery and take-away, Tuesday to Sunday.',
    directions: 'Get directions',
  },

  map: {
    streets: (name: string) => `Map of the streets around ${name}. Drag to move; use the buttons to zoom.`,
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    backTo: (name: string) => `Back to ${name}`,
    openOsm: 'Open in OpenStreetMap',
    zone: 'Map of the delivery zone',
    key: 'Free delivery zone',
    fromKitchen: 'from our kitchen',
    nearby: 'Around the corner',
  },

  delivery: {
    eyebrow: 'Delivery',
    title: 'Haveli, at your door',
    lead: 'Free delivery in Bucharest across the shaded zone. The delivery cost depends on your order and your area, and we tell you when we call to confirm.',
    minimum: 'Minimum order',
    days: 'Tuesday to Sunday',
    inZone: 'Inside the zone',
    free: 'Free',
    areas: 'We deliver to',
    call: 'Or call 021 211 03 90',
    map: 'Map of the free delivery zone in central and eastern Bucharest, from Victoriei and Unirii in the west to Colentina and Iancului in the east, with Haveli on Strada Episcopul Radu in the middle.',
    openArea: 'Open the area in OpenStreetMap',
    apps: 'Prefer an app? We’re also on',
    orderOn: 'Order on',
    appLabel: (app: string) => `Order Haveli on ${app} (opens in a new tab)`,
    appsNote: 'The apps deliver with their own couriers, prices and delivery areas.',
  },

  reserve: {
    title: 'Your table at Haveli',
    lead: 'Reserve online through ialoc in a few taps, or call us and we’ll keep a table warm.',
    cta: 'Reserve on ialoc',
    formCta: 'Or ask us here',
    form: {
      title: 'Ask for a table',
      lead: 'Tell us when and how many. We’ll call you to confirm.',
      close: 'Close the table request',
      name: 'Name',
      phone: 'Phone',
      email: 'Email',
      emailHint: 'We’ll send a confirmation that your request arrived.',
      date: 'Date',
      time: 'Time',
      guests: 'Guests',
      guestsOption: (n: number) => `${n} ${n === 1 ? 'guest' : 'guests'}`,
      bigGroup: (max: number, phone: string) => `More than ${max}? Call us on ${phone}.`,
      noTimes: 'No more tables today. Please pick another day.',
      closedDay: 'We’re closed on Mondays. Please pick another day.',
      notes: 'Anything we should know?',
      notesHint: 'A birthday, an allergy, a high chair',
      send: 'Send request',
      sending: 'Sending…',
      missing: 'Please fill in the highlighted fields.',
      agreeBefore: 'We use your details only to arrange your table; see the',
      privacy: 'privacy policy',
      agreeAfter: '.',
      sentTitle: 'Request sent',
      sentBefore: 'We’ll call',
      sentAfter: 'to confirm your table. It’s booked once we’ve spoken.',
      emailed: (email: string) => `A confirmation is on its way to ${email}.`,
      summary: (date: string, time: string, guests: string) => `${date} · ${time} · ${guests}`,
      another: 'Ask for another table',
      errors: {
        invalid: 'Some details didn’t look right. Please check them and try again.',
        verify: 'We couldn’t check that you’re not a robot. Please try again in a moment.',
        rate: 'That’s a few requests in a row. Please wait a minute and try again.',
        slot: 'That time can’t be booked any more. Please pick another one.',
        send: (phone: string) => `We couldn’t send your request. Please try again, or call ${phone}.`,
      },
    },
  },

  footer: {
    visit: 'Visit',
    page: 'On this page',
    contact: 'Get in touch',
    rights: (year: number) => `© ${year} Haveli`,
    legal: 'Legal',
    privacy: 'Privacy policy',
    terms: 'Order terms',
    anpc: 'ANPC: alternative dispute resolution (opens anpc.ro)',
    place: 'Strada Episcopul Radu 3 · Bucharest',
    tripadvisor: 'Read our reviews on Tripadvisor',
  },

  basket: {
    items: (n: number): string => (n === 1 ? 'item' : 'items'),
    yourOrder: (n: number, total: string) =>
      `Your order, ${n} ${n === 1 ? 'item' : 'items'}${total ? `, ${total}` : ''}`,
    titles: { list: 'Your tiffin', checkout: 'Checkout', done: 'Thank you' },
    back: 'Back to your order',
    from: 'Haveli, Episcopul Radu 3',
    itemsView: 'Items',
    empty: 'Your tiffin is empty',
    emptyHint: 'Tap the plus next to any dish to start an order.',
    browse: 'Browse the menu',
    goesWith: 'Goes well with',
    tiffinLink: 'What’s a tiffin?',
    tiffinNote: 'The stacked lunch box your order is named after.',
    each: (price: string) => `${price} each`,
    mode: 'How you get it',
    delivery: 'Delivery',
    collection: 'Collection',
    checkoutView: 'Checkout',
    name: 'Name',
    phone: 'Phone',
    email: 'Email',
    emailHint: 'We’ll send your order confirmation here.',
    address: 'Delivery address',
    when: 'When',
    whenOptions: {
      asap: 'As soon as possible',
      '1h': 'In 1 hour',
      '2h': 'In 2 hours',
      '19': 'This evening, 19:00',
      '20': 'This evening, 20:00',
    },
    notes: 'Notes for the kitchen',
    notesHint: 'Extra spicy, no coriander, ring the bell twice',
    sentView: 'Order sent',
    sent: 'Order sent to the kitchen',
    callBefore: 'We’ll call',
    callAfter: 'to confirm in a few minutes.',
    emailed: (email: string) => `A confirmation is on its way to ${email}.`,
    total: 'Total',
    backToSite: 'Back to the site',
    subtotal: 'Subtotal',
    freeInZone: 'free in zone',
    freeLower: 'free',
    toPay: 'To pay',
    collect: 'Collect from Strada Episcopul Radu 3. We’ll tell you when it’s ready.',
    short: (more: string, minimum: string) =>
      `Add ${more} more for delivery. The minimum order is ${minimum}.`,
    freeNote: 'Free inside our delivery zone. Further out, we confirm the cost when we call.',
    checkout: 'Checkout',
    checkoutTotal: (total: string) => `Checkout · ${total}`,
    place: (total: string) => `Place order · ${total}`,
    missing: 'Please fill in the highlighted fields.',
    payment: 'Pay by card or cash when the courier arrives, or when you collect.',
    agreeBefore: 'By placing the order you accept our',
    terms: 'order terms',
    agreeMiddle: '. We use your details only to prepare and deliver it; see the',
    privacy: 'privacy policy',
    agreeAfter: '.',
    errors: {
      invalid: 'Some details didn’t look right. Please check them and try again.',
      verify: 'We couldn’t check that you’re not a robot. Please try again in a moment.',
      rate: 'That’s a few orders in a row. Please wait a minute and try again.',
      minimum: 'This order is under the delivery minimum. Add a little more, or choose collection.',
      unavailable: 'Something in your tiffin is no longer on the menu. Please refresh and check your order.',
      send: (phone: string) => `We couldn’t send your order. Please try again, or call ${phone}.`,
    },
  },
};

/** The shape every language must provide. */
export type Messages = typeof en;
