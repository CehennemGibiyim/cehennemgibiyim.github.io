//   node scripts/validate-release-assets.mjs --repo ArenaSag --bytes
// Allowlist metadata/hash kontrolü (büyük asset indirmez):
//   node scripts/validate-release-assets.mjs --allowlist release-assets.allowlist.json
// Yalnızca download:true olan allowlist depolarında gerçek bayt kontrolü:
//   node scripts/validate-release-assets.mjs --allowlist release-assets.allowlist.json --bytes
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const DEFAULT_MAX_ASSET_BYTES = 128 * 1024 * 1024;
const DEFAULT_MAX_TOTAL_BYTES = 256 * 1024 * 1024;
const MAX_MANIFEST_BYTES = 1024 * 1024;
const args = process.argv.slice(2);
const bytes = args.includes('--bytes');
const repoIndex = args.indexOf('--repo');
const allowlistIndex = args.indexOf('--allowlist');
const allowlist = allowlistIndex >= 0 ? JSON.parse(readFileSync(args[allowlistIndex + 1], 'utf8')) : null;
const rules = {};
if (allowlist) {
  const repos = allowlist.repos;
  if (!repos || typeof repos !== 'object' || Array.isArray(repos) || !Object.keys(repos).length
    || !Number.isFinite(allowlist.maxTotalBytes) || allowlist.maxTotalBytes <= 0) {
    throw new Error('geçersiz allowlist: repos ve pozitif maxTotalBytes gerekli');
  }
  for (const [name, rule] of Object.entries(repos)) {
    const normalized = typeof rule === 'number' ? { maxAssetBytes: rule, download: true } : rule;
    if (!normalized || !Number.isFinite(normalized.maxAssetBytes) || normalized.maxAssetBytes <= 0
      || (normalized.download !== undefined && typeof normalized.download !== 'boolean')) {
      throw new Error(`geçersiz allowlist kuralı: ${name}`);
    }
    rules[name] = { maxAssetBytes: normalized.maxAssetBytes, download: normalized.download !== false };
  }
}
const selected = allowlist ? Object.keys(allowlist.repos) : (repoIndex >= 0 ? [args[repoIndex + 1]].filter(Boolean) : []);
const data = JSON.parse(readFileSync('data.json', 'utf8'));
if (args.includes('--validate-allowlist')) {
  if (!allowlist) throw new Error('--validate-allowlist için --allowlist dosyası gerekli');
  const known = new Set((data.repos || []).map((repo) => repo.name));
  for (const name of selected) if (!known.has(name)) throw new Error(`${name}: allowlist'teki depo data.json'da yok`);
  console.log(`OK release allowlist yapılandırması: ${selected.length} depo`);
  process.exit(0);
}
const owner = process.env.GH_USER || data.user || 'CehennemGibiyim';
const api = process.env.GH_API || 'https://api.github.com';
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
const headers = { 'User-Agent': 'portfolio-release-hash-check', Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
const errors = [];
const warnings = [];
let checked = 0;

function validHash(value) { return typeof value === 'string' && /^[a-f0-9]{64}$/i.test(value); }
function sha256(buffer) { return createHash('sha256').update(buffer).digest('hex'); }
function ruleFor(name) { return rules[name] || { maxAssetBytes: DEFAULT_MAX_ASSET_BYTES, download: true }; }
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
async function downloadBuffer(url, maxBytes) {
  const r = await response(url);
  if (!r.ok) throw new Error(`dosya indirilemedi (${r.status})`);
  const contentLength = Number(r.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    await r.body?.cancel();
    throw new Error(`indirme içerik uzunluğu ${contentLength}, sınır ${maxBytes}`);
  }
  const chunks = [];
  let total = 0;
  if (r.body) {
    for await (const chunk of r.body) {
      total += chunk.byteLength;
      if (total > maxBytes) {
        await r.body.cancel();
        throw new Error(`indirilen bayt ${total}, sınır ${maxBytes}`);
      }
      chunks.push(Buffer.from(chunk));
    }
  } else {
    const buffer = Buffer.from(await r.arrayBuffer());
    if (buffer.length > maxBytes) throw new Error(`indirilen bayt ${buffer.length}, sınır ${maxBytes}`);
    return buffer;
  }
  return Buffer.concat(chunks);
}
async function checksumManifest(assets) {
  const asset = assets.find((item) => item.name.toLowerCase() === 'sha256sums.txt');
  if (!asset) return null;
  if (!Number.isFinite(asset.size) || asset.size > MAX_MANIFEST_BYTES) {
    warnings.push(`${asset.name}: manifest boyutu sınırı aşıldı veya metadata yok; indirilmedi`);
    return null;
  }
  const buffer = await downloadBuffer(asset.browser_download_url, MAX_MANIFEST_BYTES);
  const text = buffer.toString('utf8'), result = new Map();
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*([a-f0-9]{64})\s+\*?(.+?)\s*$/i);
    if (match) result.set(match[2].split('/').pop(), match[1].toLowerCase());
  }
  return result;
}
async function checkAsset(asset, manifest, rule, downloadAsset) {
  const name = asset.name || '(adsız)';
  const expected = String(asset.digest || '').replace(/^sha256:/i, '').toLowerCase() || (manifest && manifest.get(name)) || '';
  if (expected && !validHash(expected)) { errors.push(`${name}: geçersiz beklenen SHA-256`); return; }
  if (!expected) { warnings.push(`${name}: SHA-256 metadata'sı veya SHA256SUMS.txt kaydı yok`); return; }
  const fromManifest = manifest && manifest.get(name);
  if (fromManifest && fromManifest !== expected) errors.push(`${name}: API digest ile SHA256SUMS.txt farklı`);
  if (bytes && downloadAsset) {
    if (!Number.isFinite(asset.size) || asset.size <= 0) { errors.push(`${name}: indirme boyut sınırı için metadata size gerekli`); return; }
    if (asset.size > rule.maxAssetBytes) { errors.push(`${name}: asset boyutu ${asset.size}, sınırı aşar`); return; }
    const buffer = await downloadBuffer(asset.browser_download_url, rule.maxAssetBytes);
    const actual = sha256(buffer);
    if (actual !== expected) errors.push(`${name}: gerçek hash ${actual}, beklenen ${expected}`);
    if (buffer.length !== asset.size) errors.push(`${name}: boyut ${buffer.length}, metadata ${asset.size}`);
  }
  checked++;
  const mode = bytes && downloadAsset ? 'baytlar doğrulandı' : 'metadata kontrolü';
  console.log(`OK ${name} ${expected}${fromManifest ? ' (SHA256SUMS.txt eşleşti)' : ''} (${mode})`);
}

try {
  const repos = selected.length ? selected : (data.repos || []).map((repo) => repo.name);
  const releases = [];
  for (const name of repos) {
    const cached = (data.repos || []).find((repo) => repo.name.toLowerCase() === name.toLowerCase());
    if (selected.length) {
      const release = await liveRelease(name);
      releases.push({ name, assets: release.assets || [] });
    } else {
      releases.push({ name, assets: (cached && cached.release && cached.release.assets) || [] });
    }
  }

  // Metadata ve bütçe, herhangi bir asset veya manifest indirilmeden önce denetlenir.
  const maxTotalBytes = allowlist ? allowlist.maxTotalBytes : DEFAULT_MAX_TOTAL_BYTES;
  let totalBytes = 0;
  for (const { name, assets } of releases) {
    const rule = ruleFor(name);
    for (const asset of assets) {
      if (!Number.isFinite(asset.size) || asset.size < 0) errors.push(`${name}/${asset.name}: geçersiz metadata boyutu`);
      else if (bytes && rule.download) {
        if (asset.size <= 0) errors.push(`${name}/${asset.name}: indirme için pozitif metadata boyutu gerekli`);
        else {
          totalBytes += asset.size;
          if (asset.size > rule.maxAssetBytes) errors.push(`${name}/${asset.name}: boyut ${asset.size} bayt; limit ${rule.maxAssetBytes} bayt`);
        }
      }
    }
  }
  if (bytes && totalBytes > maxTotalBytes) errors.push(`toplam indirme boyutu ${totalBytes} bayt; limit ${maxTotalBytes} bayt`);
  if (errors.length) throw new Error(errors.join('\n'));

  for (const { name, assets } of releases) {
    const rule = ruleFor(name);
    const manifest = selected.length ? await checksumManifest(assets) : new Map();
    if (!selected.length) {
      for (const asset of assets) if (validHash(asset.sha256)) manifest.set(asset.name, asset.sha256.toLowerCase());
    }
    for (const asset of assets) {
      if (!selected.length && asset.sha256 && !validHash(asset.sha256)) errors.push(`${name}/${asset.name}: geçersiz SHA-256`);
      const liveAsset = selected.length ? asset : { ...asset, digest: asset.sha256 ? `sha256:${asset.sha256}` : '', browser_download_url: asset.url };
      await checkAsset(liveAsset, manifest, rule, rule.download);
    }
  }
} catch (error) {
  if (!errors.length || !errors.some((item) => error.message.includes(item))) errors.push(error.message);
}
for (const warning of warnings) console.warn(`UYARI ${warning}`);
if (errors.length) {
  for (const error of errors) console.error(error);
  process.exit(1);
}
const mode = bytes ? 'bayt/mod metadata kontrolü' : (selected.length ? 'canlı metadata kontrolü' : 'yerel metadata kontrolü');
console.log(`Sürüm hash kontrolü OK: ${checked} dosya (${mode}).`);
