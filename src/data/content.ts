export type DomainKey =
  | 'ankthi'
  | 'depresioni'
  | 'trauma'
  | 'stresi'
  | 'vetevleresimi'
  | 'cifti'
  | 'gjumi'
  | 'burnout';

export type BookingFormat =
  | 'Në zyrë'
  | 'Online'
  | 'Me chat'
  | 'Chat i shkurtër (30 min)';

export type ServiceType = 'Seancë terapie' | 'Vlerësim psikologjik';

export interface ServiceItem {
  id: string;
  format: BookingFormat;
  serviceType: ServiceType;
  mode: string;
  title: string;
  description: string;
  duration: string;
  priceLek: number;
  priceLabel: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface DomainInfo {
  key: DomainKey;
  title: string;
  note: string;
  about: string;
  tips: string[];
}

export interface AssessmentQuestion {
  id: string;
  domain: DomainKey;
  text: string;
}

export interface GrowthGuide {
  id: string;
  tag: string;
  title: string;
  readTime: string;
  body: string[];
}

export const FORMAT_PRICES: Record<BookingFormat, number> = {
  'Në zyrë': 3000,
  Online: 2000,
  'Me chat': 1000,
  'Chat i shkurtër (30 min)': 500,
};

export const SERVICE_TYPES: ServiceType[] = [
  'Seancë terapie',
  'Vlerësim psikologjik',
];

export const CLINIC_INFO = {
  officeCity: 'Tiranë, Shqipëri',
  officeArea: 'Qendër · Adresa e saktë dërgohet pas konfirmimit të takimit',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Tirana+Center+Albania',
  phoneDisplay: '00355 67 22 51 844',
  phoneHref: 'tel:+355672251844',
  whatsappBase: 'https://wa.me/355672251844',
  whatsappUrl:
    'https://wa.me/355672251844?text=P%C3%ABrsh%C3%ABndetje%20Dr.%20Ermira%2C%20d%C3%ABshiroj%20t%C3%AB%20bisedoj%20p%C3%ABr%20nj%C3%AB%20takim.',
  email: 'hoxhaermira@gmail.com',
  emergencyNumber: '112',
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'zyre',
    format: 'Në zyrë',
    serviceType: 'Seancë terapie',
    mode: 'Në zyrë · Tiranë',
    title: 'Konsulencë individuale',
    description:
      'Biseda një-për-një në një hapësirë të qetë në Tiranë, të personalizuara sipas nevojave dhe ritmit tuaj.',
    duration: '50 min',
    priceLek: 3000,
    priceLabel: '3 000 Lekë',
  },
  {
    id: 'online',
    format: 'Online',
    serviceType: 'Seancë terapie',
    mode: 'Në distancë',
    title: 'Terapia online',
    description:
      'Seanca video konfidenciale nga kudo që jeni — në Shqipëri apo jashtë vendit — me të njëjtat standarde profesionale.',
    duration: '50 min',
    priceLek: 2000,
    priceLabel: '2 000 Lekë',
  },
  {
    id: 'chat',
    format: 'Me chat',
    serviceType: 'Seancë terapie',
    mode: 'Me shkrim',
    title: 'Terapia me chat',
    description:
      'Seancë e plotë me shkrim në kohë reale, kur ndiheni më rehat të shpreheni me mesazhe.',
    duration: '50 min',
    priceLek: 1000,
    priceLabel: '1 000 Lekë',
  },
  {
    id: 'chat-short',
    format: 'Chat i shkurtër (30 min)',
    serviceType: 'Seancë terapie',
    mode: 'Fokus i shpejtë',
    title: 'Konsulencë chat i shkurtër',
    description:
      'Një bisedë e fokusuar 30-minutëshe me shkrim për një pyetje konkrete, qetësim të shpejtë ose orientim fillestar.',
    duration: '30 min',
    priceLek: 500,
    priceLabel: '500 Lekë',
  },
];

export const PSYCHOLOGICAL_ASSESSMENT_SERVICE = {
  title: 'Vlerësim psikologjik & orientim klinik',
  subtitle: 'Për të kuptuar me qartësi çfarë po përjetoni',
  duration: '50–60 min',
  priceNote: '2 000 Lekë (Online) · 3 000 Lekë (Në zyrë)',
  description:
    'Shumë njerëz duan thjesht të dinë çfarë po ndodh me ta para se të nisin një terapi. Vlerësimi psikologjik nuk vendos etiketime të nxituara, por ju jep një pasqyrë të qartë klinike të gjendjes suaj.',
  steps: [
    'Bisedë e strukturuar klinike mbi simptomat, historinë dhe shqetësimet kryesore',
    'Pyetësorë të standardizuar psikologjikë (për ankth, humor, stres, traumë apo gjumë)',
    'Shpjegim i qartë i asaj që po përjetoni dhe rekomandim konkret për hapat e mëtejshëm',
  ],
};

export const FAQ_ITEMS: FAQItem[] = [
  {
    id: 'tarifat',
    question: 'Cilat janë tarifat dhe sa zgjat një seancë?',
    answer:
      'Seanca në zyrë (50 min) kushton 3 000 Lekë, seanca online me video (50 min) kushton 2 000 Lekë, terapia e plotë me chat (50 min) kushton 1 000 Lekë dhe konsulenca chat i shkurtër (30 min) kushton 500 Lekë.',
  },
  {
    id: 'vleresimi',
    question: 'Ku konsiston vlerësimi psikologjik?',
    answer:
      'Vlerësimi psikologjik është një takim i strukturuar (50–60 min, në zyrë ose online) ku shqyrtojmë bashkë simptomat, përdorim shkallë të standardizuara klinike dhe ju japim një shpjegim të qartë se çfarë po ndikon te gjendja juaj dhe cila rrugë trajtimi është më e përshtatshme.',
  },
  {
    id: 'pagesa',
    question: 'Si kryhet pagesa për takimet në zyrë dhe online?',
    answer:
      'Për takimet në zyrë pagesa bëhet pas seancës. Për takimet online dhe me chat (edhe nga diaspora), të dhënat e pagesës dërgohen vetëm pasi konfirmojmë orarin — nuk bëhet asnjë pagesë automatike në faqe.',
  },
  {
    id: 'anulimi',
    question: 'Çfarë ndodh nëse më duhet të shtyj ose anuloj takimin?',
    answer:
      'Mund ta ndryshoni ose anuloni takimin pa asnjë kosto të paktën 24 orë para orarit të caktuar, në WhatsApp ose me telefon.',
  },
  {
    id: 'zyra',
    question: 'Ku ndodhet zyra dhe si e gjej vendndodhjen?',
    answer:
      'Zyra ndodhet në zonën qendrore të Tiranës, lehtësisht e arritshme në këmbë dhe me transport publik. Koordinatat e sakta dërgohen menjëherë pas konfirmimit të takimit për të ruajtur privatësinë e çdo klienti.',
  },
];

export const ANSWER_OPTIONS = [
  {label: 'Aspak', value: 0},
  {label: 'Rrallë', value: 1},
  {label: 'Shpesh', value: 2},
  {label: 'Pothuajse çdo ditë', value: 3},
] as const;

export const DOMAINS: Record<DomainKey, DomainInfo> = {
  ankthi: {
    key: 'ankthi',
    title: 'Ankthi',
    note: 'Shqetësim i vazhdueshëm, tension, frikë pa shkak të qartë.',
    about:
      'Ankthi është reagim natyral ndaj rrezikut, por kur zgjat dhe nuk lidhet me një shkak real, lodh trupin dhe mendjen.',
    tips: [
      'Provoni frymëmarrje të butë e të ngadaltë, pa e mbajtur frymën. Ndaloni nëse ju merret mendja.',
      'Caktoni 15 minuta “kohë shqetësimi” në ditë dhe shtyjini mendimet aty.',
      'Ulni kafeinën dhe lëvizni të paktën 20 minuta në ditë.',
    ],
  },
  depresioni: {
    key: 'depresioni',
    title: 'Depresioni',
    note: 'Humor i rënë, humbje interesi, lodhje dhe vetëvlerësim i ulët.',
    about:
      'Depresioni nuk është dobësi: është gjendje që ul energjinë, interesin dhe shpresën, dhe trajtohet me sukses.',
    tips: [
      'Planifikoni një aktivitet të vogël të këndshëm çdo ditë, edhe pa dëshirë.',
      'Mbani orar të rregullt gjumi dhe ushqimi.',
      'Flisni me një person të besuar; izolimi e thellon humorin e rënë.',
    ],
  },
  trauma: {
    key: 'trauma',
    title: 'Trauma',
    note: 'Kujtime ndërhyrëse, shmangie dhe ndjesi vigjilence të shtuar.',
    about:
      'Pas një ngjarjeje të rëndë, mendja mund të mbetet “në alarm”. Këto reagime mund të zbuten me mbështetje të përshtatshme.',
    tips: [
      'Përdorni ankorimin 5-4-3-2-1 kur kujtimet ju pushtojnë.',
      'Krijoni rutina të parashikueshme që i japin trupit siguri.',
      'Mos e detyroni veten të tregoni detaje para se të ndiheni gati.',
    ],
  },
  stresi: {
    key: 'stresi',
    title: 'Stresi',
    note: "Mbingarkesë, nervozizëm dhe vështirësi për t'u çlodhur.",
    about:
      'Stresi i shkurtër na mobilizon; stresi i vazhdueshëm shter burimet dhe ndikon në shëndet, gjumë dhe marrëdhnie.',
    tips: [
      'Ndani detyrat në hapa të vegjël dhe vendosni prioritete.',
      'Bëni pushime të shkurtra çdo 90 minuta.',
      'Mësoni të thoni “jo” ndaj kërkesave që ju mbingarkojnë.',
    ],
  },
  vetevleresimi: {
    key: 'vetevleresimi',
    title: 'Vetëvlerësimi',
    note: 'Si e shihni dhe e vlerësoni veten, autokritika dhe besimi te vetja.',
    about:
      'Vetëvlerësimi është mënyra si e shohim veten. Kur është i ulët, kritika e brendshme bëhet zëri më i fortë.',
    tips: [
      'Shkruani çdo mbrëmje tri gjëra që i bëtë mirë.',
      'Kur kritikoni veten, pyesni: “A do t’ia thosha këtë një shoku?”',
      'Praktikoni të kërkoni qartë një gjë të vogël që ju duhet.',
    ],
  },
  cifti: {
    key: 'cifti',
    title: 'Marrëdhënia në çift',
    note: 'Komunikimi, konfliktet, besimi dhe afërsia me partnerin.',
    about:
      'Çdo çift ka konflikte. Problemi nuk është mosmarrëveshja, por kur komunikimi kthehet në akuzë, heshtje ose distancë.',
    tips: [
      'Flisni në vetën e parë: “Unë ndihem… kur…” në vend të “Ti gjithmonë…”.',
      'Caktoni 20 minuta në javë për bisedë pa telefon.',
      'Nëse ka frikë, kërcënime ose dhunë, jepini përparësi sigurisë dhe kërkoni ndihmë individuale; mos e detyroni bisedën në çift.',
    ],
  },
  gjumi: {
    key: 'gjumi',
    title: 'Gjumi',
    note: 'Vështirësi për të fjetur, zgjime gjatë natës dhe gjumë jo çlodhës.',
    about:
      'Gjumi i dobët ndikon humorin, përqendrimin dhe imunitetin. Shumica e vështirësive përmirësohen me zakone të qëndrueshme.',
    tips: [
      'Zgjohuni në të njëjtën orë çdo ditë, edhe në fundjavë.',
      'Hiqni ekranet 60 minuta para gjumit.',
      'Nëse s’ju zë gjumi pas 20 minutash, ngrihuni dhe bëni diçka të qetë.',
    ],
  },
  burnout: {
    key: 'burnout',
    title: 'Rraskapitja (burnout)',
    note: 'Lodhje emocionale nga puna ose kujdesi, distancim dhe ulje e motivimit.',
    about:
      'Rraskapitja vjen nga stresi i zgjatur në punë ose në kujdes për të tjerët: lodhje e thellë, distancim dhe ndjenjë pavlefshmërie.',
    tips: [
      'Vendosni një kufi të qartë mes kohës së punës dhe kohës personale.',
      'Identifikoni një detyrë që mund ta delegoni ose ta hiqni.',
      'Rikthejini vetes një aktivitet që ju mbush, jo vetëm që ju çlodh.',
    ],
  },
};

export const DOMAIN_ORDER: DomainKey[] = [
  'ankthi',
  'depresioni',
  'trauma',
  'stresi',
  'vetevleresimi',
  'cifti',
  'gjumi',
  'burnout',
];

export const QUESTIONS: AssessmentQuestion[] = [
  {id: 'a1', domain: 'ankthi', text: 'Ndihem nervoze/i, i/e shqetësuar ose në tension.'},
  {id: 'a2', domain: 'ankthi', text: 'Nuk arrij ta ndal ose ta kontrolloj shqetësimin.'},
  {id: 'a3', domain: 'ankthi', text: 'Ndiej rrahje të shpejta zemre, marrje fryme ose dridhje pa arsye mjekësore.'},
  {id: 'd1', domain: 'depresioni', text: 'Kam pak interes ose kënaqësi në gjërat që më pëlqenin.'},
  {id: 'd2', domain: 'depresioni', text: 'Ndihem e/i dëshpëruar, bosh ose pa shpresë.'},
  {id: 'd3', domain: 'depresioni', text: 'Ndihem e/i lodhur, me pak energji ose me gjumë të çrregullt.'},
  {id: 't1', domain: 'trauma', text: 'Më kthehen kujtime, ëndrra ose pamje të një ngjarjeje të vështirë.'},
  {id: 't2', domain: 'trauma', text: 'Shmang vende, njerëz ose biseda që ma kujtojnë atë ngjarje.'},
  {id: 't3', domain: 'trauma', text: "Jam gjithnjë në gatishmëri, tremem lehtë ose s'ndihem e/i sigurt."},
  {id: 's1', domain: 'stresi', text: 'Ndihem e/i mbingarkuar nga detyrat e përditshme.'},
  {id: 's2', domain: 'stresi', text: 'Irritohem ose zemërohem më shpesh se zakonisht.'},
  {id: 's3', domain: 'stresi', text: 'E kam të vështirë të çlodhem edhe kur kam kohë të lirë.'},
  {id: 'v1', domain: 'vetevleresimi', text: 'Ndihem më pak e/i vlefshme/ëm se të tjerët.'},
  {id: 'v2', domain: 'vetevleresimi', text: 'Jam shumë kritike/kritik me veten kur gaboj.'},
  {id: 'v3', domain: 'vetevleresimi', text: 'E kam të vështirë të them "jo" ose të kërkoj atë që më duhet.'},
  {id: 'c1', domain: 'cifti', text: 'Me partnerin/en grindemi për të njëjtat gjëra pa arritur zgjidhje.'},
  {id: 'c2', domain: 'cifti', text: 'Ndihem e/i pakuptuar ose e/i vetmuar brenda marrëdhënies.'},
  {id: 'c3', domain: 'cifti', text: 'Shmang bisedat e rëndësishme me partnerin/en nga frika e konfliktit.'},
  {id: 'g1', domain: 'gjumi', text: 'Më duhet më shumë se 30 minuta për të më zënë gjumi.'},
  {id: 'g2', domain: 'gjumi', text: 'Zgjohem gjatë natës dhe e kam të vështirë të fle përsëri.'},
  {id: 'g3', domain: 'gjumi', text: 'Zgjohem e/i lodhur edhe pas një nate të plotë.'},
  {id: 'b1', domain: 'burnout', text: 'Ndihem e/i shteruar emocionalisht nga puna ose përgjegjësitë.'},
  {id: 'b2', domain: 'burnout', text: 'Jam bërë më cinike/cinik ose indiferent/e ndaj punës sime.'},
  {id: 'b3', domain: 'burnout', text: 'Ndiej se përpjekjet e mia nuk vlejnë ose nuk vihen re.'},
];

export function evaluateDomainScore(score: number): {
  label: string;
  tone: string;
  level: 'low' | 'mild' | 'moderate' | 'high';
} {
  if (score <= 2) {
    return {
      label: 'Minimale',
      tone: 'Shenjat janë të lehta. Nëse këto vështirësi ju shqetësojnë, mund të kërkoni mbështetje edhe me një rezultat të ulët.',
      level: 'low',
    };
  }
  if (score <= 4) {
    return {
      label: 'E lehtë',
      tone: 'Ka disa shenja. Teknikat vetëndihmuese dhe bisedat orientuese mund të ndihmojnë.',
      level: 'mild',
    };
  }
  if (score <= 6) {
    return {
      label: 'E moderuar',
      tone: 'Shenjat po ndikojnë në përditshmëri. Një bisedë profesionale rekomandohet.',
      level: 'moderate',
    };
  }
  return {
    label: 'E theksuar',
    tone: 'Shenjat janë të forta. Ju inkurajoj të rezervoni një takim sa më parë.',
    level: 'high',
  };
}

export const GROWTH_GUIDES: GrowthGuide[] = [
  {
    id: 'seanca-e-pare',
    tag: 'Udhëzues',
    title: 'Seanca e parë: çfarë ndodh',
    readTime: '3 min lexim',
    body: [
      "Seanca e parë zgjat 50 minuta dhe shërben për të njohur njëra-tjetrën. Nuk ka pyetje 'të gabuara' dhe nuk jeni e detyruar të tregoni gjithçka që në fillim.",
      'Fillojmë me arsyen që ju solli, historinë e shkurtër të jetës dhe atë që dëshironi të ndryshoni. Në fund përcaktojmë bashkë 1–2 qëllime konkrete dhe ritmin e takimeve.',
      'Sillni me vete: një listë të shkurtër të gjërave që ju shqetësojnë më shumë, dhe pyetjet që keni për terapinë.',
    ],
  },
  {
    id: 'frymemarrja-478',
    tag: 'Ushtrim',
    title: 'Frymëmarrja 4-7-8 kundër ankthit',
    readTime: '2 min praktikë',
    body: [
      'Uluni me shpinë të drejtë dhe nxirrni plotësisht ajrin nga goja.',
      '1) Merrni frymë nga hunda duke numëruar deri në 4. 2) Mbajeni frymën duke numëruar deri në 7. 3) Nxirreni ngadalë nga goja duke numëruar deri në 8.',
      'Përsëriteni 4 cikle, dy herë në ditë. Në momente paniku, shtoni teknikën 5-4-3-2-1: emërtoni 5 gjëra që shihni, 4 që prekni, 3 që dëgjoni, 2 që nuhasni, 1 që shijoni.',
    ],
  },
  {
    id: 'kufij-me-miresi',
    tag: 'Mësim',
    title: 'Si të vendosni kufij me mirësi',
    readTime: '3 min lexim',
    body: [
      'Kufiri nuk është refuzim i personit, por mbrojtje e energjisë suaj. Filloni me situatat më pak të vështira.',
      "Formula në tri hapa: pranoni ndjenjën e tjetrit ('E kuptoj që ke nevojë'), thoni qartë kufirin ('Sot nuk mundem'), ofroni një alternativë nëse dëshironi ('Të propozoj të enjten').",
      "Pas 'jo'-së mos shpjegoni gjatë. Fajësimi që ndjeni në fillim është normal dhe zbutet me praktikë.",
    ],
  },
  {
    id: 'ditari-tri-kolona',
    tag: 'Ritual',
    title: 'Ditari i tri kolonave',
    readTime: '5 min në mbrëmje',
    body: [
      'Çdo mbrëmje, 5 minuta. Kolona 1: situata (çfarë ndodhi). Kolona 2: mendimi automatik dhe emocioni me intensitet 0–100. Kolona 3: një mendim më i balancuar, bazuar në fakte.',
      "Shembull: 'Nuk m'u përgjigj në mesazh' → 'Nuk më do më' (ankth 80) → 'Mund të jetë i zënë; kam prova që kujdeset' (ankth 40).",
      'Pas dy javësh do të vini re modelet që përsëriten — ato janë materiali më i vlefshëm për seancat.',
    ],
  },
  {
    id: 'higjiena-gjumit',
    tag: 'Gjumi',
    title: 'Higjiena e gjumit në 7 hapa',
    readTime: '3 min lexim',
    body: [
      'Ora e njëjtë e zgjimit çdo ditë, edhe në fundjavë. Pa ekran 60 minuta para gjumit. Pa kafe pas orës 15:00.',
      "Shtrati përdoret vetëm për gjumë. Nëse s'ju zë gjumi brenda 20 minutash, ngrihuni, bëni diçka të qetë dhe kthehuni kur të ndieni gjumë.",
      "Dhoma e freskët dhe e errët; një 'listë shqetësimesh' e shkruar para gjumit e ndihmon trurin ta lërë mendimin për nesër.",
    ],
  },
  {
    id: 'ankorimi-grounding',
    tag: 'Pas traumës',
    title: 'Teknika e ankorimit (grounding)',
    readTime: '2 min praktikë',
    body: [
      'Kur kujtimi ju tërheq në të shkuarën, qëllimi është ta kthejmë trupin në të tashmen.',
      "Shtypni këmbët fort në dysheme dhe thoni me zë: 'Jam këtu, sot është sot, jam e/i sigurt'. Prekni një objekt të ftohtë ose lani duart me ujë të freskët.",
      'Shmangni vetë-gjykimin: reagimet e trupit janë mbrojtje, jo dobësi. Nëse kujtimet përsëriten shpesh, terapia e specializuar jep lehtësim real.',
    ],
  },
];

export const BOOKING_FORMATS: BookingFormat[] = [
  'Në zyrë',
  'Online',
  'Me chat',
  'Chat i shkurtër (30 min)',
];
export const TIME_SUGGESTIONS = [
  'Paradite (09:00–13:00)',
  'Pasdite (13:00–18:00)',
  'Mbrëmje (18:00–21:00)',
  'E vendosim në WhatsApp',
] as const;
export const WEEKDAYS_SQ = ['Hën', 'Mar', 'Mër', 'Enj', 'Pre', 'Sht', 'Die'] as const;
export const MONTHS_SQ = [
  'Janar',
  'Shkurt',
  'Mars',
  'Prill',
  'Maj',
  'Qershor',
  'Korrik',
  'Gusht',
  'Shtator',
  'Tetor',
  'Nëntor',
  'Dhjetor',
] as const;

export function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function buildMonthGrid(monthOffset: number, today: Date) {
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const first = new Date(base.getFullYear(), base.getMonth() + monthOffset, 1);
  const year = first.getFullYear();
  const month = first.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (first.getDay() + 6) % 7;

  const cells: Array<{
    iso: string;
    day: number;
    weekday: number;
    disabled: boolean;
  } | null> = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dt = new Date(year, month, day);
    const weekday = (dt.getDay() + 6) % 7;
    const disabled = dt < base || weekday === 6;
    cells.push({
      iso: toIsoDate(dt),
      day,
      weekday,
      disabled,
    });
  }

  return {
    label: `${MONTHS_SQ[month]} ${year}`,
    cells,
  };
}

export function formatAlbanianDate(iso: string): string {
  const dt = new Date(`${iso}T00:00:00`);
  const wd = WEEKDAYS_SQ[(dt.getDay() + 6) % 7];
  const month = MONTHS_SQ[dt.getMonth()];
  return `${wd} ${dt.getDate()} ${month}`;
}

export function downloadBookingIcs(params: {
  id: string;
  serviceType: ServiceType;
  format: BookingFormat;
  priceLek: number;
  dateIso: string;
  time: string;
  clientName: string;
}) {
  const match = params.time.match(/(\d{1,2}):(\d{2})/);
  const rawHh = match ? Number(match[1]) : 10;
  const rawMm = match ? Number(match[2]) : 0;
  const hh = Number.isFinite(rawHh) && rawHh >= 0 && rawHh <= 23 ? rawHh : 10;
  const mm = Number.isFinite(rawMm) && rawMm >= 0 && rawMm <= 59 ? rawMm : 0;
  const [year, month, day] = params.dateIso.split('-').map(Number);

  const durationMinutes =
    params.format === 'Chat i shkurtër (30 min)' ? 30 : 50;
  const start = new Date(year, month - 1, day, hh, mm, 0);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  const fmt = (d: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(
      d.getHours(),
    )}${pad(d.getMinutes())}00`;
  };

  const escapeText = (val: string) =>
    val.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');

  const location =
    params.format === 'Në zyrë'
      ? 'Tiranë (Qendër) — Klinika Pranë Teje'
      : params.format === 'Online'
        ? 'Seancë Video Online — Pranë Teje'
        : 'Seancë me Chat — Pranë Teje';

  const summary = `${params.serviceType} (${params.format}) · Dr. Ermira Hoxha`;
  const description = `Klient: ${params.clientName} | ${params.serviceType} · ${params.format} (${params.priceLek} Lekë) | Orari i preferuar: ${params.time} | Kontakt: ${CLINIC_INFO.email} / ${CLINIC_INFO.phoneDisplay}`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Prane Teje//Dr Ermira Hoxha//SQ',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:prane-teje-${params.id}@praneteje.al`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${escapeText(summary)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `LOCATION:${escapeText(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], {type: 'text/calendar;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `takim-prane-teje-${params.dateIso}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const CLIENT_PILLARS = [
  {
    title: 'Konfidencialitet',
    detail: 'Çdo bisedë dhe shënim mbetet rreptësisht konfidencial mes nesh.',
  },
  {
    title: 'E licencuar',
    detail: 'Psikologe klinike e licencuar nga Urdhri i Psikologut në Shqipëri.',
  },
  {
    title: 'Nga kudo',
    detail: 'Takime në zyrë në Tiranë, me video online ose mbështetje me chat.',
  },
];
