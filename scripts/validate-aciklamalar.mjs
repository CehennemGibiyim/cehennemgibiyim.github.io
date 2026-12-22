// Açıklama kaynakları, çeviriler ve üretilen site dosyaları arasındaki tutarlılığı kontrol eder.
// Actions ve yerel kontrollerde aynı XML parser ve kuralları kullanılır.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { anahtar, dogrula } from './aciklama.mjs';
import { parseFeedXml, parseSitemapXml, xmlText } from './xml-utils.mjs';

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const kaynak = readJson('aciklama-kaynak.json');
const aciklamalar = readJson('aciklamalar.json');
const config = readJson('config.json');
const data = existsSync('data.json') ? readJson('data.json') : null;
const glossary = existsSync('aciklama-glossary.json') ? readJson('aciklama-glossary.json') : { rules: [] };
const errors = [];
const kayitlar = aciklamalar.repos || {};
const diller = ['tr', 'en', 'ru', 'az', 'kk', 'uz', 'ku', 'ar', 'fa', 'ur', 'he'];
const feedFile = (lang) => lang === 'tr' ? 'feed.xml' : `feed-${lang}.xml`;

for (const [name, metin] of Object.entries(kaynak)) {
  const kayit = kayitlar[name];
  if (!kayit) {
    errors.push(`${name}: aciklamalar.json kaydı eksik`);
    continue;
  }
  if (!kayit.d || kayit.d.tr !== metin) errors.push(`${name}: Türkçe açıklama kaynak metinle aynı değil`);
  if (anahtar({ kaynak: metin }) !== kayit.k) errors.push(`${name}: kaynak anahtarı uyumsuz`);
  if (!dogrula(kayit.d)) errors.push(`${name}: 11 dilde eksik metin, yanlış alfabe veya geçersiz uzunluk`);
}

// Metadata tabanlı yeni depolar için kaynak metin zorunlu değildir; var olan çevirileri yine doğrula.
for (const [name, kayit] of Object.entries(kayitlar)) {
  if (kaynak[name]) continue;
  if (kayit.d && !dogrula(kayit.d)) errors.push(`${name}: metadata tabanlı çeviri geçersiz`);
}

// Projeye özel terminoloji kuralları; genel dil kuralları meşru tıbbi/teknik kullanımları engellemez.
for (const rule of glossary.rules || []) {
  const repos = Array.isArray(rule.repos) ? rule.repos : [];
  if (!repos.length) {
    errors.push('aciklama-glossary.json: en az bir repo içeren kural gerekli');
    continue;
  }
  for (const name of repos) {
    const record = kayitlar[name];
    if (!record || !record.d) {
      errors.push(`${name}: glossary kuralı için çeviri kaydı eksik`);
      continue;
    }
    for (const [lang, terms] of Object.entries(rule.languages || {})) {
      const text = String(record.d[lang] || '').toLowerCase();
      if (!text) {
        errors.push(`${name}/${lang}: glossary kuralı için metin eksik`);
        continue;
      }
      for (const required of terms.required || []) {
        if (!text.includes(required.toLowerCase())) errors.push(`${name}/${lang}: glossary terimi eksik: ${required}`);
      }
      for (const forbidden of terms.forbidden || []) {
        if (text.includes(forbidden.toLowerCase())) errors.push(`${name}/${lang}: yasaklanan terminoloji: ${forbidden}`);
      }
    }
  }
}

if (data) {
  const repos = Array.isArray(data.repos) ? data.repos : [];
  const isimler = new Set();
  const gizli = new Set((data.hide || []).map((name) => String(name).toLowerCase()));
  const site = `https://${String(data.user || 'CehennemGibiyim').toLowerCase()}.github.io/`;
  for (const repo of repos) {
    const key = repo.name.toLowerCase();
    if (isimler.has(key)) errors.push(`${repo.name}: data.json içinde mükerrer kayıt`);
    isimler.add(key);
    if (gizli.has(key)) errors.push(`${repo.name}: gizli depo data.json içinde görünüyor`);
    const kayit = kayitlar[repo.name];
    if (kayit && kayit.d && JSON.stringify(repo.i18n) !== JSON.stringify(kayit.d)) {
      errors.push(`${repo.name}: data.json i18n, aciklamalar.json ile aynı değil`);
    }
    const assetHashes = new Set();
    for (const asset of (repo.release && repo.release.assets) || []) {
      if (asset.sha256 && !/^[a-f0-9]{64}$/i.test(asset.sha256)) errors.push(`${repo.name}/${asset.name}: geçersiz SHA-256`);
      if (asset.sha256) {
        const hash = asset.sha256.toLowerCase();
        if (assetHashes.has(hash)) errors.push(`${repo.name}/${asset.name}: aynı SHA-256 başka dosyada da var`);
        assetHashes.add(hash);
      }
    }
  }
  if (JSON.stringify(data.hide || []) !== JSON.stringify(config.hide || [])) {
    errors.push('data.json hide listesi, config.json ile aynı değil');
  }

  // Her dilin akışı, data.json'daki en yeni 30 etkinlik ile aynı kayıtları ve sırayı taşımalı.
  const expectedIds = [];
  for (const repo of repos) {
    if (repo.release && repo.release.date) expectedIds.push({ id: repo.release.url, date: repo.release.date });
    expectedIds.push({ id: `${repo.url}#guncelleme-${repo.pushed_at}`, date: repo.pushed_at });
  }
  expectedIds.sort((a, b) => new Date(b.date) - new Date(a.date));
  const wantedIds = expectedIds.slice(0, 30).map((entry) => entry.id);
  const expectedFiles = new Set(diller.map(feedFile));
  for (const file of readdirSync('.').filter((name) => name === 'feed.xml' || /^feed-.*\.xml$/.test(name))) {
    if (!expectedFiles.has(file)) errors.push(`${file}: kullanılmayan eski RSS dosyası`);
  }
  for (const lang of diller) {
    const file = feedFile(lang);
    if (!existsSync(file)) {
      errors.push(`${file}: RSS dosyası eksik`);
      continue;
    }
    const xml = readFileSync(file, 'utf8');
    let parsed;
    try {
      parsed = parseFeedXml(xml, lang, file);
    } catch (error) {
      errors.push(error.message.startsWith(file) ? error.message : `${file}: ${error.message}`);
      continue;
    }
    const self = parsed.links.find((link) => link['@_rel'] === 'self');
    if (xmlText(self?.['@_href']) !== `${site}${file}`) errors.push(`${file}: self bağlantısı yanlış`);
    const actualIds = parsed.entries.map((entry) => xmlText(entry.id));
    if (JSON.stringify(actualIds) !== JSON.stringify(wantedIds)) errors.push(`${file}: proje etkinlikleri data.json ile aynı değil`);
  }

  const sitemapFile = 'sitemap.xml';
  if (!existsSync(sitemapFile)) {
    errors.push('sitemap.xml eksik');
  } else {
    const sitemap = readFileSync(sitemapFile, 'utf8');
    const latest = repos.reduce((value, repo) => !value || repo.pushed_at > value ? repo.pushed_at : value, '');
    const expectedDate = (latest || new Date().toISOString()).slice(0, 10);
    let parsed;
    try {
      parsed = parseSitemapXml(sitemap);
    } catch (error) {
      errors.push(error.message);
    }
    if (parsed) {
      const home = parsed.urls.find((entry) => xmlText(entry.loc) === site);
      if (!home) errors.push('sitemap.xml: site adresi yanlış');
      else if (xmlText(home.lastmod) !== expectedDate) errors.push(`sitemap.xml: lastmod ${expectedDate} olmalı`);
    }
  }

  // GitHub gelmeden gösterilen sabit projelere ve KNOWN sözlüğündeki eski kayıtlara dikkat.
  if (existsSync('index.html')) {
    const html = readFileSync('index.html', 'utf8');
    const sabit = new Set();
    for (const match of html.matchAll(/knownItem\(['"]([^'"]+)['"]\)/g)) sabit.add(match[1].toLowerCase());
    const meter = html.match(/setMeterProjects\(\[([\s\S]*?)\]\);/);
    if (meter) for (const match of meter[1].matchAll(/\{\s*n:\s*['"]([^'"]+)['"]\s*\}/g)) sabit.add(match[1].toLowerCase());
    const known = html.match(/var KNOWN = \{([\s\S]*?)\n  \};/);
    if (known) for (const match of known[1].matchAll(/^\s*'([^']+)':\s*\{/gm)) sabit.add(match[1].toLowerCase());
    for (const name of sabit) if (!isimler.has(name)) errors.push(`index.html: listede olmayan sabit proje "${name}"`);
  }
}

// RSS keşfi JavaScript'e bağlı kalmasın: HTML'deki her dil ve x-default bağlantısını denetle.
if (existsSync('index.html')) {
  const html = readFileSync('index.html', 'utf8');
  const attr = (tag, name) => {
    const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']+)["']`, 'i'));
    return match && match[1];
  };
  const byLang = new Map();
  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = match[0];
    if (attr(tag, 'rel') !== 'alternate' || attr(tag, 'type') !== 'application/atom+xml') continue;
    const lang = attr(tag, 'hreflang');
    if (!lang) continue;
    if (byLang.has(lang)) errors.push(`index.html: ${lang} için mükerrer RSS alternate bağlantısı`);
    byLang.set(lang, attr(tag, 'href'));
  }
  for (const lang of [...diller, 'x-default']) {
    const expected = lang === 'x-default' ? 'feed.xml' : feedFile(lang);
    if (byLang.get(lang) !== expected) errors.push(`index.html: ${lang} RSS alternate bağlantısı ${expected} olmalı`);
  }
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exit(1);
}
console.log(`Açıklama ve site doğrulaması OK: ${Object.keys(kaynak).length} kaynak, ${Object.keys(kayitlar).length} kayıt${data ? `, ${data.repos.length} data.json reposu, 11 RSS ve sitemap` : ''}.`);
