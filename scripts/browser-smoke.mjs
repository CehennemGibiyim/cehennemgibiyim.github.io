// Gerçek Chromium ile deterministik tarayıcı ve erişilebilirlik kontrolleri.
// CI: npm ci && npx playwright install --with-deps chromium && npm run test:browser
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import AxeBuilderImport from '@axe-core/playwright';
import { startStaticServer } from './qa-server.mjs';
import { createGithubFixture, mockPlaywrightGithub } from './github-fixture.mjs';
import { decodeQRDataURL } from './qr-test-utils.mjs';

const AxeBuilder = AxeBuilderImport.default || AxeBuilderImport;
const root = process.cwd();
// Browser ve visual testler aynı sabit veri setini kullanır; production veri güncellemeleri CI'ı etkilemez.
const data = JSON.parse(await readFile('scripts/visual-fixture.json', 'utf8'));
const stats = JSON.parse(await readFile('scripts/visual-stats.json', 'utf8'));
const languages = ['tr', 'en', 'ru', 'az', 'kk', 'uz', 'ku', 'ar', 'fa', 'ur', 'he'];
const uxLabels = {
  tr: { language: 'Kod dili', release: 'Sürüm durumu', share: 'Paylaş' },
  en: { language: 'Code language', release: 'Release status', share: 'Share' },
  ru: { language: 'Язык кода', release: 'Состояние релиза', share: 'Поделиться' },
  az: { language: 'Kod dili', release: 'Buraxılış vəziyyəti', share: 'Paylaş' },
  kk: { language: 'Код тілі', release: 'Релиз статусы', share: 'Бөлісу' },
  uz: { language: 'Kod tili', release: 'Reliz holati', share: 'Ulashish' },
  ku: { language: 'Zimanê kodê', release: 'Rewşa weşanê', share: 'Parvekê' },
  ar: { language: 'لغة البرمجة', release: 'حالة الإصدار', share: 'مشاركة' },
  fa: { language: 'زبان برنامه‌نویسی', release: 'وضعیت انتشار', share: 'اشتراک‌گذاری' },
  ur: { language: 'کوڈ کی زبان', release: 'ریلیز کی حالت', share: 'شیئر کریں' },
  he: { language: 'שפת קוד', release: 'מצב גרסה', share: 'שיתוף' }
};
const qrLabels = {
  tr: 'QR kod', en: 'QR code', ru: 'QR-код', az: 'QR kod', kk: 'QR коды', uz: 'QR kod',
  ku: 'Koda QR', ar: 'رمز QR', fa: 'کد QR', ur: 'QR کوڈ', he: 'קוד QR'
};
const qrErrorLabels = {
  tr: 'QR kodu oluşturulamadı', en: 'QR code could not be created', ru: 'Не удалось создать QR-код',
  az: 'QR kodu yaradıla bilmədi', kk: 'QR кодын жасай алмады', uz: 'QR kod yaratib bo‘lmadi',
  ku: 'Koda QR çênedibe', ar: 'تعذر إنشاء رمز QR', fa: 'ایجاد کد QR انجام نشد',
  ur: 'کیو آر کوڈ نہیں بنایا جا سکا', he: 'לא ניתן ליצור קוד QR'
};
const qrRetryLabels = {
  tr: 'Tekrar dene', en: 'Try again', ru: 'Повторить', az: 'Yenidən cəhd et', kk: 'Қайта көру',
  uz: 'Qayta urinish', ku: 'care din biceribîne', ar: 'حاول مرة أخرى', fa: 'تلاش دوباره',
  ur: 'دوبارہ کوشش کریں', he: 'נסו שוב'
};
const qrDownloadLabels = {
  tr: 'QR indir', en: 'Download QR code', ru: 'Скачать QR-код', az: 'QR kodu yüklə',
  kk: 'QR кодын жүктеу', uz: 'QR kodni yuklab olish', ku: 'Koda QR daxîne',
  ar: 'تنزيل رمز QR', fa: 'دانلود کد QR', ur: 'کیو آر کوڈ ڈاؤن لوڈ کریں', he: 'הורד קוד QR'
};
const feedFile = (lang) => lang === 'tr' ? 'feed.xml' : `feed-${lang}.xml`;
const site = await startStaticServer(root);
const base = site.base;
const baseOrigin = site.origin;
const fixture = createGithubFixture(data);
const expectedProjects = data.repos.length;
async function preparePage(context, lang = 'tr', pageData = data, pageFixture = fixture) {
  const page = await context.newPage();
  await page.addInitScript((selected) => {
    try {
      if (!localStorage.getItem('lang')) localStorage.setItem('lang', selected);
    } catch { /* storage kapalı olabilir */ }
  }, lang);
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === baseOrigin && url.pathname === '/data.json') return route.fulfill({ json: pageData });
    if (url.origin === baseOrigin && url.pathname === '/stats.json') return route.fulfill({ json: stats });
    // Font, site önizlemesi ve üçüncü taraf istekleri test ağını etkilemesin.
    await mockPlaywrightGithub(route, pageFixture, baseOrigin);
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

async function checkLocalQR(page, expectedPayload, expectedAlt, expectedDownloadLabel = 'QR indir') {
  const button = page.locator('#pvDl button[aria-controls^="pv-qr-"]');
  const image = page.locator('#pvDl img.pv-qr');
  const downloadLink = page.locator('#pvDl a.pv-qr-download');
  await button.waitFor({ state: 'visible' });
  assert.equal(await button.count(), 1, 'yalnızca bir QR düğmesi olmalı');
  const imageId = await image.getAttribute('id');
  assert(imageId, 'QR görüntüsünün id’si olmalı');
  assert.equal(await button.getAttribute('aria-controls'), imageId);
  assert.equal(await button.getAttribute('aria-expanded'), 'false');
  assert.equal(await image.isHidden(), true, 'QR başlangıçta gizli olmalı');
  assert.equal(await image.getAttribute('alt'), expectedAlt, 'QR alt metni seçili dile çevrilmeli');
  const status = page.locator('#pvDl .pv-qr-status');
  assert.equal(await status.count(), 1, 'yalnızca bir QR durum alanı olmalı');
  assert.equal(await status.textContent(), '', 'QR durum alanı başlangıçta boş olmalı');
  assert.equal(await status.getAttribute('role'), 'status');
  assert.equal(await status.getAttribute('aria-live'), 'polite');
  assert.equal(await status.getAttribute('aria-atomic'), 'true');
  assert.equal(await button.getAttribute('aria-describedby'), await status.getAttribute('id'));
  assert.equal(await downloadLink.count(), 1, 'yalnızca bir QR indirme bağlantısı olmalı');
  assert.equal(await downloadLink.isHidden(), true, 'QR indirme bağlantısı başlangıçta gizli olmalı');
  assert.equal(await downloadLink.getAttribute('href'), null);
  assert.equal(await downloadLink.getAttribute('download'), 'qr-code.png');
  assert.equal(await downloadLink.textContent(), expectedDownloadLabel);

  const requests = [];
  const captureRequest = (request) => requests.push(request.url());
  page.on('request', captureRequest);
  let dataURL;
  try {
    await button.click();
    await image.waitFor({ state: 'visible' });
    await page.waitForFunction(() => {
      const b = document.querySelector('#pvDl button[aria-controls^="pv-qr-"]');
      return b && b.getAttribute('aria-expanded') === 'true' && !b.hasAttribute('aria-busy');
    });
    dataURL = await image.getAttribute('src');
    assert.match(dataURL, /^data:image\/png;base64,/, 'QR lokal canvas PNG’si olmalı');
    assert.equal(decodeQRDataURL(dataURL), expectedPayload, 'QR payload APK/deep-link ile eşleşmeli');
    assert.equal(await button.getAttribute('aria-expanded'), 'true');
    assert.equal(await image.getAttribute('alt'), expectedAlt);
    assert.equal(await status.textContent(), '', 'başarılı üretim hata durumunu temizlemeli');
    assert.equal(await button.getAttribute('aria-busy'), null);
    assert.equal(await downloadLink.isHidden(), false, 'başarılı QR ile indirme bağlantısı görünür olmalı');
    assert.equal(await downloadLink.getAttribute('href'), dataURL);
    assert.equal(await downloadLink.textContent(), expectedDownloadLabel);

    await button.click();
    assert.equal(await image.isHidden(), true, 'ikinci tıklama QR’yi kapatmalı');
    assert.equal(await button.getAttribute('aria-expanded'), 'false');
    assert.equal(await downloadLink.isHidden(), true, 'QR kapanınca indirme bağlantısı da kapanmalı');
    await button.click();
    await image.waitFor({ state: 'visible' });
    assert.equal(await image.getAttribute('src'), dataURL, 'aç/kapat sonrasında aynı lokal QR kullanılmalı');
    assert.equal(await button.getAttribute('aria-expanded'), 'true');
    assert.equal(await downloadLink.isHidden(), false);
    assert.equal(await downloadLink.getAttribute('href'), dataURL);
  } finally {
    page.off('request', captureRequest);
  }

  const externalRequests = requests.filter((url) => new URL(url).origin !== baseOrigin);
  assert.deepEqual(externalRequests, [], `QR üretimi üçüncü taraf istek yapmamalı: ${externalRequests.join(', ')}`);
  const libraryRequests = requests.filter((url) => new URL(url).pathname === '/assets/qrcode.js');
  assert.equal(libraryRequests.length, 1, 'QR kütüphanesi aç/kapat boyunca yalnızca bir kez yüklenmeli');

  await downloadLink.waitFor({ state: 'visible' });
  const downloadPromise = page.waitForEvent('download');
  await downloadLink.click();
  const download = await downloadPromise;
  assert.equal(download.suggestedFilename(), 'qr-code.png');
  const downloadPath = await download.path();
  assert(downloadPath, 'indirilen QR dosyası okunabilmeli');
  const downloadedPng = await readFile(downloadPath);
  assert(downloadedPng.equals(Buffer.from(dataURL.split(',')[1], 'base64')), 'indirilen dosya canvas PNG baytlarıyla eşleşmeli');
}

async function checkQRPayloadCases(browser) {
  const apkUrl = 'https://example.com/uygulama-Ş.apk';
  for (const withApk of [false, true]) {
    // Üretim fixture'ını değiştirmeden, site önizlemesi olmayan tek proje ile QR yolunu izole et.
    const qrData = JSON.parse(JSON.stringify(data));
    const repo = qrData.repos.find((item) => item.name === 'TikTok');
    repo.name = 'QRFixture';
    repo.url = 'https://github.com/CehennemGibiyim/QRFixture';
    repo.site = '';
    repo.homepage = '';
    if (withApk) {
      repo.release.assets = [{ name: 'QRFixture-1.0.0.apk', url: apkUrl, size: 1234, downloads: 1, os: 'android', sha256: '' }];
    }
    qrData.repos = [repo];
    qrData.hide = [];
    const qrFixture = createGithubFixture(qrData);
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block', acceptDownloads: true });
    await context.clock.install({ time: new Date(data.generated) });
    const qrPage = await preparePage(context, 'tr', qrData, qrFixture);
    const qrErrors = [];
    qrPage.on('pageerror', (error) => qrErrors.push(error.message));
    try {
      await qrPage.goto(base, { waitUntil: 'domcontentloaded' });
      await qrPage.waitForFunction(() => document.querySelectorAll('#works .work').length === 1, null, { timeout: 20000 });
      await qrPage.locator('#works .ptitle').filter({ hasText: /^QRFixture$/ }).click();
      await qrPage.waitForFunction(() => !document.querySelector('#pv').hidden && document.querySelector('#pvTitle').textContent === 'QRFixture');
      await qrPage.waitForLoadState('networkidle');
      const expectedPayload = withApk ? apkUrl : `${base}#QRFixture`;
      await checkLocalQR(qrPage, expectedPayload, qrLabels.tr);
      assert.deepEqual(qrErrors, [], `QR JavaScript hataları: ${qrErrors.join(' | ')}`);
    } finally {
      await context.close();
    }
    console.log(`OK lokal QR ${withApk ? 'APK' : 'deep-link'} payload, decode, aç/kapat ve harici istek kontrolü`);
  }
}

async function checkQRErrorRetry(browser) {
  const qrData = JSON.parse(JSON.stringify(data));
  const repo = qrData.repos.find((item) => item.name === 'TikTok');
  repo.name = 'QRFixture';
  repo.url = 'https://github.com/CehennemGibiyim/QRFixture';
  repo.site = '';
  repo.homepage = '';
  qrData.repos = [repo];
  qrData.hide = [];
  const qrFixture = createGithubFixture(qrData);

  for (const mode of ['load', 'timeout', 'generate', 'generate-invalid']) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    if (mode === 'timeout') await context.clock.install({ time: new Date(data.generated) });
    const qrPage = await preparePage(context, 'tr', qrData, qrFixture);
    const qrErrors = [];
    qrPage.on('pageerror', (error) => qrErrors.push(error.message));
    let libraryAttempts = 0;
    let releaseFirstRequest = () => {};
    let markFirstRequestFinished = () => {};
    const firstRequestFinished = new Promise((resolve) => { markFirstRequestFinished = resolve; });
    if (mode === 'load' || mode === 'timeout') {
      let firstRequestGate = Promise.resolve();
      if (mode === 'timeout') firstRequestGate = new Promise((resolve) => { releaseFirstRequest = resolve; });
      await qrPage.route('**/assets/qrcode.js*', async (route) => {
        libraryAttempts += 1;
        if (mode === 'load' && libraryAttempts === 1) {
          await route.abort('failed');
        } else if (mode === 'timeout' && libraryAttempts === 1) {
          await firstRequestGate;
          try { await route.abort('failed'); } catch { /* context zaten kapanmış olabilir */ }
          markFirstRequestFinished();
        } else {
          await route.continue();
        }
      });
    }
    try {
      await qrPage.goto(base, { waitUntil: 'domcontentloaded' });
      await qrPage.waitForFunction(() => document.querySelectorAll('#works .work').length === 1, null, { timeout: 20000 });
      await qrPage.locator('#works .ptitle').filter({ hasText: /^QRFixture$/ }).click();
      await qrPage.waitForFunction(() => !document.querySelector('#pv').hidden && document.querySelector('#pvTitle').textContent === 'QRFixture');

      const button = qrPage.locator('#pvDl button[aria-controls^="pv-qr-"]');
      const image = qrPage.locator('#pvDl img.pv-qr');
      const status = qrPage.locator('#pvDl .pv-qr-status');
      await button.waitFor({ state: 'visible' });
      assert.equal(await status.textContent(), '');
      if (mode === 'generate' || mode === 'generate-invalid') {
        await qrPage.evaluate((invalid) => {
          window.__qrOriginalToDataURL = HTMLCanvasElement.prototype.toDataURL;
          HTMLCanvasElement.prototype.toDataURL = function () {
            if (invalid) return 'data:image/png;base64,';
            throw new Error('Forced QR PNG failure');
          };
        }, mode === 'generate-invalid');
      }

      await button.click();
      if (mode === 'timeout') {
        await qrPage.clock.runFor(10000);
        await qrPage.clock.resume();
        releaseFirstRequest();
        await firstRequestFinished;
        assert.equal(await qrPage.locator('script[src*="assets/qrcode.js"]').count(), 0, 'zaman aşımında script kaldırılmalı');
      }
      await qrPage.waitForFunction((message) => document.querySelector('#pvDl .pv-qr-status')?.textContent === message, qrErrorLabels.tr);
      assert.equal(await status.textContent(), qrErrorLabels.tr, `${mode}: kalıcı çevirili hata`);
      assert.equal(await status.isVisible(), true, `${mode}: hata metni görünür olmalı`);
      assert.equal(await status.getAttribute('role'), 'status');
      assert.equal(await status.getAttribute('aria-live'), 'polite');
      assert.equal(await status.getAttribute('aria-atomic'), 'true');
      assert.equal(await button.getAttribute('aria-describedby'), await status.getAttribute('id'));
      assert.equal(await button.textContent(), qrRetryLabels.tr, `${mode}: retry etiketi`);
      assert.equal(await button.getAttribute('aria-expanded'), 'false');
      assert.equal(await button.getAttribute('aria-busy'), null);
      assert.equal(await image.isHidden(), true, `${mode}: başarısız QR görüntülenmemeli`);

      // Eski davranıştaki iki saniyelik geçici hata metni geri dönmemeli.
      await qrPage.waitForTimeout(2200);
      assert.equal(await status.textContent(), qrErrorLabels.tr, `${mode}: hata kalıcı olmalı`);
      assert.equal(await button.textContent(), qrRetryLabels.tr);

      if (mode === 'generate' || mode === 'generate-invalid') {
        await qrPage.evaluate(() => {
          HTMLCanvasElement.prototype.toDataURL = window.__qrOriginalToDataURL;
          delete window.__qrOriginalToDataURL;
        });
      }
      await button.click();
      await image.waitFor({ state: 'visible' });
      await qrPage.waitForFunction(() => {
        const b = document.querySelector('#pvDl button[aria-controls^="pv-qr-"]');
        const s = document.querySelector('#pvDl .pv-qr-status');
        return b && s && !b.hasAttribute('aria-busy') && s.textContent === '';
      });
      assert.equal(await status.textContent(), '', `${mode}: retry öncesi hata temizlenmeli`);
      assert.equal(await button.textContent(), 'Telefona QR');
      assert.equal(await button.getAttribute('aria-expanded'), 'true');
      assert.equal(decodeQRDataURL(await image.getAttribute('src')), `${base}#QRFixture`, `${mode}: retry sonrası payload`);
      if (mode === 'load' || mode === 'timeout') assert.equal(libraryAttempts, 2, 'yükleme hatasından sonra kütüphane yeniden denenmeli');
      assert.deepEqual(qrErrors, [], `${mode}: QR JavaScript hataları: ${qrErrors.join(' | ')}`);
      console.log(`OK QR ${mode === 'load' ? 'yükleme' : mode === 'timeout' ? 'zaman aşımı' : 'PNG üretimi'} hatası, kalıcı erişilebilir bildirim ve temiz retry`);
    } finally {
      releaseFirstRequest();
      await context.close();
    }
  }
}

async function checkQRRaceConditions(browser) {
  const source = data.repos.find((item) => item.name === 'TikTok');
  assert(source && source.release, 'race testleri için TikTok release fixture’ı gerekli');
  const makeRepo = (name, apkUrl) => {
    const repo = JSON.parse(JSON.stringify(source));
    repo.name = name;
    repo.url = `https://github.com/CehennemGibiyim/${name}`;
    repo.site = '';
    repo.homepage = '';
    repo.release.assets = [{ name: `${name}.apk`, url: apkUrl, size: 1234, downloads: 1, os: 'android', sha256: '' }];
    repo.files = [];
    return repo;
  };
  const raceData = JSON.parse(JSON.stringify(data));
  raceData.repos = [
    makeRepo('QRFixtureA', 'https://example.com/QRFixtureA.apk'),
    makeRepo('QRFixtureB', 'https://example.com/QRFixtureB.apk')
  ];
  raceData.hide = [];
  const raceFixture = createGithubFixture(raceData);
  const deferred = () => {
    let resolve;
    const promise = new Promise((r) => { resolve = r; });
    return { promise, resolve: () => resolve() };
  };
  const continueRoute = async (route) => {
    try { await route.continue(); } catch { /* context zaten kapanmış olabilir */ }
  };
  async function setup(context) {
    const page = await preparePage(context, 'tr', raceData, raceFixture);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(base, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => document.querySelectorAll('#works .work').length === 2, null, { timeout: 20000 });
    return { page, errors };
  }
  async function openProject(page, name) {
    await page.locator('#works .ptitle').filter({ hasText: new RegExp(`^${name}$`) }).click();
    await page.waitForFunction((expected) => !document.querySelector('#pv').hidden && document.querySelector('#pvTitle').textContent === expected, name);
    const button = page.locator('#pvDl button[aria-controls^="pv-qr-"]');
    await button.waitFor({ state: 'visible' });
    return {
      button,
      image: page.locator('#pvDl img.pv-qr'),
      status: page.locator('#pvDl .pv-qr-status')
    };
  }
  async function closeProject(page) {
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('#pv').hidden);
  }

  // Aynı yükleme sürerken iki tıklama yalnızca bir script isteği üretmeli.
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    const gate = deferred();
    let requests = 0;
    try {
      const { page, errors } = await setup(context);
      await page.route('**/assets/qrcode.js*', async (route) => {
        requests += 1;
        await gate.promise;
        await continueRoute(route);
      });
      const { button, image, status } = await openProject(page, 'QRFixtureA');
      const requestSeen = page.waitForRequest('**/assets/qrcode.js*');
      await button.evaluate((element) => { element.click(); element.click(); });
      await requestSeen;
      assert.equal(requests, 1, 'çift tıklamada duplicate script isteği olmamalı');
      assert.equal(await button.getAttribute('aria-busy'), 'true');
      gate.resolve();
      await image.waitFor({ state: 'visible' });
      await page.waitForFunction(() => !document.querySelector('#pvDl button[aria-controls^="pv-qr-"]').hasAttribute('aria-busy'));
      assert.equal(requests, 1);
      assert.equal(await status.textContent(), '');
      assert.equal(decodeQRDataURL(await image.getAttribute('src')), 'https://example.com/QRFixtureA.apk');
      assert.deepEqual(errors, [], `çift tıklama JavaScript hataları: ${errors.join(' | ')}`);
      console.log('OK QR çift tıklamada tek istek ve kilitsiz başarılı durum');
    } finally {
      gate.resolve();
      await context.close();
    }
  }

  // A önizlemesindeki gecikmeli yanıt, B önizlemesinin durumunu değiştirmemeli.
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    const gate = deferred();
    let requests = 0;
    try {
      const { page, errors } = await setup(context);
      await page.route('**/assets/qrcode.js*', async (route) => {
        requests += 1;
        await gate.promise;
        await continueRoute(route);
      });
      const a = await openProject(page, 'QRFixtureA');
      const requestSeen = page.waitForRequest('**/assets/qrcode.js*');
      await a.button.click();
      await requestSeen;
      await closeProject(page);
      const b = await openProject(page, 'QRFixtureB');
      assert.equal(await b.image.isHidden(), true);
      gate.resolve();
      await page.waitForFunction(() => typeof window.qrcode === 'function');
      assert.equal(await page.locator('#pvTitle').textContent(), 'QRFixtureB');
      assert.equal(await b.image.isHidden(), true, 'eski önizlemenin QR’ı yeni önizlemede görünmemeli');
      assert.equal(await b.status.textContent(), '');
      assert.equal(await b.button.getAttribute('aria-busy'), null);
      await b.button.click();
      await b.image.waitFor({ state: 'visible' });
      assert.equal(decodeQRDataURL(await b.image.getAttribute('src')), 'https://example.com/QRFixtureB.apk');
      assert.equal(requests, 1, 'önizleme değişiminde kütüphane yeniden istenmemeli');
      assert.deepEqual(errors, [], `önizleme değişimi JavaScript hataları: ${errors.join(' | ')}`);
      console.log('OK QR önizleme değişiminde stale durum ve duplicate istek kontrolü');
    } finally {
      gate.resolve();
      await context.close();
    }
  }

  // Timeout sonrası retry başlarken eski isteğin geç tamamlanması yeni durumu bozmamalı.
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    await context.clock.install({ time: new Date(data.generated) });
    const firstGate = deferred(), secondGate = deferred(), firstFinished = deferred();
    let requests = 0;
    try {
      const { page, errors } = await setup(context);
      await page.route('**/assets/qrcode.js*', async (route) => {
        requests += 1;
        if (requests === 1) {
          await firstGate.promise;
          await continueRoute(route);
          firstFinished.resolve();
        } else {
          await secondGate.promise;
          await continueRoute(route);
        }
      });
      const a = await openProject(page, 'QRFixtureA');
      const firstRequest = page.waitForRequest('**/assets/qrcode.js*');
      await a.button.click();
      await firstRequest;
      await page.clock.runFor(10000);
      await page.clock.resume();
      await page.waitForFunction((message) => document.querySelector('#pvDl .pv-qr-status')?.textContent === message, qrErrorLabels.tr);
      await page.waitForFunction(() => !document.querySelector('#pvDl button[aria-controls^="pv-qr-"]').hasAttribute('aria-busy'));

      const secondRequest = page.waitForRequest('**/assets/qrcode.js*');
      await a.button.click();
      await secondRequest;
      assert.equal(requests, 2, 'timeout retry’i yeni bir istek başlamalı');
      assert.equal(await a.button.getAttribute('aria-busy'), 'true');
      firstGate.resolve();
      await firstFinished.promise;
      await page.waitForTimeout(100);
      assert.equal(await a.button.getAttribute('aria-busy'), 'true', 'eski yanıt retry busy durumunu kaldırmamalı');
      assert.equal(await a.status.textContent(), 'QR kod yükleniyor…');
      assert.equal(await a.image.isHidden(), true);

      secondGate.resolve();
      await a.image.waitFor({ state: 'visible' });
      await page.waitForFunction(() => !document.querySelector('#pvDl button[aria-controls^="pv-qr-"]').hasAttribute('aria-busy'));
      assert.equal(await a.status.textContent(), '');
      assert.equal(decodeQRDataURL(await a.image.getAttribute('src')), 'https://example.com/QRFixtureA.apk');
      assert.equal(requests, 2);
      assert.deepEqual(errors, [], `timeout retry yarışı JavaScript hataları: ${errors.join(' | ')}`);
      console.log('OK QR timeout sonrası geç yanıt ve retry yarışı kontrolü');
    } finally {
      firstGate.resolve();
      secondGate.resolve();
      await context.close();
    }
  }
}

let browser;
try {
  const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH || undefined;
  browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await context.clock.install({ time: new Date(data.generated) });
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

  // Yeni filtreler mevcut arama ve tür filtreleriyle birlikte çalışmalı.
  assert.equal(await page.locator('#filterCountValue').textContent(), `${expectedProjects} / ${expectedProjects}`);
  assert((await page.locator('#languageFilter option').allTextContents()).includes('Python'));
  await page.selectOption('#languageFilter', 'Python');
  const pythonCount = await page.locator('#works .work:not(.hide)').count();
  assert(pythonCount > 0 && pythonCount < expectedProjects, 'dil filtresi fixture içinde anlamlı bir alt küme vermeli');
  assert(await page.locator('#works .work:not(.hide)').evaluateAll((cards) => cards.every((card) => card.dataset.l.split('|').includes('Python'))), 'dil filtresi yabancı kart bırakmamalı');
  await page.selectOption('#releaseFilter', 'none');
  const noReleaseCount = await page.locator('#works .work:not(.hide)').count();
  assert(noReleaseCount > 0 && noReleaseCount < pythonCount, 'sürüm filtresi dil filtresiyle birleşmeli');
  assert(await page.locator('#works .work:not(.hide)').evaluateAll((cards) => cards.every((card) => card.dataset.release === 'none' && card.dataset.l.split('|').includes('Python'))), 'birleşik filtre yabancı kart bırakmamalı');
  await page.selectOption('#releaseFilter', 'released');
  await page.fill('#q', 'TikTok');
  assert.equal(await page.locator('#works .work:not(.hide)').count(), 1, 'arama, dil ve sürüm birlikte TikTok’u vermeli');
  await page.click('.filters button[data-f="dl"]');
  assert.equal(await page.locator('#works .work:not(.hide)').count(), 1, 'indirme türü filtreyle uyumlu kalmalı');
  await page.click('.filters button[data-f="app"]');
  assert.equal(await page.locator('#works .work:not(.hide)').count(), 0, 'uygulama türü TikTok ile çakışmalı');
  await page.click('#filterReset');
  assert.equal(await page.locator('#works .work:not(.hide)').count(), expectedProjects);
  assert.equal(await page.locator('#q').inputValue(), '');
  assert.equal(await page.locator('#languageFilter').inputValue(), 'all');
  assert.equal(await page.locator('#releaseFilter').inputValue(), 'all');
  assert.equal(await page.locator('.filters button[data-f="all"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#filterReset').isHidden(), true);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'q', 'sıfırlama sonrası odak aramaya dönmeli');
  console.log('OK birleşik filtreler, sonuç sayacı ve filtre sıfırlama');

  await page.locator('#cmdBtn').focus();
  await page.keyboard.press('Control+k');
  assert.equal(await page.locator('#cmd').evaluate((element) => element.open), true);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'cmdInput');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#cmd').evaluate((dialog) => dialog.contains(document.activeElement)), true, 'dialog odak tuzağı');
  await page.locator('#cmdList').focus();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'cmdInput', 'dialog Tab turu başa dönmeli');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'cmdList', 'dialog Shift+Tab turu sona dönmeli');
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

  await page.locator('#cmdBtn').click();
  await page.fill('#cmdInput', 'HisseBildirimSistemi');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !document.querySelector('#pv').hidden);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'pvClose');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#pv').hidden);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'cmdBtn', 'hızlı arama önizlemesi kapatılınca odak cmdBtn’e dönmeli');
  console.log('OK hızlı arama → önizleme odak geri dönüşü');

  const previewTrigger = page.locator('#works .work .ptitle').first();
  await previewTrigger.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !document.querySelector('#pv').hidden);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'pvClose', 'önizleme açılışta odağı almalı');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await page.locator('#pvCard').evaluate((element) => element.contains(document.activeElement)), true, 'önizleme odak tuzağı');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#pv').hidden);
  assert.equal(await page.evaluate(() => document.activeElement?.classList.contains('ptitle')), true, 'önizleme kapatılınca odak tetikleyiciye dönmeli');
  console.log('OK proje önizlemesi, odak tuzağı/geri dönüşü ve ESC');

  // Sürüm özeti, katlanabilir tam not ve paylaşılabilir derin bağlantı.
  const releaseTrigger = page.locator('#works .ptitle').filter({ hasText: /^TikTok$/ });
  assert.equal(await releaseTrigger.count(), 1);
  await releaseTrigger.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !document.querySelector('#pv').hidden && document.querySelector('#pvTitle').textContent === 'TikTok');
  const releaseSummary = page.locator('#pvDl > .pv-release-summary').first();
  assert((await releaseSummary.textContent()).length > 0, 'sürüm özeti boş olmamalı');
  assert((await releaseSummary.textContent()).length <= 181, 'özet çok uzun olmamalı');
  const releaseNotes = page.locator('#pvDl > details.release-notes').first();
  assert.equal(await releaseNotes.evaluate((details) => details.open), false, 'tam notlar başta kapalı olmalı');
  assert((await releaseNotes.locator('.pv-notes').textContent()).includes('Windows uygulaması tam paneli açar'), 'tam not metni korunmalı');
  await releaseNotes.locator('summary').click();
  assert.equal(await releaseNotes.evaluate((details) => details.open), true, 'tam notlar açılabilmeli');
  await page.evaluate(() => {
    window.__uxShare = null;
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: (shareData) => { window.__uxShare = shareData; return Promise.resolve(); }
    });
  });
  await page.click('#pvShare');
  await page.waitForFunction(() => window.__uxShare);
  const shared = await page.evaluate(() => window.__uxShare);
  assert.equal(shared.title, 'TikTok');
  assert.equal(shared.url, `${base}#TikTok`, 'paylaşım mevcut proje hash derin bağlantısını kullanmalı');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#pv').hidden);
  assert(await releaseTrigger.evaluate((element) => element === document.activeElement), 'paylaşım sonrası odak tetikleyiciye dönmeli');
  await page.evaluate(() => { location.hash = '#TikTok'; });
  await page.waitForFunction(() => !document.querySelector('#pv').hidden && document.querySelector('#pvTitle').textContent === 'TikTok');
  assert.equal(await page.evaluate(() => location.hash), '#TikTok');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.querySelector('#pv').hidden);
  console.log('OK sürüm özeti, katlanabilir tam not, paylaşım ve hash derin bağlantısı');

  await page.locator('#privBtn').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#privacy').evaluate((element) => element.open), true);
  assert.equal(await page.locator('#privacy').evaluate((element) => element.contains(document.activeElement)), true, 'gizlilik dialogu odak tuzağı');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#privacy').evaluate((element) => element.contains(document.activeElement)), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#privacy').evaluate((element) => element.open), false);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'privBtn', 'gizlilik kapatılınca odak geri dönmeli');
  console.log('OK gizlilik dialogu odak tuzağı ve geri dönüşü');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#burger').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('#burger').getAttribute('aria-expanded'), 'true');
  assert.equal(await page.locator('#menu').evaluate((element) => element.classList.contains('open')), true);
  await page.locator('#menu a[href="#portfolio"]').focus();
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#burger').getAttribute('aria-expanded'), 'false');
  assert.equal(await page.locator('#menu').evaluate((element) => element.classList.contains('open')), false);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'burger', 'mobil menü Escape sonrası odak burger’a dönmeli');
  await page.locator('#burger').click();
  assert.equal(await page.locator('#burger').getAttribute('aria-expanded'), 'true');
  await page.click('#menu a[href="#portfolio"]');
  assert.equal(await page.locator('#burger').getAttribute('aria-expanded'), 'false');
  assert.equal(await page.locator('#menu').evaluate((element) => element.classList.contains('open')), false);
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'portfolio', 'menü bağlantısı hedef bölüme odak taşımalı');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert(overflow <= 1, `mobil yatay taşma: ${overflow}px`);
  console.log('OK mobil menü ve yatay taşma');

  const rtlLanguages = new Set(['ar', 'fa', 'ur', 'he']);
  // Dil döngüsünde QR hatasını her seçili dilde doğrula; başarılı yol ayrı context'lerde test edilir.
  await page.route('**/assets/qrcode.js*', (route) => route.abort('failed'));
  for (const lang of languages) {
    await page.setViewportSize({ width: 1280, height: 900 });
    await selectLanguage(page, lang);
    const feed = feedFile(lang);
    assert.equal(await page.locator('#rssLink').getAttribute('href'), feed);
    assert.equal(await page.locator(`link[hreflang="${lang}"]`).getAttribute('href'), feed);
    assert.equal(await page.evaluate(() => document.documentElement.dir || 'ltr'), rtlLanguages.has(lang) ? 'rtl' : 'ltr');
    assert.equal(await page.locator('#languageFilter').getAttribute('aria-label'), uxLabels[lang].language, `${lang} dil filtresi etiketi`);
    assert.equal(await page.locator('#releaseFilter').getAttribute('aria-label'), uxLabels[lang].release, `${lang} sürüm filtresi etiketi`);
    assert.equal(await page.locator('#pvShare').textContent(), uxLabels[lang].share, `${lang} paylaşım etiketi`);
    await axeCheck(page, `${lang} masaüstü`);

    await page.locator('#works .ptitle').filter({ hasText: /^TikTok$/ }).click();
    await page.waitForFunction(() => !document.querySelector('#pv').hidden && document.querySelector('#pvTitle').textContent === 'TikTok');
    assert.equal(await page.locator('#pvDl img.pv-qr').getAttribute('alt'), qrLabels[lang], `${lang} QR alt metni`);
    const qrButton = page.locator('#pvDl button[aria-controls^="pv-qr-"]');
    const qrStatus = page.locator('#pvDl .pv-qr-status');
    const qrDownload = page.locator('#pvDl a.pv-qr-download');
    await qrButton.click();
    await page.waitForFunction((message) => document.querySelector('#pvDl .pv-qr-status')?.textContent === message, qrErrorLabels[lang]);
    assert.equal(await qrStatus.textContent(), qrErrorLabels[lang], `${lang} QR hata metni`);
    assert.equal(await qrStatus.getAttribute('aria-live'), 'polite');
    assert.equal(await qrButton.textContent(), qrRetryLabels[lang], `${lang} QR retry etiketi`);
    assert.equal(await page.locator('#pvDl img.pv-qr').isHidden(), true, `${lang} başarısız QR gizli kalmalı`);
    assert.equal(await qrDownload.textContent(), qrDownloadLabels[lang], `${lang} QR indirme etiketi`);
    assert.equal(await qrDownload.isHidden(), true, `${lang} hata durumunda indirme bağlantısı gizli kalmalı`);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('#pv').hidden);

    await page.click('#cmdBtn');
    assert.equal(await page.locator('#cmd').evaluate((element) => element.open), true);
    await axeCheck(page, `${lang} hızlı arama dialogu`);
    await page.locator('#cmdList').focus();
    await page.keyboard.press('ArrowDown');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'cmdList');
    assert.equal(await page.locator('#cmdList li.sel').evaluate((element) => Array.from(element.parentNode.children).indexOf(element)), 1);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#cmd').evaluate((element) => element.open), false);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.click('#burger');
    assert.equal(await page.locator('#burger').getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('#menu').evaluate((element) => element.classList.contains('open')), true);
    await axeCheck(page, `${lang} mobil menü açık`);
    await page.click('#burger');
    assert.equal(await page.locator('#burger').getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('#menu').evaluate((element) => element.classList.contains('open')), false);
  }
  console.log('OK 11 dilde değişim, RTL, dil bazlı RSS ve 33 axe taraması');

  assert.deepEqual(pageErrors, [], `sayfa JavaScript hataları: ${pageErrors.join(' | ')}`);
  await context.close();

  // Filtre durumu URL'den geri yüklenmeli ve paylaşılabilir görünüm olarak korunmalı.
  const urlContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await urlContext.clock.install({ time: new Date(data.generated) });
  const urlPage = await preparePage(urlContext);
  const urlPageErrors = [];
  urlPage.on('pageerror', (error) => urlPageErrors.push(error.message));
  const filterQuery = '?campaign=portfolio&type=web&release=released&code=Python&q=TikTok';
  await urlPage.goto(`${base}${filterQuery}#TikTok`, { waitUntil: 'domcontentloaded' });
  await waitForProjects(urlPage);
  await urlPage.waitForFunction(() => !document.querySelector('#pv').hidden && document.querySelector('#pvTitle').textContent === 'TikTok');
  assert.equal(await urlPage.locator('#languageFilter').inputValue(), 'Python');
  assert.equal(await urlPage.locator('#releaseFilter').inputValue(), 'released');
  assert.equal(await urlPage.locator('#q').inputValue(), 'TikTok');
  assert.equal(await urlPage.locator('.filters button[data-f="web"]').getAttribute('aria-pressed'), 'true');
  assert.equal(await urlPage.locator('#works .work:not(.hide)').count(), 1);
  const loadedUrl = new URL(await urlPage.evaluate(() => location.href));
  assert.equal(loadedUrl.searchParams.get('type'), 'web');
  assert.equal(loadedUrl.searchParams.get('release'), 'released');
  assert.equal(loadedUrl.searchParams.get('code'), 'Python');
  assert.equal(loadedUrl.searchParams.get('q'), 'TikTok');
  assert.equal(loadedUrl.searchParams.get('campaign'), 'portfolio', 'ilgisiz query parametresi korunmalı');
  assert.equal(loadedUrl.hash, '#TikTok');
  await urlPage.evaluate(() => {
    window.__urlShare = null;
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: (shareData) => { window.__urlShare = shareData; return Promise.resolve(); }
    });
  });
  await urlPage.click('#pvShare');
  await urlPage.waitForFunction(() => window.__urlShare);
  const sharedUrl = new URL((await urlPage.evaluate(() => window.__urlShare)).url);
  assert.equal(sharedUrl.searchParams.get('type'), 'web', 'paylaşım tür filtresini korumalı');
  assert.equal(sharedUrl.searchParams.get('release'), 'released', 'paylaşım sürüm filtresini korumalı');
  assert.equal(sharedUrl.searchParams.get('code'), 'Python', 'paylaşım dil filtresini korumalı');
  assert.equal(sharedUrl.searchParams.get('q'), 'TikTok', 'paylaşım aramayı korumalı');
  assert.equal(sharedUrl.searchParams.get('campaign'), 'portfolio', 'paylaşımda ilgisiz query parametresi de korunmalı');
  assert.equal(sharedUrl.hash, '#TikTok');
  await urlPage.keyboard.press('Escape');
  await urlPage.waitForFunction(() => document.querySelector('#pv').hidden);
  assert.equal(new URL(await urlPage.evaluate(() => location.href)).searchParams.get('code'), 'Python', 'önizleme kapanırken filtre query’si korunmalı');
  await urlPage.selectOption('#releaseFilter', 'none');
  assert.equal(new URL(await urlPage.evaluate(() => location.href)).searchParams.get('release'), 'none', 'filtre değişikliği URL’i güncellemeli');
  await urlPage.click('#filterReset');
  assert.equal(await urlPage.evaluate(() => location.search), '?campaign=portfolio', 'sıfırlama yalnızca filtre query’lerini kaldırmalı');
  assert.equal(await urlPage.locator('#works .work:not(.hide)').count(), expectedProjects);
  await urlPage.fill('#q', 'TikTok');
  const searchUrl = new URL(await urlPage.evaluate(() => location.href));
  assert.equal(searchUrl.searchParams.get('q'), 'TikTok', 'arama metni URL’e yazılmalı');
  assert.equal(searchUrl.searchParams.get('campaign'), 'portfolio', 'arama query güncellemesi ilgisiz parametreyi korumalı');
  assert.equal(searchUrl.searchParams.has('type'), false, 'varsayılan tür URL’de tutulmamalı');
  await urlPage.fill('#q', '');
  assert.equal(new URL(await urlPage.evaluate(() => location.href)).searchParams.has('q'), false, 'boş arama query’den kaldırılmalı');
  assert.deepEqual(urlPageErrors, [], `URL smoke JavaScript hataları: ${urlPageErrors.join(' | ')}`);
  await urlContext.close();
  console.log('OK filtre URL geri yükleme, paylaşılabilir görünüm ve URL sıfırlama');

  // Sabit fixture'ı değiştirmeden, 400 karakterden uzun notun tam metin olarak saklandığını doğrula.
  const longData = JSON.parse(JSON.stringify(data));
  const fullApiData = JSON.parse(JSON.stringify(data));
  const longMarker = 'SON-NOT-BELIRTE-CI';
  const longNotes = `Kısa sürüm özeti.\n- ${'Uzun sürüm notu satırı. '.repeat(24)}\n${longMarker}`;
  const longRepo = longData.repos.find((repo) => repo.name === 'TikTok');
  longRepo.release.notes = `${longNotes.slice(0, 397).trimEnd()}…`;
  fullApiData.repos.find((repo) => repo.name === 'TikTok').release.notes = longNotes;
  const longContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await longContext.clock.install({ time: new Date(data.generated) });
  const longPage = await preparePage(longContext, 'tr', longData, createGithubFixture(fullApiData));
  const longPageErrors = [];
  longPage.on('pageerror', (error) => longPageErrors.push(error.message));
  await longPage.goto(base, { waitUntil: 'domcontentloaded' });
  await waitForProjects(longPage);
  await longPage.locator('#works .ptitle').filter({ hasText: /^TikTok$/ }).click();
  await longPage.waitForFunction(() => !document.querySelector('#pv').hidden && document.querySelector('#pvTitle').textContent === 'TikTok');
  const longReleaseNotes = longPage.locator('#pvDl > details.release-notes').first();
  assert(!(await longReleaseNotes.locator('.pv-notes').textContent()).includes(longMarker), 'başlangıç verisi kompakt kalmalı');
  await longReleaseNotes.locator('summary').click();
  await longPage.waitForFunction((marker) => document.querySelector('#pvDl > details.release-notes .pv-notes')?.textContent.includes(marker), longMarker);
  const fullLongNotes = await longReleaseNotes.locator('.pv-notes').textContent();
  assert(fullLongNotes.length > 400, 'uzun not kısaltılmamalı');
  assert(fullLongNotes.includes(longMarker), 'uzun notun son satırı korunmalı');
  assert.equal(await longReleaseNotes.evaluate((details) => details.open), true, 'notlar yüklenirken açık kalmalı');
  assert.equal(await longPage.evaluate(() => document.activeElement === document.querySelector('#pvDl > details.release-notes summary')), true, 'not yüklenirken odak summary’de kalmalı');
  assert((await longPage.locator('#pvDl > .pv-release-summary').first().textContent()).length <= 181, 'uzun notta da özet kısaltılmalı');
  assert.deepEqual(longPageErrors, [], `uzun not smoke JavaScript hataları: ${longPageErrors.join(' | ')}`);
  const fullNotesKey = `fullNotes:${data.user}`;
  const storedFullNotes = await longPage.evaluate((key) => localStorage.getItem(key), fullNotesKey);
  assert(storedFullNotes && storedFullNotes.includes(longMarker), 'açılan tam not kalıcı cache’e yazılmalı');
  await longContext.close();
  console.log('OK 400+ karakterlik tam sürüm notu ve kalıcı cache');

  // Taze cache ağ isteğini atlamalı; eski cache ise ağ hatasında son bilinen notu vermeli.
  const cacheContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await cacheContext.clock.install({ time: new Date(data.generated) });
  const cachePage = await cacheContext.newPage();
  const cachePageErrors = [];
  cachePage.on('pageerror', (error) => cachePageErrors.push(error.message));
  await cachePage.addInitScript(({ notesKey, notesValue, relKey }) => {
    try {
      if (!localStorage.getItem(notesKey)) localStorage.setItem(notesKey, notesValue);
      localStorage.setItem(relKey, '{}');
    } catch { /* storage kapalı olabilir */ }
  }, { notesKey: fullNotesKey, notesValue: storedFullNotes, relKey: `rel2:${data.user}` });
  const cacheFixture = createGithubFixture(longData);
  let fullNoteRequests = 0;
  await cachePage.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === baseOrigin && url.pathname === '/data.json') return route.fulfill({ json: longData });
    if (url.origin === baseOrigin && url.pathname === '/stats.json') return route.fulfill({ json: stats });
    if (url.hostname === 'api.github.com' && /\/releases$/.test(url.pathname)) {
      if (url.searchParams.get('per_page') === '5') {
        fullNoteRequests++;
        return route.abort();
      }
      return route.fulfill({ json: cacheFixture.payload(url.pathname) });
    }
    return mockPlaywrightGithub(route, cacheFixture, baseOrigin);
  });
  await cachePage.goto(base, { waitUntil: 'domcontentloaded' });
  await waitForProjects(cachePage);
  await cachePage.locator('#works .ptitle').filter({ hasText: /^TikTok$/ }).click();
  await cachePage.waitForFunction(() => !document.querySelector('#pv').hidden && document.querySelector('#pvTitle').textContent === 'TikTok');
  await cachePage.locator('#pvDl > details.release-notes').first().locator('summary').click();
  await cachePage.waitForFunction((marker) => document.querySelector('#pvDl > details.release-notes .pv-notes')?.textContent.includes(marker), longMarker);
  assert.equal(fullNoteRequests, 0, 'taze cache varken tam-not için GitHub isteği yapılmamalı');
  console.log('OK taze tam-not cache ile ağsız yükleme');

  await cachePage.keyboard.press('Escape');
  await cachePage.waitForFunction(() => document.querySelector('#pv').hidden);
  await cachePage.evaluate((key) => {
    const all = JSON.parse(localStorage.getItem(key) || '{}');
    Object.keys(all).forEach((name) => { all[name].t = 0; });
    localStorage.setItem(key, JSON.stringify(all));
  }, fullNotesKey);
  await cachePage.reload({ waitUntil: 'domcontentloaded' });
  await waitForProjects(cachePage);
  await cachePage.locator('#works .ptitle').filter({ hasText: /^TikTok$/ }).click();
  await cachePage.waitForFunction(() => !document.querySelector('#pv').hidden && document.querySelector('#pvTitle').textContent === 'TikTok');
  await cachePage.locator('#pvDl > details.release-notes').first().locator('summary').click();
  await cachePage.waitForFunction((marker) => document.querySelector('#pvDl > details.release-notes .pv-notes')?.textContent.includes(marker), longMarker);
  assert.equal(fullNoteRequests, 1, 'eski cache ağ hatasında fallback olarak kullanılmalı');
  assert.deepEqual(cachePageErrors, [], `tam-not cache JavaScript hataları: ${cachePageErrors.join(' | ')}`);
  await cacheContext.close();
  console.log('OK TTL ve ağ hatasında eski tam-not cache fallback');

  // Harici apple-touch-icon asset'i vCard fotoğrafını korumalı.
  const vcardContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block', acceptDownloads: true });
  const vcardPage = await preparePage(vcardContext);
  const vcardErrors = [];
  vcardPage.on('pageerror', (error) => vcardErrors.push(error.message));
  await vcardPage.goto(base, { waitUntil: 'domcontentloaded' });
  await waitForProjects(vcardPage);
  const vcardDownloadPromise = vcardPage.waitForEvent('download');
  await vcardPage.click('#vcardBtn');
  const vcardDownload = await vcardDownloadPromise;
  assert.equal(vcardDownload.suggestedFilename(), 'Mustafa-UYGUR.vcf');
  const vcard = await readFile(await vcardDownload.path(), 'utf8');
  const expectedPhoto = (await readFile('assets/apple-touch-icon.jpg')).toString('base64');
  assert(vcard.replace(/\r\n /g, '').includes(`PHOTO;ENCODING=b;TYPE=JPEG:${expectedPhoto}`), 'vCard fotoğrafı harici asset’ten korunmalı');
  assert.deepEqual(vcardErrors, [], `vCard JavaScript hataları: ${vcardErrors.join(' | ')}`);
  await vcardContext.close();
  console.log('OK harici asset ile fotoğraflı vCard indirme');

  await checkQRPayloadCases(browser);
  await checkQRErrorRetry(browser);
  await checkQRRaceConditions(browser);

  // Canlı veri için ayrı küçük smoke: GitHub API erişilemezken gerçek data.json fallback'i render edilmeli.
  const liveContext = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  const livePage = await liveContext.newPage();
  const livePageErrors = [];
  livePage.on('pageerror', (error) => livePageErrors.push(error.message));
  await livePage.route('**/*', (route) => {
    const url = new URL(route.request().url());
    return url.origin === baseOrigin ? route.continue() : route.abort();
  });
  const liveDataResponse = livePage.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.origin === baseOrigin && url.pathname === '/data.json';
  });
  await livePage.goto(base, { waitUntil: 'domcontentloaded' });
  const liveResponse = await liveDataResponse;
  assert.equal(liveResponse.status(), 200, 'canlı data.json yanıtı');
  const liveData = await liveResponse.json();
  assert(Array.isArray(liveData.repos) && liveData.repos.length > 0, 'canlı data.json repos listesi');
  await livePage.waitForFunction(() => document.querySelectorAll('#works .work').length > 0, undefined, { timeout: 20000 });
  const liveNames = await livePage.locator('#works .work .ptitle').allTextContents();
  assert(liveNames.some((name) => liveData.repos.some((repo) => repo.name === name)), 'canlı veri render edilmedi');
  assert.deepEqual(livePageErrors, [], `canlı smoke JavaScript hataları: ${livePageErrors.join(' | ')}`);
  console.log(`OK canlı data.json smoke (${liveNames.length} proje)`);
  await liveContext.close();

  console.log('Tarayıcı smoke testi OK.');
} finally {
  if (browser) await browser.close();
  await site.close();
}
