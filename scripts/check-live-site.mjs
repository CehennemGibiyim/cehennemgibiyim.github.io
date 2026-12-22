// Yayınlanan sitenin erişilebilirliğini ve temel içerik bütünlüğünü kontrol eder.
// Yerel test için: SITE_URL=http://127.0.0.1:8080/ node scripts/check-live-site.mjs
// Actions'ta CHECK_RETRIES=3 ve CHECK_RETRY_DELAY_MS=15000 ile Pages yayını sırasında retry yapılır.
import { setTimeout as sleep } from 'node:timers/promises';

const languages = ['tr', 'en', 'ru', 'az', 'kk', 'uz', 'ku', 'ar', 'fa', 'ur', 'he'];
const feedFile = (lang) => lang === 'tr' ? 'feed.xml' : `feed-${lang}.xml`;
const input = process.env.SITE_URL || 'https://cehennemgibiyim.github.io/';
const base = new URL(input.endsWith('/') ? input : `${input}/`);
const retries = Math.max(1, Number.parseInt(process.env.CHECK_RETRIES || '1', 10) || 1);
const retryDelay = Math.max(0, Number.parseInt(process.env.CHECK_RETRY_DELAY_MS || '0', 10) || 0);
const errors = [];
let checked = 0;

async function check(path, validate) {
  const url = new URL(path, base);
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(20000),
      headers: { 'User-Agent': 'portfolio-uptime-check', Accept: '*/*' }
    });
    const text = await response.text();
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    validate(text, response);
    checked++;
    console.log(`OK ${url}`);
  } catch (error) {
    errors.push(`${url}: ${error.message}`);
  }
  // GitHub Pages'e aşırı istek göndermemek için kısa bir aralık bırak.
  await sleep(100);
}

async function runChecks() {
  await check('', (html) => {
    if (!html.includes('id="works"')) throw new Error('proje kartı alanı bulunamadı');
    if (!html.includes('hreflang="x-default"')) throw new Error('statik x-default RSS bağlantısı bulunamadı');
  });
  await check('data.json', (text) => {
    const data = JSON.parse(text);
    if (!Array.isArray(data.repos) || !data.repos.length) throw new Error('data.json repos listesi boş');
    const hidden = new Set((data.hide || []).map((name) => String(name).toLowerCase()));
    for (const repo of data.repos) {
      if (hidden.has(repo.name.toLowerCase())) throw new Error(`gizli depo yayınlanmış: ${repo.name}`);
    }
  });
  await check('sitemap.xml', (xml) => {
    if (!xml.includes('<urlset') || !xml.includes('<lastmod>')) throw new Error('sitemap yapısı eksik');
  });
  for (const lang of languages) {
    const file = feedFile(lang);
    await check(file, (xml) => {
      if (!xml.includes('<feed') || !xml.includes(`xml:lang="${lang}"`)) throw new Error(`${file}: Atom/dil işaretleri eksik`);
      const self = xml.match(/<link\b[^>]*\brel="self"[^>]*>/);
      if (!self || !self[0].includes(file)) throw new Error(`${file}: self bağlantısı bulunamadı`);
    });
  }
}

let succeeded = false;
for (let attempt = 1; attempt <= retries; attempt++) {
  errors.length = 0;
  checked = 0;
  if (retries > 1) console.log(`Kontrol denemesi ${attempt}/${retries}`);
  await runChecks();
  if (!errors.length) {
    succeeded = true;
    console.log(`Site kontrolü OK: ${checked} adres (${base.href}).${retries > 1 ? ` Deneme ${attempt}/${retries}.` : ''}`);
    break;
  }
  if (retries > 1) console.error(`Deneme ${attempt}/${retries} başarısız: ${errors.length} hata.`);
  if (attempt < retries && retryDelay > 0) await sleep(retryDelay * (2 ** (attempt - 1)));
}

if (!succeeded) {
  for (const error of errors) console.error(error);
  process.exit(1);
}
