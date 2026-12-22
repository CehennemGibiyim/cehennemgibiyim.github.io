// Gerçek Chromium ile deterministik tarayıcı ve erişilebilirlik kontrolleri.
// CI: npm ci && npx playwright install --with-deps chromium && npm run test:browser
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import AxeBuilderImport from '@axe-core/playwright';

const AxeBuilder = AxeBuilderImport.default || AxeBuilderImport;
const root = process.cwd();
const data = JSON.parse(await readFile('data.json', 'utf8'));
const languages = ['tr', 'en', 'ru', 'az', 'kk', 'uz', 'ku', 'ar', 'fa', 'ur', 'he'];
const feedFile = (lang) => lang === 'tr' ? 'feed.xml' : `feed-${lang}.xml`;
const mime = {
  '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json', '.ico': 'image/x-icon'
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') pathname = '/index.html';
    if (pathname.startsWith('/.git') || pathname.startsWith('/node_modules')) throw new Error('forbidden');
    const file = resolve(root, `.${pathname}`);
    if (file !== root && !file.startsWith(root + sep)) throw new Error('forbidden');
    const info = await stat(file);
    if (!info.isFile()) throw new Error('not a file');
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});
await new Promise((resolveListen, reject) => {
  server.once('error', reject);
  server.listen(0, '0.0.0.0', resolveListen);
});
const base = `http://127.0.0.1:${server.address().port}/`;
const baseOrigin = new URL(base).origin;
const repos = data.repos.map((repo) => ({
  name: repo.name, html_url: repo.url, description: repo.description || '', language: repo.language || '',
  fork: false, archived: false, pushed_at: repo.pushed_at, updated_at: repo.pushed_at,
  has_pages: !!repo.site, homepage: repo.site || '', stargazers_count: repo.stars || 0,
  topics: repo.topics || [], created_at: repo.created_at
}));
const byName = new Map(data.repos.map((repo) => [repo.name, repo]));
const expectedProjects = data.repos.length;
const json = (value) => ({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(value) });

function releaseFixture(repo) {
  if (!repo.release) return [];
  const release = repo.release;
  return [{
    tag_name: release.tag, name: release.name, html_url: release.url, prerelease: release.pre,
    published_at: release.date, body: release.notes || '', draft: false,
    assets: (release.assets || []).map((asset) => ({
      name: asset.name, browser_download_url: asset.url, size: asset.size,
      download_count: asset.downloads || 0, digest: asset.sha256 ? `sha256:${asset.sha256}` : ''
    }))
  }];
}

async function mockApi(route) {
  const url = new URL(route.request().url());
  const path = url.pathname;
  if (/^\/users\/[^/]+\/repos$/.test(path)) return route.fulfill(json(repos));
  if (/^\/users\/[^/]+\/events\/public$/.test(path)) return route.fulfill(json([]));
  const match = path.match(/^\/repos\/[^/]+\/([^/]+)\/(languages|releases)$/);
  if (match) {
    const repo = byName.get(decodeURIComponent(match[1]));
    if (!repo) return route.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
    if (match[2] === 'languages') return route.fulfill(json(repo.langs || {}));
    return route.fulfill(json(releaseFixture(repo)));
  }
  return route.fulfill(json([]));
}

async function preparePage(context, lang = 'tr') {
  const page = await context.newPage();
  await page.addInitScript((selected) => {
    try {
      if (!localStorage.getItem('lang')) localStorage.setItem('lang', selected);
    } catch { /* storage kapalı olabilir */ }
  }, lang);
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === baseOrigin) return route.continue();
    if (url.hostname === 'api.github.com') return mockApi(route);
    // Font, site önizlemesi ve üçüncü taraf istekleri test ağını etkilemesin.
    return route.abort();
  });
  return page;
}

async function waitForProjects(page) {
  await page.waitForFunction((expected) => document.querySelectorAll('#works .work').length === expected, expectedProjects, { timeout: 20000 });
}

async function selectLanguage(page, lang) {
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 20000 }),
    page.selectOption('#langSel', lang)
  ]);
  await page.waitForFunction(({ expected, lang }) => document.documentElement.lang === lang && document.querySelectorAll('#works .work').length === expected, { expected: expectedProjects, lang }, { timeout: 20000 });
}

async function axeCheck(page, label) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  if (!results.violations.length) {
    console.log(`AXE OK ${label}`);
    return;
  }
  for (const violation of results.violations) {
    console.error(`AXE ${violation.id} (${violation.impact}): ${violation.help}`);
    for (const node of violation.nodes.slice(0, 4)) console.error(`  ${node.target.join(' ')}`);
  }
  throw new Error(`${label}: ${results.violations.length} erişilebilirlik ihlali`);
}

let browser;
try {
  const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH || undefined;
  browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  const page = await preparePage(context);
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await waitForProjects(page);

  const names = await page.locator('#works .work .ptitle').allTextContents();
  assert.equal(names.length, expectedProjects);
  for (const hidden of (data.hide || [])) assert(!names.some((name) => name.toLowerCase() === hidden.toLowerCase()), `gizli proje görünüyor: ${hidden}`);
  for (const lang of languages) {
    const link = page.locator(`link[rel="alternate"][type="application/atom+xml"][hreflang="${lang}"]`);
    assert.equal(await link.getAttribute('href'), feedFile(lang), `${lang} statik RSS bağlantısı`);
  }
  assert.equal(await page.locator('link[hreflang="x-default"]').getAttribute('href'), 'feed.xml');
  console.log(`OK ${expectedProjects} proje, gizli liste ve 11 statik RSS bağlantısı`);

  await page.fill('#q', 'HisseBildirimSistemi');
  await page.waitForFunction(() => document.querySelectorAll('#works .work:not(.hide)').length === 1);
  assert.match(await page.locator('#works .work:not(.hide)').innerText(), /HisseBildirimSistemi/);
  await page.fill('#q', '');
  await page.waitForFunction((expected) => document.querySelectorAll('#works .work:not(.hide)').length === expected, expectedProjects);
  console.log('OK proje araması');

  await page.locator('#cmdBtn').focus();
  await page.keyboard.press('Control+k');
  assert.equal(await page.locator('#cmd').evaluate((element) => element.open), true);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'cmdInput');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#cmd').evaluate((dialog) => dialog.contains(document.activeElement)), true, 'dialog odak tuzağı');
  await page.locator('#cmdInput').focus();
  await page.keyboard.press('ArrowDown');
  assert.equal(await page.locator('#cmdList li.sel').count(), 1);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#cmd').evaluate((element) => element.open), false);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'cmdBtn');
  console.log('OK klavye kısayolu, ok tuşu, odak tuzağı ve ESC');

  await page.click('#cmdBtn');
  assert.equal(await page.locator('#cmd').evaluate((element) => element.open), true);
  await page.fill('#cmdInput', 'HisseBildirimSistemi');
  assert((await page.locator('#cmdList li').count()) > 0);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#cmd').evaluate((element) => element.open), false);
  console.log('OK hızlı arama ve ESC');

  await page.locator('#works .work .ptitle').first().click();
  await page.waitForFunction(() => !document.querySelector('#pv').hidden);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#pv').hidden);
  console.log('OK proje önizlemesi ve ESC');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.click('#burger');
  assert.equal(await page.locator('#burger').getAttribute('aria-expanded'), 'true');
  assert.equal(await page.locator('#menu').evaluate((element) => element.classList.contains('open')), true);
  await axeCheck(page, 'mobil menü açık');
  await page.click('#menu a[href="#portfolio"]');
  assert.equal(await page.locator('#burger').getAttribute('aria-expanded'), 'false');
  assert.equal(await page.locator('#menu').evaluate((element) => element.classList.contains('open')), false);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(overflow <= 1, `mobil yatay taşma: ${overflow}px`);
  console.log('OK mobil menü ve yatay taşma');

  await page.setViewportSize({ width: 1280, height: 900 });
  await axeCheck(page, 'masaüstü');

  const rtlLanguages = new Set(['ar', 'fa', 'ur', 'he']);
  for (const lang of languages) {
    await selectLanguage(page, lang);
    const feed = feedFile(lang);
    assert.equal(await page.locator('#rssLink').getAttribute('href'), feed);
    assert.equal(await page.locator(`link[hreflang="${lang}"]`).getAttribute('href'), feed);
    assert.equal(await page.evaluate(() => document.documentElement.dir || 'ltr'), rtlLanguages.has(lang) ? 'rtl' : 'ltr');
  }
  console.log('OK 11 dilde değişim, RTL ve dil bazlı RSS');

  assert.deepEqual(pageErrors, [], `sayfa JavaScript hataları: ${pageErrors.join(' | ')}`);
  await context.close();
  console.log('Tarayıcı smoke testi OK.');
} finally {
  if (browser) await browser.close();
  await new Promise((resolveClose) => server.close(resolveClose));
}
