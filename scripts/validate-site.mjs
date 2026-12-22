// Depoya bağımlı servis başlatmadan statik sitenin temel sağlığını kontrol eder.
// Yerel bağlantılar, manifest, JSON-LD ve klasik JavaScript sözdizimi bu betikte denetlenir.
import { existsSync, readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { Script } from 'node:vm';

const root = process.cwd();
const errors = [];
const html = readFileSync('index.html', 'utf8');
const ids = new Set();
const localRefs = [];
const skip = /^(?:https?:|data:|#|mailto:|tel:|javascript:|blob:)/i;

function checkLocal(value, source) {
  if (!value || skip.test(value)) return;
  let path;
  try { path = decodeURIComponent(value.split(/[?#]/, 1)[0]); } catch { errors.push(`${source}: bozuk bağlantı ${value}`); return; }
  if (!path) return;
  const file = resolve(root, path.replace(/^\//, ''));
  if (file !== root && !file.startsWith(root + sep)) {
    errors.push(`${source}: depo dışına çıkan bağlantı ${value}`);
    return;
  }
  localRefs.push({ file, value, source });
  if (!existsSync(file)) errors.push(`${source}: yerel dosya yok: ${value}`);
}

for (const match of html.matchAll(/<([a-z][\w:-]*)\b([^>]*)>/gi)) {
  const attrs = match[2];
  for (const attr of attrs.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) checkLocal(attr[1], match[0].slice(0, 100));
  for (const id of attrs.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)) {
    if (ids.has(id[1])) errors.push(`index.html: mükerrer id "${id[1]}"`);
    ids.add(id[1]);
  }
}
// Statik sayfa içi bağlantıların hedefleri de bulunmalı.
for (const match of html.matchAll(/<a\b[^>]*\bhref\s*=\s*["']#([^"']+)["'][^>]*>/gi)) {
  if (!ids.has(match[1])) errors.push(`index.html: hedef bulunamadı #${match[1]}`);
}

// JSON-LD ayrı bir veri bloğudur; JavaScript olarak derlenmemeli, JSON olarak doğrulanmalı.
let scriptNumber = 0;
for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  scriptNumber++;
  const attrs = match[1], body = match[2];
  if (/application\/ld\+json/i.test(attrs)) {
    try { JSON.parse(body); } catch (error) { errors.push(`index.html JSON-LD ${scriptNumber}: ${error.message}`); }
    continue;
  }
  if (/application\/(?:json|xml)|text\/template/i.test(attrs)) continue;
  try { new Script(body, { filename: `index.html script ${scriptNumber}` }); }
  catch (error) { errors.push(`index.html JavaScript ${scriptNumber}: ${error.message}`); }
}

for (const file of ['sw.js', ...['manifest.webmanifest']]) {
  if (!existsSync(file)) { errors.push(`${file}: eksik`); continue; }
  if (file.endsWith('.js')) {
    try { new Script(readFileSync(file, 'utf8'), { filename: file }); }
    catch (error) { errors.push(`${file}: ${error.message}`); }
  }
}
if (existsSync('manifest.webmanifest')) {
  try {
    const manifest = JSON.parse(readFileSync('manifest.webmanifest', 'utf8'));
    for (const icon of manifest.icons || []) {
      if (icon.src && !/^(?:https?:|data:)/i.test(icon.src)) checkLocal(icon.src, `manifest.webmanifest ${icon.src}`);
    }
  } catch (error) { errors.push(`manifest.webmanifest: ${error.message}`); }
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exit(1);
}
console.log(`Site smoke testi OK: ${localRefs.length} yerel bağlantı, ${ids.size} benzersiz id, ${scriptNumber} script bloğu.`);
