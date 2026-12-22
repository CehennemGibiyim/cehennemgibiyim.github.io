// GitHub'daki herkese açık projelerinden data.json üretir (GitHub Actions içinde çalışır).
// Sayfa bu dosyayı okuduğu için ziyaretçilerin tarayıcısı GitHub'ın istek sınırına takılmaz.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { aciklamalariYaz, metin } from './aciklama.mjs';

const USER = process.env.GH_USER || 'CehennemGibiyim';
const TOKEN = process.env.GITHUB_TOKEN || '';
const API = process.env.GH_API || 'https://api.github.com';
const H = { 'User-Agent': 'portfolio-data', Accept: 'application/vnd.github+json', ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) };

async function get(path, accept) {
  for (let deneme = 1; ; deneme++) {
    let r = null;
    try { r = await fetch(API + path, { headers: accept ? { ...H, Accept: accept } : H }); } catch { /* ağ hatası */ }
    if (r && (r.status === 403 || r.status === 429)) { console.error('GitHub istek sınırına takıldı; data.json değiştirilmedi.'); process.exit(1); }
    // Geçici sunucu hatası "bu bilgi yok" sayılmasın (sürüm/README boş görünür, sonraki turda bildirim tekrar gider)
    if (!r || r.status >= 500) {
      if (deneme >= 4) { console.error(`GitHub yanıt vermiyor (${path}); data.json değiştirilmedi.`); process.exit(1); }
      await new Promise((ok) => setTimeout(ok, deneme * 2000));
      continue;
    }
    if (!r.ok) return null;
    try { return accept ? await r.text() : await r.json(); } catch { return null; }
  }
}

// GitHub istatistikleri arka planda hesaplar ve ilk istekte 202 + boş yanıt döner; biraz bekleyip yeniden dener.
// Alınamazsa null döner (eski değer korunur).
async function getStats(path) {
  for (let i = 0; i < 5; i++) {
    let r;
    try { r = await fetch(API + path, { headers: H }); } catch { return null; }
    if (r.status === 202) { await new Promise((ok) => setTimeout(ok, 3000)); continue; }
    if (r.status === 204) return [];
    if (!r.ok) return null;
    try { return await r.json(); } catch { return null; }
  }
  return null;
}

// Dosya adından işletim sistemi (index.html içindekiyle aynı kural)
function osOf(name) {
  const n = name.toLowerCase();
  if (/\.(sha256|sha512|sha1|md5|sig|asc|blockmap|ya?ml|txt|json|pdb)$/.test(n)) return null;
  if (/\.(exe|msi|msix|msixbundle|appx|appxbundle)$/.test(n)) return 'windows';
  if (/\.(dmg|pkg)$/.test(n)) return 'macos';
  if (/\.(appimage|deb|rpm|snap|flatpak)$/.test(n)) return 'linux';
  if (/\.(apk|aab)$/.test(n)) return 'android';
  if (/\.(zip|7z|rar|tar\.gz|tgz|tar\.xz|gz)$/.test(n)) {
    if (/mac|osx|darwin/.test(n)) return 'macos';
    if (/linux/.test(n)) return 'linux';
    if (/android/.test(n)) return 'android';
    if (/win|x64|x86/.test(n)) return 'windows';
    return 'other';
  }
  return null;
}

// README'nin ilk anlamlı paragrafı (GitHub açıklaması boşsa kullanılır)
function readmeSummary(md) {
  if (!md) return '';
  const clean = md.replace(/<!--[\s\S]*?-->/g, '');
  for (const para of clean.split(/\r?\n\s*\r?\n/)) {
    const lines = para.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length || /^(#|>|\||[-*+] |\d+\.|```|!\[|\[!\[|<)/.test(lines[0]) || /^[-=_*]{3,}$/.test(lines[0])) continue;
    let t = lines.join(' ').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[`*_~]/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (t.length < 12 || /^https?:\/\/\S+$/.test(t)) continue;
    if (t.length > 170) {
      const cut = t.slice(0, 170), i = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf(': '));
      t = i > 60 ? cut.slice(0, i + 1) : cut.replace(/\s+\S*$/, '') + '…';
    }
    return t;
  }
  const h = clean.split(/\r?\n/).find((l) => /^#{1,3}\s+\S/.test(l));
  return h ? h.replace(/^#+\s+/, '').replace(/[`*_]/g, '').trim() : '';
}

// Depodaki simge dosyası: icon / logo / favicon / app-icon (png, svg, ico, webp, jpg)
const ICON_RE = /(^|\/)(app-?icon|icon|logo|favicon)[-_]?\d*\.(png|svg|ico|webp|jpg|jpeg)$/i;
function pickIcon(tree) {
  const files = (tree || []).filter((f) => f.type === 'blob' && ICON_RE.test(f.path) && !/node_modules|\.git\//.test(f.path));
  const score = (f) => f.path.split('/').length * 10 + (/\.(png|svg|webp)$/i.test(f.path) ? 0 : 5) + (/favicon/i.test(f.path) ? 3 : 0);
  files.sort((a, b) => score(a) - score(b));
  return files[0] ? files[0].path : '';
}
// Depoda simge yoksa projenin sitesindeki favicon
async function siteIcon(site) {
  try {
    const r = await fetch(site, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return '';
    const html = await r.text();
    const tag = html.match(/<link[^>]+rel=["'](?:shortcut )?icon["'][^>]*>/i) || html.match(/<link[^>]+rel=["']apple-touch-icon["'][^>]*>/i);
    const href = tag && tag[0].match(/href=["']([^"']+)["']/i);
    if (!href) return '';
    if (href[1].startsWith('data:')) return href[1].length < 30000 ? href[1] : '';
    return new URL(href[1], site).href;
  } catch { return ''; }
}

// Sürüm notu: markdown işaretlerinden arındırılmış kısa metin
function cleanNotes(md) {
  if (!md) return '';
  const t = md.replace(/<!--[\s\S]*?-->/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s*/gm, '').replace(/[`*_~>]/g, '').replace(/<[^>]+>/g, '').replace(/\r/g, '').replace(/\n{2,}/g, '\n').trim();
  return t.length > 400 ? t.slice(0, 397).trimEnd() + '…' : t;
}

// README'deki ekran görüntüleri (rozetler ve SVG'ler hariç, en çok 4)
const IMG_RE = /!\[[^\]]*\]\(\s*<?([^)\s>]+)>?[^)]*\)|<img[^>]+src=["']([^"']+)["']/gi;
function shotsOf(md, r) {
  if (!md) return [];
  const out = [];
  for (const m of md.matchAll(IMG_RE)) {
    let u = (m[1] || m[2] || '').trim();
    if (!u || /^data:/i.test(u) || /shields\.io|badge|badgen|travis-ci|codecov|placeholder|placehold\.co|dummyimage|\/(actions|workflows)\/|\.svg(\?|$)/i.test(u)) continue;
    if (!/^https?:/i.test(u)) u = `https://raw.githubusercontent.com/${USER}/${r.name}/${r.default_branch}/${u.replace(/^\.?\//, '')}`;
    u = u.replace(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\//i, 'https://github.com/$1/$2/raw/');
    if (!out.includes(u)) out.push(u);
    if (out.length >= 4) break;
  }
  return out;
}

// Releases kullanmayan projeler için: depoya doğrudan konmuş yükleyici dosyaları
const PKG_RE = /\.(exe|msi|msix|appx|dmg|pkg|appimage|deb|rpm|apk|rar|7z|zip)$/i;
function filesOf(tree, r) {
  const list = (tree || []).filter((f) => f.type === 'blob' && PKG_RE.test(f.path)
    && !/node_modules|(^|\/)(tests?|examples?|samples?)\//i.test(f.path)
    && f.size >= (/\.(zip|rar|7z)$/i.test(f.path) ? 200000 : 50000)
    && !(/\.zip$/i.test(f.path) && /source|src|backup/i.test(f.path)));
  return list.slice(0, 8).map((f) => {
    const name = f.path.split('/').pop();
    return { name, size: f.size, os: osOf(name), url: `https://github.com/${USER}/${r.name}/raw/${encodeURIComponent(r.default_branch)}/${f.path.split('/').map(encodeURIComponent).join('/')}` };
  }).filter((f) => f.os);
}

async function releaseOf(name) {
  const list = ((await get(`/repos/${USER}/${name}/releases?per_page=20`)) || []).filter((x) => !x.draft);
  const sorted = list.slice().sort((x, y) => new Date(y.published_at || y.created_at) - new Date(x.published_at || x.created_at));
  const r = sorted[0];
  if (!r) return null;
  const assets = [];
  const assetByHash = new Map();
  for (const a of (r.assets || []).map((a) => ({ name: a.name, url: a.browser_download_url, size: a.size, downloads: a.download_count, os: osOf(a.name), sha256: (a.digest || '').replace(/^sha256:/, '') }))) {
    if (!a.os) continue;
    // GitHub aynı dosyayı farklı adlarla yükleyebiliyor; hash aynıysa yalnızca birini göster.
    if (a.sha256 && assetByHash.has(a.sha256)) {
      const i = assetByHash.get(a.sha256);
      if ((a.downloads || 0) > (assets[i].downloads || 0)) assets[i] = a;
      continue;
    }
    if (a.sha256) assetByHash.set(a.sha256, assets.length);
    assets.push(a);
  }
  const downloadsTotal = list.reduce((s, x) => s + (x.assets || []).reduce((t, y) => t + (y.download_count || 0), 0), 0);
  return { tag: r.tag_name || r.name || '', name: r.name || '', url: r.html_url, pre: !!r.prerelease, date: r.published_at || '', notes: cleanNotes(r.body), downloadsTotal, assets,
    history: sorted.slice(0, 5).map((x) => ({ tag: x.tag_name || x.name || '', date: x.published_at || '', url: x.html_url, pre: !!x.prerelease, notes: cleanNotes(x.body) })) };
}

const kaynak = new Map();   // otomatik açıklama için README metni ve dosya yolları (data.json'a yazılmaz)
const dosyaYollari = (tree) => (tree || []).filter((f) => f.type === 'blob' && !/(^|\/)(node_modules|vendor|dist|build|__pycache__)\//.test(f.path))
  .map((f) => f.path).sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b)).slice(0, 40);
async function build(r) {
  const [langs, release, readme, tree, weeks] = await Promise.all([
    get(`/repos/${USER}/${r.name}/languages`),
    releaseOf(r.name),
    get(`/repos/${USER}/${r.name}/readme`, 'application/vnd.github.raw+json'),
    get(`/repos/${USER}/${r.name}/git/trees/${encodeURIComponent(r.default_branch)}?recursive=1`),
    getStats(`/repos/${USER}/${r.name}/stats/commit_activity`),
  ]);
  let site = (r.homepage || '').trim();
  if (site && !/^https?:\/\//i.test(site)) site = 'https://' + site;
  if (!site && r.has_pages) site = `https://${USER.toLowerCase()}.github.io/${encodeURIComponent(r.name)}/`;

  const path = pickIcon(tree && tree.tree);
  let icon = '';
  if (path) {
    const enc = path.split('/').map(encodeURIComponent).join('/');
    // raw.githubusercontent SVG'yi resim olarak göstermez; SVG için jsDelivr kullanılır
    icon = /\.svg$/i.test(path)
      ? `https://cdn.jsdelivr.net/gh/${USER}/${r.name}@${r.default_branch}/${enc}`
      : `https://raw.githubusercontent.com/${USER}/${r.name}/${r.default_branch}/${enc}`;
  } else if (site) icon = await siteIcon(site);

  kaynak.set(r.name, { readme: metin(readme), files: dosyaYollari(tree && tree.tree) });

  return {
    name: r.name, url: r.html_url, description: r.description || '', readme: readmeSummary(readme),
    language: r.language || '', langs: langs || {}, topics: r.topics || [], stars: r.stargazers_count || 0,
    created_at: r.created_at, pushed_at: r.pushed_at, homepage: r.homepage || '', site, icon, release,
    files: filesOf(tree && tree.tree, r), shots: shotsOf(readme, r),
    activity: Array.isArray(weeks) ? weeks.slice(-12).map((w) => w.total) : null,
  };
}

const cfg = existsSync('config.json') ? JSON.parse(readFileSync('config.json', 'utf8')) : {};
const hide = (cfg.hide || []).map((x) => String(x).toLowerCase());

// GitHub profil sayfası için README metni (son güncellenen 8 proje)
function profileReadme(list) {
  const site = `https://${USER.toLowerCase()}.github.io/`;
  const esc = (t) => String(t || '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
  const rows = list.slice(0, 8).map((r) => {
    const d = new Date(r.pushed_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    const rel = r.release ? `[${r.release.tag}](${r.release.url})` : '—';
    const web = r.site ? ` · [Site](${r.site})` : '';
    const text = esc((r.i18n && r.i18n.tr) || r.description || r.readme);
    const summary = text.length > 160 ? text.slice(0, 160).replace(/\s+\S*$/, '') + '…' : text;
    return `| [${r.name}](${r.url})${web} | ${summary} | ${rel} | ${d} |`;
  });
  return `# Merhaba, ben Mustafa 👋\n\nWeb, sistem araçları ve uygulama projeleri geliştiriyorum.\n\n🌐 **Portfolyo:** ${site}\n\n## Projelerim (son güncellemeye göre)\n\n| Proje | Açıklama | Son sürüm | Güncelleme |\n| --- | --- | --- | --- |\n${rows.join('\n')}\n\n_Bu sayfa ${site} deposundaki bir betikle otomatik güncellenir._\n`;
}

// Atom (RSS) akışları: her dil için başlık, etkinlik adı ve proje özeti yerelleştirilir.
const FEED_LANG = {
  tr: { title: 'Güncellemeler', published: 'yayınlandı', updated: 'güncellendi' },
  en: { title: 'Updates', published: 'published', updated: 'updated' },
  ru: { title: 'Обновления', published: 'опубликован', updated: 'обновлён' },
  az: { title: 'Yeniləmələr', published: 'yayımlandı', updated: 'yeniləndi' },
  kk: { title: 'Жаңартулар', published: 'жарияланды', updated: 'жаңартылды' },
  uz: { title: 'Yangilanishlar', published: 'chop etildi', updated: 'yangilandi' },
  ku: { title: 'Nûkirin', published: 'weşandin', updated: 'nûkirin' },
  ar: { title: 'التحديثات', published: 'نُشر', updated: 'حُدّث' },
  fa: { title: 'به‌روزرسانی‌ها', published: 'منتشر شد', updated: 'به‌روزرسانی شد' },
  ur: { title: 'اپ ڈیٹس', published: 'شائع ہوا', updated: 'اپ ڈیٹ ہوا' },
  he: { title: 'עדכונים', published: 'פורסם', updated: 'עודכן' }
};
function atomFeed(list, lang = 'tr') {
  const site = `https://${USER.toLowerCase()}.github.io/`;
  const t = FEED_LANG[lang] || FEED_LANG.tr;
  const file = lang === 'tr' ? 'feed.xml' : `feed-${lang}.xml`;
  const x = (v) => String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const summary = (r) => (r.i18n && (r.i18n[lang] || r.i18n.en || r.i18n.tr)) || r.description || r.readme;
  const entries = [];
  for (const r of list) {
    if (r.release && r.release.date) {
      // Sürüm notları tekrarlayan otomatik changelog satırları içerebilir; akışta proje özetini kullan.
      entries.push({ id: r.release.url, title: `${r.name} ${r.release.tag} ${t.published}`, date: r.release.date, link: r.release.url, sum: summary(r) });
    }
    entries.push({ id: `${r.url}#guncelleme-${r.pushed_at}`, title: `${r.name} ${t.updated}`, date: r.pushed_at, link: r.site || r.url, sum: summary(r) });
  }
  entries.sort((a, b) => new Date(b.date) - new Date(a.date));
  const items = entries.slice(0, 30).map((e) => `  <entry>\n    <id>${x(e.id)}</id>\n    <title>${x(e.title)}</title>\n    <updated>${new Date(e.date).toISOString()}</updated>\n    <link href="${x(e.link)}"/>\n    <summary>${x(e.sum)}</summary>\n  </entry>`);
  const updated = entries.length ? new Date(entries[0].date).toISOString() : new Date().toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="${lang}">\n  <title>Mustafa UYGUR | ${x(t.title)}</title>\n  <id>${site}</id>\n  <link href="${site}${file}" rel="self"/>\n  <link href="${site}"/>\n  <updated>${updated}</updated>\n  <author><name>Mustafa UYGUR</name></author>\n${items.join('\n')}\n</feed>\n`;
}

// Sitemap'ın lastmod alanı, listelenen projelerin en son güncelleme tarihinden türetilir.
function sitemapXml(list) {
  const site = `https://${USER.toLowerCase()}.github.io/`;
  const latest = list.reduce((value, r) => !value || r.pushed_at > value ? r.pushed_at : value, '');
  const lastmod = (latest || new Date().toISOString()).slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${site}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>daily</changefreq>\n  </url>\n</urlset>\n`;
}

const all = [];
for (let page = 1; ; page++) {
  const l = await get(`/users/${USER}/repos?per_page=100&sort=pushed&page=${page}`);
  if (!l || !l.length) break;
  all.push(...l);
  if (l.length < 100) break;
}
if (!all.length) { console.error('Depo listesi alınamadı; data.json değiştirilmedi.'); process.exit(1); }

const own = all.filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== `${USER}.github.io`.toLowerCase() && !hide.includes(r.name.toLowerCase()));
const repos = [];
for (let i = 0; i < own.length; i += 5) repos.push(...(await Promise.all(own.slice(i, i + 5).map(build))));
repos.sort((a, b) => b.pushed_at.localeCompare(a.pushed_at));

// Hiçbir şey değişmediyse dosyayı yeniden yazma (gereksiz commit olmasın)
const old = existsSync('data.json') ? JSON.parse(readFileSync('data.json', 'utf8')) : null;
// İstatistik bu sefer alınamadıysa son bilinen değeri koru
const prevActivity = Object.fromEntries(((old && old.repos) || []).map((x) => [x.name, x.activity]));
for (const x of repos) if (!x.activity) x.activity = prevActivity[x.name] || [];

// Çok dilli açıklamalar: kaynak metin aciklama-kaynak.json içindeki ayrıntılı Türkçe açıklamadır;
// Copilot bu metni diğer 10 dile çevirir (yalnızca Actions'ta, ACIKLAMA=1 iken)
let kaynakMetin = {};
try { if (existsSync('aciklama-kaynak.json')) kaynakMetin = JSON.parse(readFileSync('aciklama-kaynak.json', 'utf8')); } catch { console.error('aciklama-kaynak.json okunamadı; açıklamalar çevrilemeyecek.'); }
let onbellek = { repos: {} };
try { if (existsSync('aciklamalar.json')) onbellek = JSON.parse(readFileSync('aciklamalar.json', 'utf8')); } catch { console.error('aciklamalar.json okunamadı; yeniden oluşturulacak.'); }
const onceki = JSON.stringify(onbellek);
if (process.env.ACIKLAMA === '1') {
  await aciklamalariYaz(repos.map((x) => ({ name: x.name, kaynak: kaynakMetin[x.name] || '', description: x.description, ozet: x.readme, language: x.language, topics: x.topics, ...kaynak.get(x.name) })), onbellek);
}
if (JSON.stringify(onbellek) !== onceki) writeFileSync('aciklamalar.json', JSON.stringify(onbellek, null, 1) + '\n');
for (const x of repos) { const d = onbellek.repos && onbellek.repos[x.name] && onbellek.repos[x.name].d; if (d) x.i18n = d; }

// Yeni sürüm yayınlandıysa bildirim metni hazırla (Actions Telegram'a gönderir)
if (old) {
  const prev = Object.fromEntries((old.repos || []).map((x) => [x.name, x.release && x.release.tag]));
  const notes = repos.filter((x) => x.release && x.release.tag && prev[x.name] !== x.release.tag)
    .map((x) => `🚀 ${x.name} ${x.release.tag} yayınlandı\n${x.release.url}`);
  if (notes.length) writeFileSync('new-releases.txt', notes.join('\n\n'));
}
const profile = profileReadme(repos);
const feedFiles = Object.fromEntries(Object.keys(FEED_LANG).map((lang) => [lang === 'tr' ? 'feed.xml' : `feed-${lang}.xml`, atomFeed(repos, lang)]));
const sitemap = sitemapXml(repos);
const sameFile = (file, content) => existsSync(file) && readFileSync(file, 'utf8') === content;
if (old && JSON.stringify(old.repos) === JSON.stringify(repos) && JSON.stringify(old.hide || []) === JSON.stringify(cfg.hide || []) && JSON.stringify(old.descriptions || {}) === JSON.stringify(cfg.descriptions || {}) && sameFile('profile-readme.md', profile) && Object.entries(feedFiles).every(([file, content]) => sameFile(file, content)) && sameFile('sitemap.xml', sitemap) && existsSync('stats.json')) { console.log('Değişiklik yok.'); process.exit(0); }
writeFileSync('data.json', JSON.stringify({ generated: new Date().toISOString(), user: USER, hide: cfg.hide || [], descriptions: cfg.descriptions || {}, repos }, null, 1));
writeFileSync('profile-readme.md', profile);
for (const [file, content] of Object.entries(feedFiles)) writeFileSync(file, content);
writeFileSync('sitemap.xml', sitemap);

// Günlük indirme geçmişi (son 90 gün): sayfadaki grafik bunu kullanır
{
  const today = new Date().toISOString().slice(0, 10);
  let stats = { days: {} };
  try { if (existsSync('stats.json')) stats = JSON.parse(readFileSync('stats.json', 'utf8')); } catch { stats = { days: {} }; }
  if (!stats.days) stats.days = {};
  const per = {};
  let total = 0;
  for (const r of repos) { const n = (r.release && r.release.downloadsTotal) || 0; per[r.name] = n; total += n; }
  stats.days[today] = { total, repos: per };
  for (const k of Object.keys(stats.days).sort().slice(0, -90)) delete stats.days[k];
  writeFileSync('stats.json', JSON.stringify(stats));
}
console.log(`${repos.length} proje yazıldı.`);
