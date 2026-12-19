import type { Messages } from './en';

/**
 * Arabic counted nouns: 1 takes the singular with "واحد", 2 the dual alone,
 * 3–10 the plural, 11–99 the singular accusative, and 0, 100, 1000… the singular.
 */
const count = (
  n: number,
  forms: { one: string; two: string; few: string; many: string; other: string },
): string => {
  const rest = n % 100;
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  if (rest >= 3 && rest <= 10) return `${n} ${forms.few}`;
  if (rest >= 11) return `${n} ${forms.many}`;
  return `${n} ${forms.other}`;
};

/** The noun alone, for when the number is shown next to it. */
const word = (n: number, forms: { one: string; two: string; few: string; many: string }): string => {
  const rest = n % 100;
  if (n === 1) return forms.one;
  if (n === 2) return forms.two;
  if (rest >= 3 && rest <= 10) return forms.few;
  if (rest >= 11) return forms.many;
  return forms.one;
};

const dishes = { one: 'طبق واحد', two: 'طبقان', few: 'أطباق', many: 'طبقًا', other: 'طبق' };
const drinks = { one: 'مشروب واحد', two: 'مشروبان', few: 'مشروبات', many: 'مشروبًا', other: 'مشروب' };
const pieces = { one: 'قطعة واحدة', two: 'قطعتان', few: 'قطع', many: 'قطعة', other: 'قطعة' };
const guests = { one: 'ضيف واحد', two: 'ضيفان', few: 'ضيوف', many: 'ضيفًا', other: 'ضيف' };
const items = { one: 'صنف واحد', two: 'صنفان', few: 'أصناف', many: 'صنفًا', other: 'صنف' };

/** Arabic copy (Modern Standard Arabic). Same shape as `en.ts`. */
export const ar: Messages = {
  meta: {
    title: 'Haveli، مطعم هندي',
    description:
      'Haveli مطعم باكستاني وهندي في بوخارست. كباب التندور والكراهي والبرياني وخبز النان الطازج. تناول الطعام في المطعم، توصيل وطلبات خارجية.',
  },

  nav: {
    menu: 'القائمة',
    kitchen: 'المطبخ',
    gallery: 'الصور',
    'find-us': 'موقعنا',
    delivery: 'التوصيل',
    book: 'احجز طاولة',
  },

  common: {
    address: 'Strada Episcopul Radu 3, București',
    orderOnline: 'اطلب أونلاين',
    close: 'إغلاق',
    hours: 'من الثلاثاء إلى الأحد',
    hoursTime: 'من 12:00 إلى 23:00',
    nutrition: 'القيم الغذائية (PDF، 3 MB)',
  },

  navbar: {
    skip: 'انتقل إلى المحتوى',
    home: 'Haveli، العودة إلى الأعلى',
    sections: 'الأقسام',
    language: 'اللغة',
    openMenu: 'افتح القائمة',
    closeMenu: 'أغلق القائمة',
    quickActions: 'إجراءات سريعة',
    book: 'احجز',
  },

  intro: {
    eyebrow: 'Haveli · بوخارست',
    captions: ['نشعل تنور الطين', 'نعجن خبز النان', 'نجهز طاولتك'],
    skip: 'تخطَّ',
  },

  status: {
    open: 'مفتوح الآن حتى 23:00',
    later: 'نفتح اليوم الساعة 12:00',
    monday: 'مغلق أيام الاثنين، نفتح الثلاثاء الساعة 12:00',
    tuesday: 'مغلق الآن، نفتح الثلاثاء الساعة 12:00',
    tomorrow: 'مغلق الآن، نفتح غدًا الساعة 12:00',
  },

  hero: {
    title: [['تندور', 'وكراهي'], ['*وبرياني', 'في'], ['قلب'], ['~بوخارست']],
    lead: 'مطبخ يملكه باكستانيون، فيه ثلاثة طهاة هنود يطبخون على تنور من الطين في Strada Episcopul Radu. لا نقدّم الكحول، بل خبز نان رائع.',
    seeAll: 'شاهد الأطباق الـ80 كلها',
    photo: 'كراهي نحاسي من دجاج بالزبدة بجانب خبز نان مقطّع',
    badge: 'طازج من التندور ✦ Haveli بوخارست ✦',
  },

  bands: {
    label: 'بعض أطباقنا',
    dishes: [
      'سيخ كباب',
      'دجاج بالزبدة',
      'روغان جوش باللحم',
      'خبز نان بالثوم',
      'برياني الدجاج',
      'بالاك بانير',
      'مشاوي التندور المشكلة',
      'حلوى الجزر',
      'لحم كراهي',
      'كلفي المانجو',
    ],
    and: 'و',
  },

  menu: {
    title: 'القائمة مع الأسعار',
    intro: (n: number) =>
      `${n ? `${count(n, dishes)}، تُطهى حسب الطلب.` : 'كل طبق يُطهى حسب الطلب.'} أخبرنا بدرجة الحرارة التي تحبها وسيتبّل المطبخ الطبق على ذوقك. الأسعار بعملة lei.`,
    vegOnly: 'نباتي فقط',
    pick: 'اختر لي طبقًا',
    errorBefore: 'لم تُحمَّل القائمة. حدّث الصفحة أو اتصل بنا على',
    errorAfter: 'وسنقرؤها لك.',
    sections: 'أقسام القائمة',
    drinks: 'المشروبات',
    noneVegetarian: (category: string) => `لا يوجد طبق نباتي في «${category}».`,
    showAll: 'اعرض الكل',
    favourite: 'المفضّل لدينا',
    vegetarian: 'نباتي',
    allergies: 'هل لديك حساسية؟ اسأل النادل وسنشرح لك كل طبق.',
  },

  qrMenu: {
    pageTitle: 'القائمة · Haveli، مطعم هندي',
    home: 'موقع Haveli',
    vat: 'جميع الأسعار تشمل ضريبة القيمة المضافة',
    titleBefore: 'قائمة ',
    titleAfter: '',
    intro: 'مطبخ بنجابي من تنور الطين والكراهي، يُطهى حسب الطلب. الأسعار بعملة lei وتشمل الضريبة.',
    search: 'ابحث في القائمة',
    searchHint: 'ابحث: نان، بانير، لاسي…',
    heat: 'من خفيف إلى حار جدًا: أخبر النادل',
    sections: 'أقسام القائمة',
    count: (n: number, isDrinks: boolean) => count(n, isDrinks ? drinks : dishes),
    noResults: (query: string) => `لا يوجد في القائمة ما يطابق «${query}».`,
    clear: 'امسح البحث',
    allergiesTitle: 'مسببات الحساسية والقيم الغذائية',
    allergies:
      'مسببات الحساسية مذكورة تحت كل طبق. يُرجى إخبار النادل بأي حساسية قبل الطلب: نطهو كل شيء في مطبخ واحد، لذا قد توجد آثار من مكونات أخرى.',
    spiceTitle: 'ما درجة الحرارة؟',
    spice:
      'يمكن طهي كل طبق بدرجة من 1 (خفيف) إلى 5 (حار على الطريقة الهندية). أخبر النادل بالدرجة التي تفضلها، واطلب شرائح الفلفل الأخضر والليمون على الجانب.',
    errorBefore: 'لم تُحمَّل القائمة. حدّث الصفحة أو اطلب من النادل قائمة مطبوعة.',
  },

  allergens: {
    names: {
      gluten: 'الغلوتين',
      crustaceans: 'القشريات',
      eggs: 'البيض',
      fish: 'السمك',
      peanuts: 'الفول السوداني',
      soy: 'الصويا',
      milk: 'الحليب',
      nuts: 'المكسرات',
      celery: 'الكرفس',
      mustard: 'الخردل',
      sesame: 'السمسم',
      sulphites: 'الكبريتيت',
      lupin: 'الترمس',
      molluscs: 'الرخويات',
    },
    contains: (list: string) => `يحتوي على ${list}`,
    label: 'مسببات الحساسية',
    legend: 'مسببات الحساسية مذكورة تحت كل طبق. نطهو كل شيء في مطبخ واحد، لذا قد توجد آثار من مكونات أخرى.',
    order: (list: string) => `طلبك يحتوي على ${list}.`,
    orderNone: 'لا يحتوي طلبك على أي من مسببات الحساسية الرئيسية الـ14.',
    orderNote: 'لديك حساسية من شيء ما؟ أخبرنا في الملاحظات أو اتصل قبل الطلب. نطهو كل شيء في مطبخ واحد، لذا قد توجد آثار من مسببات حساسية أخرى.',
  },

  consent: {
    title: 'هل نتذكر التيفن الخاص بك؟',
    text: 'بموافقتك نحفظ التيفن الخاص بك ولغتك على هذا الجهاز بين الزيارات. لا تتبع ولا إعلانات، والطلب يعمل في الحالتين.',
    more: 'سياسة الخصوصية',
    accept: 'موافق',
    refuse: 'رفض',
    settings: 'إعدادات ملفات تعريف الارتباط',
  },

  legal: {
    eyebrow: 'Haveli · التفاصيل القانونية',
    contents: 'في هذه الصفحة',
    company: 'الشركة التي تدير Haveli',
    phone: 'الهاتف',
    other: { privacy: 'اقرأ شروط الطلب', terms: 'اقرأ سياسة الخصوصية' },
    toTop: 'العودة إلى الأعلى',
    englishOnly:
      'سياسة الخصوصية وشروط الطلب وثائق قانونية، لذا فهي متاحة بالإنجليزية والرومانية فقط. نعرضها هنا بالإنجليزية.',
  },

  dish: {
    pieces: (n: number) => count(n, pieces),
    add: (name: string) => `أضف ${name}`,
    less: (name: string) => `واحد أقل من ${name}`,
    more: (name: string) => `واحد إضافي من ${name}`,
  },

  kitchen: {
    title: 'من تنور الطين إلى طاولتك',
    steps: [
      {
        title: 'متبّل باللبن والبهارات',
        text: 'يرتاح الدجاج ولحم الضأن والبانير في اللبن والزنجبيل والثوم والبهارات المطحونة قبل أن تلامس النار.',
      },
      {
        title: 'إلى تنور الطين',
        text: 'تنزل الأسياخ في الحرارة، ويُلصق خبز النان على جدران الطين حتى ينتفخ.',
      },
      {
        title: 'مباشرة إلى طاولتك',
        text: 'يُدهن بالزبدة، ويُجهَّز على عجل، ويصلك وهو ما زال يطقطق.',
      },
    ],
    facts: ['ملكية باكستانية', 'ثلاثة طهاة هنود', 'لا نقدّم الكحول', 'توصيل وطلبات خارجية'],
  },

  gallery: {
    title: 'نظرة من النوافذ',
    intro: 'اثنتا عشرة نافذة على المطبخ وصالة الطعام والطاولة. افتح أيًّا منها لنظرة أقرب.',
    open: 'افتح',
    openPhoto: (n: number, alt: string) => `افتح الصورة ${n}: ${alt}`,
    viewer: 'الصور',
    previous: 'الصورة السابقة',
    next: 'الصورة التالية',
    photos: {
      'tandoori-chicken-platter': 'طبق من دجاج التندوري على الخس',
      'candlelit-table': 'أطباق أرز بجانب إبريق نحاسي وشمعة مضاءة',
      'dining-room-arch': 'قوس منحوت يطل على طاولات بمفارش برتقالية',
      'samosas-by-candlelight': 'سمبوسة وسلطة على ضوء الشموع، وخلفها نافورة حديقة',
      'rice-and-tandoori-spread': 'دجاج تندوري وطبقا أرز على ضوء فانوس',
      'bar-counter': 'كاونتر من الخشب الداكن تحت مصباح معلّق دافئ',
      'vegetable-pulao': 'بلاو بالخضار مع البازلاء والجزر والنعناع الطازج',
      'carved-wooden-screen': 'حاجز خشبي منحوت بجانب طاولة أمام ورق جدران مزهّر',
      'dining-room-floral-wall': 'طاولات مُعدّة للعشاء بمحاذاة جدار ذهبي مزهّر',
      'onion-bhaji-platter': 'طبق من بهجي البصل على الخس',
      'dining-room-garden-windows': 'صالة طعام مشرقة بنوافذ عالية ومفارش مرجانية',
      'table-with-brass-vase': 'طاولة لشخصين بجانب مزهرية نحاسية طويلة',
    },
  },

  findUs: {
    title: 'موقعنا',
    area: 'منطقة Mihai Eminescu، Sector 2، București',
    call: 'اتصل أو اطلب',
    takeaway: 'توصيل وطلبات خارجية، من الثلاثاء إلى الأحد.',
    directions: 'احصل على الاتجاهات',
  },

  map: {
    streets: (name: string) => `خريطة الشوارع حول ${name}. اسحب للتحريك، واستخدم الأزرار للتكبير.`,
    zoomIn: 'تكبير',
    zoomOut: 'تصغير',
    backTo: (name: string) => `العودة إلى ${name}`,
    openOsm: 'افتح في OpenStreetMap',
    zone: 'خريطة منطقة التوصيل',
    key: 'منطقة التوصيل المجاني',
    fromKitchen: 'من مطبخنا',
    nearby: 'على مقربة منا',
  },

  delivery: {
    eyebrow: 'التوصيل',
    title: 'Haveli حتى باب بيتك',
    lead: 'توصيل مجاني في بوخارست ضمن المنطقة المظللة. تعتمد تكلفة التوصيل على طلبك ومنطقتك، ونخبرك بها عندما نتصل للتأكيد.',
    minimum: 'الحد الأدنى للطلب',
    days: 'من الثلاثاء إلى الأحد',
    inZone: 'داخل المنطقة',
    free: 'مجاني',
    areas: 'نوصّل إلى',
    call: 'أو اتصل على 021 211 03 90',
    map: 'خريطة منطقة التوصيل المجاني في وسط بوخارست وشرقها، من Victoriei وUnirii غربًا إلى Colentina وIancului شرقًا، وHaveli في Strada Episcopul Radu في المنتصف.',
    openArea: 'افتح المنطقة في OpenStreetMap',
    apps: 'تفضّل التطبيقات؟ تجدنا أيضًا على',
    orderOn: 'اطلب عبر',
    appLabel: (app: string) => `اطلب من Haveli عبر ${app} (يفتح في علامة تبويب جديدة)`,
    appsNote: 'توصّل التطبيقات عبر مندوبيها، بأسعارها ومناطق توصيلها الخاصة.',
  },

  reserve: {
    title: 'طاولتك في Haveli',
    lead: 'احجز أونلاين عبر ialoc بخطوات قليلة، أو اتصل بنا وسنُبقي لك طاولة جاهزة.',
    cta: 'احجز عبر ialoc',
    formCta: 'أو اطلب منا هنا',
    form: {
      title: 'اطلب طاولة',
      lead: 'أخبرنا بالموعد وعدد الأشخاص. سنتصل بك للتأكيد.',
      close: 'أغلق طلب الطاولة',
      name: 'الاسم',
      phone: 'الهاتف',
      email: 'البريد الإلكتروني',
      emailHint: 'سنرسل لك تأكيدًا بوصول طلبك.',
      date: 'التاريخ',
      time: 'الوقت',
      guests: 'عدد الضيوف',
      guestsOption: (n: number) => count(n, guests),
      bigGroup: (max: number, phone: string) => `أكثر من ${max}؟ اتصل بنا على ${phone}.`,
      noTimes: 'لا توجد طاولات أخرى اليوم. يُرجى اختيار يوم آخر.',
      closedDay: 'نغلق أيام الاثنين. يُرجى اختيار يوم آخر.',
      notes: 'هل هناك ما يجب أن نعرفه؟',
      notesHint: 'عيد ميلاد، حساسية، كرسي أطفال',
      send: 'أرسل الطلب',
      sending: 'جارٍ الإرسال…',
      missing: 'يُرجى ملء الحقول المحددة.',
      agreeBefore: 'نستخدم بياناتك فقط لترتيب طاولتك؛ راجع',
      privacy: 'سياسة الخصوصية',
      agreeAfter: '.',
      sentTitle: 'تم إرسال الطلب',
      sentBefore: 'سنتصل على',
      sentAfter: 'لتأكيد طاولتك. يصبح الحجز مؤكدًا بعد أن نتحدث.',
      emailed: (email: string) => `أرسلنا تأكيدًا إلى ${email}.`,
      summary: (date: string, time: string, guestsText: string) => `${date} · ${time} · ${guestsText}`,
      another: 'اطلب طاولة أخرى',
      errors: {
        invalid: 'بعض البيانات لا تبدو صحيحة. يُرجى مراجعتها والمحاولة مجددًا.',
        verify: 'لم نتمكن من التحقق من أنك لست روبوتًا. يُرجى المحاولة بعد قليل.',
        rate: 'أرسلت عدة طلبات متتالية. يُرجى الانتظار دقيقة ثم المحاولة مجددًا.',
        slot: 'لم يعد هذا الوقت متاحًا للحجز. يُرجى اختيار وقت آخر.',
        send: (phone: string) => `لم نتمكن من إرسال طلبك. يُرجى المحاولة مجددًا أو الاتصال على ${phone}.`,
      },
    },
  },

  footer: {
    visit: 'زورونا',
    page: 'في هذه الصفحة',
    contact: 'تواصل معنا',
    rights: (year: number) => `© ${year} Haveli`,
    legal: 'قانوني',
    privacy: 'سياسة الخصوصية',
    terms: 'شروط الطلب',
    anpc: 'ANPC: التسوية البديلة للنزاعات (يفتح anpc.ro)',
    place: 'Strada Episcopul Radu 3 · București',
    tripadvisor: 'اقرأ تقييماتنا على Tripadvisor',
  },

  basket: {
    items: (n: number): string => word(n, { one: 'صنف', two: 'صنفان', few: 'أصناف', many: 'صنفًا' }),
    yourOrder: (n: number, total: string) => `طلبك، ${count(n, items)}${total ? `، ${total}` : ''}`,
    titles: { list: 'التيفن الخاص بك', checkout: 'إتمام الطلب', done: 'شكرًا لك' },
    back: 'العودة إلى طلبك',
    from: 'Haveli، Episcopul Radu 3',
    itemsView: 'الأصناف',
    empty: 'التيفن الخاص بك فارغ',
    emptyHint: 'اضغط على علامة الزائد بجانب أي طبق لبدء الطلب.',
    browse: 'تصفّح القائمة',
    goesWith: 'يتناسب جيدًا مع',
    tiffinLink: 'ما هو التيفن؟',
    tiffinNote: 'علبة الغداء المتعددة الطبقات التي سُمّي طلبك باسمها.',
    each: (price: string) => `${price} للواحد`,
    mode: 'طريقة الاستلام',
    delivery: 'توصيل',
    collection: 'استلام من المطعم',
    checkoutView: 'إتمام الطلب',
    name: 'الاسم',
    phone: 'الهاتف',
    email: 'البريد الإلكتروني',
    emailHint: 'سنرسل تأكيد طلبك إلى هنا.',
    address: 'عنوان التوصيل',
    when: 'متى',
    whenOptions: {
      asap: 'في أقرب وقت ممكن',
      '1h': 'خلال ساعة',
      '2h': 'خلال ساعتين',
      '19': 'هذا المساء، 19:00',
      '20': 'هذا المساء، 20:00',
    },
    notes: 'ملاحظات للمطبخ',
    notesHint: 'حار جدًا، بدون كزبرة، اضغط الجرس مرتين',
    sentView: 'تم إرسال الطلب',
    sent: 'وصل طلبك إلى المطبخ',
    callBefore: 'سنتصل على',
    callAfter: 'للتأكيد خلال دقائق.',
    emailed: (email: string) => `أرسلنا تأكيدًا إلى ${email}.`,
    total: 'المجموع',
    backToSite: 'العودة إلى الموقع',
    subtotal: 'المجموع الفرعي',
    freeInZone: 'مجاني داخل المنطقة',
    freeLower: 'مجاني',
    toPay: 'المبلغ المستحق',
    collect: 'استلم من Strada Episcopul Radu 3. سنخبرك عندما يكون جاهزًا.',
    short: (more: string, minimum: string) =>
      `أضف ما قيمته ${more} للتوصيل. الحد الأدنى للطلب ${minimum}.`,
    freeNote: 'مجاني داخل منطقة التوصيل. للمناطق الأبعد، نؤكد التكلفة عندما نتصل.',
    checkout: 'إتمام الطلب',
    checkoutTotal: (total: string) => `إتمام الطلب · ${total}`,
    place: (total: string) => `أرسل الطلب · ${total}`,
    missing: 'يُرجى ملء الحقول المحددة.',
    payment: 'ادفع بالبطاقة أو نقدًا عند وصول المندوب، أو عند الاستلام.',
    agreeBefore: 'بإرسال الطلب فإنك توافق على',
    terms: 'شروط الطلب',
    agreeMiddle: '. نستخدم بياناتك فقط لتحضير الطلب وتوصيله؛ راجع',
    privacy: 'سياسة الخصوصية',
    agreeAfter: '.',
    errors: {
      invalid: 'بعض البيانات لا تبدو صحيحة. يُرجى مراجعتها والمحاولة مجددًا.',
      verify: 'لم نتمكن من التحقق من أنك لست روبوتًا. يُرجى المحاولة بعد قليل.',
      rate: 'أرسلت عدة طلبات متتالية. يُرجى الانتظار دقيقة ثم المحاولة مجددًا.',
      minimum: 'هذا الطلب أقل من الحد الأدنى للتوصيل. أضف القليل، أو اختر الاستلام من المطعم.',
      unavailable: 'أحد الأصناف في التيفن لم يعد في القائمة. يُرجى تحديث الصفحة ومراجعة طلبك.',
      send: (phone: string) => `لم نتمكن من إرسال طلبك. يُرجى المحاولة مجددًا أو الاتصال على ${phone}.`,
    },
  },
};
