# Elkhalfi – Avocats & Conseil juridique (الخلفي للمحاماة والاستشارات القانونية)

Static website for Dr. Amal Elkhalfi, Rabat.

- `src/content.js`: all text in Arabic, French and English. `todo("...")` marks details still to confirm (shown in yellow).
- `src/template.html`: page layout.
- `styles.css`, `script.js`: design and contact form.
- Build: `node src/build.js` → `site/` with `/` (Arabic), `/fr/`, `/en/`, plus `sitemap.xml`, `robots.txt`, `llms.txt`.
- Domain: set `SITE_URL` (default `https://elkhalfiavocats.com`).

## Only Amal on elkhalfiavocates.com (owner, 25 Dec 2026)
- Never name Latifa or Nora on the site or in its posts, in any language, image or caption: they may not be presented as part of the office.
- Amal bio: only that she holds a doctorate from France. Nothing about living or working there, returning to Morocco, or family. Texts are in elkhalfi-law/src/lawyer.js.
- Home page order (25 Dec 2026): hero, practice areas, lawyer, posts, questions, contact. No icons or emoji on the site.
