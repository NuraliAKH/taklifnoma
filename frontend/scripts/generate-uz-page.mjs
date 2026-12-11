// Postbuild: dist/uz/index.html — the SPA shell with Uzbek meta, so crawlers that
// don't run JS (Yandex, messengers) still see an Uzbek page at /uz.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const site = (process.env.SITE_URL || 'https://web-taklifnoma.uz').replace(/\/$/, '');
const url = `${site}/uz`;
const title = "Web-Taklifnoma — elektron to'y taklifnomalari va sayt-taklifnomalar";
const description = "To'y, tug'ilgan kun va tadbirlar uchun shaxsiy sayt-taklifnoma yarating: RSVP anketasi, xarita, taymer va musiqa. 5 daqiqada tayyor.";
const keywords = "web taklifnoma, taklifnoma, elektron taklifnoma, to'y taklifnomasi, online taklifnoma, sayt taklifnoma, taklifnoma Toshkent";

const attr = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const replacements = [
  [/<html lang="[^"]*">/, '<html lang="uz">'],
  [/<title>[^<]*<\/title>/, `<title>${title.replace(/&/g, '&amp;')}</title>`],
  [/(<meta name="description" content=")[^"]*/, `$1${attr(description)}`],
  [/(<meta name="keywords" content=")[^"]*/, `$1${attr(keywords)}`],
  [/(<link rel="canonical" href=")[^"]*/, `$1${url}`],
  [/(<meta property="og:url" content=")[^"]*/, `$1${url}`],
  [/(<meta property="og:title" content=")[^"]*/, `$1${attr(title)}`],
  [/(<meta property="og:description" content=")[^"]*/, `$1${attr(description)}`],
  [/(<meta property="og:locale" content=")[^"]*/, '$1uz_UZ'],
  [/(<meta name="twitter:title" content=")[^"]*/, `$1${attr(title)}`],
  [/(<meta name="twitter:description" content=")[^"]*/, `$1${attr(description)}`],
];

let html = await readFile(`${dist}index.html`, 'utf8');
for (const [re, to] of replacements) {
  if (!re.test(html)) throw new Error(`generate-uz-page: pattern not found in index.html: ${re}`);
  html = html.replace(re, to);
}
await mkdir(`${dist}uz`, { recursive: true });
await writeFile(`${dist}uz/index.html`, html, 'utf8');
console.log('Generated dist/uz/index.html');
