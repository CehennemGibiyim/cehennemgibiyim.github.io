// Ayrı PWA/offline testi: mevcut smoke testinde serviceWorkers: 'block' kullanılır.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startStaticServer } from './qa-server.mjs';
import { createGithubFixture, mockPlaywrightGithub } from './github-fixture.mjs';

const data = JSON.parse(await readFile('data.json', 'utf8'));
const site = await startStaticServer();
const fixture = createGithubFixture(data);
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {})
  });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow', acceptDownloads: true });
  const page = await context.newPage();
  await page.route('**/*', (route) => mockPlaywrightGithub(route, fixture, site.origin));
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(site.base, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction((expected) => document.querySelectorAll('#works .work').length === expected, data.repos.length, { timeout: 20000 });

  const manifest = await page.evaluate(async () => (await fetch('manifest.webmanifest')).json());
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.icons.length, 2);
  assert.deepEqual(manifest.icons.map((icon) => icon.sizes).sort(), ['192x192', '512x512']);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Page.enable');
  const appManifest = await cdp.send('Page.getAppManifest');
  assert.deepEqual(appManifest.errors, [], `manifest installability hataları: ${JSON.stringify(appManifest.errors)}`);
  for (const icon of manifest.icons) {
    const response = await page.request.get(new URL(icon.src, site.base).href);
    assert.equal(response.status(), 200, `manifest ikonu: ${icon.src}`);
  }

  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 20000 });
  const installability = await cdp.send('Page.getInstallabilityErrors');
  assert.deepEqual(installability.installabilityErrors, [], `ana ekrana ekleme hataları: ${JSON.stringify(installability.installabilityErrors)}`);
  const cacheKeys = await page.evaluate(async () => {
    const cache = await caches.open('portfolio-v5');
    return (await cache.keys()).map((request) => new URL(request.url).pathname);
  });
  for (const path of ['/', '/index.html', '/data.json', '/stats.json', '/manifest.webmanifest', '/assets/icon-64.png', '/assets/portrait.jpg', '/assets/apple-touch-icon.jpg']) {
    assert(cacheKeys.includes(path), `offline cache eksik: ${path}`);
  }

  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 20000 });
  await page.waitForFunction((expected) => document.querySelectorAll('#works .work').length === expected, data.repos.length, { timeout: 20000 });
  assert.equal(await page.locator('html').getAttribute('lang'), 'tr');
  assert.equal(await page.locator('#works .work').count(), data.repos.length);
  assert.deepEqual(errors, [], `PWA sayfa hataları: ${errors.join(' | ')}`);
  const offlineDownloadPromise = page.waitForEvent('download');
  await page.click('#vcardBtn');
  const offlineDownload = await offlineDownloadPromise;
  const offlineVcard = await readFile(await offlineDownload.path(), 'utf8');
  const expectedPhoto = (await readFile('assets/apple-touch-icon.jpg')).toString('base64');
  assert(offlineVcard.replace(/\r\n /g, '').includes(`PHOTO;ENCODING=b;TYPE=JPEG:${expectedPhoto}`), 'offline vCard fotoğrafı precache asset’ten korunmalı');
  console.log('OK offline fotoğraflı vCard indirme');
  await context.setOffline(false);
  await context.close();
  console.log(`OK PWA manifest, installability, service worker, cache ve offline reload (${data.repos.length} proje)`);
} finally {
  if (browser) await browser.close();
  await site.close();
}
