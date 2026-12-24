// Replace every WhatsApp link on the Gionora copy with an email link (info@gionora.com). Owner, Dec 2026.
const fs=require("fs"),path=require("path");
const MAIL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="h-4 w-4" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>';
let n=0;
(function walk(d){for(const f of fs.readdirSync(d)){const p=path.join(d,f);if(fs.statSync(p).isDirectory())walk(p);else if(f.endsWith(".html")){
 let s=fs.readFileSync(p,"utf8");const o=s;
 s=s.replace(/<a([^>]*?)href="https:\/\/wa\.me\/[^"]*"([^>]*)>([\s\S]*?)<\/a>/g,(m,a,b,inner)=>{n++;
  const attrs=(a+b).replace(/\s*target="_blank"/,"").replace(/\s*rel="[^"]*"/,"").replace(/aria-label="[^"]*"/,'aria-label="Email Gionora Holidays"');
  const text=inner.replace(/<svg[\s\S]*?<\/svg>/g,"").replace(/WhatsApp/gi,"Email").trim();
  return `<a${attrs} href="mailto:info@gionora.com">${MAIL}${text||"Email"}</a>`;});
 if(s!==o)fs.writeFileSync(p,s);}}})(path.join(__dirname,"site"));
console.log("links replaced",n);
