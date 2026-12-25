// Google Fonts isteklerini CI'da gerçek Fontsource baytlarıyla deterministik olarak karşıla.
// Production'da Google Fonts kullanılır; bu dosya yalnızca test harness'ına aittir.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const groups = [
  ['@fontsource/ibm-plex-sans', ['latin', 'latin-ext'], [400, 500]],
  ['@fontsource/bricolage-grotesque', ['latin', 'latin-ext'], [500, 700, 800]],
  ['@fontsource/noto-sans-arabic', ['arabic', 'latin', 'latin-ext'], [400, 500, 700]],
  ['@fontsource/noto-sans-hebrew', ['hebrew', 'latin', 'latin-ext'], [400, 500, 700]],
  ['@fontsource/noto-nastaliq-urdu', ['arabic', 'latin', 'latin-ext'], [400, 700]]
];

async function weightCss(pkg, weight, cache) {
  const key = `${pkg}:${weight}`;
  if (!cache.has(key)) cache.set(key, await readFile(resolve('node_modules', pkg, `${weight}.css`), 'utf8'));
  return cache.get(key);
}

export async function createFontFixture() {
  const cache = new Map();
  const files = new Map();
  const blocks = [];

  for (const [pkg, subsets, weights] of groups) {
    const name = pkg.split('/').pop();
    for (const subset of subsets) {
      for (const weight of weights) {
        const css = await weightCss(pkg, weight, cache);
        const expected = `${name}-${subset}-${weight}-normal`;
        const matches = [...css.matchAll(/\/\*\s*([^*]+?)\s*\*\/\s*(@font-face\s*\{[\s\S]*?\})/g)];
        const match = matches.find((item) => item[1].trim() === expected);
        if (!match) throw new Error(`Font fixture: ${expected} CSS bloğu bulunamadı (${pkg}/${weight})`);
        const source = match[2].match(/url\(\s*['"]?\.\/files\/([^)'"]+\.woff2)['"]?\s*\)/);
        if (!source) throw new Error(`Font fixture: ${expected} WOFF2 kaynağı bulunamadı`);
        const filename = source[1];
        files.set(filename, resolve('node_modules', pkg, 'files', filename));
        const block = match[2].replace(/src:\s*[\s\S]*?;/, `src: url('https://fonts.gstatic.com/mock/${filename}') format('woff2');`);
        blocks.push(`/* ${expected} */\n${block}`);
      }
    }
  }

  return { css: blocks.join('\n'), files };
}
