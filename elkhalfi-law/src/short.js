// Short, scannable versions of the home-page texts (overrides content.js / content-extra.js).
const email = '<a href="mailto:elkhalfiavocates@gmail.com">elkhalfiavocates@gmail.com</a>';

const T = {
  ar: {
    "about.p2": "استشارة قبل النزاع، ودفاع أمام جميع محاكم المملكة.",
    "areas.lead": "",
  },
  fr: {
    "about.p2": "Conseil en amont, défense devant toutes les juridictions du Royaume.",
    "areas.lead": "",
  },
  en: {
    "about.p2": "Advice before disputes, representation before every Moroccan court.",
    "areas.lead": "",
  },
  es: {
    "about.p2": "Asesoramiento preventivo y defensa ante todos los tribunales de Marruecos.",
    "areas.lead": "",
  },
  de: {
    "about.p2": "Vorbeugende Beratung und Vertretung vor allen marokkanischen Gerichten.",
    "areas.lead": "",
  },
  nl: {
    "about.p2": "Preventief advies en verdediging voor alle Marokkaanse rechtbanken.",
    "areas.lead": "",
  },
};
for (const l of Object.keys(T)) T[l]["contact.emailV"] = email;

// One short line per practice area, same order as AREAS in content.js.
const AREAS = {
  ar: ["الطلاق، الحضانة، النفقة، الإرث", "العقود، التعويض، استخلاص الديون", "البيع، الكراء، التحفيظ، السانديك", "الشركات، العقود التجارية، الشيكات", "الضحايا والمتابَعون، كل المراحل", "الفصل التعسفي، حوادث الشغل", "الطعن ضد الإدارة، نزع الملكية", "التعويض، شركات التأمين", "استشارات، صياغة ومراجعة العقود"],
  fr: ["Divorce, garde, pension, successions", "Contrats, indemnisation, recouvrement", "Vente, bail, titre foncier, syndic", "Sociétés, contrats, chèques", "Victimes et défense, à chaque étape", "Licenciement, accidents du travail", "Recours contre l'administration", "Indemnisation, assurances", "Consultations, rédaction de contrats"],
  en: ["Divorce, custody, maintenance, inheritance", "Contracts, compensation, debt recovery", "Sales, leases, land titles, syndic", "Companies, contracts, cheques", "Victims and defence, every stage", "Dismissal, workplace accidents", "Claims against public authorities", "Compensation, insurers", "Consultations, contract drafting"],
  es: ["Divorcio, custodia, pensión, herencias", "Contratos, indemnizaciones, cobros", "Compraventa, alquiler, registro, comunidad", "Sociedades, contratos, cheques", "Víctimas y defensa, en cada etapa", "Despido, accidentes laborales", "Recursos contra la Administración", "Indemnizaciones, aseguradoras", "Consultas, redacción de contratos"],
  de: ["Scheidung, Sorgerecht, Unterhalt, Erbe", "Verträge, Schadensersatz, Inkasso", "Kauf, Miete, Grundbuch, Verwalter", "Gesellschaften, Verträge, Schecks", "Opfer und Verteidigung, jede Phase", "Kündigung, Arbeitsunfälle", "Klagen gegen Behörden", "Entschädigung, Versicherungen", "Beratung, Vertragsentwürfe"],
  nl: ["Echtscheiding, gezag, alimentatie, erfenis", "Contracten, schadevergoeding, incasso", "Koop, huur, kadaster, syndicus", "Vennootschappen, contracten, cheques", "Slachtoffers en verdediging, elke fase", "Ontslag, arbeidsongevallen", "Beroep tegen de overheid", "Schadevergoeding, verzekeraars", "Advies, opstellen van contracten"],
};

const HOURS = {"ar": "الإثنين – الجمعة، 9:00 – 18:00", "fr": "Lundi – vendredi, 9h – 18h", "en": "Monday – Friday, 9:00 – 18:00", "es": "Lunes – viernes, 9:00 – 18:00", "de": "Montag – Freitag, 9:00 – 18:00", "nl": "Maandag – vrijdag, 9:00 – 18:00"};
for (const [l, h] of Object.entries(HOURS)) T[l]["contact.hoursV"] = h;

const SIGN_ALT = {"ar": "لوحة مكتب الأستاذة آمال الخلفي، محامية بهيئة الرباط، الرباط", "fr": "Plaque du cabinet de Maître Amal El Khalfi, avocate au Barreau de Rabat", "en": "Office sign of Maître Amal El Khalfi, lawyer at the Rabat Bar", "es": "Placa del despacho de Maître Amal El Khalfi, abogada en Rabat", "de": "Kanzleischild von Maître Amal El Khalfi, Rechtsanwältin in Rabat", "nl": "Naambord van Maître Amal El Khalfi, advocaat in Rabat"};
for (const [l, a] of Object.entries(SIGN_ALT)) T[l]["contact.signAlt"] = a;

const REVIEW = {"ar": ["تعاملتم معنا؟", "شاركونا رأيكم على Google", "اترك تقييماً ⭐"], "fr": ["Vous avez fait appel à nous ?", "Partagez votre avis sur Google", "Laisser un avis ⭐"], "en": ["Worked with us?", "Share your experience on Google", "Leave a review ⭐"], "es": ["¿Ha trabajado con nosotras?", "Comparta su opinión en Google", "Dejar una reseña ⭐"], "de": ["Haben Sie mit uns gearbeitet?", "Teilen Sie Ihre Erfahrung auf Google", "Bewertung abgeben ⭐"], "nl": ["Met ons samengewerkt?", "Deel uw ervaring op Google", "Review achterlaten ⭐"]};
for (const [l, r] of Object.entries(REVIEW)) Object.assign(T[l], { "review.t": r[0], "review.d": r[1], "review.cta": r[2] });

module.exports = { T, AREAS };
