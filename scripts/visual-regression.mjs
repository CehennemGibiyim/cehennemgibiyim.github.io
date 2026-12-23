// Masaüstü, mobil ve RTL ekran görüntüleriyle görsel regression ve taşma kontrolleri.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { startStaticServer } from './qa-server.mjs';
import { createGithubFixture, mockPlaywrightGithub } from './github-fixture.mjs';

// Görüntüleri production data.json değişikliklerinden bağımsız, sabit bir fixture besler.
// Böylece otomatik veri güncellemeleri görsel baseline'ı sessizce değiştirmez.
const data = JSON.parse(await readFile('scripts/visual-fixture.json', 'utf8'));
const stats = JSON.parse(await readFile('scripts/visual-stats.json', 'utf8'));
const site = await startStaticServer();
const fixture = createGithubFixture(data);
const baselineDir = 'visual-baseline';
const outputDir = 'test-results/visual';
const scenarios = [
  { name: 'desktop-tr', lang: 'tr', dir: 'ltr', width: 1440, height: 1000 },
  { name: 'mobile-tr', lang: 'tr', dir: 'ltr', width: 390, height: 844 },
  { name: 'desktop-ar', lang: 'ar', dir: 'rtl', width: 1440, height: 1000 },
  { name: 'mobile-ar', lang: 'ar', dir: 'rtl', width: 390, height: 844 },
  { name: 'mobile-fa', lang: 'fa', dir: 'rtl', width: 390, height: 844 },
  { name: 'mobile-ur', lang: 'ur', dir: 'rtl', width: 390, height: 844 },
  { name: 'mobile-he', lang: 'he', dir: 'rtl', width: 390, height: 844 }
];
const maxDiffRatio = Number(process.env.VISUAL_MAX_DIFF_RATIO || 0.01);
const failures = [];
let browser;

// Sistem fontları CI ve yerel makinede farklıdır; test fontlarını data URI ile göm:
const fontGroups = [
  ['@fontsource/ibm-plex-sans', ['latin', 'latin-ext'], [400, 500]],
  ['@fontsource/bricolage-grotesque', ['latin', 'latin-ext'], [500, 700, 800]],
  ['@fontsource/noto-sans-arabic', ['arabic', 'latin'], [400, 500, 700, 800]],
  ['@fontsource/noto-sans-hebrew', ['hebrew', 'latin'], [400, 500, 700, 800]],
  ['@fontsource/noto-nastaliq-urdu', ['arabic', 'latin'], [400, 500, 700]]
];

async function inlineFontCss(pkg, subset, weight) {
  const cssPath = resolve('node_modules', pkg, `${subset}-${weight}.css`);
  let css = await readFile(cssPath, 'utf8');
  for (const match of css.matchAll(/url\((['"]?)(\.\/files\/[^)'"]+)\1\)/g)) {
    const fontPath = resolve('node_modules', pkg, match[2]);
    const body = await readFile(fontPath);
    const mime = fontPath.endsWith('.woff2') ? 'font/woff2' : 'font/woff';
    css = css.replace(match[0], () => `url(data:${mime};base64,${body.toString('base64')})`);
  }
  return css;
}

const visualFontCss = (await Promise.all(fontGroups.flatMap(([pkg, subsets, weights]) =>
  subsets.flatMap((subset) => weights.map((weight) => inlineFontCss(pkg, subset, weight)))
))).join('\n');

async function layoutErrors(page) {
  return page.evaluate(() => {
    const errors = [];
    const viewport = window.innerWidth;
    if (document.documentElement.scrollWidth > viewport + 1) {
      errors.push(`sayfa yatay taşması: ${document.documentElement.scrollWidth - viewport}px`);
    }
    const visibleTextOverflow = [];
    for (const element of document.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, a, button, li, label')) {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      if (style.display === 'none' || style.visibility === 'hidden' || rect.width <= 0 || rect.height <= 0) continue;
      if (element.clientWidth <= 0 || element.scrollWidth <= element.clientWidth + 2) continue;
      if (['auto', 'scroll', 'hidden'].includes(style.overflowX)) continue;
      const hasText = [...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
      if (hasText) visibleTextOverflow.push(`${element.tagName.toLowerCase()}.${element.className || '(idsiz)'}`);
    }
    if (visibleTextOverflow.length) errors.push(`metin taşması: ${visibleTextOverflow.slice(0, 8).join(', ')}`);
    return errors;
  });
}

try {
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {})
  });
  mkdirSync(outputDir, { recursive: true });
  mkdirSync(baselineDir, { recursive: true });
  try {
  for (const scenario of scenarios) {
    const context = await browser.newContext({
      viewport: { width: scenario.width, height: scenario.height },
      serviceWorkers: 'block', reducedMotion: 'reduce', timezoneId: 'UTC'
    });
    await context.clock.install({ time: new Date('2026-12-22T21:00:00Z') });
    const page = await context.newPage();
    await page.addInitScript(() => {
      let seed = 0x6d2b79f5;
      Math.random = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
    });
    await page.addInitScript((lang) => {
      try { localStorage.setItem('lang', lang); } catch { /* storage kapalı olabilir */ }
    }, scenario.lang);
    await page.route('**/*', (route) => mockPlaywrightGithub(route, fixture, site.origin));
    await page.route('**/data.json*', (route) => route.fulfill({ json: data }));
    await page.route('**/stats.json*', (route) => route.fulfill({ json: stats }));
    await page.goto(site.base, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction((expected) => document.querySelectorAll('#works .work').length === expected, data.repos.length, { timeout: 20000 });
    await page.addStyleTag({ content: visualFontCss });
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' });
    assert.equal(await page.evaluate(() => document.documentElement.dir || 'ltr'), scenario.dir, `${scenario.name}: yön`);
    const errors = await layoutErrors(page);
    assert.deepEqual(errors, [], `${scenario.name}: ${errors.join(' | ')}`);

    const actualPath = join(outputDir, `${scenario.name}.png`);
    const baselinePath = join(baselineDir, `${scenario.name}.png`);
    await page.screenshot({ path: actualPath, fullPage: false });
    if (process.env.VISUAL_WRITE_BASELINE === '1') {
      copyFileSync(actualPath, baselinePath);
      console.log(`OK ${scenario.name}: baseline yazıldı`);
    } else {
      assert(existsSync(baselinePath), `${baselinePath} bulunamadı; VISUAL_WRITE_BASELINE=1 ile baseline oluşturulmalı`);
      const actual = PNG.sync.read(readFileSync(actualPath));
      const expected = PNG.sync.read(readFileSync(baselinePath));
      assert.equal(actual.width, expected.width, `${scenario.name}: genişlik değişti`);
      assert.equal(actual.height, expected.height, `${scenario.name}: yükseklik değişti`);
      const diff = new PNG({ width: actual.width, height: actual.height });
      const different = pixelmatch(expected.data, actual.data, diff.data, actual.width, actual.height, { threshold: 0.1, includeAA: false });
      const ratio = different / (actual.width * actual.height);
      if (ratio > maxDiffRatio) {
        writeFileSync(join(outputDir, `${scenario.name}-diff.png`), PNG.sync.write(diff));
        failures.push(`${scenario.name}: görsel fark oranı ${ratio.toFixed(4)} > ${maxDiffRatio}`);
      } else {
        console.log(`OK ${scenario.name}: görsel fark ${ratio.toFixed(4)}`);
      }
    }
    await context.close();
  }
  if (failures.length) throw new Error(failures.join(' | '));
  } catch (error) {
    mkdirSync(outputDir, { recursive: true });
    writeFileSync(join(outputDir, 'error.txt'), error.stack || error.message);
    const message = String(error.message || error).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
    console.error(`::error title=Görsel regression::${message}`);
    throw error;
  }
  console.log(`OK görsel regression ve yerleşim/metin taşması kontrolleri (${scenarios.length} senaryo)`);
} finally {
  if (browser) await browser.close();
  await site.close();
}
