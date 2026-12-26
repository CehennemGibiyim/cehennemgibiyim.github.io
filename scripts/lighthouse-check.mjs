// Yerel statik sunucuda mobil ve masaüstü Lighthouse skorları ve bütçeleri.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import puppeteer from 'puppeteer-core';
import lighthouse from 'lighthouse';
import { chromium as playwrightChromium } from 'playwright';
import { startStaticServer } from './qa-server.mjs';
import { createGithubFixture } from './github-fixture.mjs';
import { createFontFixture } from './font-fixture.mjs';

const budget = JSON.parse(readFileSync('lighthouse-budget.json', 'utf8'));
const data = JSON.parse(await readFile('data.json', 'utf8'));
const fixture = createGithubFixture(data);
const fontFixture = await createFontFixture();
const site = await startStaticServer();
const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH || playwrightChromium.executablePath();
const results = {};
let browser;

async function makePage() {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setRequestInterception(true);
  page.on('request', async (request) => {
    try {
      const url = new URL(request.url());
      if (url.origin === site.origin) return await request.continue();
      if (url.hostname === 'api.github.com') {
        return await request.respond({
          status: 200,
          contentType: 'application/json',
          headers: { 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify(fixture.payload(url.pathname))
        });
      }
      // Fontları abort etmek üretim LCP'sini yanıltır; gerçek baytları mock'la.
      if (url.hostname === 'fonts.googleapis.com') {
        return await request.respond({ status: 200, contentType: 'text/css', body: fontFixture.css });
      }
      if (url.hostname === 'fonts.gstatic.com') {
        const fontPath = fontFixture.files.get(basename(url.pathname));
        if (fontPath) return await request.respond({
          status: 200,
          contentType: 'font/woff2',
          headers: { 'Access-Control-Allow-Origin': '*' },
          body: await readFile(fontPath)
        });
      }
      return await request.abort();
    } catch {
      return request.abort().catch(() => {});
    }
  });
  return { context, page };
}

function metric(lhr, id) {
  return lhr.audits[id]?.numericValue;
}

try {
  browser = await puppeteer.launch({
    headless: true,
    executablePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
  });
  for (const mode of ['mobile', 'desktop']) {
    const { context, page } = await makePage();
    try {
      const mobile = mode === 'mobile';
      const result = await lighthouse(site.base, {
        logLevel: 'error',
        output: 'json',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        formFactor: mode,
        screenEmulation: mobile
          ? { mobile: true, width: 360, height: 640, deviceScaleFactor: 1 }
          : { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1 },
        throttling: mobile
          ? { rttMs: 150, transmitThroughputKbps: 1638.4, cpuSlowdownMultiplier: 4 }
          : { rttMs: 40, transmitThroughputKbps: 10240, cpuSlowdownMultiplier: 1 },
        throttlingMethod: 'simulate',
        maxWaitForLoad: 45000
      }, undefined, page);
      assert(result?.lhr, `${mode}: Lighthouse sonucu alınamadı`);
      const lhr = result.lhr;
      const scores = Object.fromEntries(Object.entries(lhr.categories).map(([name, category]) => [name, category.score]));
      results[mode] = {
        scores,
        metrics: {
          totalByteWeight: metric(lhr, 'total-byte-weight'),
          domSize: metric(lhr, 'dom-size-insight') ?? metric(lhr, 'dom-size'),
          largestContentfulPaintMs: metric(lhr, 'largest-contentful-paint')
        }
      };
      console.log(`${mode}: ${Object.entries(scores).map(([name, score]) => `${name}=${Math.round(score * 100)}`).join(', ')}`);
      console.log(`${mode} metrikleri: ${JSON.stringify(results[mode].metrics)}`);
      if (process.env.LIGHTHOUSE_DEBUG === '1') console.log(Object.keys(lhr.audits).filter((key) => /dom|largest|byte/.test(key)).map((key) => [key, lhr.audits[key].numericValue, !!lhr.audits[key].details]));
      for (const [name, minimum] of Object.entries(budget[mode].categories)) {
        assert(scores[name] >= minimum, `${mode}/${name}: skor ${scores[name]} < bütçe ${minimum}`);
      }
      assert(results[mode].metrics.totalByteWeight <= budget.metrics.totalByteWeight, `${mode}: toplam bayt bütçesi aşıldı`);
      assert(results[mode].metrics.domSize <= budget.metrics.domSize, `${mode}: DOM boyutu bütçesi aşıldı`);
      assert(results[mode].metrics.largestContentfulPaintMs <= budget.metrics.largestContentfulPaintMs, `${mode}: LCP bütçesi aşıldı`);
    } finally {
      await context.close();
    }
  }

  const baselinePath = budget.baselineFile;
  if (existsSync(baselinePath) && process.env.LIGHTHOUSE_WRITE_BASELINE !== '1') {
    const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
    for (const mode of ['mobile', 'desktop']) {
      const previous = baseline[mode]?.performance;
      assert(Number.isFinite(previous), `${baselinePath}: ${mode}.performance skoru eksik`);
      const drop = previous - results[mode].scores.performance;
      assert(drop <= budget.regressionThreshold, `${mode}: performans regresyonu ${drop.toFixed(3)}; eşik ${budget.regressionThreshold}`);
    }
    console.log(`OK Lighthouse performans regresyon eşiği: ${budget.regressionThreshold}`);
  } else if (process.env.LIGHTHOUSE_WRITE_BASELINE === '1') {
    writeFileSync(baselinePath, JSON.stringify({
      mobile: { performance: results.mobile.scores.performance },
      desktop: { performance: results.desktop.scores.performance }
    }, null, 2) + '\n');
    console.log(`OK Lighthouse performans tabanı yazıldı: ${baselinePath}`);
  } else {
    throw new Error(`${baselinePath} bulunamadı; LIGHTHOUSE_WRITE_BASELINE=1 ile taban oluşturulmalı`);
  }
  mkdirSync('test-results', { recursive: true });
  writeFileSync('test-results/lighthouse-results.json', JSON.stringify(results, null, 2) + '\n');
  console.log('OK Lighthouse mobil/masaüstü skorları ve performans bütçeleri');
} finally {
  if (browser) await browser.close();
  await site.close();
}
