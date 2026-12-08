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
  officeArea: 'Tiranë · Adresa e saktë dërgohet pas konfirmimit të takimit',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Tirana+Albania',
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
    id: 'seanca-e-pare',
    question: 'Çfarë ndodh në seancën e parë dhe si të përgatitem?',
    answer:
      'Seanca e parë zgjat 50 minuta dhe shërben për t’u njohur në një atmosferë të qetë e pa gjykim. Nuk ka pyetje "të gabuara" dhe nuk jeni të detyruar të tregoni gjithçka që në fillim. Fillojmë me arsyen që ju solli, historinë e shkurtër të jetës dhe në fund përcaktojmë bashkë 1–2 qëllime konkrete. Mund të sillni me vete një shënim të shkurtër me pyetjet ose gjërat që ju shqetësojnë më shumë.',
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
      'Mund ta ndryshoni ose anuloni takimin pa asnjë kosto të paktën 24 orë para orarit të caktuar, në WhatsApp, me email (hoxhaermira@gmail.com) ose me telefon.',
  },
  {
    id: 'konfidencialiteti',
    question: 'Si ruhet konfidencialiteti dhe privatësia ime?',
    answer:
      'Çdo seancë, vlerësim dhe bisedë private mbetet rreptësisht konfidenciale në përputhje me Kodin Etik të Urdhrit të Psikologut. Asnjë informacion nuk ndahet me të tretë pa pëlqimin tuaj, përveç rasteve të jashtëzakonshme ku ekziston rrezik i menjëhershëm për jetën ose sigurinë.',
  },
  {
    id: 'zyra',
    question: 'Ku ndodhet zyra dhe si e gjej vendndodhjen?',
    answer:
      'Zyra ndodhet në Tiranë, lehtësisht e arritshme në këmbë dhe me transport publik. Adresa dhe koordinatat e sakta dërgohen menjëherë pas konfirmimit të takimit për të ruajtur privatësinë e çdo klienti.',
  },
];

export const ANSWER_OPTIONS = [
  {label: 'Aspak', hint: '0 ditë', value: 0},
  {label: 'Rrallë', hint: 'disa ditë', value: 1},
  {label: 'Shpesh', hint: 'mbi gjysmën e ditëve', value: 2},
  {label: 'Pothuajse çdo ditë', hint: 'gati çdo ditë', value: 3},
] as const;

export const DOMAINS: Record<DomainKey, DomainInfo> = {
  ankthi: {
    key: 'ankthi',
    title: 'Ankthi',
    note: 'Shqetësim i vazhdueshëm, tension i brendshëm, mendime të tepërta ose frikë pa shkak të qartë.',
    about:
      'Ankthi është reagim natyral mbrojtës, por kur sistemi nervor mbetet gjatë në gatishmëri, lodh trupin, mendjen dhe gjumin.',
    tips: [
      'Praktikoni frymëmarrjen e ngadaltë (p.sh. 4-7-8 ose frymëmarrjen në kuti) duke zgjatur nxjerrjen e ajrit.',
      'Caktoni 15 minuta “kohë shqetësimi” në ditë dhe shtyjini mendimet e tepërta për atë moment.',
      'Ulni kafeinën dhe bëni të paktën 20 minuta ecje të qetë në ajër të pastër.',
    ],
  },
  depresioni: {
    key: 'depresioni',
    title: 'Depresioni',
    note: 'Humor i rënë, humbje interesi ose kënaqësie, lodhje e thellë dhe ndjenjë pafuqie.',
    about:
      'Depresioni nuk është dobësi karakteri: është gjendje që ul energjinë, interesin dhe shpresën, dhe përmirësohet ndjeshëm me mbështetje profesionale.',
    tips: [
      'Zgjidhni një aktivitet të vogël e të thjeshtë çdo ditë (edhe 10 minuta), pa pritur që të vijë dëshira.',
      'Mbani orar të qëndrueshëm zgjimi dhe ushqimi për t’i dhënë trupit ritëm.',
      'Mos u izoloni: ndani si ndiheni me një njeri të besuar ose me psikologun.',
    ],
  },
  trauma: {
    key: 'trauma',
    title: 'Trauma',
    note: 'Kujtime ndërhyrëse, shmangie e situatave, gjendje alarmi ose shkëputje emocionale.',
    about:
      'Pas një ngjarjeje të rëndë ose të frikshme, trupi dhe mendja mund të mbeten “në alarm”. Këto reagime janë mbrojtëse dhe zbuten me terapi të specializuar.',
    tips: [
      'Përdorni ankorimin 5-4-3-2-1 për ta kthyer vëmendjen në të tashmen kur kujtimet ju pushtojnë.',
      'Krijoni rutina të qeta dhe të parashikueshme që i japin sistemit nervor ndjesinë e sigurisë.',
      'Respektoni ritmin tuaj: mos e detyroni veten të tregoni detaje para se të ndiheni gati.',
    ],
  },
  stresi: {
    key: 'stresi',
    title: 'Stresi',
    note: 'Mbingarkesë e zgjatur, nervozizëm, tensione fizike dhe vështirësi për t’u çlodhur.',
    about:
      'Stresi afatshkurtër na ndihmon të veprojmë; stresi i vazhdueshëm shter burimet fizike dhe ndikon drejtpërdrejt në gjumë, humor dhe marrëdhënie.',
    tips: [
      'Ndani detyrat e ditës në hapa të vegjël dhe zgjidhni vetëm 2–3 prioritete reale.',
      'Bëni 5 minuta pushim pa ekran çdo 90 minuta punë ose angazhim.',
      'Praktikoni të thoni “jo” ndaj kërkesave që tejkalojnë kapacitetin tuaj aktual.',
    ],
  },
  vetevleresimi: {
    key: 'vetevleresimi',
    title: 'Vetëvlerësimi',
    note: 'Autokritikë e fortë, krahasim me të tjerët, dyshime te vetja dhe vështirësi me kufijtë.',
    about:
      'Vetëvlerësimi pasqyron mënyrën si flasim me veten. Kur është i ulët, kritika e brendshme bëhet më e zëshme se arritjet reale.',
    tips: [
      'Shkruani çdo mbrëmje tri gjëra konkrete që i bëtë mirë ose për të cilat u treguat të durueshëm.',
      'Kur kritikoni veten, pyesni: “A do t’ia flisja kështu një miku të ngushtë?”',
      'Ushtrohuni të shprehni me mirësi një nevojë ose kufi të vogël çdo javë.',
    ],
  },
  cifti: {
    key: 'cifti',
    title: 'Marrëdhënia në çift',
    note: 'Debate të përsëritura, largësi emocionale, shmangie bisedash ose pasiguri në lidhje.',
    about:
      'Çdo çift ka mosmarrëveshje. Vështirësia fillon kur komunikimi kthehet në mbrojtje, akuzë ose heshtje që krijon distancë.',
    tips: [
      'Flisni në vetën e parë: “Unë ndihem… kur…” në vend të “Ti gjithmonë…”.',
      'Caktoni 20 minuta në javë për bisedë të qetë pa telefon dhe pa shpërqendrime.',
      'Nëse ka frikë, kërcënime ose dhunë, jepini përparësi sigurisë dhe kërkoni mbështetje individuale.',
    ],
  },
  gjumi: {
    key: 'gjumi',
    title: 'Gjumi',
    note: 'Vështirësi për të fjetur, zgjime gjatë natës dhe lodhje që ndikon ditën.',
    about:
      'Gjumi cilësor rregullon emocionet, kujtesën dhe energjinë. Shumica e çrregullimeve të gjumit përmirësohen me ritëm të qëndrueshëm dhe qetësim mendor.',
    tips: [
      'Zgjohuni në të njëjtën orë çdo mëngjes, edhe në fundjavë, për të stabilizuar orën biologjike.',
      'Hiqni ekranet 60 minuta para gjumit dhe zgjidhni një ritual të qetë (lexim, frymëmarrje, çaj pa kafeinë).',
      'Nëse nuk ju zë gjumi pas 20 minutash, ngrihuni për pak çaste në dritë të zbehtë derisa të ndieni gjumë.',
    ],
  },
  burnout: {
    key: 'burnout',
    title: 'Rraskapitja (burnout)',
    note: 'Shterim emocional nga puna ose kujdesi, ftohje dhe ndjenjë se energjia nuk kthehet.',
    about:
      'Rraskapitja vjen nga dhënia e vazhdueshme pa rikuperim të mjaftueshëm: sjell lodhje të thellë, distancim dhe rënie të motivimit.',
    tips: [
      'Vendosni një kufi të qartë mes orarit të punës/përgjegjësive dhe kohës suaj personale.',
      'Identifikoni një detyrë ose barrë që mund ta delegoni, ta shtyni ose ta thjeshtoni këtë javë.',
      'Riktheni një aktivitet të vogël që ju mbush emocionalisht, jo vetëm pushim pasiv.',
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
  {id: 'a1', domain: 'ankthi', text: 'Ndihem i/e shqetësuar, në tension të brendshëm ose sikur diçka e keqe mund të ndodhë.'},
  {id: 'a2', domain: 'ankthi', text: 'E kam të vështirë ta ndal ose ta kontrolloj mendimin e tepërt.'},
  {id: 'a3', domain: 'ankthi', text: 'Kam vështirësi të çlodhem fizikisht; ndihem i/e tendosur ose nuk më zë vendi.'},
  {id: 'a4', domain: 'ankthi', text: 'Ndiej shenja trupore si rrahje të shpejta zemre, shtrëngim në gjoks ose marrje fryme pa shkak mjekësor.'},

  {id: 'd1', domain: 'depresioni', text: 'Kam pak interes ose kënaqësi në aktivitetet dhe gjërat që më pëlqenin më parë.'},
  {id: 'd2', domain: 'depresioni', text: 'Ndihem i/e rënduar shpirtërisht, bosh ose me humor të rënë gjatë pjesës më të madhe të ditës.'},
  {id: 'd3', domain: 'depresioni', text: 'Ndihem i/e lodhur vazhdimisht, me mungesë energjie edhe për detyra të vogla.'},
  {id: 'd4', domain: 'depresioni', text: 'Kam ndjesinë se asgjë nuk ka kuptim ose fajësoj veten pa arsye të qartë.'},

  {id: 't1', domain: 'trauma', text: 'Më rikthehen kujtime, ëndrra ose pamje të papritura nga një ngjarje e vështirë e së shkuarës.'},
  {id: 't2', domain: 'trauma', text: 'Shmang vende, njerëz, biseda ose situata që ma kujtojnë atë përvojë.'},
  {id: 't3', domain: 'trauma', text: 'Jam vazhdimisht në alarm, tremem lehtë ose e kam të vështirë të ndihem i/e sigurt.'},
  {id: 't4', domain: 'trauma', text: 'Ndihem i/e shkëputur emocionalisht nga të tjerët ose sikur po i shoh gjërat nga jashtë vetes.'},

  {id: 's1', domain: 'stresi', text: 'Ndihem i/e mbingarkuar nga përgjegjësitë e përditshme dhe sikur nuk po ia dal dot.'},
  {id: 's2', domain: 'stresi', text: 'Irritohem ose humbas durimin më shpesh se zakonisht edhe për gjëra të vogla.'},
  {id: 's3', domain: 'stresi', text: 'Mendja më mbetet te detyrat dhe shqetësimet edhe kur kam kohë të lirë.'},
  {id: 's4', domain: 'stresi', text: 'Ndiej pasoja fizike të stresit (dhimbje koke, tension në qafë/shpatulla ose shqetësime në stomak).'},

  {id: 'v1', domain: 'vetevleresimi', text: 'Krahasoj shpesh veten me të tjerët dhe ndihem më pak i/e vlefshme/ëm.'},
  {id: 'v2', domain: 'vetevleresimi', text: 'Jam shumë kritik/e dhe i/e ashpër me veten sa herë që bëj një gabim.'},
  {id: 'v3', domain: 'vetevleresimi', text: 'E kam të vështirë të them "jo" ose të kërkoj atë që më takon nga frika e refuzimit.'},
  {id: 'v4', domain: 'vetevleresimi', text: 'Dyshoj shpesh te aftësitë dhe vendimet e mia, edhe kur marr vlerësime pozitive.'},

  {id: 'c1', domain: 'cifti', text: 'Me partnerin/en përsërisim të njëjtat debate ose keqkuptime pa gjetur zgjidhje.'},
  {id: 'c2', domain: 'cifti', text: 'Ndihem i/e vetmuar, i/e padëgjuar ose larg emocionalisht brenda marrëdhënies.'},
  {id: 'c3', domain: 'cifti', text: 'Shmang bisedat e rëndësishme nga frika se do të nisin tensione ose heshtje e ftohtë.'},
  {id: 'c4', domain: 'cifti', text: 'Ndiej pasiguri, xhelozi të lodhshme ose mungesë besimi të plotë në lidhje.'},

  {id: 'g1', domain: 'gjumi', text: 'Më duhet më shumë se 30 minuta për të më zënë gjumi pasi shtrihem.'},
  {id: 'g2', domain: 'gjumi', text: 'Zgjohem disa herë gjatë natës ose zgjohem herët dhe nuk fle dot më.'},
  {id: 'g3', domain: 'gjumi', text: 'Zgjohem i/e lodhur, i/e rënduar dhe me ndjesinë se gjumi nuk më ka çlodhur.'},
  {id: 'g4', domain: 'gjumi', text: 'Mungesa e gjumit më ndikon qartë humorin, durimin ose përqendrimin gjatë ditës.'},

  {id: 'b1', domain: 'burnout', text: 'Ndihem i/e shteruar emocionalisht dhe fizikisht nga puna ose kujdesi ndaj të tjerëve.'},
  {id: 'b2', domain: 'burnout', text: 'Ndihem i/e ftohur, cinik/e ose i/e shkëputur nga puna që më parë më motivonte.'},
  {id: 'b3', domain: 'burnout', text: 'Kam ndjesinë se pavarësisht sa mundohem, përpjekjet e mia nuk vlejnë ose nuk mjaftojnë.'},
  {id: 'b4', domain: 'burnout', text: 'Edhe pas fundjavës apo pushimit, energjia ime nuk rikuperohet plotësisht.'},
];

export function evaluateDomainScore(
  score: number,
  maxScore = 12,
): {
  label: string;
  tone: string;
  recommendation: string;
  level: 'low' | 'mild' | 'moderate' | 'high';
} {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio <= 0.25) {
    return {
      label: 'Minimale',
      tone: 'Shenjat janë të ulëta dhe nën kontroll në këtë moment.',
      recommendation:
        'Vazhdoni me zakonet tuaja të kujdesit për veten; nëse ndonjë situatë ju shqetëson, një bisedë orientuese është gjithmonë e hapur.',
      level: 'low',
    };
  }
  if (ratio <= 0.5) {
    return {
      label: 'E lehtë',
      tone: 'Vërehen disa shenja që po konsumojnë energjinë tuaj.',
      recommendation:
        'Ushtrimet praktike më poshtë dhe një konsultë e shkurtër (p.sh. me chat ose Online) mund t’ju japin qartësi në kohë.',
      level: 'mild',
    };
  }
  if (ratio <= 0.75) {
    return {
      label: 'E moderuar',
      tone: 'Vështirësitë po ndikojnë dukshëm qetësinë dhe ritmin tuaj të përditshëm.',
      recommendation:
        'Rekomandohet një seancë e strukturuar me psikologun (Online ose Në zyrë) për të kuptuar shkaqet dhe për të ndërtuar një plan konkret.',
      level: 'moderate',
    };
  }
  return {
    label: 'E theksuar',
    tone: 'Shenjat janë intensive dhe po ju rëndojnë ndjeshëm në përditshmëri.',
    recommendation:
      'Mos e mbani këtë barrë vetëm — rezervoni një takim ose vlerësim psikologjik sa më parë për mbështetje profesionale të drejtpërdrejtë.',
    level: 'high',
  };
}

export const GROWTH_GUIDES: GrowthGuide[] = [
  {
    id: 'teknika-stop',
    tag: 'Përqendrim',
    title: 'Teknika STOP për momente mbingarkese',
    readTime: '1 min praktikë',
    body: [
      'Kur ndieni se ankthi, inati ose mendimet po ju marrin para, ndaloni për 60 sekonda me katër hapa të thjeshtë:',
      'S (Stop): Ndaloni çfarë po bëni për një çast. T (Take a breath): Merrni një frymë të ngadaltë e të thellë dhe nxirreni butësisht. O (Observe): Vëreni çfarë po mendoni, çfarë ndieni në trup dhe çfarë po ndodh realisht rreth jush. P (Proceed): Vazhdoni me hapin më të vogël e më të qetë të mundshëm.',
      'Kjo pauzë e shkurtër e ndërpret reagimin impulsiv dhe i rikthen trurit kontrollin.',
    ],
  },
  {
    id: 'relaksimi-pmr',
    tag: 'Ushtrim trupor',
    title: 'Relaksimi progresiv i muskujve (PMR)',
    readTime: '4 min praktikë',
    body: [
      'Kur mendja është e tensionuar, edhe muskujt shtrëngohen pa e kuptuar. Kjo teknikë çliron stresin duke nisur nga trupi.',
      'Shtrëngoni butësisht një grup muskujsh për 5 sekonda (p.sh. grushtet, supet lart drejt veshëve, apo shputat e këmbëve) dhe pastaj lëshojini plotësisht për 10 sekonda duke ndjerë ngrohtësinë e çlirimit.',
      'Punoni nga poshtë lart: këmbët → barku → duart → supet → fytyra. Ideale para gjumit ose pas një dite të lodhshme.',
    ],
  },
  {
    id: 'frymemarrja-478',
    tag: 'Frymëmarrje',
    title: 'Frymëmarrja 4-7-8 kundër ankthit',
    readTime: '2 min praktikë',
    body: [
      'Uluni me shpinë të drejtë dhe nxirrni plotësisht ajrin nga goja.',
      '1) Merrni frymë nga hunda duke numëruar deri në 4. 2) Mbajeni frymën duke numëruar deri në 7. 3) Nxirreni ngadalë nga goja duke numëruar deri në 8.',
      'Përsëriteni 4 cikle, dy herë në ditë (ose përdorni ushtrimin interaktiv këtu në faqe).',
    ],
  },
  {
    id: 'ankorimi-grounding',
    tag: 'Pas traumës',
    title: 'Teknika e ankorimit 5-4-3-2-1',
    readTime: '2 min praktikë',
    body: [
      'Kur kujtimi ose paniku ju tërheq larg të tashmes, qëllimi është ta kthejmë trupin dhe shqisat këtu dhe tani.',
      'Emërtoni me mendje: 5 gjëra që shihni, 4 që prekni, 3 që dëgjoni, 2 që nuhasni dhe 1 që shijoni. Shtypni këmbët fort në dysheme dhe thoni me zë: “Jam këtu, sot është sot, jam i/e sigurt.”',
      'Shmangni vetë-gjykimin: reagimet e trupit janë mbrojtje, jo dobësi.',
    ],
  },
  {
    id: 'ditari-tri-kolona',
    tag: 'Ritual',
    title: 'Ditari i tri kolonave për mendimet negative',
    readTime: '5 min në mbrëmje',
    body: [
      'Çdo mbrëmje, 5 minuta në fletore ose në shënimet tuaja. Kolona 1: situata (çfarë ndodhi). Kolona 2: mendimi automatik dhe emocioni me intensitet 0–100. Kolona 3: një mendim më i balancuar, bazuar në fakte.',
      "Shembull: 'Nuk m'u përgjigj në mesazh' → 'Nuk më vlerëson më' (ankth 80) → 'Mund të jetë i zënë; kam prova që kujdeset' (ankth 40).",
      'Pas dy javësh do të vini re modelet që përsëriten — ato janë materiali më i vlefshëm edhe për seancat e terapisë.',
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
      ? 'Tiranë — Klinika Pranë Teje'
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

export const THERAPIST_PROFILE = {
  yearsBadge: 'Mbi 15 vite përvojë në fushën e psikologjisë',
  bio: 'Psikologe klinike e licencuar me mbi 15 vite përvojë praktike në mbështetjen e të rriturve dhe çifteve. Puna ime bazohet në terapinë eklektike (integruese), duke i përshtatur metodat terapeutike sipas nevojave, historisë dhe ritmit unik të çdo klienti.',
  emdrDetail:
    'E trajnuar në terapinë EMDR (Desensibilizim dhe Ripërpunim përmes Lëvizjeve të Syve) për trajtimin e traumave emocionale, ngjarjeve të rënda të së shkuarës, frikërave dhe stresit post-traumatik.',
  confidentialityTitle: 'Konfidencialiteti dhe Sekreti Profesional',
  confidentialityPoints: [
    'Çdo bisedë në seancë, shënim dhe mesazh privat mbetet rreptësisht konfidencial mes jush dhe psikologes, sipas Kodit Etik të Urdhrit të Psikologut.',
    'Asnjë e dhënë personale apo detaj klinik nuk ndahet me familjarë, punëdhënës apo palë të treta pa pëlqimin tuaj të qartë.',
    'Përjashtim bëjnë vetëm situatat e rrezikut të menjëhershëm dhe serioz për jetën ose sigurinë tuaj apo të dikujt tjetër, ku ligji dhe etika profesionale kërkojnë mbrojtjen e jetës.',
  ],
};

export const CLIENT_PILLARS = [
  {
    title: 'Mbi 15 vite përvojë',
    detail:
      'Psikologe klinike e licencuar nga Urdhri i Psikologut me praktikë të gjatë klinike dhe vlerësime profesionale.',
  },
  {
    title: 'Terapi eklektike & EMDR',
    detail:
      'Qasje e personalizuar sipas nevojave tuaja dhe terapi EMDR e specializuar për përpunimin e traumave.',
  },
  {
    title: 'Konfidencialitet i plotë',
    detail:
      'Hapësirë e sigurt dhe sekret profesional i garantuar në zyrë, me video online apo me chat.',
  },
];

export interface DigitalProduct {
  id: string;
  coverTheme?: 'cream' | 'slate' | 'sage';
  coverFooterLabel?: string;
  tocButtonLabel?: string;
  title: string;
  subtitle: string;
  ribbon: string;
  specs: string;
  priceNote: string;
  slogan: string;
  description: string;
  highlights: string[];
  parts: Array<{
    partTitle: string;
    chapters: string[];
  }>;
  worksheetsCount: number;
}

export const DIGITAL_PRODUCTS: DigitalProduct[] = [
  {
    id: 'nuk-po-vdes-kam-thjesht-ankth',
    coverTheme: 'cream',
    coverFooterLabel: 'PDF · 15 fletë pune',
    tocButtonLabel: 'Shiko përmbajtjen e plotë (18 kapitujt & 15 fletët e punës)',
    title: 'Nuk po vdes, kam thjesht ankth',
    subtitle: 'Një udhëzues praktik për ankthin dhe ataket e panikut',
    ribbon: 'ALARMI I RREMË: PSE TRUPI YT GABON DHE SI TA QETËSOSH.',
    specs:
      'Libër digjital (PDF) · 18 kapituj · 15 fletë pune të printueshme · Plan 30-ditor',
    priceNote: '900 Lekë · Dërgohet me email / WhatsApp',
    slogan: 'Nuk premton mrekulli. Premton mjete.',
    description:
      'Një udhëzues i shkruar thjesht dhe pa terma të rëndë për këdo që ka përjetuar zemër që rreh fort, marramendje, frikë në makinë apo dyshime se po i ndodh diçka e rëndë. Çdo teknikë bazohet në psikologjinë klinike (CBT, ACT, DBT dhe vetë-qetësim EMDR) dhe vjen me shembuj të plotësuar nga jeta e përditshme.',
    highlights: [
      'Karta e Shpejtë për momentet kur vjen një valë paniku dhe shpjegimi biologjik i “alarmit të rremë”.',
      'Mjete konkrete: Rregulli “Emërto. Lejo. Vazhdo.”, frymëmarrja 4–6, tokëzimi 5-4-3-2-1, TIPP, përqafimi fluturajë dhe shkallët e ekspozimit.',
      'Kapituj të dedikuar për ankthin social, zgjimet në orën 3 të natës, ankthin shëndetësor, marrëdhëniet, prindërimin dhe punën.',
      '15 fletë pune të printueshme me shembuj të plotësuar, fjalorth termash dhe një plan praktik 30-ditor (15–30 min në ditë).',
    ],
    parts: [
      {
        partTitle: 'Pjesa 1 · Të kuptosh çfarë po ndodh',
        chapters: [
          '1. Nuk po çmendesh',
          '2. Alarmi i rremë',
          '3. Rrethi i frikës',
        ],
      },
      {
        partTitle: 'Pjesa 2 · Mjetet praktike',
        chapters: [
          '4. Ndalo luftën',
          '5. Frymëmarrja',
          '6. Kur trupi bërtet (5-4-3-2-1, TIPP, EMDR fluturajë)',
          '7. Gjyqi i mendimit',
          '8. Shkallët e guximit',
        ],
      },
      {
        partTitle: 'Pjesa 3 · Ankthi në jetën e përditshme',
        chapters: [
          '9. Drita e projektorit (ankthi social)',
          '10. Ora tre e natës',
          '11. Kur trupi bëhet shqetësimi',
          '12. Ankthi në marrëdhënie',
          '13. Ankthi dhe prindërimi',
          '14. Ankthi në punë',
        ],
      },
      {
        partTitle: 'Pjesa 4 · Ndërtimi i qëndrueshmërisë & Fletët e punës',
        chapters: [
          '15. Themelet e trupit',
          '16. Mjete të buta',
          '17. Kur të kërkosh ndihmë',
          '18. Plani 30-ditor + 15 fletë pune të printueshme & Fjalorth termash',
        ],
      },
    ],
    worksheetsCount: 15,
  },
  {
    id: 'kur-mendja-nuk-te-le-te-qete',
    coverTheme: 'slate',
    coverFooterLabel: 'PDF · 20 kapituj · 172 f.',
    tocButtonLabel: 'Shiko përmbajtjen e plotë (20 kapitujt & burimet)',
    title: 'Kur mendja nuk të lë të qetë',
    subtitle:
      'Një udhëtim përmes ankthit, depresionit dhe rrugëve të rikthimit drejt vetes',
    ribbon: 'Histori dhe udhërrëfime psikologjike për të kuptuar veten',
    specs:
      'Libër digjital (PDF) · 20 kapituj · 172 faqe · Referenca shkencore & plan sigurie',
    priceNote: '900 Lekë · Dërgohet me email / WhatsApp',
    slogan: 'Kërkimi i ndihmës është pjesë e kujdesit, jo e kundërta e tij.',
    description:
      'Një libër që ndërthur histori njerëzore prekëse me shpjegime psikologjike të qarta e të mbështetura në shkencë, për këdo që përballet me ankthin, lodhjen e padukshme, depresionin, pagjumësinë, fajin dhe zërin e ashpër ndaj vetes. Përmes qasjeve bashkëkohore si CBT, aktivizimi i sjelljes, defuzioni kognitiv (ACT), CBT-I dhe vetë-dhembshuria, lexuesi gjen qetësi, kuptim dhe një rrugë të butë rikthimi drejt vetes.',
    highlights: [
      '20 kapituj me histori të besueshme njerëzore që ndihmojnë të kuptoni se nuk jeni vetëm me ankthin, lodhjen apo mendimet e rënda.',
      'Mjete shkencore për mendimet ndërhyrëse, aktivizimin e sjelljes kur mungon motivimi, pagjumësinë (CBT-I) dhe zbutjen e kritikës së brendshme.',
      'Kapituj të posaçëm për vendosjen e kufijve dhe fajin kur thua “jo”, perfeksionizmin, ankthin shëndetësor, izolimin dhe ditët me rikthim.',
      'Përfshin udhërrëfyesin “Plani im për ditët e vështira”, ndarjen e qartë të urgjencave mjekësore (112/127) dhe literaturën akademike (WHO, NICE, APA).',
    ],
    parts: [
      {
        partTitle: 'Pjesa 1 · Ankthi, siguria dhe mendimet',
        chapters: [
          '01. Kur trupi ndez alarmin',
          '02. Mendja që kërkon siguri',
          '03. Kur frika të tremb nga vetja',
          '04. Jeta që zvogëlohet në heshtje',
          '05. Mendimet nuk janë urdhra',
        ],
      },
      {
        partTitle: 'Pjesa 2 · Depresioni, e kaluara dhe nata',
        chapters: [
          '06. Depresioni dhe lodhja e padukshme',
          '07. Kur veprimi vjen para motivimit',
          '08. Zëri i ashpër brenda nesh',
          '09. E kaluara që nuk pushon së foluri',
          '10. Kur nata bëhet më e gjatë se dita',
        ],
      },
      {
        partTitle: 'Pjesa 3 · Trupi, kufijtë dhe gëzimi',
        chapters: [
          '11. Kur trupi bëhet burim dyshimi',
          '12. Marrëdhëniet dhe izolimi emocional',
          '13. Kur fjala «jo» të mbush me faj',
          '14. Perfeksionizmi dhe frika nga gabimi',
          '15. Kur gëzimi nuk troket më',
        ],
      },
      {
        partTitle: 'Pjesa 4 · Kuptimi, ndihma dhe rikthimi',
        chapters: [
          '16. Kur faji kthehet në dënim',
          '17. Të jetosh sipas asaj që ka rëndësi',
          '18. Kur një ditë e vështirë nuk e fshin rrugën e bërë',
          '19. Të kërkosh ndihmë, pa pritur të arrish në fund',
          '20. Rruga e kthimit drejt vetes + Burime shkencore & Për autoren',
        ],
      },
    ],
    worksheetsCount: 0,
  },
  {
    id: 'une-rikuperohem',
    coverTheme: 'sage',
    coverFooterLabel: 'PDF · 70 teknika · 65 f.',
    tocButtonLabel:
      'Shiko përmbajtjen e plotë (10 situatat, 70 teknikat & Karta Master)',
    title: 'Unë Rikuperohem',
    subtitle:
      'Si ta qetësosh ankthin, zemërimin dhe mendjen që s’ndalet — brenda minutave',
    ribbon: '70 TEKNIKA KLINIKE · HAP PAS HAPI',
    specs:
      'Manual praktik digjital (PDF) · 70 teknika klinike · 10 situata · Indeks i shpejtë & Kartë Reference',
    priceNote: '600 Lekë · Dërgohet me email / WhatsApp',
    slogan: 'Pa ditar. Pa shkrim të gjatë. Vetëm veprim.',
    description:
      'Një manual veprimi i krijuar për momentet kur ju dhemb diçka tani dhe nuk keni fuqi të lexoni teori të gjatë. Me një indeks të shpejtë sipas gjendjes, gjeni menjëherë situatën tuaj (zemërim, ankth, sulm paniku, pagjumësi, lodhje emocionale, konflikt apo vetëkritikë) dhe zbatoni hap pas hapi 70 teknika të rralla nga DBT, terapia somatike, EMDR, ACT dhe neurobiologjia — secila e shpjeguar me “si ta bësh”, “si e di që funksionoi” dhe “pse funksionon”.',
    highlights: [
      '70 teknika klinike konkrete të ndara në 10 situata reale — nga shtyrja e murit dhe shkëputja 90-sekondëshe te frenimi vagal dhe rregulla 2-minutëshe.',
      'Indeksi i Shpejtë në hyrje: “Nëse ndihesh kështu → Bëj këtë teknikë menjëherë”, pa pasur nevojë ta lexoni librin nga fillimi.',
      'Shpjegim neurobiologjik për çdo ndërhyrje (refleksi i zhytjes, Stanford double inhale, efekti Zeigarnik, aktivizimi sjelljor, CBT-I, protokolli TIPP).',
      'Rutina ditore e mirëmbajtjes në 4 hapa (mëngjes, mesditë, mbrëmje, natë) plus Karta Master e Referencës gati për t’u printuar ose ruajtur në telefon.',
    ],
    parts: [
      {
        partTitle: 'Hyrja & Situatat 1–3',
        chapters: [
          'Indeksi i Shpejtë — Gjej Situatën Tënde',
          'Seksioni 1 · Kur Je i Zemëruar (teknikat 1–8)',
          'Seksioni 2 · Kur Ke Ankth (teknikat 9–16)',
          'Seksioni 3 · Kur Je i Mërzitur (teknikat 17–23)',
        ],
      },
      {
        partTitle: 'Situatat 4–6',
        chapters: [
          'Seksioni 4 · Kur Je i Lodhur Emocionalisht (teknikat 24–29)',
          'Seksioni 5 · Kur Mendja Nuk Ndalet Natën (teknikat 30–36)',
          'Seksioni 6 · Kur Je në Konflikt (teknikat 37–42)',
        ],
      },
      {
        partTitle: 'Situatat 7–9',
        chapters: [
          'Seksioni 7 · Kur Flet Keq me Veten (teknikat 43–48)',
          'Seksioni 8 · Kur S’ke Fuqi për Asgjë (teknikat 49–54)',
          'Seksioni 9 · Kur Bota Duket Gri (teknikat 55–62)',
        ],
      },
      {
        partTitle: 'Emergjenca, Mirëmbajtja & Referenca',
        chapters: [
          'Seksioni 10 · Kur Ke Sulm Paniku (teknikat 63–66)',
          'Rutina e Mirëmbajtjes (teknikat 67–70)',
          'Karta Master e Referencës (për ta printuar & ruajtur)',
        ],
      },
    ],
    worksheetsCount: 0,
  },
];

export const DIGITAL_BUNDLE = {
  id: 'paketa-e-plote-3-libra',
  title: 'Paketa e plotë · Të 3 librat digjitalë (PDF)',
  priceLabel: '2,000 Lekë',
  regularPriceLabel: '2,400 Lekë',
  savingsLabel: 'Kurseni 400 Lekë',
  description:
    'Merrni së bashku të tre librat digjitalë: “Nuk po vdes, kam thjesht ankth” (900 Lekë), “Kur mendja nuk të lë të qetë” (900 Lekë) dhe “Unë Rikuperohem” (600 Lekë) — mbi 400 faqe materiale klinike, 15 fletë pune të printueshme, histori reale dhe 70 teknika të menjëhershme.',
  includes: [
    'Nuk po vdes, kam thjesht ankth (PDF · 18 kapituj & 15 fletë pune)',
    'Kur mendja nuk të lë të qetë (PDF · 20 kapituj & referenca)',
    'Unë Rikuperohem (PDF · 70 teknika klinike & Karta Master)',
  ],
};

export interface SelfCareMoment {
  id: string;
  number: string;
  category: string;
  duration: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
  summary: string;
  microStep: string;
  targetSectionId?: string;
  targetLabel?: string;
}

export const SELF_CARE_MOMENTS: SelfCareMoment[] = [
  {
    id: 'joga-meditimi',
    number: '01',
    category: 'Trup & Frymëmarrje',
    duration: '10 min',
    title: 'Joga dhe meditimi i mëngjesit',
    imageSrc: '/src/assets/images/selfcare_yoga_meditation_1796728143445.jpg',
    imageAlt: 'Vajzë duke bërë joga dhe meditim të qetë pranë dritares me dritë natyrore',
    summary:
      'Lëvizjet e ngadalta dhe vëmendja te fryma e ulin kortizolin dhe i dërgojnë sinjal sigurie sistemit nervor.',
    microStep:
      'Uluni 5 minuta pa telefon, ndjeni kontaktin me dyshemenë dhe nxirrni frymën më ngadalë sesa e merrni.',
    targetSectionId: 'ankorimi',
    targetLabel: 'Provo ushtrimin 5-4-3-2-1',
  },
  {
    id: 'vrapim-natyre',
    number: '02',
    category: 'Lëvizje në natyrë',
    duration: '20 min',
    title: 'Vrapimi ose ecja e shpejtë mes pemëve',
    imageSrc: '/src/assets/images/selfcare_nature_running_1796728144826.jpg',
    imageAlt: 'Grua e re duke vrapuar në një shteg parku me gjelbërim dhe diell mëngjesi',
    summary:
      'Ritmi i rregullt i hapave në ajër të pastër çliron tensionin e akumuluar fizik dhe qartëson mendimet e përsëritura.',
    microStep:
      'Dilni për 15 minuta ecje ose vrap të lehtë pa kufje; kushtojini vëmendje ngjyrave të gjetheve dhe ajrit.',
  },
  {
    id: 'hobi-pikture',
    number: '03',
    category: 'Krijimtari',
    duration: '15–30 min',
    title: 'Piktura dhe aktivitetet krijuese',
    imageSrc: '/src/assets/images/selfcare_painting_hobby_1796728144921.jpg',
    imageAlt: 'Grua duke pikturuar me akuarel në tavolinë druri pranë dritares me një filxhan çaj',
    summary:
      'Kur pikturoni apo merreni me një pasion krijues pa presion rezultati, mendja shkëputet nga shqetësimet dhe gjen qetësi.',
    microStep:
      'Mos synoni përsosmëri: merrni lapsa ose akuarel për 15 minuta vetëm për kënaqësinë e ngjyrave.',
  },
  {
    id: 'shkrimi-ditar',
    number: '04',
    category: 'Reflektim',
    duration: '5 min',
    title: 'Shkrimi i qetë në ditar',
    imageSrc: '/src/assets/images/selfcare_journaling_diary_1796728145508.jpg',
    imageAlt: 'Person duke shkruar mendimet në një fletore me stilolaps në dritën e mëngjesit',
    summary:
      'Hedhja e mendimeve në letër ul ngarkesën emocionale dhe ju ndihmon të dalloni çfarë ndjeni realisht nga frikërat.',
    microStep:
      'Shkruani tre fjali pa filtra se si ndiheni sot dhe një gjë të vogël për të cilën jeni mirënjohës.',
    targetSectionId: 'rritje',
    targetLabel: 'Shkruaj te ditari në faqe',
  },
  {
    id: 'koha-familje-miq',
    number: '05',
    category: 'Lidhje njerëzore',
    duration: 'Çdo javë',
    title: 'E qeshura me familjen dhe miqtë',
    imageSrc: '/src/assets/images/selfcare_family_friends_1796728146213.jpg',
    imageAlt: 'Familjarë dhe miq duke biseduar e qeshur natyrshëm rreth një tavoline në kopsht',
    summary:
      'Prania e njerëzve ku ndiheni të pranuar pa maska rrit oksitocinën dhe na kujton se nuk jemi vetëm në vështirësi.',
    microStep:
      'Ftoni një mik ose familjar për një kafe të qetë këtë javë me telefonat në xhep.',
  },
];


