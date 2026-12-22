// Sürüm dosyalarının SHA-256 metadata'sını ve isteğe bağlı olarak gerçek baytlarını denetler.
// Varsayılan çalışma tamamen data.json üzerinde offline'dır. Canlı depoyu denetlemek için:
//   node scripts/validate-release-assets.mjs --repo ArenaSag
// Gerçek dosyaları indirip hashlemek için --bytes ekle (büyük indirmeler yapar):
//   node scripts/validate-release-assets.mjs --repo ArenaSag --bytes
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const bytes = args.includes('--bytes');
const repoIndex = args.indexOf('--repo');
const selected = repoIndex >= 0 ? [args[repoIndex + 1]].filter(Boolean) : [];
const data = JSON.parse(readFileSync('data.json', 'utf8'));
const owner = process.env.GH_USER || data.user || 'CehennemGibiyim';
const api = process.env.GH_API || 'https://api.github.com';
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
const headers = { 'User-Agent': 'portfolio-release-hash-check', Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
const errors = [];
const warnings = [];
let checked = 0;

function validHash(value) { return typeof value === 'string' && /^[a-f0-9]{64}$/i.test(value); }
function sha256(buffer) { return createHash('sha256').update(buffer).digest('hex'); }
function safeUrl(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || !['github.com', 'api.github.com'].includes(url.hostname)) throw new Error(`güvenli olmayan adres: ${value}`);
  return url;
}
async function response(url, options = {}) {
  const target = safeUrl(url);
  return fetch(target, { redirect: 'follow', signal: AbortSignal.timeout(120000), ...options });
}
async function liveRelease(name) {
  const r = await fetch(`${api}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/releases/latest`, { headers, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`${name}: GitHub latest release ${r.status}`);
  return r.json();
}
async function checksumManifest(assets) {
  const asset = assets.find((item) => item.name.toLowerCase() === 'sha256sums.txt');
  if (!asset) return null;
  const r = await response(asset.browser_download_url);
  if (!r.ok) throw new Error(`SHA256SUMS.txt indirilemedi (${r.status})`);
  const text = await r.text(), result = new Map();
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*([a-f0-9]{64})\s+\*?(.+?)\s*$/i);
    if (match) result.set(match[2].split('/').pop(), match[1].toLowerCase());
  }
  return result;
}
async function checkAsset(asset, manifest) {
  const name = asset.name || '(adsız)';
  const expected = String(asset.digest || '').replace(/^sha256:/i, '').toLowerCase() || (manifest && manifest.get(name)) || '';
  if (expected && !validHash(expected)) { errors.push(`${name}: geçersiz beklenen SHA-256`); return; }
  if (!expected) { warnings.push(`${name}: SHA-256 metadata'sı veya SHA256SUMS.txt kaydı yok`); return; }
  const fromManifest = manifest && manifest.get(name);
  if (fromManifest && fromManifest !== expected) errors.push(`${name}: API digest ile SHA256SUMS.txt farklı`);
  if (bytes) {
    const r = await response(asset.browser_download_url);
    if (!r.ok) { errors.push(`${name}: dosya indirilemedi (${r.status})`); return; }
    const buffer = Buffer.from(await r.arrayBuffer());
    const actual = sha256(buffer);
    if (actual !== expected) errors.push(`${name}: gerçek hash ${actual}, beklenen ${expected}`);
    if (asset.size && buffer.length !== asset.size) errors.push(`${name}: boyut ${buffer.length}, metadata ${asset.size}`);
  }
  checked++;
  console.log(`OK ${name} ${expected}${fromManifest ? ' (SHA256SUMS.txt eşleşti)' : ''}${bytes ? ' (baytlar doğrulandı)' : ''}`);
}

try {
  const repos = selected.length ? selected : (data.repos || []).map((repo) => repo.name);
  for (const name of repos) {
    const cached = (data.repos || []).find((repo) => repo.name.toLowerCase() === name.toLowerCase());
    let assets;
    if (selected.length) {
      const release = await liveRelease(name);
      assets = release.assets || [];
      const manifest = await checksumManifest(assets);
      for (const asset of assets) await checkAsset(asset, manifest);
    } else {
      assets = (cached && cached.release && cached.release.assets) || [];
      const manifest = new Map();
      for (const asset of assets) if (validHash(asset.sha256)) manifest.set(asset.name, asset.sha256.toLowerCase());
      for (const asset of assets) {
        if (asset.sha256 && !validHash(asset.sha256)) errors.push(`${name}/${asset.name}: geçersiz SHA-256`);
        if (bytes && asset.url) await checkAsset({ ...asset, digest: asset.sha256 ? `sha256:${asset.sha256}` : '', browser_download_url: asset.url }, manifest);
        else if (asset.sha256) { checked++; console.log(`OK ${name}/${asset.name} ${asset.sha256}`); }
      }
    }
  }
} catch (error) {
  errors.push(error.message);
}
for (const warning of warnings) console.warn(`UYARI ${warning}`);
if (errors.length) {
  for (const error of errors) console.error(error);
  process.exit(1);
}
console.log(`Sürüm hash kontrolü OK: ${checked} dosya${bytes ? ', gerçek baytlar doğrulandı' : ', metadata kontrolü'}.`);
