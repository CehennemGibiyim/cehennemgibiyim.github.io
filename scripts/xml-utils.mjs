import { XMLParser, XMLValidator } from 'fast-xml-parser';
import { SaxesParser } from 'saxes';

const asArray = (value) => value == null ? [] : (Array.isArray(value) ? value : [value]);
export const xmlText = (value) => typeof value === 'string' ? value.trim() : '';

function validDate(value) {
  const input = xmlText(value);
  if (!input || Number.isNaN(Date.parse(input))) return false;
  const match = input.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);
  if (!match) return true;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function parseDocument(xml) {
  // Saxes, fast-xml-parser'ın sessiz bıraktığı bilinmeyen entity'leri de reddeder.
  const strict = new SaxesParser({ xmlns: true });
  let strictError;
  strict.on('error', (error) => { strictError ||= error; });
  strict.on('doctype', () => { strictError ||= new Error('DOCTYPE/entity declaration kabul edilmiyor'); });
  try {
    strict.write(xml).close();
  } catch (error) {
    strictError ||= error;
  }
  if (strictError) throw new Error(`XML sözdizimi/escaping hatası: ${strictError.message}`);
  const validation = XMLValidator.validate(xml);
  if (validation !== true) {
    const detail = validation.err || {};
    throw new Error(`XML sözdizimi hatası: ${detail.msg || 'geçersiz XML'}${detail.line ? ` (satır ${detail.line})` : ''}`);
  }
  return new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
    parseTagValue: false,
    trimValues: true
  }).parse(xml);
}

export function parseFeedXml(xml, lang, file) {
  const document = parseDocument(xml);
  const feed = document.feed;
  if (!feed) throw new Error(`${file}: Atom <feed> kök elemanı eksik`);
  if (feed['@_xml:lang'] !== lang) throw new Error(`${file}: xml:lang=${lang} olmalı`);
  const links = asArray(feed.link);
  const self = links.find((link) => link['@_rel'] === 'self');
  if (!self || !xmlText(self['@_href']).endsWith(file)) throw new Error(`${file}: self bağlantısı bulunamadı veya yanlış`);
  const entries = asArray(feed.entry);
  if (!entries.length) throw new Error(`${file}: en az bir entry gerekli`);
  const ids = new Set();
  for (const entry of entries) {
    const id = xmlText(entry.id);
    if (!id) throw new Error(`${file}: entry içinde id eksik`);
    if (ids.has(id)) throw new Error(`${file}: mükerrer entry id: ${id}`);
    ids.add(id);
    if (!validDate(entry.updated)) throw new Error(`${file}: geçersiz entry updated tarihi: ${id}`);
  }
  if (!validDate(feed.updated)) throw new Error(`${file}: geçersiz feed updated tarihi`);
  return { feed, links, entries, ids };
}

export function validateFeedXml(xml, lang, file) {
  return parseFeedXml(xml, lang, file);
}

export function parseSitemapXml(xml) {
  const document = parseDocument(xml);
  const urlset = document.urlset;
  if (!urlset) throw new Error('sitemap.xml: <urlset> kök elemanı eksik');
  const urls = asArray(urlset.url);
  if (!urls.length) throw new Error('sitemap.xml: en az bir url gerekli');
  const locations = new Set();
  for (const entry of urls) {
    const location = xmlText(entry.loc);
    if (!location) throw new Error('sitemap.xml: url içinde loc eksik');
    if (locations.has(location)) throw new Error(`sitemap.xml: mükerrer url: ${location}`);
    locations.add(location);
    try {
      const url = new URL(location);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('protokol');
    } catch {
      throw new Error(`sitemap.xml: geçersiz loc: ${location}`);
    }
    if (!validDate(entry.lastmod)) throw new Error(`sitemap.xml: geçersiz lastmod (${location})`);
  }
  return { urlset, urls, locations };
}

export function validateSitemapXml(xml) {
  return parseSitemapXml(xml);
}
