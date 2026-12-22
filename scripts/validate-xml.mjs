// Atom RSS ve sitemap dosyalarını gerçek XML parser ile doğrular.
import { readFileSync } from 'node:fs';
import { validateFeedXml, validateSitemapXml } from './xml-utils.mjs';

const languages = ['tr', 'en', 'ru', 'az', 'kk', 'uz', 'ku', 'ar', 'fa', 'ur', 'he'];
const feedFile = (lang) => lang === 'tr' ? 'feed.xml' : `feed-${lang}.xml`;
const errors = [];
let checked = 0;

function check(file, callback) {
  try {
    callback(readFileSync(file, 'utf8'));
    checked++;
    console.log(`OK ${file}`);
  } catch (error) {
    errors.push(`${file}: ${error.message}`);
  }
}

check('sitemap.xml', validateSitemapXml);
for (const lang of languages) {
  const file = feedFile(lang);
  check(file, (xml) => validateFeedXml(xml, lang, file));
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exit(1);
}
console.log(`XML doğrulaması OK: ${checked} dosya (11 Atom feed + sitemap).`);
