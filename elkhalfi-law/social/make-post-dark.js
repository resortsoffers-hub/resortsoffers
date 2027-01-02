// Bold dark/gold posts: one idea, big title, max 3 short points (≈25 words).
// Usage: NODE_PATH=$(npm root -g) node elkhalfi-law/social/make-post-dark.js
const path = require("path");
const { chromium } = require("playwright");
const mark = (color, size = 120) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 150" width="${size}" height="${size * 1.25}" fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round">
  <path d="M10 146 V60 A50 50 0 0 1 110 60 V146" stroke-width="5"/>
  <path d="M22 146 V62 A38 38 0 0 1 98 62 V146" stroke-width="2"/>
  <line x1="60" y1="44" x2="60" y2="122" stroke-width="4"/>
  <circle cx="60" cy="40" r="4" fill="${color}" stroke="none"/>
  <line x1="34" y1="58" x2="86" y2="58" stroke-width="4"/>
  <line x1="34" y1="58" x2="26" y2="84" stroke-width="2"/><line x1="34" y1="58" x2="42" y2="84" stroke-width="2"/>
  <path d="M22 84 Q34 98 46 84 Z" fill="${color}" stroke-width="2"/>
  <line x1="86" y1="58" x2="78" y2="84" stroke-width="2"/><line x1="86" y1="58" x2="94" y2="84" stroke-width="2"/>
  <path d="M74 84 Q86 98 98 84 Z" fill="${color}" stroke-width="2"/>
  <path d="M46 122 H74" stroke-width="4"/><path d="M40 130 H80" stroke-width="4"/>
</svg>`;
const G = "#c9a35a";
const page = (p) => {
  const rtl = p.dir === "rtl";
  return `<!doctype html><html dir="${p.dir || "ltr"}"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@700&family=Tajawal:wght@500;700;800&family=Cormorant+Garamond:wght@700&family=Montserrat:wght@500;700&display=swap" rel="stylesheet">
<style>*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;background:radial-gradient(circle at ${rtl ? "15%" : "85%"} 8%,#262832 0,#121317 62%);color:#f4efe4;font-family:${rtl ? "Tajawal" : "Montserrat"},sans-serif;padding:90px 92px;display:flex;flex-direction:column;position:relative}
body::after{content:"";position:absolute;inset:30px;border:1.5px solid ${G};opacity:.55}
.top{display:flex;align-items:center;gap:20px}
.bn{font-family:'Cormorant Garamond',serif;font-weight:700;font-size:34px;direction:ltr}
.bn small{display:block;font-family:Montserrat;font-size:15px;letter-spacing:.26em;color:${G};margin-top:4px;font-weight:700}
.k{margin-top:auto;color:${G};font-weight:700;font-size:${rtl ? 34 : 26}px;letter-spacing:${rtl ? 0 : ".16em"};text-transform:uppercase}
h1{font-family:${rtl ? "Amiri" : "'Cormorant Garamond'"},serif;font-weight:700;font-size:${rtl ? 118 : 108}px;line-height:${rtl ? 1.35 : 1.02};margin-top:20px}
h1 span{color:${G}}
ul{list-style:none;margin-top:80px;display:grid;gap:34px}
li{display:flex;gap:26px;align-items:center;font-size:${rtl ? 48 : 40}px;font-weight:${rtl ? 700 : 600};line-height:1.3}
li::before{content:"";flex:0 0 18px;height:18px;border-radius:50%;background:${G}}
.foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;font-size:24px;color:#a9a296}
.foot .w{color:${G};font-weight:700;direction:ltr}
</style></head><body>
<div class="top">${mark(G, 58)}<div class="bn">Elkhalfi Avocates<small>RABAT · MOROCCO</small></div></div>
<p class="k">${p.k}</p>
<h1>${p.title}</h1>
<ul>${p.points.map((x) => `<li>${x}</li>`).join("")}</ul>
<div class="foot"><span>${p.foot || ""}</span><span class="w">elkhalfiavocates.com</span></div>
</body></html>`;
};
const POSTS = {
  "marriage-age-en": { dir: "ltr", k: "Family Code", title: "Marriage age<br><span>in Morocco</span>",
    points: ["Legal age: 18 for both (art. 19)", "A judge may allow an exception (art. 20)", "Only by a reasoned decision (art. 20)"] },
  "mariage-etranger-fr": { dir: "ltr", k: "Code de la famille", title: "Mariage à l'étranger<br><span>Marocains résidents</span>",
    points: ["Selon la loi du pays de résidence (art. 14)", "Deux témoins musulmans (art. 14)", "Copie au consulat sous 3 mois (art. 15)"] },
  "violence-ar": { dir: "rtl", k: "25 نوفمبر", title: "العنف ضد النساء<br><span>القانون يحميكِ</span>",
    points: ["القانون <bdi dir=\"ltr\">103.13</bdi> يعاقب على العنف", "قدّمي شكاية لدى النيابة العامة", "احتفظي بالأدلة والشهادة الطبية"] },
  "custody-en": { dir: "ltr", k: "Family Code", title: "Child custody<br><span>after divorce</span>",
    points: ["Mother first, then father (art. 171)", "Until legal age, 18 (art. 166)", "From 15, the child chooses (art. 166)"] },
  "custody-fr": { dir: "ltr", k: "Code de la famille", title: "Garde des enfants<br><span>après le divorce</span>",
    points: ["La mère d'abord, puis le père (art. 171)", "Jusqu'à la majorité, 18 ans (art. 166)", "Dès 15 ans, l'enfant choisit (art. 166)"] },
  "constitution-ar": { dir: "rtl", k: "مستجدات قانونية", title: "الدفع بعدم<br><span>دستورية القوانين</span>",
    points: ["يبدأ العمل به في 1 يوليوز 2028", "يحق لأطراف الدعوى إثارته أمام المحكمة", "الفصل 133 من الدستور"] },
  "moudawana-ar": { dir: "rtl", k: "مستجدات قانونية", title: "تعديل مدونة الأسرة<br><span>أين وصل؟</span>",
    points: ["المشروع لم يُعرض بعد على البرلمان", "المطبَّق اليوم: مدونة 2004", "ملفاتكم تُعالَج بالقانون الحالي"] },
  "copyright-ar": { dir: "rtl", k: "مستجدات قانونية", title: "القرصنة الرقمية<br><span>قانون جديد</span>",
    points: ["حماية أقوى لحقوق المؤلف", "عقوبات على البث غير القانوني", "المبدعون والشركات: احموا أعمالكم"] },
  "whatsapp-ar": { dir: "rtl", k: "سؤال قانوني", title: "رسائل الواتساب<br><span>دليل أمام المحكمة؟</span>",
    points: ["نعم، وفق القانون 53.05", "لا تحذفوا المحادثات", "وثّقوها بمحضر مفوّض قضائي"] },
  "whatsapp-fr": { dir: "ltr", k: "Question juridique", title: "Messages WhatsApp<br><span>une preuve&nbsp;?</span>",
    points: ["Oui, selon la loi 53-05", "Ne supprimez pas les messages", "Faites-les constater par un commissaire judiciaire"] },
  "property-fr": { dir: "ltr", k: "Clients internationaux", title: "Étranger&nbsp;?<br><span>Acheter au Maroc</span>",
    points: ["Autorisé en zone urbaine", "Vérifiez le titre foncier avant de signer", "Payez en devises, via une banque"] },
  "property-en": { dir: "ltr", k: "International clients", title: "Buying in Morocco<br><span>as a foreigner</span>",
    points: ["Allowed in urban areas", "Check the land title before you sign", "Pay in foreign currency, via a bank"] },
  "divorce-ar": { dir: "rtl", k: "مدونة الأسرة", title: "حقوق المطلّقة<br><span>في المغرب</span>",
    points: ["الصداق المؤخر", "نفقة العدة والمتعة", "الحضانة ونفقة الأطفال"] },
  "divorce-fr": { dir: "ltr", k: "Code de la famille", title: "Femme divorcée<br><span>vos droits</span>",
    points: ["Le reliquat de la dot", "Pension de viduité et mut’a", "Garde et pension des enfants"] },
  "harassment-ar": { dir: "rtl", k: "القانون الجنائي · الفصل <bdi dir=\"ltr\">503-1-1</bdi>", title: "التحرش<br><span>جريمة</span>",
    points: ["في الشارع أو عبر الهاتف والرسائل", "الحبس من شهر إلى 6 أشهر وغرامة", "عقوبة أشد إذا كانت الضحية قاصراً"] },
  "harassment-fr": { dir: "ltr", k: "Code pénal · art. 503-1-1", title: "Le harcèlement<br><span>est un délit</span>",
    points: ["Dans la rue, par téléphone ou message", "1 à 6 mois de prison et une amende", "Peine aggravée si la victime est mineure"] },
  "harassment-en": { dir: "ltr", k: "Criminal Code · art. 503-1-1", title: "Harassment<br><span>is a crime</span>",
    points: ["In the street, by phone or message", "1 to 6 months in prison and a fine", "Heavier penalty if the victim is a minor"] },
  "polygamy-ar": { dir: "rtl", k: "مدونة الأسرة · المادتان <bdi dir=\"ltr\">40</bdi> و<bdi dir=\"ltr\">41</bdi>", title: "تعدد الزوجات<br><span>بإذن المحكمة فقط</span>",
    points: ["ممنوع إذا خيف عدم العدل", "ممنوع إذا اشترطت الزوجة ذلك", "يلزمه مبرر استثنائي وموارد كافية"] },
  "chiqaq-fr": { dir: "ltr", k: "Code de la famille", title: "Divorce chiqaq<br><span>pour discorde</span>",
    points: ["Ouvert aux deux époux (art. 94)", "Réconciliation tentée d'abord", "Jugement sous 6 mois (art. 97)"] },
  "assets-en": { dir: "ltr", k: "Family Code · art. 49", title: "Assets in marriage<br><span>who owns what?</span>",
    points: ["Each spouse keeps their own assets", "A written deal can share new assets", "No agreement: each one's work counts"] },
  "sadaq-es": { dir: "ltr", k: "Código de Familia", title: "La dote (sadaq)<br><span>en Marruecos</span>",
    points: ["Es propiedad de la esposa (art. 29)", "Ella dispone de ella libremente", "La ley pide moderación (art. 28)"] },
  "wilaya-ar": { dir: "rtl", k: "مدونة الأسرة · المادتان <bdi dir=\"ltr\">24</bdi> و<bdi dir=\"ltr\">25</bdi>", title: "الولاية في الزواج<br><span>حق للمرأة</span>",
    points: ["الولاية حق للمرأة الراشدة", "لها أن تعقد زواجها بنفسها", "أو تفوّض أباها أو أحد أقاربها"] },
  "childsupport-ar": { dir: "rtl", k: "مدونة الأسرة · المادة <bdi dir=\"ltr\">198</bdi>", title: "نفقة الأطفال<br><span>إلى متى؟</span>",
    points: ["إلى سن الرشد (18 سنة)", "إلى 25 سنة لمن يتابع دراسته", "البنت إلى أن تتزوج أو تكسب"] },
  "custody-ar": { dir: "rtl", k: "مدونة الأسرة · المادة <bdi dir=\"ltr\">171</bdi>", title: "الحضانة<br><span>لمن تكون؟</span>",
    points: ["للأم أولاً", "ثم للأب", "ثم لأم الأم"] },
  "mutual-en": { dir: "ltr", k: "Family Code · art. 114", title: "Divorce<br><span>by mutual consent</span>",
    points: ["Both spouses agree", "Terms set in a written agreement", "Approved by the family court"] },
  "apostille-fr": { dir: "ltr", k: "Clients internationaux", title: "Mariage à l'étranger<br><span>valable au Maroc</span>",
    points: ["Apostille ou légalisation", "Traduction en arabe assermentée", "Marocains : consulat sous 3 mois"] },
  "contrat-fr": { dir: "ltr", k: "DOC · art. 2", title: "Un contrat valable<br><span>au Maroc</span>",
    points: ["Capacité et consentement valable", "Un objet certain", "Une cause licite"] },
  "hours-en": { dir: "ltr", k: "Labour Code · art. 184", title: "Working hours<br><span>in Morocco</span>",
    points: ["44 hours a week, or 2,288 a year", "For non-agricultural jobs", "Overtime is paid extra (art. 201)"] },
  "leave-es": { dir: "ltr", k: "Código del Trabajo · art. 231", title: "Vacaciones pagadas<br><span>en Marruecos</span>",
    points: ["1,5 días por mes trabajado", "Tras 6 meses de servicio continuo", "Menores de 18 años: 2 días por mes"] },
  "copro-fr": { dir: "ltr", k: "Loi 18-00 · copropriété", title: "Charges<br><span>d'immeuble</span>",
    points: ["Chaque copropriétaire doit payer", "Le syndic peut agir en justice", "Gardez vos reçus"] },
  "rehab-ar": { dir: "rtl", k: "المسطرة الجنائية · المادة <bdi dir=\"ltr\">688</bdi>", title: "رد الاعتبار<br><span>بعد العقوبة</span>",
    points: ["غرامة: بعد 6 أشهر", "حبس 6 أشهر أو أقل: بعد سنتين", "حبس حتى سنتين: بعد 4 سنوات"] },
  "hiba-ar": { dir: "rtl", k: "مدونة الحقوق العينية · المواد <bdi dir=\"ltr\">273–291</bdi>", title: "الهبة والصدقة<br><span>ما الفرق؟</span>",
    points: ["الهبة: تمليك بلا مقابل", "الاعتصار: للأب والأم في هبة ولدهما", "الصدقة: لا رجوع فيها"] },
};
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 });
  const only = process.argv.slice(2);
  for (const [name, p] of Object.entries(POSTS)) {
    if (only.length && !only.includes(name)) continue;
    await pg.setContent(page(p), { waitUntil: "networkidle" });
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(__dirname, "posts", `dark-${name}.png`) });
    // Light copy for the /copy page (fast on phones).
    await pg.screenshot({ path: path.join(__dirname, "web", `dark-${name}.jpg`), type: "jpeg", quality: 85, scale: "css" });
  }
  await b.close();
  console.log("done");
})();
