import assert from 'node:assert/strict';
import { parseFeedXml, parseSitemapXml } from './xml-utils.mjs';

const feed = (body, updated = '2026-12-22T20:59:45.000Z') => `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="tr">
  <title>Test &amp; Test</title>
  <link rel="self" href="feed.xml"/>
  <updated>${updated}</updated>
  ${body}
</feed>`;
const entry = (id, date = '2026-12-22T20:59:45.000Z') => `<entry><id>${id}</id><updated>${date}</updated></entry>`;

const parsed = parseFeedXml(feed(entry('https://example.test/?a=1&amp;b=2')), 'tr', 'feed.xml');
assert.equal(parsed.entries[0].id, 'https://example.test/?a=1&b=2', 'entity escaping parser tarafından çözülmeli');
assert.throws(() => parseFeedXml(feed(entry('a')).replace('</feed>', ''), 'tr', 'feed.xml'), /XML/i);
assert.throws(() => parseFeedXml(feed(entry('a') + entry('a')), 'tr', 'feed.xml'), /mükerrer entry id/);
assert.throws(() => parseFeedXml(feed(entry('a', '2026-02-30T10:00:00Z')), 'tr', 'feed.xml'), /geçersiz entry updated/);
assert.throws(() => parseFeedXml(feed(entry('a&bogus;')), 'tr', 'feed.xml'), /XML|entity|escape/i);
assert.throws(() => parseFeedXml(feed(entry('a')).replace('<feed ', '<!DOCTYPE feed><feed '), 'tr', 'feed.xml'), /DOCTYPE/);
assert.throws(() => parseFeedXml(feed('<entry><id>a</id></entry>'), 'tr', 'feed.xml'), /updated|XML/i);

const sitemap = (body) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
const url = (loc, lastmod = '2026-12-22') => `<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>`;
assert.equal(parseSitemapXml(sitemap(url('https://example.test/'))).urls.length, 1);
assert.throws(() => parseSitemapXml(sitemap(url('https://example.test/') + url('https://example.test/'))), /mükerrer url/);
assert.throws(() => parseSitemapXml(sitemap(url('https://example.test/', '2026-02-30'))), /geçersiz lastmod/);
assert.throws(() => parseSitemapXml(sitemap(url('not a url'))), /geçersiz loc/);
assert.throws(() => parseSitemapXml(sitemap('<url><loc>https://example.test/</loc>')), /lastmod|XML/i);

console.log('OK XML parser: escaping, malformed XML, mükerrer kayıt ve tarih testleri');
