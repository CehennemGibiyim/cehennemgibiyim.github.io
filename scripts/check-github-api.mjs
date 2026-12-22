// Gerçek GitHub API'sinin read-only smoke testi. data.json ile karşılaştırır;
// yazma yapmaz, release veya depo içeriğini değiştirmez.
// Yerel mock için GH_API=http://127.0.0.1:PORT/ kullanılabilir.
import { readFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const data = JSON.parse(readFileSync('data.json', 'utf8'));
const owner = process.env.GH_USER || data.user || 'CehennemGibiyim';
const api = (process.env.GH_API || 'https://api.github.com').replace(/\/+$/, '');
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
const maxAttempts = Math.max(1, Number.parseInt(process.env.API_RETRIES || '4', 10) || 1);
const initialDelay = Math.max(0, Number.parseInt(process.env.API_RETRY_DELAY_MS || '1000', 10) || 0);
const headers = {
  'User-Agent': 'portfolio-github-api-smoke',
  Accept: 'application/vnd.github+json',
  ...(token ? { Authorization: `Bearer ${token}` } : {})
};
const errors = [];
let requestCount = 0;
let stopped = false;

function retryDelay(response, attempt) {
  const retryAfter = Number(response.headers.get('retry-after'));
  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    return Math.min(Math.max(retryAfter * 1000, initialDelay), 60000);
  }
  const reset = Number(response.headers.get('x-ratelimit-reset'));
  if (Number.isFinite(reset) && reset > 0) {
    return Math.min(Math.max(reset * 1000 - Date.now() + 1000, initialDelay), 60000);
  }
  return initialDelay * (2 ** (attempt - 1));
}

async function request(path) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let response;
    try {
      response = await fetch(`${api}${path}`, {
        headers,
        signal: AbortSignal.timeout(30000)
      });
    } catch (error) {
      if (attempt >= maxAttempts) throw new Error(`GET ${path}: ağ hatası (${error.message})`);
      await sleep(initialDelay * (2 ** (attempt - 1)));
      continue;
    }
    requestCount++;
    if (response.ok) return response;

    const body = await response.text();
    const rateLimited = response.status === 429
      || (response.status === 403 && (/rate limit/i.test(body) || response.headers.get('x-ratelimit-remaining') === '0'));
    const retryable = rateLimited || response.status >= 500;
    if (!retryable || attempt >= maxAttempts) {
      const error = new Error(`GET ${path}: HTTP ${response.status}${rateLimited ? ' (GitHub rate limit)' : ''}`);
      error.rateLimited = rateLimited;
      throw error;
    }
    const delay = retryDelay(response, attempt);
    console.warn(`GET ${path}: HTTP ${response.status}; ${delay} ms sonra yeniden deneniyor (${attempt + 1}/${maxAttempts}).`);
    await sleep(delay);
  }
  throw new Error(`GET ${path}: istek tamamlanamadı`);
}

async function getJson(path) {
  const response = await request(path);
  try {
    return await response.json();
  } catch {
    throw new Error(`GET ${path}: geçerli JSON yanıtı değil`);
  }
}

async function check(label, callback) {
  if (stopped) return;
  try {
    await callback();
  } catch (error) {
    errors.push(`${label}: ${error.message}`);
    if (error.rateLimited) stopped = true;
  }
}

async function allRepos() {
  const result = [];
  for (let page = 1; page <= 20; page++) {
    const list = await getJson(`/users/${encodeURIComponent(owner)}/repos?per_page=100&page=${page}`);
    if (!Array.isArray(list)) throw new Error('depo yanıtı liste değil');
    result.push(...list);
    if (list.length < 100) return result;
  }
  throw new Error('depo sayfalama sınırı aşıldı');
}

function sortedObject(value) {
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]]));
}

const visible = Array.isArray(data.repos) ? data.repos : [];
if (!visible.length) errors.push('data.json: görünür proje listesi boş');
let apiRepos = [];
try {
  apiRepos = await allRepos();
} catch (error) {
  errors.push(`GitHub depo listesi: ${error.message}`);
  stopped = true;
}
// Depo listesi alınamazsa her projeyi ayrı ayrı "yok" diye raporlamayız.
if (stopped) {
  for (const error of errors) console.error(error);
  process.exit(1);
}

const hidden = new Set((data.hide || []).map((name) => String(name).toLowerCase()));
const own = apiRepos.filter((repo) => !repo.fork && !repo.archived
  && repo.name.toLowerCase() !== `${owner}.github.io`.toLowerCase()
  && !hidden.has(repo.name.toLowerCase()));
const expectedNames = new Set(visible.map((repo) => repo.name.toLowerCase()));
const actualNames = new Set(own.map((repo) => repo.name.toLowerCase()));
for (const name of expectedNames) {
  if (!actualNames.has(name)) errors.push(`GitHub API: data.json'daki ${name} depolu listede yok`);
}
for (const name of actualNames) {
  if (!expectedNames.has(name)) errors.push(`GitHub API: ${name} data.json'da yok (veri güncellemesi gerekebilir)`);
}

for (const cached of visible) {
  const repo = own.find((item) => item.name.toLowerCase() === cached.name.toLowerCase());
  if (!repo) continue;
  if (!repo.html_url || !repo.default_branch || !repo.pushed_at) {
    errors.push(`${repo.name}: GitHub depo metadata'sı eksik`);
    continue;
  }

  await check(`${repo.name}/languages`, async () => {
    const languages = await getJson(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo.name)}/languages`);
    if (!languages || Array.isArray(languages) || typeof languages !== 'object') {
      throw new Error('languages yanıtı nesne değil');
    }
    if (cached.langs && JSON.stringify(sortedObject(cached.langs)) !== JSON.stringify(sortedObject(languages))) {
      throw new Error('languages, data.json ile farklı (veri güncellemesi gerekebilir)');
    }
    console.log(`OK ${repo.name}/languages (${Object.keys(languages).length} dil)`);
  });

  if (cached.release) {
    await check(`${repo.name}/releases`, async () => {
      const releases = await getJson(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo.name)}/releases?per_page=20`);
      if (!Array.isArray(releases)) throw new Error('releases yanıtı liste değil');
      const latest = releases.filter((release) => !release.draft)
        .sort((a, b) => new Date(b.published_at || b.created_at) - new Date(a.published_at || a.created_at))[0];
      if (!latest) throw new Error('yayın bulunamadı; data.json sürüm kaydı ile çelişiyor');
      if (latest.tag_name !== cached.release.tag) {
        throw new Error(`en son sürüm ${latest.tag_name}, data.json ${cached.release.tag}`);
      }
      if (!Array.isArray(latest.assets) || latest.assets.some((asset) => !asset.browser_download_url)) {
        throw new Error('sürüm asset metadata\'sı eksik');
      }
      console.log(`OK ${repo.name}/releases (${latest.tag_name})`);
    });
  }
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exit(1);
}
console.log(`Gerçek GitHub API smoke testi OK: ${owner}, ${own.length} depo, ${requestCount} istek.`);
