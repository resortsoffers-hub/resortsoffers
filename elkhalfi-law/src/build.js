// Builds the static site into elkhalfi-law/site/:
//   /        Arabic   (default)
//   /fr/     French
//   /en/     English
// plus sitemap.xml, robots.txt and llms.txt for search engines and AI assistants.
// Usage: node elkhalfi-law/src/build.js   (SITE_URL=https://... to override the domain)

const fs = require("fs");
const path = require("path");
const { T, AREAS, FAQ } = require("./content");
const PAGES = require("./areas");
{
  const extra = require("./content-extra")(T.en);
  Object.assign(T, extra.T); Object.assign(AREAS, extra.AREAS); Object.assign(FAQ, extra.FAQ);
}
// Short, scannable home-page texts.
{
  const short = require("./short");
  for (const l of Object.keys(short.T)) Object.assign(T[l], short.T[l]);
  for (const l of Object.keys(short.AREAS)) AREAS[l] = AREAS[l].map(([t, d], i) => [t, short.AREAS[l][i] || d]);
}
// Chinese and Russian (owner, 17 Dec 2026).
{
  const zr = require("./content-zh-ru")(T.en);
  Object.assign(T, zr.T); Object.assign(AREAS, zr.AREAS); Object.assign(FAQ, zr.FAQ);
}

const SITE_URL = (process.env.SITE_URL || "https://elkhalfiavocates.com").replace(/\/$/, "");
const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "site");

const LANGS = {
  ar: { path: "/", dir: "rtl", og: "ar_MA", label: "العربية", short: "ع" },
  fr: { path: "/fr/", dir: "ltr", og: "fr_MA", label: "Français", short: "FR" },
  en: { path: "/en/", dir: "ltr", og: "en_US", label: "English", short: "EN" },
  es: { path: "/es/", dir: "ltr", og: "es_ES", label: "Español", short: "ES" },
  de: { path: "/de/", dir: "ltr", og: "de_DE", label: "Deutsch", short: "DE" },
  nl: { path: "/nl/", dir: "ltr", og: "nl_NL", label: "Nederlands", short: "NL" },
  zh: { path: "/zh/", dir: "ltr", og: "zh_CN", label: "中文", short: "中" },
  ru: { path: "/ru/", dir: "ltr", og: "ru_RU", label: "Русский", short: "RU" },
};
const ORDER = ["ar", "fr", "en", "es", "de", "nl", "zh", "ru"]; // order of the language buttons

const stripTags = (s) => s.replace(/<mark class="todo">[\s\S]*?<\/mark>/g, "").replace(/<br\s*\/?>/g, ", ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const attr = (s) => stripTags(s).replace(/&(?!amp;)/g, "&amp;").replace(/"/g, "&quot;");
const ICONS = ["⚖", "✎", "⌂", "◈", "⛨", "⚒", "▣", "⛟", "✦"];

function jsonLd(lang) {
  const t = T[lang];
  const url = SITE_URL + LANGS[lang].path;
  const firm = {
    "@type": "LegalService",
    "@id": SITE_URL + "/#firm",
    name: t["brand.full"],
    logo: `${SITE_URL}/images/logo-512.png`,
    alternateName: ["الخلفي للمحاماة والاستشارات القانونية", "Elkhalfi – Avocats & Conseil juridique", "Elkhalfi Law & Legal Consulting", "Elkhalfi Abogadas y Asesoría Jurídica", "Elkhalfi Rechtsanwältinnen & Rechtsberatung", "Elkhalfi Advocaten & Juridisch Advies", "Elkhalfi Advocates", "Cabinet El Khalfi"],
    description: stripTags(t["meta.desc"]),
    url,
    address: {
      "@type": "PostalAddress",
      streetAddress: "42, rue Abdelkrim Diouri, avenue de Madagascar, rez-de-chaussée",
      addressLocality: "Rabat",
      addressCountry: "MA",
    },
    email: "elkhalfiavocates@gmail.com",
    openingHours: "Mo-Fr 09:00-18:00",
    areaServed: { "@type": "Country", name: "Morocco" },
    knowsAbout: AREAS[lang].map(([a]) => a),
    employee: [{ "@id": SITE_URL + "/#amal" }, { "@id": SITE_URL + "/#latifa" }, { "@type": "Person", name: "Nora Nana Elkhalfi", alternateName: ["Nora Elkhalfi", "Nora Nana EL khalfi"], jobTitle: "International PR & Law Consultant", url: `${SITE_URL}/en/nora-elkhalfi/`, sameAs: ["https://www.linkedin.com/in/noraelkhalifi/"] }],
    image: [`${SITE_URL}/images/og-image.jpg`, ...["amal", "latifa"].map((k) => photoFile(k)).filter(Boolean).map((f) => `${SITE_URL}/${f}`)],
  };
  const amal = {
    "@type": "Person",
    "@id": SITE_URL + "/#amal",
    name: "Amal El Khalfi",
    alternateName: ["آمال الخلفي", "Maître Amal El Khalfi", "Amal Elkhalfi", "Dr. Amal Elkhalfi", "Amal Zahti", "Amal El Khalfi épouse Zahti", "Amal Zahti née El Khalfi"],
    jobTitle: stripTags(t["amal.role"]),
    ...(photoFile("amal") ? { image: `${SITE_URL}/${photoFile("amal")}` } : {}),
    description: stripTags(t["amal.bio"]),
    worksFor: { "@id": SITE_URL + "/#firm" },
    ...(SOCIAL.length ? { sameAs: SOCIAL.map(([, u]) => u) } : {}),
  };
  const latifa = {
    "@type": "Person",
    "@id": SITE_URL + "/#latifa",
    name: "Latifa El Khalfi",
    alternateName: ["لطيفة الخلفي", "Maître Latifa El Khalfi", "Latifa Elkhalfi"],
    jobTitle: stripTags(t["latifa.role"]),
    ...(photoFile("latifa") ? { image: `${SITE_URL}/${photoFile("latifa")}` } : {}),
    description: stripTags(t["latifa.bio"]),
    worksFor: { "@id": SITE_URL + "/#firm" },
  };
  const faq = {
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: FAQ[lang].filter(([q]) => !q.startsWith("# ")).map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
  return JSON.stringify({ "@context": "https://schema.org", "@graph": [firm, amal, latifa, faq] }).replace(/</g, "\\u003c");
}

// Lawyer photo: drop images/amal.jpg or images/latifa.jpg into elkhalfi-law/ and it is used automatically.
const photoFile = (key) => ["jpg", "jpeg", "png", "webp"].map((e) => `images/${key}.${e}`).find((f) => fs.existsSync(path.join(ROOT, f)));
function photo(key, name, initials) {
  const f = photoFile(key);
  return f
    ? `<img class="avatar avatar-photo" src="/${f}" alt="${stripTags(name)}" width="240" height="300" loading="lazy" />`
    : `<div class="avatar avatar-logo" aria-hidden="true"><img src="/favicon.svg" alt="" width="96" height="96" /></div>`;
}

// Social accounts. Add the Facebook Page link here when available ("" hides it).
const SOCIAL = [
  ["Instagram", "https://www.instagram.com/elkhalfi_avocates/", '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>'],
  ["Facebook", "https://www.facebook.com/profile.php?id=61596045707191", '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.5V11H7v4h3v7h4v-7h3l1-4h-4V8.6c0-.4.3-.6.6-.6z"/></svg>'],
  ["LinkedIn", "https://www.linkedin.com/company/elkhalfi-avocates/", '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21H9z"/></svg>'],
].filter(([, url]) => url);
const socialLinks = () => SOCIAL.length
  ? `<div class="social">${SOCIAL.map(([n, u, i]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${n}">${i}<span>${n}</span></a>`).join("")}</div>`
  : "";

// Latest social posts shown on the home page, in the page's language (EN for es/de/nl).
const POSTS = require("../social/captions-short.js").filter((c) => c.date).sort((a, b) => b.date.localeCompare(a.date));
const POSTS_T = { ar: "آخر منشوراتنا", fr: "Nos dernières publications", en: "Latest posts", es: "Últimas publicaciones", de: "Neueste Beiträge", nl: "Laatste berichten", zh: "最新动态", ru: "Последние публикации" };
const postText = (t) => t.split("\n").filter((l) => !/^(📩|#)/.test(l.trim())).join(" ");
function postsBlock(lang) {
  const want = ["ar", "fr"].includes(lang) ? lang : "en";
  const list = POSTS.filter((c) => c.id.toLowerCase().startsWith(want)).slice(0, 3);
  if (!list.length) return "";
  const dfmt = new Intl.DateTimeFormat(lang === "ar" ? "ar-MA" : lang, { day: "numeric", month: "long", year: "numeric" });
  return `    <section class="section" id="publications">
      <div class="container">
        <div class="section-head"><h2>${POSTS_T[lang]}</h2></div>
        <div class="posts">
${list.map((c) => `          <article class="post"><img src="/images/posts/${c.img.replace(/\.png$/, ".jpg")}" alt="" width="1080" height="1350" loading="lazy" /><time datetime="${c.date}">${dfmt.format(new Date(c.date))}</time><p>${postText(c.text)}</p></article>`).join("\n")}
        </div>
      </div>
    </section>`;
}

// Team articles (src/articles.js): AR at /<slug>/, FR at /fr/<slug>/, EN at /en/<slug>/ (es/de/nl link to EN).
const ARTICLES = require("./articles.js");
const ART_LANGS = ["ar", "fr", "en"];
const artPath = (lang, slug) => (lang === "ar" ? `/${slug}/` : `/${lang}/${slug}/`);
const artLang = (lang) => (ART_LANGS.includes(lang) ? lang : "en");
function renderArticle(a, lang) {
  const t = T[lang], L = LANGS[lang], c = a[lang], url = SITE_URL + artPath(lang, a.slug);
  const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: c.title, image: `${SITE_URL}/${a.photo}`, datePublished: a.date, inLanguage: lang, author: { "@type": "Organization", name: "Elkhalfi Avocates", url: SITE_URL }, about: { "@type": "Person", name: c.title.split("|")[0].trim() }, mainEntityOfPage: url }).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${L.dir}"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${c.title}</title><meta name="description" content="${attr(c.paras[0])}" /><link rel="canonical" href="${url}" />
${ART_LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}${artPath(l, a.slug)}" />`).join("\n")}
<meta property="og:type" content="article" /><meta property="og:title" content="${attr(c.title)}" /><meta property="og:description" content="${attr(c.paras[0])}" /><meta property="og:url" content="${url}" /><meta property="og:image" content="${SITE_URL}/${a.photo}" />
<link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" />
<link rel="icon" href="/favicon.ico" sizes="48x48" /><link rel="icon" href="/favicon.svg" type="image/svg+xml" /><link rel="apple-touch-icon" href="/apple-touch-icon.png" /><link rel="stylesheet" href="/styles.css" /><script type="application/ld+json">${ld}</script></head>
<body><header class="site-header"><div class="container nav"><a href="${L.path}" class="brand"><span class="brand-mark"><img src="/favicon.svg" alt="" width="40" height="40" /></span><span class="brand-text"><span>${t["brand.name"]}</span><small>${t["brand.sub"]}</small></span></a></div></header>
<main><article class="section"><div class="container narrow article">
<img class="article-photo" src="/${a.photo}" alt="${a.photo.includes("office-general") ? "" : attr(c.title.split("|")[0].trim())}" width="800" height="1000" />
<h1>${c.title}</h1>
${c.paras.map((p) => `<p>${p}</p>`).join("\n")}
<ul class="checklist">${c.list.map((x) => `<li>${x}</li>`).join("")}</ul>
${c.after.map((p) => `<p>${p}</p>`).join("\n")}
${c.motto ? `<p class="article-motto">${c.motto}</p>` : ""}
<p><a class="btn" href="${L.path}#equipe">${c.back}</a></p>
</div></article></main>
<footer class="site-footer"><div class="container disclaimer"><p>&copy; ${new Date().getFullYear()} ${t["brand.full"]}</p></div></footer></body></html>`;
}

// Articles index page: /articles/ (AR), /fr/articles/, /en/articles/.
const ART_T = { ar: ["مقالات", "تعرّفوا على فريق مكتب الخلفي للمحاماة.", "اقرأ المقال ←"], fr: ["Articles", "Découvrez l'équipe du cabinet Elkhalfi Avocates.", "Lire l'article →"], en: ["Articles", "Meet the team of Elkhalfi Avocates.", "Read the article →"] };
const artIndexPath = (lang) => (lang === "ar" ? "/articles/" : `/${lang}/articles/`);

// Legal articles + flyer gallery (src/legal-articles.js).
const LEGAL = require("./legal-articles.js");
const LEGAL_T = {
  ar: { h: "مقالات قانونية", lead: "أجوبة مختصرة عن أسئلة شائعة في القانون المغربي، مع منشورات المكتب.", team: "فريق المكتب", gallery: "معرض المنشورات", read: "اقرأ المقال ←", points: "النقاط الأساسية", faq: "أسئلة شائعة", flyer: "المنشور", more: "مقالات أخرى", area: "صفحة المجال", by: "مكتب الخلفي للمحاماة", updated: "آخر تحديث", back: "كل المقالات", note: "معلومة عامة لا تغني عن استشارة قانونية.", book: "حجز موعد", sep: "،" },
  fr: { h: "Articles juridiques", lead: "Des réponses courtes aux questions fréquentes en droit marocain, avec les publications du cabinet.", team: "L'équipe du cabinet", gallery: "Galerie des publications", read: "Lire l'article →", points: "L'essentiel", faq: "Questions fréquentes", flyer: "La publication", more: "Autres articles", area: "Page du domaine", by: "Elkhalfi Avocates", updated: "Mis à jour le", back: "Tous les articles", note: "Information générale, qui ne remplace pas une consultation.", book: "Prendre rendez-vous" },
  en: { h: "Legal articles", lead: "Short answers to common questions on Moroccan law, with the firm's publications.", team: "The team", gallery: "Gallery of publications", read: "Read the article →", points: "Key points", faq: "Frequently asked questions", flyer: "The publication", more: "Other articles", area: "Practice areas", by: "Elkhalfi Avocates", updated: "Updated", back: "All articles", note: "General information, not legal advice.", book: "Book an appointment" },
};
const flyerSrc = (f) => `/images/flyers/${f[1]}.jpg`;
// Flyer in the page's language first, then the other languages.
const flyersFor = (a, lang) => [...a.flyers].sort((x, y) => (y[2] === lang) - (x[2] === lang));
const longDate = (d, lang) => new Intl.DateTimeFormat(lang === "ar" ? "ar-MA" : lang === "en" ? "en-GB" : lang, { day: "numeric", month: "long", year: "numeric" }).format(new Date(d));
const langNav = (lang, pathOf) => `<nav class="lang-mini" aria-label="Language">${ART_LANGS.map((l) => `<a href="${pathOf(l)}" hreflang="${l}" lang="${l}"${l === lang ? ' class="active" aria-current="page"' : ""}>${LANGS[l].label}</a>`).join("")}</nav>`;
const figure = (f) => `<figure class="flyer"><img src="${flyerSrc(f)}" alt="${attr(f[3])}" lang="${f[2]}" width="1080" height="1350" loading="lazy" /><figcaption lang="${f[2]}" dir="${LANGS[f[2]].dir}">${f[3]}</figcaption></figure>`;
function legalHead(lang, { title, desc, url, img, pathOf, ld, type }) {
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${LANGS[lang].dir}"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title><meta name="description" content="${attr(desc)}" /><meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" /><link rel="canonical" href="${url}" />
${ART_LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE_URL}${pathOf(l)}" />`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${SITE_URL}${pathOf("ar")}" />
<meta property="og:type" content="${type}" /><meta property="og:site_name" content="${attr(T[lang]["brand.full"])}" /><meta property="og:locale" content="${LANGS[lang].og}" /><meta property="og:title" content="${attr(title)}" /><meta property="og:description" content="${attr(desc)}" /><meta property="og:url" content="${url}" /><meta property="og:image" content="${img}" /><meta name="twitter:card" content="summary_large_image" />
<link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" />
<link rel="icon" href="/favicon.ico" sizes="48x48" /><link rel="icon" href="/favicon.svg" type="image/svg+xml" /><link rel="apple-touch-icon" href="/apple-touch-icon.png" /><link rel="stylesheet" href="/styles.css?v=5" /><script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": ld }).replace(/</g, "\\u003c")}</script></head>
<body><header class="site-header"><div class="container nav"><a href="${LANGS[lang].path}" class="brand"><span class="brand-mark"><img src="/favicon.svg" alt="" width="40" height="40" /></span><span class="brand-text"><span>${T[lang]["brand.name"]}</span><small>${T[lang]["brand.sub"]}</small></span></a>${langNav(lang, pathOf)}</div></header>`;
}
const legalFoot = (lang) => `<footer class="site-footer"><div class="container disclaimer"><p>${LEGAL_T[lang].note}</p><p>&copy; ${new Date().getFullYear()} ${T[lang]["brand.full"]}</p></div></footer></body></html>`;
const FIRM_LD = { "@type": "LegalService", "@id": SITE_URL + "/#firm", name: "Elkhalfi Avocates", url: SITE_URL + "/", image: `${SITE_URL}/images/logo-512.png`, address: { "@type": "PostalAddress", streetAddress: "42, rue Abdelkrim Diouri, avenue de Madagascar", addressLocality: "Rabat", addressCountry: "MA" } };
const imageLd = (f) => ({ "@type": "ImageObject", contentUrl: SITE_URL + flyerSrc(f), url: SITE_URL + flyerSrc(f), caption: f[3], inLanguage: f[2], width: 1080, height: 1350, creator: { "@id": SITE_URL + "/#firm" } });
function renderLegal(a, lang) {
  const x = LEGAL_T[lang], c = a[lang], L = LANGS[lang], pathOf = (l) => artPath(l, a.slug), url = SITE_URL + pathOf(lang), fs_ = flyersFor(a, lang);
  const page = PAGES.find((p) => p.slug === a.area);
  const areaLink = page && page[lang] ? `<a href="${areaPath(lang, a.area)}">${page[lang].name}</a>` : `<a href="${L.path}#domaines">${x.area}</a>`;
  const ld = [FIRM_LD,
    { "@type": "Article", "@id": url + "#article", headline: c.title, description: c.answer, image: fs_.map(imageLd), datePublished: a.date, dateModified: a.date, inLanguage: lang, author: { "@id": SITE_URL + "/#firm" }, publisher: { "@id": SITE_URL + "/#firm" }, mainEntityOfPage: url },
    { "@type": "FAQPage", inLanguage: lang, mainEntity: [[c.title, c.answer], ...c.faq].map(([q, r]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: r } })) },
    { "@type": "BreadcrumbList", itemListElement: [[T[lang]["brand.full"], L.path], [x.h, artIndexPath(lang)], [c.title, pathOf(lang)]].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE_URL + p })) }];
  return `${legalHead(lang, { title: `${c.title} | ${x.by}`, desc: c.answer, url, img: SITE_URL + flyerSrc(fs_[0]), pathOf, ld, type: "article" })}
<main><article class="section legal"><div class="container narrow article">
<p class="legal-meta"><a href="${artIndexPath(lang)}">${x.back}</a> · ${areaLink} · <time datetime="${a.date}">${x.updated} ${longDate(a.date, lang)}</time></p>
<h1>${c.title}</h1>
<p class="legal-answer">${c.answer}</p>
<h2>${x.points}</h2>
<ul class="legal-points">${c.points.map((p) => `<li>${p}</li>`).join("")}</ul>
<h2>${x.faq}</h2>
${c.faq.map(([q, r]) => `<h3>${q}</h3>\n<p>${r}</p>`).join("\n")}
<p><a class="btn" href="${L.path}#contact">${x.book}</a></p>
<h2>${x.flyer}</h2>
<div class="flyers">
${fs_.map(figure).join("\n")}
</div>
<h2>${x.more}</h2>
<ul class="legal-more">${LEGAL.filter((o) => o !== a).sort((p, q) => (q.area === a.area) - (p.area === a.area)).slice(0, 5).map((o) => `<li><a href="${artPath(lang, o.slug)}">${o[lang].title}</a></li>`).join("")}</ul>
</div></article></main>
${legalFoot(lang)}`;
}
function renderLegalIndex(lang) {
  const x = LEGAL_T[lang], url = SITE_URL + artIndexPath(lang), all = LEGAL.flatMap((a) => flyersFor(a, lang).map((f) => [f, a]));
  const order = ["amal-elkhalfi", "latifa-elkhalfi", "nora-elkhalfi"];
  const ld = [FIRM_LD, { "@type": "CollectionPage", name: x.h, description: x.lead, url, inLanguage: lang, publisher: { "@id": SITE_URL + "/#firm" }, mainEntity: { "@type": "ItemList", itemListElement: LEGAL.map((a, i) => ({ "@type": "ListItem", position: i + 1, name: a[lang].title, url: SITE_URL + artPath(lang, a.slug) })) } },
    { "@type": "ImageGallery", name: x.gallery, inLanguage: lang, image: all.map(([f]) => imageLd(f)) }];
  return `${legalHead(lang, { title: `${x.h} | ${T[lang]["brand.full"]}`, desc: x.lead, url, img: SITE_URL + "/images/og-image.jpg", pathOf: artIndexPath, ld, type: "website" })}
<main><section class="section"><div class="container">
<div class="section-head"><h1 class="display" style="color:var(--navy)">${x.h}</h1><p>${x.lead}</p><p><a class="btn" href="#gallery" style="margin-top:1.2rem">${x.gallery}</a></p></div>
<div class="legal-list">
${LEGAL.map((a) => `<article><h2><a href="${artPath(lang, a.slug)}">${a[lang].title}</a></h2><p>${a[lang].answer}</p><a class="map-link" href="${artPath(lang, a.slug)}" aria-label="${attr(a[lang].title)}">${x.read}</a></article>`).join("\n")}
</div></div></section>
<section class="section section-alt" id="gallery"><div class="container"><div class="section-head"><h2>${x.gallery}</h2></div>
<div class="flyers flyers-wide">
${all.map(([f, a]) => `<a href="${artPath(ART_LANGS.includes(f[2]) ? f[2] : lang, a.slug)}">${figure(f)}</a>`).join("\n")}
</div></div></section>
<section class="section"><div class="container"><div class="section-head"><h2>${x.team}</h2></div>
<ul class="legal-more">${[...ARTICLES].sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug)).map((a) => `<li><a href="${artPath(lang, a.slug)}">${a[lang].title}</a></li>`).join("")}</ul>
</div></section></main>
${legalFoot(lang)}`;
}

// Google review link: paste the "Ask for reviews" link from the Google Business Profile here.
// While it is empty, the review box stays hidden.
const GOOGLE_REVIEW_URL = "https://www.google.com/maps?cid=13568400987389958585"; // replace with the "Ask for reviews" link when available
const reviewBlock = (t) => GOOGLE_REVIEW_URL
  ? `          <div class="review-box"><b>${t["review.t"]}</b><span>${t["review.d"]}</span><a class="btn btn-small" href="${GOOGLE_REVIEW_URL}" target="_blank" rel="noopener">${t["review.cta"]}</a></div>`
  : "";

function render(lang) {
  const t = T[lang];
  const L = LANGS[lang];
  const vars = {
    lang,
    dir: L.dir,
    ogLocale: L.og,
    canonical: SITE_URL + L.path,
    home: L.path,
    year: String(new Date().getFullYear()),
    hreflang: Object.entries(LANGS)
      .map(([l, v]) => `  <link rel="alternate" hreflang="${l}" href="${SITE_URL}${v.path}" />`)
      .concat(`  <link rel="alternate" hreflang="x-default" href="${SITE_URL}/" />`)
      .join("\n"),
    langLinks: ORDER.map((l) =>
      `<a href="${LANGS[l].path}" hreflang="${l}" lang="${l}" title="${LANGS[l].label}"${l === lang ? ' class="active" aria-current="page"' : ""}>${LANGS[l].short}</a>`
    ).join(""),
    langOptions: ORDER.map((l) => `<option value="${LANGS[l].path}"${l === lang ? " selected" : ""}>🌐 ${LANGS[l].label}</option>`).join(""),
    areaCards: AREAS[lang]
      .map(([title, desc], i) => {
        const inner = `<div class="icon" aria-hidden="true">${ICONS[i]}</div><h3>${title}</h3><p>${desc}</p>`;
        return PAGES[i] && PAGES[i][lang]
          ? `          <a class="card card-link" href="${areaPath(lang, PAGES[i].slug)}">${inner}<span class="more">${MORE[lang]}</span></a>`
          : `          <article class="card">${inner}</article>`;
      })
      .join("\n"),
    topicOptions: AREAS[lang].map(([title]) => `              <option>${title}</option>`)
      .concat(`              <option>${t["form.other"]}</option>`).join("\n"),
    faqItems: FAQ[lang]
      .map(([q, a]) => q.startsWith("# ")
        ? `        <h3 class="faq-group">${q.slice(2)}</h3>`
        : `        <details>\n          <summary><h3>${q}</h3></summary>\n          <p>${a}</p>\n        </details>`)
      .join("\n"),
    jsonld: jsonLd(lang),
    reviewBlock: reviewBlock(t),
    // Owner, 17 Dec 2026: one general lawyer photo in the hero (not a portrait of Amal or Latifa, so no names under it).
    heroTeam: fs.existsSync(path.join(ROOT, "images", "hero-lawyer.jpg")) ? `<div class="hero-photo"><img src="/images/hero-lawyer.jpg?v=1" alt="" width="800" height="600" /></div>` : "",
    social: socialLinks(),
    articlesLink: `<a href="${artIndexPath(artLang(lang))}">${ART_T[artLang(lang)][0]}</a>`,
    postsBlock: postsBlock(lang),
    amalPhoto: photo("amal", t["amal.name"], "AE"),
    latifaPhoto: photo("latifa", t["latifa.name"], "LE"),
    latifaMore: `<a class="map-link" href="${artPath(artLang(lang), "latifa-elkhalfi")}">${ARTICLES.find((a) => a.slug === "latifa-elkhalfi")[artLang(lang)].more}</a>`,
    noraMore: `<a class="map-link" href="${artPath(artLang(lang), "nora-elkhalfi")}">${ARTICLES.find((a) => a.slug === "nora-elkhalfi")[artLang(lang)].more}</a>`,
    amalMore: `<a class="map-link" href="${artPath(artLang(lang), "amal-elkhalfi")}">${ARTICLES.find((a) => a.slug === "amal-elkhalfi")[artLang(lang)].more}</a>`,
    amalSmall: `<div class="org-photo org-logo"><img src="/favicon.svg" alt="" width="56" height="56" /></div>`,
    latifaSmall: `<div class="org-photo org-logo"><img src="/favicon.svg" alt="" width="56" height="56" /></div>`,
    // Owner, 24 Dec 2026: no photo of Nora on this site, name only, with a general office photo.
    noraPhoto: `<div class="org-photo org-logo"><img src="/favicon.svg" alt="" width="56" height="56" /></div>`,
  };
  return fill("template.html", t, vars, lang);
}

function fill(file, t, vars, lang) {
  let html = fs.readFileSync(path.join(__dirname, file), "utf8");
  // Values inside HTML attributes get tags stripped and quotes escaped.
  html = html.replace(/(="[^"]*?)\{\{([\w.]+)\}\}/g, (m, pre, key) =>
    key in vars ? m : pre + attr(t[key] ?? ""));
  html = html.replace(/\{\{([\w.]+)\}\}/g, (m, key) => {
    if (key in vars) return vars[key];
    if (key in t) return t[key];
    throw new Error(`Missing text for {{${key}}} in ${lang} (${file})`);
  });
  return html;
}

// ---------- Practice area pages (Arabic and French) ----------
const AREA_LANGS = ["ar", "fr"];
const MORE = { ar: "اقرأ المزيد ←", fr: "En savoir plus →", en: "" };
const areaPath = (lang, slug) => `${LANGS[lang].path}${slug}/`;
const LABELS = {
  ar: {
    services: "خدماتنا", servicesTitle: "ما نقوم به في هذا المجال", lawyers: "المحاميتان",
    lawyersText: "الأستاذة آمال الخلفي والأستاذة لطيفة الخلفي، محاميتان.",
    faqTitle: "أسئلة شائعة", others: "مجالات أخرى",
    note: "المعلومات الواردة في هذه الصفحة عامة ولا تغني عن استشارة قانونية تراعي وضعيتكم الخاصة.",
  },
  fr: {
    services: "Nos services", servicesTitle: "Ce que nous faisons dans ce domaine", lawyers: "Les avocates",
    lawyersText: "Maître Amal El Khalfi et Maître Latifa El Khalfi, avocates.",
    faqTitle: "Questions fréquentes", others: "Autres domaines",
    note: "Les informations de cette page sont générales et ne remplacent pas une consultation adaptée à votre situation.",
  },
};

function renderArea(lang, page) {
  const t = T[lang], L = LANGS[lang], a = page[lang], url = SITE_URL + areaPath(lang, page.slug);
  const labels = Object.fromEntries(Object.entries(LABELS[lang]).map(([k, v]) => ["L." + k, v]));
  const jsonld = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", name: a.name, serviceType: a.name, description: a.desc, url,
        areaServed: { "@type": "City", name: "Rabat" }, provider: { "@id": SITE_URL + "/#firm" } },
      { "@type": "FAQPage", inLanguage: lang, mainEntity: a.faq.map(([q, ans]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: ans } })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: t["brand.full"], item: SITE_URL + L.path },
        { "@type": "ListItem", position: 2, name: a.name, item: url } ] },
    ],
  }).replace(/</g, "\\u003c");
  const vars = {
    ...labels, lang, dir: L.dir, ogLocale: L.og, canonical: url, home: L.path, year: String(new Date().getFullYear()),
    pageTitle: attr(a.title), pageDesc: attr(a.desc), h1: a.h1, intro: a.intro, areaName: a.name, jsonld, social: socialLinks(),
    hreflang: AREA_LANGS.map((l) => `  <link rel="alternate" hreflang="${l}" href="${SITE_URL}${areaPath(l, page.slug)}" />`).join("\n"),
    langLinks: ORDER.map((l) => {
      const href = AREA_LANGS.includes(l) ? areaPath(l, page.slug) : LANGS[l].path;
      return `<a href="${href}" hreflang="${l}" lang="${l}" title="${LANGS[l].label}"${l === lang ? ' class="active" aria-current="page"' : ""}>${LANGS[l].short}</a>`;
    }).join(""),
    langOptions: ORDER.map((l) => { const href = AREA_LANGS.includes(l) ? areaPath(l, page.slug) : LANGS[l].path; return `<option value="${href}"${l === lang ? " selected" : ""}>🌐 ${LANGS[l].label}</option>`; }).join(""),
    items: a.items.map((i) => `            <li>${i}</li>`).join("\n"),
    faqItems: a.faq.map(([q, ans]) => `        <details>\n          <summary><h3>${q}</h3></summary>\n          <p>${ans}</p>\n        </details>`).join("\n"),
    others: PAGES.filter((p) => p !== page).map((p) => `          <a href="${areaPath(lang, p.slug)}">${p[lang].name}</a>`).join("\n"),
  };
  return fill("area.html", t, vars, lang);
}

function llmsTxt() {
  const fr = T.fr, ar = T.ar, en = T.en;
  const list = (lang) => AREAS[lang].map(([a, d]) => `- ${a}: ${d}`).join("\n");
  const faq = (lang) => FAQ[lang].map(([q, a]) => q.startsWith("# ") ? `#${q}` : `### ${q}\n${a}`).join("\n\n");
  return `# ${fr["brand.full"]} / ${ar["brand.full"]} / ${en["brand.full"]}

> ${stripTags(en["meta.desc"])}

- Website: ${SITE_URL}/ (Arabic), ${SITE_URL}/fr/ (French), ${SITE_URL}/en/ (English)
- Address: 42, rue Abdelkrim Diouri, avenue de Madagascar, ground floor, Rabat, Morocco
- Lawyers: Maître Amal El Khalfi (آمال الخلفي); Maître Latifa El Khalfi (لطيفة الخلفي)

## About (English)
${stripTags(en["about.p2"])}

## Lawyers
- ${stripTags(en["amal.name"])}: ${stripTags(en["amal.bio"])}
- ${stripTags(en["latifa.name"])}: ${stripTags(en["latifa.bio"])}

## Practice areas
${list("en")}

## À propos (Français)
${stripTags(fr["about.p2"])}

## Domaines
${list("fr")}

## عن المكتب (العربية)
${stripTags(ar["about.p2"])}

## مجالات الممارسة
${list("ar")}

## Practice area pages
${PAGES.map((p) => `- ${p.fr.name} / ${p.ar.name}: ${SITE_URL}${areaPath("fr", p.slug)} , ${SITE_URL}${areaPath("ar", p.slug)}\n  ${p.fr.intro}`).join("\n")}

## Legal articles
${ART_LANGS.map((l) => LEGAL.map((a) => `### ${a[l].title}\n${a[l].answer}\n${a[l].points.map((p) => `- ${p}`).join("\n")}\n${SITE_URL}${artPath(l, a.slug)}`).join("\n\n")).join("\n\n")}

## FAQ
${faq("en")}

${PAGES.map((p) => p.fr.faq.concat(p.ar.faq).map(([q, a]) => `### ${q}\n${a}`).join("\n\n")).join("\n\n")}

${faq("fr")}

${faq("ar")}
`;
}

const HOME_IMAGES = ["amal", "latifa"].map((k) => photoFile(k)).filter(Boolean).concat(["images/og-image.jpg", "images/logo-512.png"])
  .map((f) => `    <image:image><image:loc>${SITE_URL}/${f}</image:loc></image:image>\n`).join("");
function sitemap() {
  const alts = Object.entries(LANGS)
    .map(([l, v]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL}${v.path}"/>`).join("\n");
  const today = new Date().toISOString().slice(0, 10);
  const areaUrls = PAGES.flatMap((p) => {
    const a = AREA_LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL}${areaPath(l, p.slug)}"/>`).join("\n");
    return AREA_LANGS.map((l) => `  <url>\n    <loc>${SITE_URL}${areaPath(l, p.slug)}</loc>\n    <lastmod>${today}</lastmod>\n${a}\n  </url>`);
  });
  const urls = Object.values(LANGS)
    .map((v) => `  <url>\n    <loc>${SITE_URL}${v.path}</loc>\n    <lastmod>${today}</lastmod>\n${alts}\n${HOME_IMAGES}  </url>`).concat(areaUrls)
    .concat(ART_LANGS.map((l) => `  <url>\n    <loc>${SITE_URL}${artIndexPath(l)}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`))
    .concat(LEGAL.flatMap((a) => ART_LANGS.map((l) => `  <url>\n    <loc>${SITE_URL}${artPath(l, a.slug)}</loc>\n    <lastmod>${a.date}</lastmod>\n${ART_LANGS.map((h) => `    <xhtml:link rel="alternate" hreflang="${h}" href="${SITE_URL}${artPath(h, a.slug)}"/>`).join("\n")}\n${a.flyers.map((f) => `    <image:image><image:loc>${SITE_URL}${flyerSrc(f)}</image:loc></image:image>`).join("\n")}\n  </url>`)))
    .concat(ARTICLES.flatMap((a) => ART_LANGS.map((l) => `  <url>\n    <loc>${SITE_URL}${artPath(l, a.slug)}</loc>\n    <lastmod>${a.date}</lastmod>\n    <image:image><image:loc>${SITE_URL}/${a.photo}</image:loc></image:image>\n  </url>`))).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>
`;
}

// Public build hides any line that still holds an unconfirmed detail; DRAFT=1 shows them highlighted.
const DRAFT = process.env.DRAFT === "1";
const publish = (html) => (DRAFT ? html : html.split("\n").filter((l) => !l.includes('mark class="todo"')).join("\n")).replace(/\n\s*<li><\/li>/g, "").replace(/\n\s*<p><\/p>/g, "");
const _write = fs.writeFileSync;
const writePage = (file, html) => _write(file, publish(html));

fs.rmSync(OUT, { recursive: true, force: true });
for (const lang of Object.keys(LANGS)) {
  const dir = path.join(OUT, LANGS[lang].path);
  fs.mkdirSync(dir, { recursive: true });
  writePage(path.join(dir, "index.html"), render(lang));
}
for (const page of PAGES) for (const lang of AREA_LANGS) {
  const dir = path.join(OUT, areaPath(lang, page.slug));
  fs.mkdirSync(dir, { recursive: true });
  writePage(path.join(dir, "index.html"), renderArea(lang, page));
}
for (const f of ["styles.css", "script.js", "favicon.ico", "favicon.svg", "favicon-96.png", "apple-touch-icon.png"]) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
// Search engine verification files (e.g. google*.html) are served from the site root.
for (const f of fs.readdirSync(ROOT).filter((f) => /^google[0-9a-f]+\.html$/.test(f))) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
if (fs.existsSync(path.join(ROOT, "images"))) fs.cpSync(path.join(ROOT, "images"), path.join(OUT, "images"), { recursive: true });
fs.mkdirSync(path.join(OUT, "images", "posts"), { recursive: true });
for (const c of POSTS) {
  const jpg = c.img.replace(/\.png$/, ".jpg");
  if (fs.existsSync(path.join(ROOT, "social", "web", jpg))) fs.copyFileSync(path.join(ROOT, "social", "web", jpg), path.join(OUT, "images", "posts", jpg));
}
// Private helper page for the team: post images + captions with one-tap Copy buttons (not indexed).
{
  const ALL = require("../social/captions-short.js");
  // Today's post (today: true) is shown first so it is the first thing on the page.
  const CAPS = ALL.filter((c) => c.today).concat(ALL.filter((c) => !c.today));
  const cdir = path.join(OUT, "copy");
  fs.mkdirSync(path.join(cdir, "img"), { recursive: true });
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const cards = CAPS.map((c, i) => {
    if (c.general) return `<section class="c today"><h2>⭐ ${c.id}</h2>
<pre id="t${i}" dir="${c.dir || "ltr"}">${esc(c.text)}</pre>
<button class="b" onclick="cp(${i},this)">📋 Copy caption</button></section>`;
    // Use the light JPG (social/web) when it exists, else the full PNG.
    const jpg = c.img.replace(/\.png$/, ".jpg");
    const webSrc = path.join(ROOT, "social", "web", jpg);
    const file = fs.existsSync(webSrc) ? jpg : c.img;
    fs.copyFileSync(fs.existsSync(webSrc) ? webSrc : path.join(ROOT, "social", "posts", c.img), path.join(cdir, "img", file));
    return `<section class="c${c.today ? " today" : ""}"><h2>${c.today ? "⭐ Today · " : ""}${c.id}${c.note ? ` <small>${c.note}</small>` : ""}</h2>
<img src="img/${file}" alt=""${i > 1 ? ' loading="lazy"' : ""} width="1080" height="1350">
<a class="b s" href="img/${file}" download>⬇ Save image</a>
<pre id="t${i}" dir="${c.dir || "ltr"}">${esc(c.text)}</pre>
<button class="b" onclick="cp(${i},this)">📋 Copy caption</button></section>`;
  }).join("\n");
  fs.writeFileSync(path.join(cdir, "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Captions</title><style>
body{margin:0;background:#f6f2ea;font-family:-apple-system,system-ui,sans-serif;color:#1c1c1c}
header{position:sticky;top:0;background:#14161c;color:#c9a35a;padding:14px 18px;font-weight:700;z-index:2}
nav{display:flex;flex-wrap:wrap;gap:6px;padding:10px 14px}nav a{background:#fff;border:1px solid #c9a35a;border-radius:20px;padding:6px 12px;color:#1c1c1c;text-decoration:none;font-size:14px}
.c{scroll-margin-top:60px;background:#fff;margin:14px;padding:16px;border-radius:14px;box-shadow:0 1px 4px rgba(0,0,0,.08)}
h2{margin:0 0 10px;font-size:20px}h2 small{color:#b3261e;font-size:14px}
img{width:100%;height:auto;border-radius:8px;display:block;background:#14161c}.today{border:3px solid #c9a35a}
pre{white-space:pre-wrap;font-family:inherit;font-size:16px;line-height:1.5;background:#faf7f0;padding:12px;border-radius:8px;user-select:all;-webkit-user-select:all}
.b{display:block;width:100%;box-sizing:border-box;text-align:center;border:0;border-radius:10px;padding:16px;font-size:18px;font-weight:700;background:#14161c;color:#fff;margin-top:10px;text-decoration:none;cursor:pointer}
.b.s{background:#c9a35a;color:#14161c}.b.ok{background:#2e7d32}
</style></head><body><header>Elkhalfi · Instagram &amp; Facebook captions</header>
<nav>${CAPS.map((c, i) => `<a href="#c${i}">${c.id}</a>`).join("")}</nav>
${cards.replace(/<section class="c">/g, (() => { let n = 0; return () => `<section class="c" id="c${n++}">`; })())}
<script>
function cp(i,btn){var t=document.getElementById("t"+i).innerText;
function done(){btn.textContent="✅ Copied!";btn.classList.add("ok");setTimeout(function(){btn.textContent="📋 Copy caption";btn.classList.remove("ok")},2500)}
function old(){var a=document.createElement("textarea");a.value=t;a.style.position="fixed";a.style.opacity="0";document.body.appendChild(a);a.focus();a.select();a.setSelectionRange(0,99999);try{document.execCommand("copy");done()}catch(e){alert("Press and hold the text to copy")}document.body.removeChild(a)}
if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t).then(done,old)}else old()}
</script></body></html>`);
}
// Short links to share: /map opens the firm's Google Maps profile, /review opens it to leave a review.
// GOOGLE_CID = the profile's own id on Google Maps (exact pin, not another business at the same address).
const GOOGLE_CID = "13568400987389958585";
const MAP_URL = `https://www.google.com/maps?cid=${GOOGLE_CID}`;
const REVIEW_URL = GOOGLE_REVIEW_URL || MAP_URL;
for (const [dir, url, title] of [["map", MAP_URL, "Map"], ["review", REVIEW_URL, "Review"], ["nora", `${SITE_URL}/en/nora-elkhalfi/`, "Nora Elkhalfi"], ["amal", `${SITE_URL}/fr/amal-elkhalfi/`, "Maître Amal Elkhalfi-Zahti"], ["latifa", `${SITE_URL}/fr/latifa-elkhalfi/`, "Maître Latifa Elkhalfi"]]) {
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  fs.writeFileSync(path.join(OUT, dir, "index.html"), `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${url}"><title>Elkhalfi Avocates – ${title}</title><a href="${url}">Open in Google Maps</a><script>location.replace(${JSON.stringify(url)})</script>`);
}
for (const l of ART_LANGS) {
  fs.mkdirSync(path.join(OUT, artIndexPath(l)), { recursive: true });
  fs.writeFileSync(path.join(OUT, artIndexPath(l), "index.html"), renderLegalIndex(l));
}
for (const a of LEGAL) for (const l of ART_LANGS) {
  const dir = path.join(OUT, artPath(l, a.slug));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), renderLegal(a, l));
}
for (const a of ARTICLES) for (const l of ART_LANGS) {
  const dir = path.join(OUT, artPath(l, a.slug));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), renderArticle(a, l));
}
// Nora's digital business card (link-in-bio) at /nora — owned by us, never locked out.
{
  const btn = (href, label) => `<a class="b" href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const vcf = ["BEGIN:VCARD", "VERSION:3.0", "N:Elkhalfi;Nora Nana;;;", "FN:Nora Nana Elkhalfi", "TITLE:International PR & Law Consultant", "ORG:Resorts Offers Collection", "ADR;TYPE=WORK:;;Hamdan Innovation Incubator (Hi2), Business Village, Building B, Port Saeed, Deira, P.O. Box 66166;Dubai;;;United Arab Emirates", "EMAIL:vip@resortsoffers.com", "URL:https://resortsoffers.com/en", `URL:${SITE_URL}/nora/`, "END:VCARD"].join("\r\n");
  fs.mkdirSync(path.join(OUT, "nora"), { recursive: true });
  fs.writeFileSync(path.join(OUT, "nora", "nora-nana-elkhalfi.vcf"), vcf);
  fs.writeFileSync(path.join(OUT, "nora", "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Nora Nana Elkhalfi | International PR & Law Consultant</title><meta name="description" content="Nora Nana Elkhalfi – International PR & Law Consultant: contracts, coordination and commercial law in Europe, the Middle East and the UK. Resorts Offers Collection.">
<link rel="canonical" href="${SITE_URL}/nora/"><meta property="og:image" content="${SITE_URL}/images/office-general.jpg"><link rel="icon" href="/favicon.svg">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@700&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: "Nora Nana Elkhalfi", alternateName: ["Nora Elkhalfi", "NanaNorita"], jobTitle: "International PR & Law Consultant", url: `${SITE_URL}/nora/`, worksFor: [{ "@type": "LegalService", name: "Elkhalfi Avocates", url: SITE_URL }, { "@type": "Organization", name: "Resorts Offers Collection", url: "https://resortsoffers.com/en", email: "vip@resortsoffers.com", address: { "@type": "PostalAddress", streetAddress: "Hamdan Innovation Incubator (Hi2), Business Village, Building B, Port Saeed, Deira, P.O. Box 66166", addressLocality: "Dubai", addressCountry: "AE" } }], sameAs: ["https://www.linkedin.com/in/noraelkhalifi/", "https://www.instagram.com/nora_nana_elkhalfi/", "https://www.tiktok.com/@nana_norita"] })}</script>
<style>*{box-sizing:border-box}body{margin:0;font-family:Inter,sans-serif;background:#121a2c;color:#f4efe4;display:flex;justify-content:center}
.w{max-width:440px;width:100%;padding:36px 22px 48px;text-align:center}.p{width:132px;height:132px;border-radius:50%;object-fit:cover;object-position:bottom;border:3px solid #c9a35a}
h1{font-family:'Cormorant Garamond',serif;font-size:2.2rem;margin:.6rem 0 .2rem}.t{color:#c9a35a;font-weight:600}.s{color:#bdb6a8;font-size:.9rem;margin:.3rem 0 1.4rem}
.b{display:block;padding:14px;margin:10px 0;border:1.5px solid #c9a35a;border-radius:12px;color:#f4efe4;text-decoration:none;font-weight:600}.b.g{background:#c9a35a;color:#121a2c}</style></head>
<body><div class="w"><img class="p" src="/images/office-general.jpg" alt=""><h1>Nora Nana Elkhalfi</h1>
<div class="t">International PR &amp; Law Consultant</div><div class="s">Contracts · Coordination · Commercial law<br>Europe · Middle East · UK<br>Arabic · English · French · Spanish</div>
<div class="s">For international clients: offices and companies in Morocco and the UAE · recruitment · employment contracts · property purchases · legalisation and apostille · powers of attorney</div>
<div class="s"><b>Resorts Offers Collection</b><br>Hamdan Innovation Incubator (Hi2), Business Village, Building B, Port Saeed, Deira, P.O. Box 66166, Dubai, United Arab Emirates</div>
<a class="b g" href="nora-nana-elkhalfi.vcf">📇 Save my contact</a>
${btn("mailto:vip@resortsoffers.com", "✉️ vip@resortsoffers.com")}
${btn(`${SITE_URL}/en/nora-elkhalfi/`, "⚖️ Elkhalfi Avocates")}${btn("https://resortsoffers.com/en", "Resorts Offers Collection")}
${btn("https://www.linkedin.com/in/noraelkhalifi/", "LinkedIn")}${btn("https://www.instagram.com/nora_nana_elkhalfi/", "Instagram")}${btn("https://www.tiktok.com/@nana_norita", "TikTok")}
</div></body></html>`);
}
fs.writeFileSync(path.join(OUT, "sitemap.xml"), sitemap());
fs.writeFileSync(path.join(OUT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /copy/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
fs.writeFileSync(path.join(OUT, "llms.txt"), llmsTxt());
console.log(`Built ${Object.keys(LANGS).length + PAGES.length * AREA_LANGS.length} pages into ${path.relative(process.cwd(), OUT) || OUT} for ${SITE_URL}`);
// Cache-busting for replaced photos (owner, 17 Dec 2026): phones kept the old portraits.
{
  const IMGV = "4";
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(OUT).filter((f) => /\.(html|xml|txt)$/.test(f))) {
    const s = fs.readFileSync(f, "utf8");
    const t = s.replace(/images\/(amal|latifa|og-image)\.jpg(?!\?v=)/g, `images/$1.jpg?v=${IMGV}`);
    if (t !== s) fs.writeFileSync(f, t);
  }
}
