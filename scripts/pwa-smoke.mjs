// Ayrı PWA/offline testi: mevcut smoke testinde serviceWorkers: 'block' kullanılır.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { startStaticServer } from './qa-server.mjs';
import { createGithubFixture, mockPlaywrightGithub } from './github-fixture.mjs';
import { decodeQRDataURL } from './qr-test-utils.mjs';

const data = JSON.parse(await readFile('data.json', 'utf8'));
const site = await startStaticServer();
const fixture = createGithubFixture(data);
const tiktokRepo = data.repos.find((repo) => repo.name === 'TikTok');
assert(tiktokRepo, 'offline QR testi için TikTok verisi gerekli');
const tiktokAssets = [...((tiktokRepo.release && tiktokRepo.release.assets) || []), ...(tiktokRepo.files || [])];
const androidAsset = tiktokAssets.find((asset) => asset.os === 'android' || /\.(apk|aab)$/i.test(asset.name || ''));
const expectedOfflineQR = androidAsset ? androidAsset.url : `${site.base}#TikTok`;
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
    const cache = await caches.open('portfolio-v6');
    return (await cache.keys()).map((request) => new URL(request.url).pathname);
  });
  for (const path of ['/', '/index.html', '/data.json', '/stats.json', '/manifest.webmanifest', '/assets/icon-64.png', '/assets/portrait.jpg', '/assets/apple-touch-icon.jpg', '/assets/qrcode.js', '/assets/app.js']) {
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

  // QR kütüphanesi de precache edildiği için çevrimdışıyken lokal olarak üretilebilmeli.
  await page.locator('#works .ptitle').filter({ hasText: /^TikTok$/ }).click();
  await page.waitForFunction(() => !document.querySelector('#pv').hidden && document.querySelector('#pvTitle').textContent === 'TikTok');
  const offlineQRButton = page.locator('#pvDl button[aria-controls^="pv-qr-"]');
  const offlineQRImage = page.locator('#pvDl img.pv-qr');
  await offlineQRButton.waitFor({ state: 'visible' });
  await offlineQRButton.click();
  await offlineQRImage.waitFor({ state: 'visible' });
  const offlineQRDataURL = await offlineQRImage.getAttribute('src');
  assert.equal(decodeQRDataURL(offlineQRDataURL), expectedOfflineQR, 'offline QR APK/deep-link payload’ı korunmalı');
  assert.equal(await offlineQRButton.getAttribute('aria-expanded'), 'true');
  assert.equal(await offlineQRImage.getAttribute('alt'), 'QR kod');
  const offlineQRDownloadLink = page.locator('#pvDl a.pv-qr-download');
  await offlineQRDownloadLink.waitFor({ state: 'visible' });
  const offlineQRDownloadPromise = page.waitForEvent('download');
  await offlineQRDownloadLink.click();
  const offlineQRDownload = await offlineQRDownloadPromise;
  assert.equal(offlineQRDownload.suggestedFilename(), 'qr-code.png');
  const offlineQRDownloadPath = await offlineQRDownload.path();
  assert(offlineQRDownloadPath, 'offline indirilen QR dosyası okunabilmeli');
  const offlineQRBytes = await readFile(offlineQRDownloadPath);
  assert(offlineQRBytes.equals(Buffer.from(offlineQRDataURL.split(',')[1], 'base64')), 'offline indirilen dosya canvas PNG baytlarıyla eşleşmeli');
  console.log('OK offline precache kütüphaneden lokal QR üretimi ve PNG indirme');
  await context.setOffline(false);
  await context.close();
  console.log(`OK PWA manifest, installability, service worker, cache ve offline reload (${data.repos.length} proje)`);
} finally {
  if (browser) await browser.close();
  await site.close();
}
