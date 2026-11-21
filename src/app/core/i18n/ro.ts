import type { Messages } from './en';

/** Romanian counts of 20 and up (and round hundreds) take "de": "12 feluri", "80 de feluri". */
const de = (n: number) => (n % 100 === 0 || n % 100 >= 20 ? 'de ' : '');

/** Romanian copy. Same shape as `en.ts`. */
export const ro: Messages = {
  meta: {
    title: 'Haveli, restaurant indian',
    description:
      'Haveli este un restaurant pakistanez și indian în București. Kebab din tandoor, karahi, biryani și naan proaspăt. La masă, livrare și la pachet.',
  },

  nav: {
    menu: 'Meniu',
    kitchen: 'Bucătăria',
    gallery: 'Galerie',
    'find-us': 'Unde suntem',
    delivery: 'Livrare',
    book: 'Rezervă o masă',
  },

  common: {
    address: 'Strada Episcopul Radu 3, București',
    orderOnline: 'Comandă online',
    close: 'Închide',
    hours: 'De marți până duminică',
    hoursTime: '12:00 – 23:00',
    nutrition: 'Valori nutriționale (PDF, 3 MB)',
  },

  navbar: {
    skip: 'Sari la conținut',
    home: 'Haveli, înapoi sus',
    sections: 'Secțiuni',
    language: 'Limba',
    openMenu: 'Deschide meniul',
    closeMenu: 'Închide meniul',
    quickActions: 'Acțiuni rapide',
    book: 'Rezervă',
  },

  intro: {
    eyebrow: 'Haveli · București',
    captions: ['Aprindem tandoorul de lut', 'Frământăm naanul', 'Îți pregătim masa'],
    skip: 'Sari peste',
  },

  status: {
    open: 'Deschis acum, până la 23:00',
    later: 'Deschidem azi la 12:00',
    monday: 'Închis lunea, deschidem marți la 12:00',
    tuesday: 'Închis acum, deschidem marți la 12:00',
    tomorrow: 'Închis acum, deschidem mâine la 12:00',
  },

  hero: {
    title: [['Tandoor,', 'karahi'], ['și', '*biryani'], ['în', 'inima'], ['~Bucureștiului']],
    lead: 'O bucătărie cu proprietari pakistanezi și trei bucătari indieni, care gătesc la un tandoor de lut pe Strada Episcopul Radu. Fără alcool, doar naan foarte bun.',
    seeAll: 'Vezi toate cele 80 de feluri',
    photo: 'Un karahi de cupru cu butter chicken lângă naan rupt',
    badge: 'Proaspăt din tandoor ✦ Haveli București ✦',
  },

  bands: {
    label: 'Câteva dintre felurile noastre',
    dishes: [
      'Seekh kebab',
      'Butter chicken',
      'Miel roganjosh',
      'Naan cu usturoi',
      'Biryani cu pui',
      'Palak paneer',
      'Tandoori mix grill',
      'Gajar ka halwa',
      'Miel kadai',
      'Kulfi cu mango',
    ],
    and: 'și',
  },

  menu: {
    title: 'Meniul, cu prețuri',
    intro: (dishes: number) =>
      `${dishes ? `${dishes} ${de(dishes)}feluri, gătite la comandă.` : 'Fiecare fel e gătit la comandă.'} Spune-ne cât de iute îți place și bucătăria condimentează pe gustul tău. Prețuri în lei.`,
    vegOnly: 'Doar vegetariene',
    pick: 'Alege tu un fel pentru mine',
    errorBefore: 'Meniul nu s-a încărcat. Reîncarcă pagina sau sună-ne la',
    errorAfter: 'și ți-l citim noi.',
    sections: 'Secțiunile meniului',
    drinks: 'Băuturi',
    noneVegetarian: (category: string) => `Nimic din „${category}” nu e vegetarian.`,
    showAll: 'Arată tot',
    favourite: 'Preferatul casei',
    vegetarian: 'Vegetarian',
    allergies: 'Alergii: întreabă ospătarul și îți explicăm fiecare fel.',
  },

  qrMenu: {
    pageTitle: 'Meniu · Haveli, restaurant indian',
    home: 'Site-ul Haveli',
    vat: 'Toate prețurile includ TVA',
    titleBefore: 'Meniul ',
    titleAfter: '',
    intro: 'Bucătărie punjabi din tandoorul de lut și din kadai, gătită la comandă. Prețuri în lei, cu TVA inclus.',
    search: 'Caută în meniu',
    searchHint: 'Caută: naan, paneer, lassi…',
    heat: 'De la blând la foarte iute: spune-i ospătarului',
    sections: 'Secțiunile meniului',
    count: (n: number, drinks: boolean) =>
      drinks
        ? `${n} ${de(n)}${n === 1 ? 'băutură' : 'băuturi'}`
        : `${n} ${de(n)}${n === 1 ? 'fel' : 'feluri'}`,
    noResults: (query: string) => `Nimic din meniu nu se potrivește cu „${query}”.`,
    clear: 'Șterge căutarea',
    allergiesTitle: 'Alergeni și valori nutriționale',
    allergies:
      'Alergenii sunt trecuți la fiecare fel. Te rugăm să-i spui ospătarului despre orice alergie înainte să comanzi: totul se gătește într-o singură bucătărie, deci pot exista urme de alți alergeni.',
    spiceTitle: 'Cât de iute?',
    spice:
      'Orice fel poate fi gătit de la 1 (blând) la 5 (iute ca în India). Spune-i ospătarului cât de iute îți place și cere ardei iute verde feliat și lămâie alături.',
    errorBefore: 'Meniul nu s-a încărcat. Reîncarcă pagina sau cere ospătarului un meniu tipărit.',
  },

  allergens: {
    names: {
      gluten: 'gluten',
      crustaceans: 'crustacee',
      eggs: 'ouă',
      fish: 'pește',
      peanuts: 'arahide',
      soy: 'soia',
      milk: 'lapte',
      nuts: 'fructe cu coajă lemnoasă',
      celery: 'țelină',
      mustard: 'muștar',
      sesame: 'susan',
      sulphites: 'sulfiți',
      lupin: 'lupin',
      molluscs: 'moluște',
    },
    contains: (list: string) => `Conține ${list}`,
    label: 'Alergeni',
    legend: 'Alergenii sunt trecuți la fiecare fel. Totul se gătește într-o singură bucătărie, deci pot exista urme de alți alergeni.',
    order: (list: string) => `Comanda ta conține ${list}.`,
    orderNone: 'Nimic din comanda ta nu conține vreunul dintre cei 14 alergeni principali.',
    orderNote: 'Ai o alergie? Spune-ne în observații sau sună-ne înainte să comanzi. Totul se gătește într-o singură bucătărie, deci pot exista urme de alți alergeni.',
  },

  consent: {
    title: 'Îți păstrăm tiffinul?',
    text: 'Cu acordul tău, păstrăm pe acest dispozitiv tiffinul și limba aleasă între vizite. Fără urmărire, fără reclame, iar comanda funcționează oricum.',
    more: 'Politica de confidențialitate',
    accept: 'Accept',
    refuse: 'Refuz',
    settings: 'Setări cookie',
  },

  legal: {
    eyebrow: 'Haveli · Informații legale',
    contents: 'Pe această pagină',
    company: 'Firma din spatele Haveli',
    phone: 'Telefon',
    other: { privacy: 'Citește termenii comenzilor', terms: 'Citește politica de confidențialitate' },
    toTop: 'Înapoi sus',
  },

  dish: {
    pieces: (n: number) => `${n} ${n === 1 ? 'bucată' : `${de(n)}bucăți`}`,
    add: (name: string) => `Adaugă ${name}`,
    less: (name: string) => `Cu unul mai puțin: ${name}`,
    more: (name: string) => `Încă unul: ${name}`,
  },

  kitchen: {
    title: 'Din tandoorul de lut la masa ta',
    steps: [
      {
        title: 'Marinat în iaurt și condimente',
        text: 'Puiul, mielul și paneerul stau în iaurt, ghimbir, usturoi și condimente măcinate înainte să ajungă la foc.',
      },
      {
        title: 'În tandoorul de lut',
        text: 'Frigăruile coboară în căldură, iar naanul e lipit de pereții de lut până face bășici.',
      },
      {
        title: 'Direct la masa ta',
        text: 'Uns cu unt, terminat la pass și adus încă sfârâind.',
      },
    ],
    facts: ['Proprietari pakistanezi', 'Trei bucătari indieni', 'Fără alcool', 'Livrare și la pachet'],
  },

  gallery: {
    title: 'O privire prin ferestre',
    intro: 'Douăsprezece ferestre spre bucătărie, sala de mese și masă. Deschide oricare ca să vezi mai de aproape.',
    open: 'Deschide',
    openPhoto: (n: number, alt: string) => `Deschide fotografia ${n}: ${alt}`,
    viewer: 'Galerie',
    previous: 'Fotografia anterioară',
    next: 'Fotografia următoare',
    photos: {
      'tandoori-chicken-platter': 'Un platou de pui tandoori pe salată verde',
      'candlelit-table': 'Feluri cu orez lângă o cană de alamă și o lumânare aprinsă',
      'dining-room-arch': 'O arcadă sculptată spre mese cu fețe de masă portocalii',
      'samosas-by-candlelight': 'Samosa și salată la lumina lumânării, cu o fântână de grădină în spate',
      'rice-and-tandoori-spread': 'Pui tandoori și două feluri cu orez la lumina felinarului',
      'bar-counter': 'Tejgheaua barului din lemn închis, sub o lampă caldă',
      'vegetable-pulao': 'Pulao cu legume, mazăre, morcov și mentă proaspătă',
      'carved-wooden-screen': 'Un paravan de lemn sculptat lângă o masă, pe fundal de tapet floral',
      'dining-room-floral-wall': 'Mese puse pentru cină de-a lungul unui perete floral auriu',
      'onion-bhaji-platter': 'Un platou de onion bhaji pe salată verde',
      'dining-room-garden-windows': 'O sală luminoasă cu ferestre înalte și fețe de masă corai',
      'table-with-brass-vase': 'O masă pentru doi lângă o vază înaltă de alamă',
    },
  },

  findUs: {
    title: 'Unde suntem',
    area: 'Zona Mihai Eminescu, Sector 2, București',
    call: 'Sună sau comandă',
    takeaway: 'Livrare și la pachet, de marți până duminică.',
    directions: 'Indicații de drum',
  },

  map: {
    streets: (name: string) =>
      `Harta străzilor din jurul ${name}. Trage ca să muți harta; folosește butoanele pentru zoom.`,
    zoomIn: 'Mărește',
    zoomOut: 'Micșorează',
    backTo: (name: string) => `Înapoi la ${name}`,
    openOsm: 'Deschide în OpenStreetMap',
    zone: 'Harta zonei de livrare',
    key: 'Zonă de livrare gratuită',
    fromKitchen: 'de bucătăria noastră',
    nearby: 'După colț',
  },

  delivery: {
    eyebrow: 'Livrare',
    title: 'Haveli, la ușa ta',
    lead: 'Livrare gratuită în București, în toată zona hașurată. Costul livrării depinde de comandă și de zonă, și ți-l spunem când te sunăm să confirmăm.',
    minimum: 'Comandă minimă',
    days: 'De marți până duminică',
    inZone: 'În zonă',
    free: 'Gratuit',
    areas: 'Livrăm în',
    call: 'Sau sună la 021 211 03 90',
    map: 'Harta zonei de livrare gratuită din centrul și estul Bucureștiului, de la Victoriei și Unirii în vest până la Colentina și Iancului în est, cu Haveli pe Strada Episcopul Radu la mijloc.',
    openArea: 'Deschide zona în OpenStreetMap',
  },

  reserve: {
    title: 'Masa ta la Haveli',
    lead: 'Rezervă online prin ialoc din câteva atingeri, sau sună-ne și îți ținem o masă caldă.',
    cta: 'Rezervă pe ialoc',
  },

  footer: {
    tripadvisor: 'Citește recenziile noastre pe Tripadvisor',
    visit: 'Vizitează-ne',
    page: 'Pe această pagină',
    contact: 'Contact',
    rights: (year: number) => `© ${year} Haveli`,
    legal: 'Informații legale',
    privacy: 'Politica de confidențialitate',
    terms: 'Termenii comenzilor',
    anpc: 'ANPC: soluționarea alternativă a litigiilor (deschide anpc.ro)',
    place: 'Strada Episcopul Radu 3 · București',
  },

  basket: {
    items: (n: number) => (n === 1 ? 'produs' : `${de(n)}produse`),
    yourOrder: (n: number, total: string) =>
      `Comanda ta, ${n} ${n === 1 ? 'produs' : `${de(n)}produse`}${total ? `, ${total}` : ''}`,
    titles: { list: 'Tiffinul tău', checkout: 'Finalizare', done: 'Mulțumim' },
    back: 'Înapoi la comandă',
    from: 'Haveli, Episcopul Radu 3',
    itemsView: 'Produse',
    empty: 'Tiffinul tău e gol',
    emptyHint: 'Apasă pe plus lângă orice fel ca să începi o comandă.',
    browse: 'Vezi meniul',
    goesWith: 'Merge bine cu',
    tiffinLink: 'Ce e un tiffin?',
    tiffinNote: 'Cutia de prânz cu etaje după care e numită comanda ta.',
    each: (price: string) => `${price} / buc.`,
    mode: 'Cum o primești',
    delivery: 'Livrare',
    collection: 'Ridicare',
    checkoutView: 'Finalizare',
    name: 'Nume',
    phone: 'Telefon',
    email: 'Email',
    emailHint: 'Aici îți trimitem confirmarea comenzii.',
    address: 'Adresa de livrare',
    when: 'Când',
    whenOptions: {
      asap: 'Cât mai repede',
      '1h': 'Peste o oră',
      '2h': 'Peste două ore',
      '19': 'Diseară, la 19:00',
      '20': 'Diseară, la 20:00',
    },
    notes: 'Note pentru bucătărie',
    notesHint: 'Extra picant, fără coriandru, sunați de două ori la sonerie',
    sentView: 'Comandă trimisă',
    sent: 'Comanda a ajuns la bucătărie',
    callBefore: 'Te sunăm la',
    callAfter: 'în câteva minute, ca să confirmăm.',
    emailed: (email: string) => `Confirmarea e pe drum spre ${email}.`,
    total: 'Total',
    backToSite: 'Înapoi la site',
    subtotal: 'Subtotal',
    freeInZone: 'gratuit în zonă',
    freeLower: 'gratuit',
    toPay: 'De plată',
    collect: 'Ridici de pe Strada Episcopul Radu 3. Îți spunem când e gata.',
    short: (more: string, minimum: string) =>
      `Mai adaugă ${more} pentru livrare. Comanda minimă este ${minimum}.`,
    freeNote: 'Gratuit în zona noastră de livrare. Mai departe, confirmăm costul când sunăm.',
    checkout: 'Finalizează',
    checkoutTotal: (total: string) => `Finalizează · ${total}`,
    place: (total: string) => `Trimite comanda · ${total}`,
    missing: 'Completează câmpurile marcate.',
    payment: 'Plătești cu cardul sau numerar, la curier sau la ridicare.',
    agreeBefore: 'Trimițând comanda, accepți',
    terms: 'termenii comenzilor',
    agreeMiddle: '. Folosim datele tale doar ca să pregătim și să livrăm comanda; vezi',
    privacy: 'politica de confidențialitate',
    agreeAfter: '.',
    errors: {
      invalid: 'Unele date nu par corecte. Verifică-le și încearcă din nou.',
      verify: 'Nu am putut verifica că nu ești robot. Încearcă din nou peste câteva clipe.',
      rate: 'Ai trimis mai multe comenzi la rând. Așteaptă un minut și încearcă din nou.',
      minimum: 'Comanda e sub minimul pentru livrare. Mai adaugă ceva sau alege ridicarea.',
      unavailable: 'Ceva din tiffin nu mai e în meniu. Reîncarcă pagina și verifică comanda.',
      send: (phone: string) =>
        `Nu am putut trimite comanda. Încearcă din nou sau sună la ${phone}.`,
    },
  },
};
