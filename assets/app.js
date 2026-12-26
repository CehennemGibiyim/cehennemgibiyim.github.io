(function () {
  var USER = 'CehennemGibiyim';
  var LANGS = { tr: { loc: 'tr-TR' }, en: { loc: 'en-US' }, ru: { loc: 'ru-RU' }, az: { loc: 'az-AZ' }, kk: { loc: 'kk-KZ' }, uz: { loc: 'uz-UZ' }, ku: { loc: 'tr-TR' }, ar: { loc: 'ar-u-nu-latn', rtl: true }, fa: { loc: 'fa-u-nu-latn-ca-gregory', rtl: true }, ur: { loc: 'ur-PK-u-nu-latn', rtl: true }, he: { loc: 'he-IL', rtl: true } };
  var LANG = 'tr';
  try { var savedLang = localStorage.getItem('lang'); if (savedLang && LANGS[savedLang]) LANG = savedLang; } catch (e) {}
  var LOC = LANGS[LANG].loc;
  // Seçili dile göre ondalık biçimi (Türkçede virgül, İngilizcede nokta…)
  function num(x, d) { return x.toLocaleString(LOC, { minimumFractionDigits: d, maximumFractionDigits: d }); }
  // Sağdan sola metinde Latin parçalar (sürüm etiketi, boyut) yer değiştirmesin diye yalıtılır
  function iso(t) { return '\u2068' + t + '\u2069'; }
  document.documentElement.lang = LANG;
  if (LANGS[LANG].rtl) {   // sağdan sola diller: yön ve yazı tipi
    document.documentElement.dir = 'rtl';
    var rtlFont = { he: 'Noto+Sans+Hebrew:wght@400;500;700', ur: 'Noto+Nastaliq+Urdu:wght@400;700' }[LANG] || 'Noto+Sans+Arabic:wght@400;500;700';
    var fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet'; fontLink.href = 'https://fonts.googleapis.com/css2?family=' + rtlFont + '&display=swap';
    fontLink.media = 'print'; fontLink.onload = function () { this.media = 'all'; };
    document.head.appendChild(fontLink);
  }
  var EMAIL = 'CehennemGibiyim@gmail.com';
  // Ziyaret sayacı (isteğe bağlı): goatcounter.com'da ücretsiz hesap açıp kodunu yaz, örn. 'mustafa'. Boşsa hiçbir şey yüklenmez.
  var GOATCOUNTER = '';
  if (GOATCOUNTER) {
    var gs = document.createElement('script');
    gs.async = true; gs.dataset.goatcounter = 'https://' + GOATCOUNTER + '.goatcounter.com/count'; gs.src = 'https://gc.zgo.at/count.js';
    document.head.appendChild(gs);
  }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {});
  function track(path, title) {
    try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: path, title: title || path, event: true }); } catch (e) {}
  }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // İlk boyamayı geciktirmeyen, sayfa yükünü azaltan işlerin ardından çalıştır.
  function afterFirstPaint(callback) {
    function run() {
      if ('requestIdleCallback' in window) window.requestIdleCallback(callback, { timeout: 1000 });
      else setTimeout(callback, 0);
    }
    if (document.readyState === 'complete') run();
    else window.addEventListener('load', run, { once: true });
  }

  document.getElementById('year').textContent = new Date().getFullYear();

  /* Mobil menü: modal olmayan disclosure; Escape ve bağlantı sonrası odak yönetimi */
  var burger = document.getElementById('burger'), menu = document.getElementById('menu');
  function setMenu(open, returnFocus) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    if (!open && returnFocus) burger.focus();
  }
  burger.addEventListener('click', function () {
    setMenu(!menu.classList.contains('open'), false);
  });
  menu.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '', target = href.length > 1 && href.charAt(0) === '#' ? document.getElementById(href.slice(1)) : null;
    setMenu(false, !target);
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus();
    }
  });
  function menuEscape(e) {
    if (e.key !== 'Escape' || !menu.classList.contains('open')) return;
    e.preventDefault();
    setMenu(false, true);
  }
  burger.addEventListener('keydown', menuEscape);
  menu.addEventListener('keydown', menuEscape);

  /* Menüde aktif bölüm */
  var links = document.querySelectorAll('nav a'), map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { links.forEach(function (a) { a.classList.remove('active'); }); if (map[e.target.id]) map[e.target.id].classList.add('active'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section').forEach(function (s) { io.observe(s); });

    /* Yetenek çubukları görününce dolsun */
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.style.width = e.target.dataset.v + '%'; so.unobserve(e.target); } });
    }, { threshold: .4 });
    document.querySelectorAll('.track i').forEach(function (i) { so.observe(i); });
  } else {
    document.querySelectorAll('.track i').forEach(function (i) { i.style.width = i.dataset.v + '%'; });
  }

  /* Yazan başlık */
  var typed = document.getElementById('typed');
  var WORDS = { en: ['Cleaning Staff', 'Independent Developer', 'Web & App Developer'], ru: ['Сотрудник службы уборки', 'Независимый разработчик', 'Разработчик сайтов и приложений'], az: ['Təmizlik işçisi', 'Müstəqil developer', 'Veb və tətbiq developeri'], ar: ['موظف نظافة', 'مطوّر مستقل', 'مطوّر مواقع وتطبيقات'], fa: ['کارمند نظافت', 'توسعه‌دهندهٔ مستقل', 'توسعه‌دهندهٔ وب و برنامه'], kk: ['Тазалық қызметкері', 'Тәуелсіз әзірлеуші', 'Веб және қосымша әзірлеушісі'], uz: ['Tozalash xodimi', 'Mustaqil dasturchi', 'Veb va ilova dasturchisi'], ku: ['Karmendê paqijiyê', 'Pêşdebirê serbixwe', 'Pêşdebirê web û sepanan'], ur: ['صفائی کارکن', 'آزاد ڈویلپر', 'ویب اور ایپ ڈویلپر'], he: ['עובד ניקיון', 'מפתח עצמאי', 'מפתח אתרים ואפליקציות'] };
    var words = WORDS[LANG] || ['Temizlik Personeli', 'Bağımsız Geliştirici', 'Web ve Uygulama Geliştirici'];
  if (reduce) { typed.textContent = words[0]; }
  else {
    var wi = 0, ci = 0, del = false;
    (function tick() {
      var w = words[wi];
      typed.textContent = w.slice(0, ci);
      var delay = del ? 40 : 85;
      if (!del && ci === w.length) { del = true; delay = 1500; }
      else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; delay = 350; }
      else { ci += del ? -1 : 1; }
      setTimeout(tick, delay);
    })();
  }

  /* Canlı panel */
  var fmt = function (n) { return num(Math.round(n), 0); };
  var projects = [];
  var ROW_H = 30, BOSS = 50000000;
  var rowsEl = document.getElementById('rows');
  var rowsIn = document.createElement('div');
  rowsIn.className = 'm-rows-in';
  rowsEl.appendChild(rowsIn);

  // "3 gün önce" gibi göreli zaman
  function ago(d) {
    if (!d) return '';
    var s = (Date.now() - d.getTime()) / 1000;
    if (s < 3600) return 'az önce';
    if (s < 86400) return Math.floor(s / 3600) + ' saat önce';
    var days = Math.floor(s / 86400);
    if (days < 30) return days === 0 ? 'bugün' : days + ' gün önce';
    if (days < 365) return Math.floor(days / 30) + ' ay önce';
    return Math.floor(days / 365) + ' yıl önce';
  }

  function fmtDate(d) { return d.toLocaleDateString(LOC); }

  // Satırları kurar. items sırası = gösterim sırası (en son güncellenen en üstte). Satırlar sabittir, oynamaz.
  function setMeterProjects(items) {
    rowsIn.innerHTML = '';
    var n = items.length;
    projects = items.map(function (it, i) {
      var p = { n: it.n };
      var r = document.createElement('div');
      r.className = 'row';
      r.style.transform = 'translateY(' + (i * ROW_H) + 'px)';
      var fill = document.createElement('div'); fill.className = 'fill';
      // En yeni %100, en eski %18: sıralamaya göre sabit genişlik
      fill.style.width = (n > 1 ? 100 - (82 * i / (n - 1)) : 100) + '%';
      var txt = document.createElement('div'); txt.className = 'txt';
      var left = document.createElement('span');
      var rk = document.createElement('span'); rk.className = 'rk'; rk.textContent = (i + 1) + '.';
      left.appendChild(rk); left.appendChild(document.createTextNode(it.n));
      var v = document.createElement('span'); v.className = 'v'; v.textContent = it.d ? fmtDate(it.d) : '';
      txt.appendChild(left); txt.appendChild(v);
      r.appendChild(fill); r.appendChild(txt);
      rowsIn.appendChild(r);
      p.el = r;
      return p;
    });
    rowsIn.style.height = (n * ROW_H) + 'px';
    render();
  }
  var hp = document.getElementById('hp'),
      timeEl = document.getElementById('time'), state = document.getElementById('state');
  var t = 0, boss = 31000000, startBoss = 31000000, phase = 'fight', wait = 0;

  function render() {
    var pct = Math.max(0, boss / BOSS * 100);
    hp.style.width = pct + '%';
    var s = Math.floor(t), mm = ('0' + Math.floor(s / 60)).slice(-2), ss = ('0' + (s % 60)).slice(-2);
    timeEl.textContent = mm + ':' + ss;
  }

  function step() {
    if (phase === 'fight') {
      t += 0.5;
      boss -= 140000 + Math.random() * 20000;
      if (boss <= 0) { boss = 0; phase = 'done'; wait = 5; state.textContent = 'Çözüldü'; state.classList.add('done'); }
    } else {
      wait -= 1;
      if (wait <= 0) { phase = 'fight'; t = 0; boss = startBoss = 31000000 + Math.floor(Math.random() * 12000000); state.textContent = 'Savaşta'; state.classList.remove('done'); }
    }
    render();
  }
  setMeterProjects([{ n: 'AoT-PNASF' }, { n: 'Personel26' }, { n: '08Analiz' }]);
  if (!reduce) setInterval(step, 500);

  /* Sinir ağı: fareye tepki verir */
  (function () {
    var c = document.getElementById('neural');
    var ctx = c.getContext('2d');
    var W = 0, H = 0, nodes = [], pulses = [], frame = 0, running = true, conf = num(0.94, 2);
    var animate = !reduce && window.innerWidth >= 700 && window.matchMedia('(hover: hover) and (pointer: fine)').matches, loopStarted = false;
    var mouse = { x: -9999, y: -9999, on: false };
    var LINK = 130, MR = 180;
    var glowEls = document.querySelectorAll('.glow-text'), gx = null, gy = null;

    // Yazı renginin parlayan noktası: imleç varsa imleci, yoksa ağdaki sinyali izler
    function updateGlow() {
      var r = c.getBoundingClientRect(), tx, ty;
      if (mouse.on) { tx = mouse.x + r.left; ty = mouse.y + r.top; }
      else if (pulses.length) {
        var pl = pulses[0], A = nodes[pl.a], B = nodes[pl.b];
        if (A && B) { tx = r.left + A.x + (B.x - A.x) * pl.t; ty = r.top + A.y + (B.y - A.y) * pl.t; }
      }
      if (tx === undefined) { tx = r.left + W / 2; ty = r.top + H / 2; }
      if (gx === null) { gx = tx; gy = ty; }
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glowEls.forEach(function (g) {
        var b = g.getBoundingClientRect();
        g.style.setProperty('--gx', (gx - b.left) + 'px');
        g.style.setProperty('--gy', (gy - b.top) + 'px');
      });
    }

    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      c.width = W * dpr; c.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(120, Math.max(30, Math.round(W * H / 15000)));
      nodes = [];
      for (var i = 0; i < n; i++) {
        nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: 1.4 + Math.random() * 1.6 });
      }
      pulses = [];
      if (reduce) draw();
    }

    function neighbors(i) {
      var a = nodes[i], out = [];
      for (var j = 0; j < nodes.length; j++) {
        if (j === i) continue;
        var dx = a.x - nodes[j].x, dy = a.y - nodes[j].y;
        if (dx * dx + dy * dy < LINK * LINK) out.push(j);
      }
      return out;
    }

    function spawnPulse() {
      var start;
      if (mouse.on) {
        var best = -1, bd = 1e9;
        nodes.forEach(function (nd, i) { var d = Math.hypot(nd.x - mouse.x, nd.y - mouse.y); if (d < bd) { bd = d; best = i; } });
        start = best;
      } else start = Math.floor(Math.random() * nodes.length);
      var nb = neighbors(start);
      if (!nb.length) return;
      pulses.push({ a: start, b: nb[Math.floor(Math.random() * nb.length)], t: 0, hops: 0 });
    }

    function step() {
      nodes.forEach(function (n) {
        if (mouse.on) {
          var dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
          if (d < MR && d > 30) { var f = (1 - d / MR) * 0.035; n.vx += dx / d * f; n.vy += dy / d * f; }
        }
        n.vx *= 0.985; n.vy *= 0.985;
        var sp = Math.hypot(n.vx, n.vy);
        if (sp < 0.12) { n.vx += (Math.random() - .5) * .04; n.vy += (Math.random() - .5) * .04; }
        if (sp > 1.4) { n.vx *= 1.4 / sp; n.vy *= 1.4 / sp; }
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) { n.vx *= -1; n.x = Math.max(0, Math.min(W, n.x)); }
        if (n.y < 0 || n.y > H) { n.vy *= -1; n.y = Math.max(0, Math.min(H, n.y)); }
      });
      pulses.forEach(function (p) { p.t += 0.045; });
      pulses = pulses.filter(function (p) {
        if (p.t < 1) return true;
        if (p.hops >= 5) return false;
        var nb = neighbors(p.b).filter(function (j) { return j !== p.a; });
        if (!nb.length) return false;
        p.a = p.b; p.b = nb[Math.floor(Math.random() * nb.length)]; p.t = 0; p.hops++;
        return true;
      });
      if (frame % 22 === 0 && pulses.length < 14) spawnPulse();
      if (frame % 12 === 0) conf = num(0.86 + Math.random() * 0.13, 2);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      var i, j, a, b, d, al;
      ctx.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j]; d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            al = (1 - d / LINK) * 0.28;
            ctx.strokeStyle = 'rgba(255,130,80,' + al + ')';
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      if (mouse.on) {
        for (i = 0; i < nodes.length; i++) {
          a = nodes[i]; d = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (d < MR) {
            al = (1 - d / MR) * 0.75;
            ctx.strokeStyle = 'rgba(255,170,70,' + al + ')';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
          }
        }
        ctx.lineWidth = 1;
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        var near = mouse.on ? Math.max(0, 1 - Math.hypot(a.x - mouse.x, a.y - mouse.y) / MR) : 0;
        ctx.fillStyle = near > 0 ? 'rgba(255,' + Math.round(130 + 90 * near) + ',70,' + (0.55 + near * 0.45) + ')' : 'rgba(255,140,90,.55)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r + near * 2, 0, 6.2832); ctx.fill();
      }
      pulses.forEach(function (p) {
        var A = nodes[p.a], B = nodes[p.b]; if (!A || !B) return;
        var x = A.x + (B.x - A.x) * p.t, y = A.y + (B.y - A.y) * p.t;
        var g = ctx.createRadialGradient(x, y, 0, x, y, 12);
        g.addColorStop(0, 'rgba(255,230,160,.95)'); g.addColorStop(1, 'rgba(255,120,60,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 12, 0, 6.2832); ctx.fill();
      });
      if (mouse.on) {
        ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 5, 0, 6.2832);
        ctx.fillStyle = 'rgba(255,200,120,.95)'; ctx.fill();
        ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 14 + Math.sin(frame / 8) * 2, 0, 6.2832);
        ctx.strokeStyle = 'rgba(255,170,70,.5)'; ctx.stroke();
        ctx.font = '13px "IBM Plex Sans", sans-serif';
        ctx.fillStyle = 'rgba(255,214,160,.9)';
        ctx.textAlign = 'left';
        ctx.fillText(tx('çıkarım') + ' ' + conf, mouse.x + 20, mouse.y - 14);
      }
    }

    function loop() {
      if (!animate || !running || document.hidden) { loopStarted = false; return; }
      frame++; step(); draw(); updateGlow();
      requestAnimationFrame(loop);
    }
    function startAnimation() {
      if (!animate || reduce || loopStarted || document.hidden) {
        if (!animate && !reduce) draw();
        return;
      }
      loopStarted = true;
      loop();
    }

    window.addEventListener('pointermove', function (e) {
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true;
    });
    function leave() { mouse.on = false; mouse.x = mouse.y = -9999; }
    document.documentElement.addEventListener('pointerleave', leave);
    window.addEventListener('blur', leave);
    var rt; window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (window.innerWidth !== W) {
          animate = !reduce && window.innerWidth >= 700 && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
          size();
          startAnimation();
          return;
        }
        // Yalnızca yükseklik değiştiyse (mobil adres çubuğu) ağı bozmadan tuvali uzat
        var d = Math.min(window.devicePixelRatio || 1, 2);
        H = window.innerHeight; c.width = W * d; c.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
        if (reduce) draw();
      }, 200);
    });
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) startAnimation();
    });
    size();
    startAnimation();
  })();

  /* Profil fotoğrafı: yıldızlar sarmal çizerek toplanır ve fotoğrafı piksel piksel oluşturur */
  (function () {
    var box = document.getElementById('portrait'), cv = document.getElementById('portraitCanvas'), img = document.getElementById('portraitImg');
    if (!box || !cv || !img || reduce || !cv.getContext) return;
    var ctx = cv.getContext('2d');

    var ASSEMBLE = 6;      // fotoğrafın tamamlanma süresi (sn)
    var HOLD = 1.2;        // fare gidince bekleme (sn)
    var DECAY = 9;         // dağılma süresi (sn)
    var MAXP = 130000;     // en çok yıldız sayısı
    var LUM_MIN = 22;      // bundan koyu pikseller şeffaf kalır
    var S = 3, ARMS = 3, M = 3200, RMIN = 6;   // sarmal sayısı, kol sayısı, sarmal yıldız sayısı

    var W = 0, H = 0, R = 0, N = 0, imgData = null, buf32 = null;
    var tx, ty, px, py, vx, vy, tr, tg, tb, thr, on;      // fotoğrafı oluşturan yıldızlar (her biri 1 piksel)
    var swirls = [], sr, sa, sj, svr, ssw, sbr, spx, spy; // sürekli çıkan sarmal yıldızları
    var p = 0, active = 0, idleFor = 0, hovering = false, mouse = null;
    var visible = false, looping = false, last = 0, ready = false;
    var noHover = !!(window.matchMedia && window.matchMedia('(hover: none)').matches);
    var PAL = [[255, 240, 200], [255, 172, 72], [255, 112, 62]];

    function newSwirl(s, ageFrac) {
      s.k = 0.9 + Math.random() * 0.9;
      s.dir = Math.random() < 0.5 ? -1 : 1;
      s.rotSpeed = (0.35 + Math.random() * 0.5) * s.dir;
      s.life = 9 + Math.random() * 5;
      s.age = (ageFrac || 0) * s.life;
      s.ox = (Math.random() - 0.5) * W * 0.22;
      s.oy = (Math.random() - 0.5) * H * 0.22;
      s.rot = Math.random() * 6.283;
    }

    function build() {
      var r = box.getBoundingClientRect();
      W = Math.max(2, Math.round(r.width)); H = Math.max(2, Math.round(r.height));
      R = 0.62 * W;
      cv.width = W; cv.height = H;
      imgData = ctx.createImageData(W, H);
      buf32 = new Uint32Array(imgData.data.buffer);

      // Fotoğrafı tuvale ölçekle ve piksellerini oku
      var iw = img.naturalWidth, ih = img.naturalHeight;
      var off = document.createElement('canvas'); off.width = W; off.height = H;
      var o = off.getContext('2d', { willReadFrequently: true });
      var sc = Math.max(W / iw, H / ih), dw = iw * sc, dh = ih * sc;
      o.drawImage(img, (W - dw) / 2, (H - dh) * 0.3, dw, dh);
      var d = o.getImageData(0, 0, W, H).data;

      // Her yıldız 1 piksel; çok fazla olursa aralıklı örnekle
      var step = 1, count, x, y, i;
      for (;;) {
        count = 0;
        for (y = 0; y < H; y += step) for (x = 0; x < W; x += step) {
          i = (y * W + x) * 4;
          if (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2] >= LUM_MIN) count++;
        }
        if (count <= MAXP) break;
        step++;
      }
      N = count;
      tx = new Float32Array(N); ty = new Float32Array(N); px = new Float32Array(N); py = new Float32Array(N);
      vx = new Float32Array(N); vy = new Float32Array(N); thr = new Float32Array(N);
      tr = new Uint8Array(N); tg = new Uint8Array(N); tb = new Uint8Array(N); on = new Uint8Array(N);
      active = 0;
      var k = 0, maxd = 0.7071 * W;
      for (y = 0; y < H; y += step) for (x = 0; x < W; x += step) {
        i = (y * W + x) * 4;
        if (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2] < LUM_MIN) continue;
        tx[k] = x + 0.5; ty[k] = y + 0.5;
        tr[k] = Math.min(255, d[i] * 1.15); tg[k] = Math.min(255, d[i + 1] * 1.15); tb[k] = Math.min(255, d[i + 2] * 1.15);
        var dn = Math.min(1, Math.hypot(x - W / 2, y - H / 2) / maxd);
        thr[k] = 0.75 * Math.random() + 0.25 * dn;   // ortadan ve rastgele sırayla tamamlanır
        k++;
      }

      // Sarmal yıldızları
      sr = new Float32Array(M); sa = new Float32Array(M); sj = new Float32Array(M); svr = new Float32Array(M);
      sbr = new Float32Array(M); spx = new Float32Array(M); spy = new Float32Array(M); ssw = new Uint8Array(M);
      swirls = [];
      for (i = 0; i < S; i++) { var s = { cx: W / 2, cy: H / 2, alpha: 0 }; newSwirl(s, i / S); swirls.push(s); }
      for (i = 0; i < M; i++) {
        ssw[i] = i % S;
        sa[i] = (((i / S) | 0) % ARMS) * (6.2832 / ARMS) + (Math.random() - 0.5) * 0.35;
        sr[i] = RMIN + Math.random() * (R - RMIN);
        sj[i] = (Math.random() - 0.5) * 14;
        svr[i] = 10 + Math.random() * 26;
        sbr[i] = 0.45 + Math.random() * 0.55;
      }
      ready = true;
      box.classList.add('ready');
    }

    function stepProgress(dt) {
      if (hovering) { p = Math.min(1, p + dt / ASSEMBLE); idleFor = 0; }
      else { idleFor += dt; if (idleFor > HOLD) p = Math.max(0, p - dt / DECAY); }
    }

    function stepSwirls(dt) {
      var tcx = W / 2, tcy = H / 2, i, j;
      if (hovering && mouse) { tcx = mouse.x; tcy = mouse.y; }
      for (i = 0; i < S; i++) {
        var s = swirls[i];
        s.age += dt; s.rot += s.rotSpeed * dt;
        if (s.age >= s.life) {   // süresi dolan sarmalın yerine yenisi doğar
          newSwirl(s, 0);
          for (j = i; j < M; j += S) sr[j] = RMIN + Math.random() * (R - RMIN);
        }
        s.alpha = Math.max(0, Math.min(s.age / 1.6, (s.life - s.age) / 1.6, 1));
        var kk = Math.min(1, dt * 2.5);
        s.cx += (tcx + s.ox - s.cx) * kk; s.cy += (tcy + s.oy - s.cy) * kk;
      }
      for (j = 0; j < M; j++) {
        var sw = swirls[ssw[j]];
        sr[j] -= svr[j] * dt;
        if (sr[j] < RMIN) sr[j] = R * (0.7 + 0.3 * Math.random());
        var th = sa[j] + sw.dir * sw.k * Math.log(sr[j] / RMIN) + sw.rot;
        var c = Math.cos(th), sn = Math.sin(th);
        spx[j] = sw.cx + sr[j] * c - sj[j] * sn;
        spy[j] = sw.cy + sr[j] * sn + sj[j] * c;
      }
    }

    function drawSwirls() {
      for (var j = 0; j < M; j++) {
        var a = (swirls[ssw[j]].alpha * sbr[j] * 255) | 0;
        if (a < 6) continue;
        var ix = spx[j] | 0, iy = spy[j] | 0;
        if (spx[j] < 0 || spy[j] < 0 || ix >= W || iy >= H) continue;
        var c = PAL[j % 3];
        buf32[iy * W + ix] = (a << 24) | (c[2] << 16) | (c[1] << 8) | c[0];
      }
    }

    function stepStars(dt) {
      var damp = Math.exp(-7 * dt), K = 45, CURL = 0.9, cx = W / 2, cy = H / 2;
      for (var i = 0; i < N; i++) {
        if (thr[i] <= p) {
          if (!on[i]) {   // yıldız, dolaşan sarmaldan toplanır
            on[i] = 1; active++;
            var q = (Math.random() * M) | 0;
            px[i] = spx[q]; py[i] = spy[q];
            vx[i] = (Math.random() - 0.5) * 40; vy[i] = (Math.random() - 0.5) * 40;
          }
          var dx = tx[i] - px[i], dy = ty[i] - py[i], dd = dx * dx + dy * dy;
          var ax = dx * K, ay = dy * K;
          if (dd > 4) {   // hedefe uzaktayken sarmal çizerek yaklaşır
            var cf = dd > 1600 ? 1 : dd / 1600;
            ax -= (py[i] - cy) * CURL * cf; ay += (px[i] - cx) * CURL * cf;
          }
          vx[i] = (vx[i] + ax * dt) * damp; vy[i] = (vy[i] + ay * dt) * damp;
          px[i] += vx[i] * dt; py[i] += vy[i] * dt;
          var ix = px[i] | 0, iy = py[i] | 0;
          if (px[i] >= 0 && py[i] >= 0 && ix < W && iy < H) {
            var f = dd < 62500 ? 1 - dd / 62500 : 0;   // hedefe yaklaştıkça fotoğraf rengine döner
            var rr = (255 + (tr[i] - 255) * f) | 0, gg = (232 + (tg[i] - 232) * f) | 0, bb = (176 + (tb[i] - 176) * f) | 0;
            var aa = (100 + 155 * f) | 0;
            buf32[iy * W + ix] = (aa << 24) | (bb << 16) | (gg << 8) | rr;
          }
        } else if (on[i]) { on[i] = 0; active--; }
      }
    }

    function frame(ts) {
      if (!visible || document.hidden || !ready) { looping = false; return; }
      var dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
      stepProgress(dt);
      stepSwirls(dt);
      buf32.fill(0);
      if (p > 0 || active > 0) stepStars(dt);
      drawSwirls();
      ctx.putImageData(imgData, 0, 0);
      requestAnimationFrame(frame);
    }
    function startLoop() {
      if (looping || !ready) return;
      looping = true; last = performance.now();
      requestAnimationFrame(frame);
    }

    function setHover(v) { hovering = v; box.classList.toggle('active', v); }
    function setMouse(e) {
      var r = box.getBoundingClientRect();
      mouse = { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
    }
    if (!noHover) {
      box.addEventListener('pointerenter', function (e) { setMouse(e); setHover(true); });
      box.addEventListener('pointermove', setMouse);
      box.addEventListener('pointerleave', function () { mouse = null; setHover(false); });
    }
    box.addEventListener('focus', function () { setHover(true); });
    box.addEventListener('blur', function () { setHover(false); });

    function init() {
      build();
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          visible = es[0].isIntersecting;
          if (noHover) setHover(es[0].intersectionRatio >= 0.5);   // dokunmatik ekranda hover yok: ekranda görününce oluşur
          if (visible) startLoop();
        }, { threshold: [0, 0.5] }).observe(box);
      } else { visible = true; startLoop(); }
      document.addEventListener('visibilitychange', function () { if (!document.hidden) startLoop(); });
      var rt;
      if ('ResizeObserver' in window) {
        new ResizeObserver(function () {
          clearTimeout(rt);
          rt = setTimeout(function () {
            var r = box.getBoundingClientRect();
            if (Math.round(r.width) !== W || Math.round(r.height) !== H) build();
          }, 200);
        }).observe(box);
      }
    }
    if (img.complete && img.naturalWidth) init(); else img.addEventListener('load', init);
  })();

  /* GitHub'daki herkese açık depolar */
  var worksEl = document.getElementById('works'), status = document.getElementById('repo-status'), stat = document.getElementById('statRepos');
  var currentFilter = 'all', currentReleaseFilter = 'all', currentLanguageFilter = 'all', currentItems = [], extras = {}, filterUrlReady = false;
  var SITE_BASE = 'https://' + USER.toLowerCase() + '.github.io/';
  var TYPE_LABEL = { app: 'Uygulama', web: 'Web' };
  var OS_LABEL = { windows: 'Windows', macos: 'macOS', linux: 'Linux', android: 'Android', other: 'Paket' };
  var OS_ORDER = ['windows', 'macos', 'linux', 'android', 'other'];
  var APP_LANGS = ['C#', 'C++', 'C', 'Java', 'Kotlin', 'Swift', 'Go', 'Rust', 'Python', 'PowerShell', 'Batchfile', 'Inno Setup', 'Dart', 'Lua', 'Visual Basic .NET', 'Shell', 'AutoHotkey'];
  var WEB_LANGS = ['HTML', 'CSS', 'SCSS', 'JavaScript', 'TypeScript', 'Vue', 'PHP'];
  var KNOWN = {
    'aot-pnasf': { types: ['web'], desc: "GitHub Pages üzerinde yayında; kod tabanı JavaScript'ten TypeScript'e taşınıyor.", i18n: {"en": "Live on GitHub Pages; the codebase is being migrated from JavaScript to TypeScript.", "ru": "Опубликован на GitHub Pages; код постепенно переводится с JavaScript на TypeScript.", "az": "GitHub Pages-də yayımlanıb; kod bazası JavaScript-dən TypeScript-ə keçirilir.", "ar": "منشور على GitHub Pages؛ ويجري نقل الشيفرة من JavaScript إلى TypeScript.", "fa": "روی GitHub Pages منتشر شده است؛ کدها در حال انتقال از JavaScript به TypeScript هستند."} },
    'personel26': { types: ['app', 'web'], desc: "Puantaj ve nöbet sistemi. Windows kurulum paketiyle kurulur, panel GitHub Pages'ten açılır.", i18n: {"en": "Timesheet and duty roster system. Installs with a Windows installer; the panel opens from GitHub Pages.", "ru": "Система табелей и графиков дежурств. Устанавливается установщиком для Windows, панель открывается на GitHub Pages.", "az": "Davamiyyət və növbə sistemi. Windows quraşdırma paketi ilə qurulur, panel GitHub Pages-dən açılır.", "ar": "نظام حضور وجداول مناوبات. يُثبَّت بحزمة تثبيت لنظام Windows وتُفتح لوحته من GitHub Pages.", "fa": "سیستم حضور و غیاب و نوبت‌کاری. با نصب‌کنندهٔ ویندوز نصب می‌شود و پنل آن از GitHub Pages باز می‌شود."} },
    '08analiz': { types: ['web'], desc: "Çok dilli arayüzde asenkron çeviri yüklemesinden doğan yarış durumunun bulunup düzeltildiği proje.", i18n: {"en": "A project where a race condition caused by asynchronous translation loading in a multilingual interface was found and fixed.", "ru": "Проект, в котором найдено и исправлено состояние гонки из-за асинхронной загрузки переводов в многоязычном интерфейсе.", "az": "Çoxdilli interfeysdə tərcümələrin asinxron yüklənməsindən yaranan yarış vəziyyətinin tapılıb düzəldildiyi layihə.", "ar": "مشروع جرى فيه اكتشاف وإصلاح حالة تسابق ناتجة عن التحميل غير المتزامن للترجمات في واجهة متعددة اللغات.", "fa": "پروژه‌ای که در آن یک شرایط رقابتی ناشی از بارگذاری ناهمگام ترجمه‌ها در رابط چندزبانه پیدا و رفع شد."} }
  };
  KNOWN['aot-pnasf'].i18n.kk = "GitHub Pages-те жарияланған; код базасы JavaScript-тен TypeScript-ке көшірілуде.";
  KNOWN['aot-pnasf'].i18n.uz = "GitHub Pages’da e’lon qilingan; kod bazasi JavaScript’dan TypeScript’ga o‘tkazilmoqda.";
  KNOWN['personel26'].i18n.kk = "Табель және кезекшілік жүйесі. Windows орнатушысымен орнатылады, панелі GitHub Pages-те ашылады.";
  KNOWN['personel26'].i18n.uz = "Davomat va navbatchilik tizimi. Windows o‘rnatuvchisi bilan o‘rnatiladi, paneli GitHub Pages’dan ochiladi.";
  KNOWN['08analiz'].i18n.kk = "Көптілді интерфейстегі аудармалардың асинхронды жүктелуінен туындаған жарыс жағдайы табылып, түзетілген жоба.";
  KNOWN['08analiz'].i18n.uz = "Ko‘p tilli interfeysda tarjimalarning asinxron yuklanishidan kelib chiqqan poyga holati topilib, tuzatilgan loyiha.";
  KNOWN['aot-pnasf'].i18n.ku = "Li GitHub Pages tê weşandin; koda wê ji JavaScript ber bi TypeScript ve tê guhertin.";
  KNOWN['personel26'].i18n.ku = "Pergala nobet û dem-tomarkirinê. Bi sazkerê Windows tê sazkirin, panela wê ji GitHub Pages vedibe.";
  KNOWN['08analiz'].i18n.ku = "Projeyek ku tê de rewşa pêşbaziyê ya ji barkirina asenkron a wergeran di navrûyeke pirzimanî de hat dîtin û rast kirin.";
  KNOWN['aot-pnasf'].i18n.ur = "GitHub Pages پر دستیاب؛ کوڈ بیس کو JavaScript سے TypeScript پر منتقل کیا جا رہا ہے۔";
  KNOWN['personel26'].i18n.ur = "حاضری اور ڈیوٹی روسٹر کا نظام۔ Windows انسٹالر سے نصب ہوتا ہے اور پینل GitHub Pages سے کھلتا ہے۔";
  KNOWN['08analiz'].i18n.ur = "ایک پروجیکٹ جس میں کثیر لسانی انٹرفیس میں ترجموں کی async لوڈنگ سے پیدا ہونے والی ریس کنڈیشن تلاش کر کے ٹھیک کی گئی۔";
  KNOWN['aot-pnasf'].i18n.he = "באוויר ב-GitHub Pages; בסיס הקוד עובר בהדרגה מ-JavaScript ל-TypeScript.";
  KNOWN['personel26'].i18n.he = "מערכת נוכחות ותורנויות. מותקנת באמצעות חבילת התקנה ל-Windows, והפאנל נפתח מ-GitHub Pages.";
  KNOWN['08analiz'].i18n.he = "פרויקט שבו אותר ותוקן מצב מרוץ (race condition) שנגרם מטעינה אסינכרונית של תרגומים בממשק רב-לשוני.";
  var descMap = {};   // config.json "descriptions": proje adı → { dil kodu: açıklama }
  // Açıklama seçimi: seçili dil → İngilizce → Türkçe
  function pickLang(m) {
    if (!m) return '';
    return m[LANG] || (LANG !== 'tr' ? m.en : '') || m.tr || '';
  }

  // İçinde Arap/İbrani harfi olan metin, Latin bir adla başlasa da sağdan sola gösterilir
  function dirOf(t) { return /[\u0590-\u08FF]/.test(t || '') ? 'rtl' : 'auto'; }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function link(cls, href, text) { var a = el('a', cls, text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function mb(b) { return iso(num(b / 1048576, 1) + ' MB'); }
  function longDate(d) {
    // Bazı tarayıcılarda bu dillerin ay adları eksik olduğundan elle yazılır
    var M = {
      ku: ['Çile', 'Sibat', 'Adar', 'Nîsan', 'Gulan', 'Hezîran', 'Tîrmeh', 'Tebax', 'Îlon', 'Çiriya Pêşîn', 'Çiriya Paşîn', 'Kanûna Pêşîn'],
      kk: ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'],
      uz: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'],
      az: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'],
      ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
      fa: ['ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن', 'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'],
      ur: ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر']
    };
    if (M[LANG]) return d.getDate() + ' ' + M[LANG][d.getMonth()] + ' ' + d.getFullYear();
    return d.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /* ---------- Sürümler (Releases) ---------- */
  var REL_KEY = 'rel2:' + USER, REL_TTL = 60 * 60 * 1000, relCache = {}, relBusy = false, relPending = null, relBlocked = false;
  try { relCache = JSON.parse(localStorage.getItem(REL_KEY) || '{}') || {}; } catch (e) { relCache = {}; }
  function relOf(name) { var c = relCache[name]; return c ? c.r : null; }

  // Dosya adından işletim sistemi (scripts/build-data.mjs içindekiyle aynı kural)
  function osOf(name) {
    var n = name.toLowerCase();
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
  function cleanNotes(md) {
    if (!md) return '';
    // Tam notu sakla; yalnızca özet üretirken kısalt. Yıldız madde işaretlerini koru.
    var t = md.replace(/<!--[\s\S]*?-->/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/^(\s*)[*+-]\s+/gm, '$1- ').replace(/^#{1,6}\s*/gm, '').replace(/[`*_~>]/g, '')
      .replace(/<[^>]+>/g, '').replace(/\r/g, '').replace(/\n{2,}/g, '\n').trim();
    return t;
  }
  // Kısa bir özet: başlık/boilerplate yerine ilk anlamlı cümleyi veya maddeyi seç.
  function noteSummary(md) {
    var text = cleanNotes(md), lines = text ? text.split('\n') : [], candidates = [], fallback = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim(), bullet = /^[-*+]\s+|^\d+[.)]\s+/.test(line);
      var clean = line.replace(/^[-*+]\s+/, '').replace(/^\d+[.)]\s+/, '').trim();
      clean = clean.replace(/\s+by\s+@\S+\s+in\s+https?:\/\/\S+/ig, '').replace(/https?:\/\/\S+/g, '').replace(/\s+/g, ' ').trim();
      if (!clean || /^(?:full changelog:|https?:\/\/|what['’]s changed$|changes$|yenilikler$|değişiklikler$|eklenen$|güncelleme$|kurulum$|features$|installation$)/i.test(clean)) continue;
      if (bullet || clean.length >= 40) candidates.push(clean);
      else fallback.push(clean);
    }
    var chosen = candidates[0] || fallback[0] || '';
    if (!chosen) return '';
    chosen = chosen.replace(/…$/, '').trim();
    if (chosen.length > 180) {
      var cut = chosen.slice(0, 180), space = cut.lastIndexOf(' ');
      if (space > 80) cut = cut.slice(0, space);
      chosen = cut.replace(/\s+$/, '') + '…';
    }
    return chosen;
  }
  function pickRelease(list) {
    var L = (list || []).filter(function (x) { return !x.draft; }).sort(function (a, b) { return new Date(b.published_at || b.created_at) - new Date(a.published_at || a.created_at); }), r = L[0];
    if (!r) return null;
    var assets = (r.assets || []).map(function (a) { return { name: a.name, url: a.browser_download_url, size: a.size, downloads: a.download_count, os: osOf(a.name), sha256: (a.digest || '').replace(/^sha256:/, '') }; })
      .filter(function (a) { return a.os; });
    var total = L.reduce(function (s, x) { return s + (x.assets || []).reduce(function (t, y) { return t + (y.download_count || 0); }, 0); }, 0);
    return { tag: r.tag_name || r.name || '', name: r.name || '', url: r.html_url, pre: !!r.prerelease, date: r.published_at || '', notes: cleanNotes(r.body), downloadsTotal: total, assets: assets, history: L.slice(0, 5).map(function (x) { return { tag: x.tag_name || x.name || '', date: x.published_at || '', url: x.html_url, pre: !!x.prerelease, notes: cleanNotes(x.body) }; }) };
  }
  function visitorOS() {
    var u = navigator.userAgent || '';
    if (/android/i.test(u)) return 'android';
    if (/iphone|ipad|ipod/i.test(u)) return 'ios';
    if (/mac/i.test(u)) return 'macos';
    if (/linux|x11/i.test(u)) return 'linux';
    return 'windows';
  }
  // Karttaki "Yükle" düğmesi: önce ziyaretçinin işletim sistemi, sonra Windows, macOS...
  // Sürüm dosyaları + depoya doğrudan konmuş dosyalar
  function assetsOf(it) {
    var out = [], seen = {};
    ((it.rel && it.rel.assets) || []).forEach(function (a) { if (!seen[a.name]) { seen[a.name] = 1; out.push(a); } });
    (it.files || []).forEach(function (a) { if (!seen[a.name]) { seen[a.name] = 1; out.push({ name: a.name, url: a.url, size: a.size, os: a.os, repo: true }); } });
    out.sort(function (a, b) { return assetScore(b) - assetScore(a); });
    return out;
  }
  // Sürüm notunda aynen tekrarlanan satırları bir kez göster
  function uniqLines(t) {
    var kept = [];
    return t.split('\n').filter(function (l) {
      var k = l.trim(), cut = /…$/.test(k);   // son satır kısaltılmış olabilir
      if (cut) k = k.slice(0, -1);
      if (!k) return true;
      if (kept.some(function (x) { return x === k || (cut && x.indexOf(k) === 0); })) return false;
      kept.push(k); return true;
    }).join('\n');
  }
  function assetScore(a) {
    var n = a.name.toLowerCase(), sc = 0;
    if (/setup|install|kurulum/.test(n)) sc += 3;
    if (/\.(msi|dmg|deb|apk|appimage)$/.test(n)) sc += 2;
    if (/\.exe$/.test(n)) sc += 1;
    if (/portable|\.(zip|7z|rar|gz)$/.test(n)) sc -= 1;
    return sc;
  }
  function mainAsset(list) {
    if (!list || !list.length) return null;
    var order = [visitorOS()].concat(OS_ORDER), i, j;
    for (i = 0; i < order.length; i++) for (j = 0; j < list.length; j++) if (list[j].os === order[i]) return list[j];
    return null;
  }
  function updateReleases(repos, done) {
    if (relBusy) { relPending = [repos, done]; return; }
    if (relBlocked) return;
    var now = Date.now();
    var own = repos.filter(isOwn);
    var need = own.filter(function (r) { var c = relCache[r.name]; return !c || c.p !== (r.pushed_at || r.updated_at) || now - c.t > REL_TTL; });
    if (!need.length) return;
    relBusy = true;
    var changed = false;
    Promise.all(need.map(function (r) {
      return fetch('https://api.github.com/repos/' + USER + '/' + encodeURIComponent(r.name) + '/releases?per_page=3')
        .then(function (x) {
          if (!x.ok) { if (x.status === 403 || x.status === 429) relBlocked = true; throw new Error(x.status); }
          return x.json();
        })
        .then(function (list) {
          var rel = pickRelease(list), old = relCache[r.name];
          if (!old || JSON.stringify(old.r) !== JSON.stringify(rel)) changed = true;
          var pending = rel && !rel.assets.length && rel.date && Date.now() - new Date(rel.date) < 3 * 3600000;
          relCache[r.name] = { p: r.pushed_at || r.updated_at, t: pending ? Date.now() - REL_TTL + 180000 : Date.now(), r: rel };
        })
        .catch(function () {});
    })).then(function () {
      try { localStorage.setItem(REL_KEY, JSON.stringify(relCache)); } catch (e) {}
      relBusy = false;
      if (changed) done();
      if (relPending) { var n = relPending; relPending = null; updateReleases(n[0], n[1]); }
    });
  }

  /* ---------- Proje kartları ---------- */
  function siteOf(r) {
    var h = (r.homepage || '').trim();
    if (h) return /^https?:\/\//i.test(h) ? h : 'https://' + h;
    if (r.name.toLowerCase() === USER.toLowerCase() + '.github.io') return SITE_BASE;
    if (r.has_pages || KNOWN[r.name.toLowerCase()]) return SITE_BASE + encodeURIComponent(r.name) + '/';
    return '';
  }
  function typesOf(r, site) {
    var t = [], d = (r.description || '').toLowerCase();
    if (site) t.push('web');
    if (APP_LANGS.indexOf(r.language) > -1 || /uygulama|windows|masaüstü|desktop|installer|\bapp\b/.test(d)) t.push('app');
    if (!t.length) t.push(WEB_LANGS.indexOf(r.language) > -1 ? 'web' : 'app');
    return t;
  }
  function toItem(r) {
    var key = r.name.toLowerCase(), k = KNOWN[key], site = siteOf(r), x = extras[r.name] || {};
    return {
      name: r.name, url: r.html_url, site: site,
      desc: pickLang(descMap[key]) || pickLang(x.i18n) || (k && (pickLang(k.i18n) || k.desc)) || r.description || x.readme,
      types: k ? k.types : typesOf(r, site),
      lang: r.language || '',
      d: new Date(r.pushed_at || r.updated_at),
      rel: relOf(r.name), icon: x.icon || '', files: x.files || [], shots: x.shots || [], activity: x.activity || [], stars: r.stargazers_count || 0,
      topics: r.topics || [], langs: (langCache[r.name] || {}).l || null
    };
  }
  function knownItem(name) {
    var k = KNOWN[name.toLowerCase()];
    return { name: name, url: 'https://github.com/' + USER + '/' + name, site: SITE_BASE + name + '/', desc: pickLang(k.i18n) || k.desc, types: k.types, lang: '', d: null };
  }

  // Projenin kendi simgesi; yoksa (ya da yüklenemezse) adın baş harfleri
  function badge(it) {
    var b = el('span', 'pico'), L = (it.name.replace(/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü]/g, '').slice(0, 2) || '?').toUpperCase();
    function letters() { b.textContent = L; b.classList.add('lt'); }
    if (it.icon) {
      var im = new Image(); im.alt = ''; im.loading = 'lazy';
      im.onerror = function () { im.remove(); letters(); };
      im.src = it.icon; b.appendChild(im);
    } else letters();
    return b;
  }

  var searchEl = document.getElementById('q');
  var languageFilterEl = document.getElementById('languageFilter'), releaseFilterEl = document.getElementById('releaseFilter');
  var filterResetEl = document.getElementById('filterReset'), filterCountValueEl = document.getElementById('filterCountValue');
  function searchKey(value) { return String(value || '').toLocaleLowerCase(LOC); }
  function languagesOf(it) {
    var out = [], seen = {};
    [it.lang || ''].concat(Object.keys(it.langs || {})).forEach(function (lang) {
      if (lang && !seen[lang]) { seen[lang] = true; out.push(lang); }
    });
    return out;
  }
  function releaseState(it) { return !it.rel ? 'none' : (it.rel.pre ? 'prerelease' : 'released'); }
  function readFilterUrl() {
    var params = new URLSearchParams(location.search), type = params.get('type'), release = params.get('release'), code = (params.get('code') || '').trim();
    currentFilter = 'all'; currentReleaseFilter = 'all'; currentLanguageFilter = 'all';
    if (['all', 'app', 'web', 'dl'].indexOf(type) > -1) currentFilter = type;
    if (['all', 'released', 'prerelease', 'none'].indexOf(release) > -1) currentReleaseFilter = release;
    if (code) currentLanguageFilter = code;
    if (searchEl) searchEl.value = params.has('q') ? (params.get('q') || '') : '';
    document.querySelectorAll('.filters button[data-f]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === currentFilter)); });
    if (releaseFilterEl) releaseFilterEl.value = currentReleaseFilter;
    filterUrlReady = true;
  }
  function syncFilterUrl() {
    if (!filterUrlReady) return;
    var url = new URL(location.href);
    ['type', 'release', 'code', 'q'].forEach(function (key) { url.searchParams.delete(key); });
    if (currentFilter !== 'all') url.searchParams.set('type', currentFilter);
    if (currentReleaseFilter !== 'all') url.searchParams.set('release', currentReleaseFilter);
    if (currentLanguageFilter !== 'all') url.searchParams.set('code', currentLanguageFilter);
    var query = searchEl && searchEl.value.trim();
    if (query) url.searchParams.set('q', query);
    try { history.replaceState(null, '', url.pathname + url.search + url.hash); } catch (e) {}
  }
  function syncLanguageFilter() {
    if (!languageFilterEl) return;
    var selected = currentLanguageFilter || 'all', values = {}, list = ['all'];
    currentItems.forEach(function (it) { languagesOf(it).forEach(function (lang) { values[lang] = true; }); });
    Object.keys(values).sort(function (a, b) { return a.localeCompare(b, LOC); }).forEach(function (lang) { list.push(lang); });
    // URL'den gelen seçim veri henüz gelmeden kaybolmasın; eşleşme yoksa boş sonuç gösterilir.
    if (selected !== 'all' && list.indexOf(selected) < 0) list.push(selected);
    languageFilterEl.innerHTML = '';
    list.forEach(function (value) {
      var option = document.createElement('option');
      option.value = value; option.textContent = value === 'all' ? 'Tüm kod dilleri' : value;
      languageFilterEl.appendChild(option);
    });
    languageFilterEl.value = selected; currentLanguageFilter = selected;
  }
  function filtersActive() {
    return currentFilter !== 'all' || currentReleaseFilter !== 'all' || currentLanguageFilter !== 'all' || !!(searchEl && searchEl.value.trim());
  }
  function applyFilter() {
    var vis = 0, q = searchKey((searchEl && searchEl.value) || '').trim();
    worksEl.querySelectorAll('.work').forEach(function (w) {
      var typeOk = currentFilter === 'all' || (currentFilter === 'dl' ? w.dataset.dl === '1' : (' ' + w.dataset.t + ' ').indexOf(' ' + currentFilter + ' ') > -1);
      var releaseOk = currentReleaseFilter === 'all' || w.dataset.release === currentReleaseFilter;
      var languageOk = currentLanguageFilter === 'all' || (w.dataset.l || '').split('|').indexOf(currentLanguageFilter) > -1;
      var show = typeOk && releaseOk && languageOk && (!q || (w.dataset.q || '').indexOf(q) > -1);
      w.classList.toggle('hide', !show);
      if (show) vis++;
    });
    if (filterCountValueEl) filterCountValueEl.textContent = vis + ' / ' + currentItems.length;
    if (filterResetEl) filterResetEl.hidden = !filtersActive();
    if (!vis) { status.textContent = 'Bu filtreye uyan proje yok.'; status.hidden = false; }
    else if (status.textContent === 'Bu filtreye uyan proje yok.') status.hidden = true;
    syncFilterUrl();
  }
  if (searchEl) searchEl.addEventListener('input', applyFilter);
  if (languageFilterEl) languageFilterEl.addEventListener('change', function () { currentLanguageFilter = languageFilterEl.value; applyFilter(); });
  if (releaseFilterEl) releaseFilterEl.addEventListener('change', function () { currentReleaseFilter = releaseFilterEl.value; applyFilter(); });
  if (filterResetEl) filterResetEl.addEventListener('click', function () {
    currentFilter = 'all'; currentReleaseFilter = 'all'; currentLanguageFilter = 'all';
    document.querySelectorAll('.filters button[data-f]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.f === 'all')); });
    if (searchEl) searchEl.value = '';
    if (languageFilterEl) languageFilterEl.value = 'all';
    if (releaseFilterEl) releaseFilterEl.value = 'all';
    applyFilter();
    if (searchEl) searchEl.focus();
  });

  function renderWorks(items) {
    currentItems = items;
    syncLanguageFilter();
    if (releaseFilterEl) releaseFilterEl.value = currentReleaseFilter;
    worksEl.innerHTML = '';
    items.forEach(function (it, i) {
      var card = el('article', 'work'), info = el('div', 'info'), head = el('div', 'head');
      card.dataset.t = it.types.join(' ');
      card.dataset.release = releaseState(it);
      card.dataset.l = languagesOf(it).join('|');
      card.dataset.project = it.name;
      var assets = assetsOf(it);
      card.dataset.dl = assets.length ? '1' : '';
      card.dataset.q = searchKey([it.name, it.desc || '', it.lang || '', (it.topics || []).join(' '), (it.rel && it.rel.tag) || ''].filter(Boolean).join(' '));

      // Simgenin üstüne gelince başlık ve açıklama görünür
      var pw = el('span', 'picowrap'), tip = el('span', 'tip');
      pw.appendChild(badge(it));
      tip.appendChild(el('b', '', it.name));
      var td = el('span', 'udata', it.desc || 'Açıklama henüz eklenmedi.'); td.dir = dirOf(it.desc);
      tip.appendChild(td);
      pw.appendChild(tip);

      // Başlığın üstüne gelince (ya da tıklayınca) devre önizlemesi açılır
      var ht = el('div', 'htxt'), h4 = el('h4'), a = el('a', 'ptitle', it.name);
      a.href = it.site || it.url; a.dataset.i = i;
      h4.appendChild(a);
      if (it.d && Date.now() - it.d < 7 * 86400000) h4.appendChild(el('span', 'new', 'Yeni'));
      if (it.name === topDlName) h4.appendChild(el('span', 'new pop', 'En çok indirilen'));
      ht.appendChild(h4);
      ht.appendChild(el('div', 'kind', it.types.map(function (t) { return TYPE_LABEL[t]; }).join(' · ') + (it.lang ? ' · ' + it.lang : '')));
      head.appendChild(pw); head.appendChild(ht);
      info.appendChild(head);

      var dp = el('p', 'udata', it.desc || 'Açıklama henüz eklenmedi.'); dp.dir = dirOf(it.desc);
      if (it.desc) dp.title = it.desc;
      info.appendChild(dp);
      if (it.d) info.appendChild(el('div', 'date', 'Son güncelleme: ' + longDate(it.d) + ' (' + ago(it.d) + ')' + (it.rel && it.rel.downloadsTotal ? ' · ' + it.rel.downloadsTotal + ' indirme' : '')));

      var links = el('div', 'links');
      links.appendChild(link('lbtn', it.url, it.profile ? 'GitHub profilinde ara' : 'Depoyu aç'));
      if (it.site) links.appendChild(link('lbtn site', it.site, 'Siteyi aç'));
      var ma = mainAsset(assets);
      if (ma) {
        var dl = link('lbtn dl', ma.url, 'Yükle' + (!ma.repo && it.rel && it.rel.tag ? ' · ' + it.rel.tag : ''));
        dl.title = OS_LABEL[ma.os] + ' · ' + ma.name + (ma.size ? ' (' + mb(ma.size) + ')' : '');
        links.appendChild(dl);
      } else if (it.rel) links.appendChild(link('lbtn', it.rel.url, 'Sürümler'));
      info.appendChild(links);

      card.appendChild(info);
      worksEl.appendChild(card);
    });
    applyFilter();
  }

  document.querySelectorAll('.filters button[data-f]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.filters button[data-f]').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      currentFilter = b.dataset.f;
      applyFilter();
    });
  });

  // GitHub gelene kadar bilinen projeleri göster; URL filtreleri ilk render'dan önce okunur.
  readFilterUrl();
  renderWorks([knownItem('AoT-PNASF'), knownItem('Personel26'), knownItem('08Analiz')]);
  status.hidden = true;

  // Yetenekler: tüm projelerdeki dil dağılımından otomatik hesaplanır
  var LANG_KEY = 'langs:' + USER, langCache = {}, lastSkillSig = '', skillBusy = false, pendingRepos = null;
  try { langCache = JSON.parse(localStorage.getItem(LANG_KEY) || '{}') || {}; } catch (e) { langCache = {}; }
  var skillList = document.getElementById('skill-list'), skillStatus = document.getElementById('skill-status');

  // Listelenecek tüm diller: hiç yazılmamış olanlar 0% görünür
  var CATALOG = ['JavaScript', 'TypeScript', 'Python', 'C#', 'C++', 'C', 'Java', 'Kotlin', 'Swift', 'Go', 'Rust', 'PHP', 'Ruby', 'Dart', 'Lua', 'HTML', 'CSS', 'SCSS', 'SQL', 'Shell', 'PowerShell', 'Batchfile', 'Visual Basic .NET', 'Assembly', 'R', 'Scala', 'Perl', 'Haskell', 'Elixir', 'Objective-C', 'Vue', 'Svelte'];
  var CANON = { 'PLpgSQL': 'SQL', 'TSQL': 'SQL', 'PLSQL': 'SQL', 'SQLPL': 'SQL' };

  function renderSkills(totals) {
    var t = {};
    Object.keys(totals).forEach(function (k) { var n = CANON[k] || k; t[n] = (t[n] || 0) + totals[k]; });
    var arr = Object.keys(t).filter(function (k) { return t[k] > 0; }).map(function (k) { return { n: k, b: t[k] }; }).sort(function (a, b) { return b.b - a.b; });
    var sum = arr.reduce(function (a, x) { return a + x.b; }, 0);
    if (!sum) return false;
    skillList.innerHTML = '';
    var max = arr[0].b;

    // Kod yazılmış diller: en yüksek paydan en düşüğe
    arr.forEach(function (x) {
      var share = x.b / sum * 100;
      var label = share < 1 ? '<1%' : (share < 10 ? num(share, 1) : Math.round(share)) + '%';
      var row = el('div', 'skill'), lbl = el('div', 'lbl'), tr = el('div', 'track'), bar = document.createElement('i');
      lbl.appendChild(el('span', '', x.n)); lbl.appendChild(el('span', '', label));
      bar.dataset.v = Math.max(3, x.b / max * 100).toFixed(1);
      tr.appendChild(bar); row.appendChild(lbl); row.appendChild(tr);
      skillList.appendChild(row);
      if (typeof so !== 'undefined' && so) so.observe(bar); else bar.style.width = bar.dataset.v + '%';
    });

    // Henüz hiç yazılmamış diller: 0%
    var zeros = CATALOG.filter(function (n) { return !(n in t); });
    if (zeros.length) {
      var zg = el('div', 'skill-zero');
      zeros.forEach(function (n) {
        var z = el('div', 'zrow'), l = el('div', 'lbl');
        l.appendChild(el('span', '', n)); l.appendChild(el('span', '', '0%'));
        z.appendChild(l); z.appendChild(el('div', 'track'));
        zg.appendChild(z);
      });
      skillList.appendChild(zg);
    }
    return true;
  }

  function updateSkills(repos) {
    if (skillBusy) { pendingRepos = repos; return; }
    skillBusy = true;
    var own = repos.filter(isOwn);
    var need = own.filter(function (r) { var c = langCache[r.name]; return !c || c.p !== (r.pushed_at || r.updated_at); });

    function finish() {
      var totals = {};
      own.forEach(function (r) {
        var c = langCache[r.name];
        if (c && c.l) Object.keys(c.l).forEach(function (k) { totals[k] = (totals[k] || 0) + c.l[k]; });
      });
      if (!Object.keys(totals).length) { // diller okunamadıysa depo başına ana dil sayılır
        own.forEach(function (r) { if (r.language) totals[r.language] = (totals[r.language] || 0) + 1; });
      }
      var sig = JSON.stringify(totals);
      if (sig !== lastSkillSig) {
        if (renderSkills(totals)) lastSkillSig = sig;
        else if (!lastSkillSig) skillStatus.textContent = 'Henüz listelenecek bir dil bulunamadı.';
      }
      skillBusy = false;
      if (pendingRepos) { var nx = pendingRepos; pendingRepos = null; updateSkills(nx); }
    }

    if (!need.length) { finish(); return; }
    Promise.all(need.map(function (r) {
      return fetch('https://api.github.com/repos/' + USER + '/' + encodeURIComponent(r.name) + '/languages')
        .then(function (x) { if (!x.ok) throw new Error(x.status); return x.json(); })
        .then(function (l) { langCache[r.name] = { p: r.pushed_at || r.updated_at, l: l }; })
        .catch(function () {});
    })).then(function () {
      try { localStorage.setItem(LANG_KEY, JSON.stringify(langCache)); } catch (e) {}
      finish();
    });
  }

  /* ---------- Önizleme: devre hatlarıyla bağlanan cam paneller ---------- */
  var pv = document.getElementById('pv'), pvCard = document.getElementById('pvCard'), pvInner = document.getElementById('pvInner'),
      pvWires = document.getElementById('pvWires'), pvChip = document.getElementById('pvChip');
  var pvTimer = null, pvCloseT = null, pvPinned = false, pvIdx = -1, pvHash = false, pvReturnFocus = null;
  var pvCloseButton = document.getElementById('pvClose');
  var hoverCap = !!(window.matchMedia && window.matchMedia('(hover: hover)').matches);

  function T(parent, tag, cls, text) { var n = el(tag, cls, text); parent.appendChild(n); return n; }
  function panel(id, label) { var p = document.getElementById(id); p.innerHTML = ''; T(p, 'div', 'lb', label); return p; }
  function row(p, a, b) { var r = T(p, 'div', 'pr'); T(r, 'span', '', a); if (b) T(r, 'span', 'muted', b); return r; }

  function addReleaseSummary(parent, tag, notes) {
    var summary = noteSummary(notes), node = T(parent, 'div', 'pv-release-summary udata', summary);
    node.dir = 'auto'; node.dataset.releaseSummary = tag || ''; node.hidden = !summary;
    return node;
  }
  function releaseNotesBox(parent, it, tag, notes) {
    var box = T(parent, 'details', 'pv-help release-notes');
    box.dataset.releaseTag = tag || '';
    T(box, 'summary', '', 'Sürüm notları');
    T(box, 'div', 'pv-notes udata', uniqLines(notes)).dir = 'auto';
    box.addEventListener('toggle', function () {
      if (box.open && needsFullNotes(it.rel)) loadFullNotes(it);
    });
    return box;
  }

  var pageCache = {}, pvTok = 0, fullNotesCache = {};
  var FULL_NOTES_KEY = 'fullNotes:' + USER, FULL_NOTES_TTL = 24 * 60 * 60 * 1000;
  var HELP = {
    windows: "Windows 'bilinmeyen yayıncı' uyarısı verirse: Ek bilgi → Yine de çalıştır.",
    macos: 'Mac açmazsa: dosyaya sağ tıkla → Aç.',
    linux: 'AppImage için önce şunu çalıştır: chmod +x dosyaadi.AppImage',
    android: 'Android, bilinmeyen kaynaklardan kuruluma izin ister; ayarlardan açman gerekir.',
    other: 'Arşivi (.rar/.zip) bir klasöre çıkarıp içindeki programı çalıştır.'
  };
  function copyText(t, done) {
    function fallback() { prompt(tx('Kopyala:'), t); if (done) done(false); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(t).then(function () { if (done) done(true); }, fallback);
    } else fallback();
  }
  function copiedFeedback(button) {
    var previous = button.textContent;
    button.textContent = 'Kopyalandı ✓';
    setTimeout(function () { button.textContent = previous; }, 1600);
  }
  function projectShareUrl(it) {
    // Filtre query'si dahil mevcut görünümü paylaş; yalnızca hash proje odağını değiştirir.
    return location.href.split('#')[0] + '#' + encodeURIComponent(it.name);
  }
  // data.json kompakt kalır; kullanıcı notu açtığında kesik metni GitHub'dan tamamla.
  function needsFullNotes(rel) {
    return !!rel && [rel].concat(rel.history || []).some(function (r) { return /(?:…|\.\.\.)$/.test(r.notes || ''); });
  }
  function updatePreviewNotes(it) {
    if (!it.rel || pv.hidden || currentItems[pvIdx] !== it) return;
    var texts = Object.create(null);
    if (it.rel.tag) texts[it.rel.tag] = it.rel.notes;
    (it.rel.history || []).forEach(function (h) { if (h.tag) texts[h.tag] = h.notes; });
    document.querySelectorAll('#pvDl details.release-notes').forEach(function (box) {
      var text = texts[box.dataset.releaseTag];
      if (typeof text !== 'string') return;
      var note = box.querySelector('.pv-notes');
      if (note) note.textContent = uniqLines(text);
    });
    document.querySelectorAll('#pvDl [data-release-summary]').forEach(function (node) {
      var text = texts[node.dataset.releaseSummary];
      if (typeof text !== 'string') return;
      var summary = noteSummary(text);
      node.textContent = summary; node.hidden = !summary;
    });
  }
  function fullNotesStore() {
    try {
      var value = JSON.parse(localStorage.getItem(FULL_NOTES_KEY) || '{}');
      return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch (e) { return {}; }
  }
  function readFullNotes(name) {
    var entry = fullNotesStore()[encodeURIComponent(name)];
    return entry && entry.v === 1 && typeof entry.t === 'number' && typeof entry.key === 'string' &&
      entry.texts && typeof entry.texts === 'object' && !Array.isArray(entry.texts) ? entry : null;
  }
  function writeFullNotes(name, key, texts) {
    try {
      var all = fullNotesStore();
      all[encodeURIComponent(name)] = { v: 1, t: Date.now(), key: key, texts: texts };
      localStorage.setItem(FULL_NOTES_KEY, JSON.stringify(all));
    } catch (e) { /* depolama dolu/kapalıysa ağ sonucu yine gösterilir */ }
  }
  function applyFullNotes(it, texts) {
    var changed = false;
    function apply(r) {
      if (!r || !r.tag || typeof texts[r.tag] !== 'string') return;
      if (r.notes !== texts[r.tag]) { r.notes = texts[r.tag]; changed = true; }
    }
    apply(it.rel); (it.rel.history || []).forEach(apply);
    if (changed) updatePreviewNotes(it);
    return changed;
  }
  function useCachedFullNotes(it, cached, key) {
    if (!cached || cached.key !== key) return false;
    return applyFullNotes(it, cached.texts) || !needsFullNotes(it.rel);
  }
  function loadFullNotes(it) {
    if (!it || !it.rel || !it.rel.tag || !needsFullNotes(it.rel)) return Promise.resolve(false);
    var rel = it.rel, key = it.name + '|' + rel.tag + '|' + rel.date, cached = readFullNotes(it.name);
    if (fullNotesCache[key]) return fullNotesCache[key];
    // Taze cache varsa GitHub'a gitmeden tam notu kullan; eski cache yalnızca ağ hatasında fallback'tir.
    if (cached && cached.key === key && Date.now() - cached.t <= FULL_NOTES_TTL && useCachedFullNotes(it, cached, key)) {
      return Promise.resolve(true);
    }
    var request = fetch('https://api.github.com/repos/' + USER + '/' + encodeURIComponent(it.name) + '/releases?per_page=5')
      .then(function (response) { if (!response.ok) throw new Error(response.status); return response.json(); })
      .then(function (list) {
        if (!Array.isArray(list)) throw new Error('Invalid releases response');
        var texts = Object.create(null), found = false;
        list.forEach(function (r) { var tag = r.tag_name || r.name; if (tag) texts[tag] = cleanNotes(r.body); });
        [rel].concat(rel.history || []).forEach(function (r) {
          if (r && r.tag && typeof texts[r.tag] === 'string') found = true;
        });
        if (!found) throw new Error('Release notes not found');
        writeFullNotes(it.name, key, texts);
        applyFullNotes(it, texts);
        delete fullNotesCache[key];
        return true;
      })
      .catch(function () {
        delete fullNotesCache[key];
        // Eski ama kimliği eşleşen cache, çevrimdışı/erişilemez GitHub'da son bilinen notu verir.
        return cached ? useCachedFullNotes(it, cached, key) : false;
      });
    fullNotesCache[key] = request;
    return request;
  }
  // Sitenin ana sayfasındaki iç bağlantılardan (en çok 4) önizlenecek sayfaları bulur
  function discoverPages(site) {
    if (pageCache[site]) return Promise.resolve(pageCache[site]);
    return fetch(site).then(function (r) { return r.ok ? r.text() : ''; }).then(function (html) {
      var out = [], seen = {}, base;
      try { base = new URL(site); } catch (e) { return out; }
      seen[base.href] = 1; seen[base.href + '#'] = 1;
      new DOMParser().parseFromString(html, 'text/html').querySelectorAll('a[href]').forEach(function (a) {
        if (out.length >= 4) return;
        var h = a.getAttribute('href');
        if (!h || /^(mailto:|tel:|javascript:)/i.test(h)) return;
        var u; try { u = new URL(h, base); } catch (e) { return; }
        if (u.origin !== base.origin || u.pathname.indexOf(base.pathname) !== 0) return;
        if (/\.(png|jpe?g|gif|svg|webp|ico|css|js|json|pdf|zip|exe|msi|rar|7z|txt|xml)$/i.test(u.pathname)) return;
        if (!u.hash && u.pathname.replace(/index\.html$/, '') === base.pathname) return;
        if (seen[u.href]) return;
        seen[u.href] = 1;
        var t = (a.textContent || '').replace(/\s+/g, ' ').trim();
        if (!t) { try { t = decodeURIComponent((u.hash || u.pathname).replace(/^[#\/]+|\/+$/g, '').split('/').pop()); } catch (e) { t = ''; } }
        out.push({ title: (t || 'Sayfa').slice(0, 28), url: u.href });
      });
      pageCache[site] = out;
      return out;
    }).catch(function () { return []; });
  }
  function loadPages(it) {
    var box = document.getElementById('pvPages'), tok = ++pvTok;
    box.innerHTML = ''; box.hidden = true;
    if (!it.site) return;
    discoverPages(it.site).then(function (pages) {
      if (tok !== pvTok || pv.hidden || !pages.length) return;
      T(box, 'div', 'lb', 'Sitenin diğer sayfaları');
      var wrap = T(box, 'div', 'pv-pgs');
      pages.forEach(function (pg) {
        var a = link('pv-pg', pg.url, ''), shot = T(a, 'div', 'pv-shot sm'), fr = document.createElement('iframe');
        fr.tabIndex = -1; fr.title = pg.title;
        fr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');
        fr.setAttribute('referrerpolicy', 'no-referrer');
        fr.style.transform = 'scale(' + (200 / 1280) + ')';
        fr.src = pg.url; shot.appendChild(fr);
        T(a, 'span', 'cap', pg.title);
        wrap.appendChild(a);
      });
      box.hidden = false;
      requestAnimationFrame(drawWires);
    });
  }

  var qrLibraryPromise = null, qrLibraryAttempt = 0;
  var QR_LIBRARY_TIMEOUT = 10000;
  function loadQRCodeLibrary() {
    if (typeof window.qrcode === 'function') return Promise.resolve(window.qrcode);
    if (!qrLibraryPromise) {
      var script = document.createElement('script'), timer = null, settled = false, request, failRequest;
      function cleanup() {
        if (timer !== null) { clearTimeout(timer); timer = null; }
        script.onload = null;
        script.onerror = null;
      }
      request = new Promise(function (resolve, reject) {
        failRequest = function (message) {
          if (settled) return;
          settled = true;
          cleanup();
          script.remove();
          if (qrLibraryPromise === request) qrLibraryPromise = null;
          reject(new Error(message));
        };
        // Zaman aşımı sonrası eski istek hâlâ devam ediyorsa aynı URL yeni isteği birleştirmeyi engellemek için benzersiz retry URL'si kullan.
        script.src = 'assets/qrcode.js' + (qrLibraryAttempt ? '?retry=' + qrLibraryAttempt : '');
        qrLibraryAttempt += 1;
        script.async = true;
        script.onload = function () {
          if (settled) return;
          if (typeof window.qrcode === 'function') {
            settled = true;
            cleanup();
            resolve(window.qrcode);
          } else failRequest('QR library unavailable');
        };
        script.onerror = function () { failRequest('QR library could not be loaded'); };
        timer = setTimeout(function () { failRequest('QR library timed out'); }, QR_LIBRARY_TIMEOUT);
      });
      qrLibraryPromise = request;
      try { document.head.appendChild(script); } catch (e) { failRequest('QR library could not be loaded'); }
      return request;
    }
    return qrLibraryPromise;
  }
  function makeQRCodeDataURL(text) {
    var qrcode = window.qrcode;
    if (typeof qrcode !== 'function') throw new Error('QR library unavailable');
    qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
    var qr = qrcode(0, 'M');
    qr.addData(text, 'Byte');
    qr.make();
    var count = qr.getModuleCount();
    var cellSize = Math.max(2, Math.min(8, Math.ceil(320 / count)));
    var margin = cellSize * 4;
    var canvas = document.createElement('canvas');
    canvas.width = canvas.height = count * cellSize + margin * 2;
    var context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas unavailable');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.translate(margin, margin);
    qr.renderTo2dContext(context, cellSize);
    context.restore();
    var dataURL = canvas.toDataURL('image/png');
    if (!/^data:image\/png;base64,.+/.test(dataURL)) throw new Error('QR PNG could not be created');
    return dataURL;
  }

  function fillPreview(it) {
    document.getElementById('pvTitle').textContent = it.name;
    var pvd = document.getElementById('pvDesc'); pvd.textContent = it.desc || ''; pvd.dir = dirOf(it.desc);
    pvChip.innerHTML = ''; pvChip.appendChild(badge(it));

    var p = panel('pvRepo', 'Depo');
    row(p, it.profile ? 'GitHub profili' : USER + '/' + it.name, it.stars ? '★ ' + it.stars : '');
    var rb = link('lbtn', it.url, it.profile ? 'GitHub profilini aç' : 'Depoyu aç'); rb.style.marginTop = '10px'; p.appendChild(rb);
    if (!it.profile) {
      var ibody = 'Ne oldu?\n\n\nBeklenen davranış:\n\n\nAdımlar:\n1. \n\nSürüm: ' + ((it.rel && it.rel.tag) || '-') + '\nSistem: ' + navigator.userAgent;
      var ib = link('lbtn', it.url + '/issues/new?title=' + encodeURIComponent('[' + it.name + '] ') + '&body=' + encodeURIComponent(ibody), 'Sorun bildir');
      ib.style.marginTop = '10px'; ib.style.marginLeft = '8px'; p.appendChild(ib);
    }

    p = panel('pvSite', 'Site');
    if (it.site) {
      var lbEl = p.firstChild, dot = el('span', 'dot'), shot = T(p, 'div', 'pv-shot'), fr = document.createElement('iframe'), tg = el('div', 'pv-tg');
      lbEl.appendChild(dot);
      fetch(it.site, { mode: 'no-cors', cache: 'no-store' }).then(
        function () { dot.className = 'dot on'; dot.title = 'Site erişilebilir'; },
        function () { dot.className = 'dot off'; dot.title = 'Siteye ulaşılamıyor'; });
      var bPc = T(tg, 'button', 'on', 'Bilgisayar'), bPh = T(tg, 'button', '', 'Telefon');
      bPc.type = 'button'; bPh.type = 'button';
      p.insertBefore(tg, shot);
      fr.title = it.name + ' site önizlemesi'; fr.tabIndex = -1;
      fr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms');
      fr.setAttribute('referrerpolicy', 'no-referrer');
      var fit = function (phone) {
        var w = shot.clientWidth, h = shot.clientHeight, fw = phone ? 390 : 1280, fh = phone ? 844 : 800, sc = phone ? h / fh : w / fw;
        fr.style.width = fw + 'px'; fr.style.height = fh + 'px';
        fr.style.transform = 'scale(' + sc + ')'; fr.style.left = phone ? ((w - fw * sc) / 2) + 'px' : '0';
        bPc.className = phone ? '' : 'on'; bPh.className = phone ? 'on' : '';
      };
      bPc.onclick = function () { fit(false); }; bPh.onclick = function () { fit(true); };
      fr.src = it.site; shot.appendChild(fr);
      requestAnimationFrame(function () { fit(false); });
      var sb = link('lbtn site', it.site, 'Siteyi aç'); p.appendChild(sb);
    } else T(p, 'div', 'muted', 'Bu proje için yayınlanmış bir site yok.');

    p = panel('pvDl', 'Yükleyiciler');
    var rel = it.rel, list = assetsOf(it);
    if (rel) {
      T(p, 'div', 'muted', iso(rel.tag) + (rel.pre ? ' (ön sürüm)' : '') + (rel.date ? ' · ' + longDate(new Date(rel.date)) : '') + (rel.downloadsTotal ? ' · ' + rel.downloadsTotal + ' indirme' : ''));
      if (rel.notes) {
        addReleaseSummary(p, rel.tag, rel.notes);
        releaseNotesBox(p, it, rel.tag, rel.notes);
      }
      if (rel.history && rel.history.length > 1) {
        var hd = T(p, 'details', 'pv-help');
        T(hd, 'summary', '', 'Sürüm geçmişi');
        rel.history.slice(0, 5).forEach(function (h) {
          var hr = T(hd, 'div', 'pv-hist');
          hr.appendChild(link('', h.url, iso(h.tag) + (h.date ? ' · ' + longDate(new Date(h.date)) : '')));
          if (h.notes) {
            addReleaseSummary(hr, h.tag, h.notes);
            releaseNotesBox(hr, it, h.tag, h.notes);
          }
        });
      }
    }
    if (list.length) {
      var n = 0, seenOs = {}, seenSha = {};
      OS_ORDER.forEach(function (os) {
        list.forEach(function (a) {
          if (a.os !== os || n >= 6 || (a.sha256 && seenSha[a.sha256])) return;   // aynı dosya iki adla yüklenmişse bir kez göster
          n++; seenOs[os] = 1; if (a.sha256) seenSha[a.sha256] = 1;
          var r = T(p, 'div', 'pr'), l = T(r, 'span', '', OS_LABEL[os] + (a.repo ? ' (depoda)' : ''));
          l.title = a.name;
          T(r, 'span', 'muted', a.size ? mb(a.size) : '');
          var d = link('lbtn dl', a.url, 'İndir'); d.title = a.name; r.appendChild(d);
          if (a.sha256) {
            var hs = T(p, 'div', 'pv-hash', 'SHA256 ' + a.sha256.slice(0, 16) + '… (kopyala)');
            hs.dir = 'ltr';
            hs.title = a.sha256;
            hs.onclick = function () { copyText(a.sha256); hs.textContent = 'SHA256 kopyalandı ✓'; };
          }
        });
      });
      var helps = Object.keys(seenOs).map(function (k) { return HELP[k]; }).filter(Boolean);
      if (helps.length) {
        var dt = T(p, 'details', 'pv-help');
        T(dt, 'summary', '', 'Kurulum notu');
        helps.forEach(function (h) { T(dt, 'div', '', h); });
      }
      var apk = list.filter(function (a) { return a.os === 'android'; })[0];
      var qrUrl = apk ? apk.url : location.href.split('#')[0] + '#' + encodeURIComponent(it.name);
      var qb = T(p, 'button', 'lbtn', 'Telefona QR'), qi = T(p, 'img', 'pv-qr'), qs = T(p, 'span', 'pv-qr-status'), qd = T(p, 'a', 'lbtn pv-qr-download', 'QR indir');
      var qrReady = false, qrLoading = false;
      // Önbellekten deep-link açılışı çeviri sözlüklerinden önce çalışabilir.
      qb.type = 'button'; qb.style.marginTop = '10px'; qi.hidden = true; qi.alt = typeof DICT === 'undefined' ? 'QR kod' : tx('QR kod');
      qb.setAttribute('aria-expanded', 'false');
      qi.id = 'pv-qr-' + pvIdx;
      qd.id = 'pv-qr-download-' + pvIdx;
      qd.hidden = true;
      qd.download = 'qr-code.png';
      qs.id = 'pv-qr-status-' + pvIdx;
      qs.setAttribute('role', 'status');
      qs.setAttribute('aria-live', 'polite');
      qs.setAttribute('aria-atomic', 'true');
      qb.setAttribute('aria-controls', qi.id);
      qb.setAttribute('aria-describedby', qs.id);
      function setQRVisible(visible) {
        qi.hidden = !visible;
        qd.hidden = !visible || !qrReady;
        qb.setAttribute('aria-expanded', String(visible));
      }
      function setQRStatus(message) { qs.textContent = message || ''; }
      qb.onclick = function () {
        if (!qi.hidden) { setQRVisible(false); return; }
        if (qrReady) { setQRVisible(true); return; }
        if (qrLoading) return;
        qrLoading = true;
        setQRStatus(tx('QR kod yükleniyor…'));
        qb.setAttribute('aria-busy', 'true');
        loadQRCodeLibrary().then(function () {
          qi.src = makeQRCodeDataURL(qrUrl);
          qrReady = true;
          qb.textContent = tx('Telefona QR');
          qd.setAttribute('href', qi.src);
          setQRStatus('');
          setQRVisible(true);
        }).catch(function () {
          setQRVisible(false);
          qd.removeAttribute('href');
          qb.textContent = tx('Tekrar dene');
          setQRStatus(tx('QR kodu oluşturulamadı'));
        }).then(function () {
          qrLoading = false;
          qb.removeAttribute('aria-busy');
        });
      };
    } else if (rel) {
      T(p, 'div', 'muted', 'Sürüm yayınlanmış ama indirilebilir dosya eklenmemiş.');
      var sv = link('lbtn', rel.url, 'Sürümler'); sv.style.marginTop = '10px'; p.appendChild(sv);
    } else T(p, 'div', 'muted', 'Henüz yayınlanmış bir sürüm yok.');

    p = panel('pvInfo', 'Diller');
    var ls = it.langs || {}, keys = Object.keys(ls), tot = keys.reduce(function (a, k) { return a + ls[k]; }, 0);
    if (tot) {
      var tops = keys.sort(function (a, b) { return ls[b] - ls[a]; }).slice(0, 4), st = T(p, 'div', 'pv-stack'), lg = T(p, 'div', 'pv-legend');
      tops.forEach(function (k, i) {
        var pc = ls[k] / tot * 100, seg = T(st, 'i', 'c' + i), li = T(lg, 'span');
        seg.style.width = Math.max(3, pc) + '%';
        T(li, 'b', 'c' + i);
        li.appendChild(document.createTextNode(k + ' ' + (pc < 1 ? '<1' : Math.round(pc)) + '%'));
      });
    } else T(p, 'div', 'muted', it.lang || 'Dil bilgisi yok.');

    var act = it.activity || [], mx = Math.max.apply(null, act.concat([0]));
    if (mx > 0) {
      T(p, 'div', 'muted', 'Son 12 hafta').style.marginTop = '12px';
      var ac = T(p, 'div', 'pv-act');
      act.forEach(function (v) { var b = T(ac, 'i'); b.style.height = Math.max(6, v / mx * 100) + '%'; b.title = v + ' commit'; });
    }

    var sh = document.getElementById('pvShots');
    sh.innerHTML = '';
    (it.shots || []).forEach(function (u) {
      var a = link('', u, ''), im = new Image();
      im.alt = it.name + ' ekran görüntüsü'; im.loading = 'lazy';
      im.onerror = function () { a.remove(); };
      im.src = u; a.appendChild(im); sh.appendChild(a);
    });
    sh.hidden = !(it.shots && it.shots.length);
    loadPages(it);
  }

  // Köşeleri yuvarlatılmış dik açılı yol
  function rp(pts, r) {
    var q = [pts[0]], i;
    for (i = 1; i < pts.length; i++) if (pts[i][0] !== q[q.length - 1][0] || pts[i][1] !== q[q.length - 1][1]) q.push(pts[i]);
    var d = 'M' + q[0][0] + ' ' + q[0][1];
    for (i = 1; i < q.length - 1; i++) {
      var a = q[i - 1], b = q[i], c = q[i + 1];
      var l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, l1 / 2, l2 / 2);
      d += ' L' + (b[0] - (b[0] - a[0]) / l1 * k) + ' ' + (b[1] - (b[1] - a[1]) / l1 * k) + ' Q' + b[0] + ' ' + b[1] + ' ' + (b[0] + (c[0] - b[0]) / l2 * k) + ' ' + (b[1] + (c[1] - b[1]) / l2 * k);
    }
    var e = q[q.length - 1];
    return d + ' L' + e[0] + ' ' + e[1];
  }

  // Simgeden panellere giden devre hatları; üzerlerinde akım atımı dolaşır
  function drawWires() {
    var ir = pvInner.getBoundingClientRect();
    pvWires.setAttribute('viewBox', '0 0 ' + ir.width + ' ' + ir.height);
    function R(id) {
      var r = document.getElementById(id).getBoundingClientRect();
      return { l: r.left - ir.left, r: r.right - ir.left, t: r.top - ir.top, b: r.bottom - ir.top, cx: (r.left + r.right) / 2 - ir.left, cy: (r.top + r.bottom) / 2 - ir.top };
    }
    var C = R('pvChip'), out = '', k = 0;
    function wire(pts) {
      var d = rp(pts, 12), e = pts[pts.length - 1];
      out += '<path class="w" d="' + d + '"/><path class="f" pathLength="100" style="animation-delay:' + (k * -0.7) + 's" d="' + d + '"/><circle cx="' + e[0] + '" cy="' + e[1] + '" r="3"/>';
    }
    ['pvRepo', 'pvSite', 'pvDl', 'pvInfo'].forEach(function (id) {
      var P = R(id), left = P.cx < C.l, right = P.cx > C.r;
      [-6, 6].forEach(function (o) {
        k++;
        if (left || right) {
          var sx = left ? C.l : C.r, ex = left ? P.r : P.l, sy = C.cy + (P.cy < C.cy ? -22 : 22) + o, ey = P.cy + o, mx = (sx + ex) / 2 + o;
          wire([[sx, sy], [mx, sy], [mx, ey], [ex, ey]]);
        } else {   // dar ekranda paneller alt alta: dikey hat
          var below = P.cy > C.cy, x = C.cx + o * 3;
          wire([[x, below ? C.b : C.t], [x, below ? P.t : P.b]]);
        }
      });
    });
    pvWires.innerHTML = out;
  }

  function focusableElements(container) {
    return Array.prototype.slice.call(container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
    )).filter(function (element) {
      return !element.hidden && element.getClientRects().length > 0 && window.getComputedStyle(element).visibility !== 'hidden';
    });
  }
  function trapFocus(container, e, enabled) {
    if (e.key !== 'Tab' || !enabled) return;
    var items = focusableElements(container);
    if (!items.length) {
      e.preventDefault();
      if (!container.hasAttribute('tabindex')) container.setAttribute('tabindex', '-1');
      container.focus();
      return;
    }
    var first = items[0], last = items[items.length - 1], active = document.activeElement;
    if (!container.contains(active)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && (active === first || active === container)) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && (active === last || active === container)) {
      e.preventDefault(); first.focus();
    }
  }
  function openPreview(i, pin) {
    var it = currentItems[i];
    if (!it) return;
    var wasHidden = pv.hidden;
    if (pin && wasHidden) {
      var active = document.activeElement;
      pvReturnFocus = active && active !== document.body && !pv.contains(active) ? active : null;
      if (!pvReturnFocus) pvReturnFocus = worksEl.querySelector('.ptitle[data-i="' + i + '"]');
    }
    if (pin) setMenu(false, false);
    clearTimeout(pvCloseT); clearTimeout(pvTimer);
    pvIdx = i; pvPinned = !!pin;
    pv.classList.toggle('hover', !pin);
    pv.hidden = false;
    if (pin) pvCard.setAttribute('aria-modal', 'true'); else pvCard.removeAttribute('aria-modal');
    fillPreview(it);
    requestAnimationFrame(drawWires);
    if (pin) {
      try { history.replaceState(null, '', projectShareUrl(it)); pvHash = true; } catch (e) {}
      pvCloseButton.focus();
    }
    track('onizleme/' + it.name, 'Önizleme: ' + it.name);
  }
  function closePreview() {
    var wasPinned = pvPinned, returnFocus = pvReturnFocus;
    clearTimeout(pvTimer); clearTimeout(pvCloseT);
    pv.hidden = true; pvPinned = false; pvIdx = -1; pvReturnFocus = null;
    pvCard.removeAttribute('aria-modal');
    if (pvHash) { try { history.replaceState(null, '', location.pathname + location.search + '#portfolio'); } catch (e) {} pvHash = false; }
    pvTok++;
    document.getElementById('pvSite').innerHTML = '';   // site önizlemelerini durdur
    document.getElementById('pvPages').innerHTML = '';
    if (wasPinned && returnFocus && document.contains(returnFocus) && typeof returnFocus.focus === 'function') returnFocus.focus();
  }
  function scheduleClose() { if (pvPinned) return; clearTimeout(pvCloseT); pvCloseT = setTimeout(closePreview, 350); }

  worksEl.addEventListener('mouseover', function (e) {
    var a = e.target.closest && e.target.closest('.ptitle');
    if (!a || !hoverCap || pvPinned) return;
    var i = +a.dataset.i;
    clearTimeout(pvCloseT); clearTimeout(pvTimer);
    if (!pv.hidden && pvIdx === i) return;
    pvTimer = setTimeout(function () { openPreview(i, false); }, 320);
  });
  worksEl.addEventListener('mouseout', function (e) {
    var a = e.target.closest && e.target.closest('.ptitle');
    if (!a) return;
    clearTimeout(pvTimer); scheduleClose();
  });
  worksEl.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.ptitle');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault(); openPreview(+a.dataset.i, true);
  });
  pvCard.addEventListener('mouseenter', function () { clearTimeout(pvCloseT); });
  pvCard.addEventListener('mouseleave', scheduleClose);
  document.getElementById('pvBack').addEventListener('click', closePreview);
  document.getElementById('pvClose').addEventListener('click', closePreview);
  document.addEventListener('keydown', function (e) {
    var dialog = cmd && cmd.open ? cmd : (priv && priv.open ? priv : null);
    if (dialog) trapFocus(dialog, e, true);
    else trapFocus(pvCard, e, !pv.hidden && pvPinned);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pv.hidden) { e.preventDefault(); closePreview(); } });
  window.addEventListener('resize', function () { if (!pv.hidden) drawWires(); });
  if ('ResizeObserver' in window) new ResizeObserver(function () { if (!pv.hidden) drawWires(); }).observe(pvInner);

  document.getElementById('pvCopy').addEventListener('click', function () {
    var it = currentItems[pvIdx], b = this;
    if (!it) return;
    copyText(projectShareUrl(it), function (ok) { if (ok) copiedFeedback(b); });
  });
  document.getElementById('pvShare').addEventListener('click', function () {
    var it = currentItems[pvIdx], b = this;
    if (!it) return;
    var u = projectShareUrl(it);
    function fallback() { copyText(u, function (ok) { if (ok) copiedFeedback(b); }); }
    if (navigator.share) {
      try {
        var shared = navigator.share({ title: it.name, text: it.name, url: u });
        if (shared && shared.catch) shared.catch(function (error) {
          if (error && error.name === 'AbortError') return;
          fallback();
        });
      } catch (error) { fallback(); }
    } else fallback();
  });

  // Düğme tıklamalarını say (sayaç tanımlıysa)
  function trackLink(e, name) {
    var b = e.target.closest && e.target.closest('.lbtn');
    if (b) track('tikla/' + name + '/' + b.textContent.split(' · ')[0].toLowerCase(), name + ': ' + b.textContent);
  }
  worksEl.addEventListener('click', function (e) {
    var w = e.target.closest && e.target.closest('.work');
    if (w) trackLink(e, w.querySelector('.ptitle').textContent);
  });
  pvCard.addEventListener('click', function (e) { trackLink(e, document.getElementById('pvTitle').textContent); });

  // siteadresi/#ProjeAdı bağlantısı önizlemeyi doğrudan açar
  var SECTIONS = ['home', 'about', 'resume', 'services', 'portfolio', 'contact'], hashHandled = false;
  function openFromHash() {
    var h = '';
    try { h = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { return false; }
    if (!h || SECTIONS.indexOf(h) > -1) return false;
    for (var i = 0; i < currentItems.length; i++) {
      if (currentItems[i].name.toLowerCase() === h.toLowerCase()) {
        document.getElementById('portfolio').scrollIntoView();
        openPreview(i, true);
        return true;
      }
    }
    return false;
  }
  window.addEventListener('hashchange', function () { hashHandled = openFromHash(); });
  window.addEventListener('popstate', function () {
    readFilterUrl(); syncLanguageFilter();
    if (releaseFilterEl) releaseFilterEl.value = currentReleaseFilter;
    applyFilter();
  });

  /* ---------- Veri: data.json (GitHub Actions) + GitHub'dan canlı depo listesi ---------- */
  var CACHE_KEY = 'repos:' + USER, hasData = false, lastLoad = 0;

  // Proje sitelerine ulaşılabiliyor mu (sayfa açılışında bir kez)
  var sitesChecked = false;
  function checkSites(items) {
    var list = items.filter(function (it) { return it.site; });
    if (sitesChecked || !list.length) return;
    sitesChecked = true;
    var box = document.getElementById('siteStatus');
    box.textContent = 'Siteler kontrol ediliyor…';
    Promise.all(list.map(function (it) {
      var ctl = window.AbortController ? new AbortController() : null, t = ctl ? setTimeout(function () { ctl.abort(); }, 7000) : 0;
      return fetch(it.site, { mode: 'no-cors', cache: 'no-store', signal: ctl ? ctl.signal : undefined })
        .then(function () { return true; }, function () { return false; })
        .then(function (ok) { clearTimeout(t); return { n: it.name, ok: ok }; });
    })).then(function (res) {
      var bad = res.filter(function (r) { return !r.ok; });
      box.textContent = '';
      T(box, 'span', 'dot ' + (bad.length ? 'off' : 'on'));
      box.appendChild(document.createTextNode(' ' + (bad.length
        ? (res.length - bad.length) + '/' + res.length + ' site erişilebilir · ulaşılamayan: ' + bad.map(function (r) { return r.n; }).join(', ')
        : 'Tüm proje siteleri erişilebilir (' + res.length + '/' + res.length + ')')));
    });
  }

  // Özgeçmişteki "Deneyim": en son güncellenen 4 proje otomatik gelir
  function renderExp(items) {
    var tl = document.querySelector('#resume .tl');
    if (!tl) return;
    tl.querySelectorAll('.auto').forEach(function (n) { n.remove(); });
    items.filter(function (it) { return it.d; }).slice(0, 4).forEach(function (it) {
      var a = T(tl, 'article', 'auto');
      T(a, 'h4', '', it.name);
      T(a, 'div', 'who', 'Geliştirici · ' + longDate(it.d));
      T(a, 'p', 'udata', it.desc || 'Açıklama henüz eklenmedi.').dir = dirOf(it.desc);
    });
  }
  function renderFeed(items) {
    var ul = document.getElementById('feed'), ev = [];
    items.forEach(function (it) {
      if (!it.d) return;
      if (it.rel && it.rel.date) ev.push({ d: new Date(it.rel.date), n: it.name, t: iso(it.name + ' ' + it.rel.tag) + ' sürümü yayınlandı' });
      ev.push({ d: it.d, n: it.name, t: it.name + ' güncellendi' });
    });
    ev.sort(function (a, b) { return b.d - a.d; });
    ul.innerHTML = '';
    ev.slice(0, 8).forEach(function (e) {
      var li = T(ul, 'li'), a = T(li, 'a');
      a.href = '#' + encodeURIComponent(e.n);
      T(a, 'span', 'fd', longDate(e.d)); T(a, 'span', 'ft', e.t);
    });
  }

  // Kartları ve paneli çizer (en son güncellenen en üstte)
  function showProjects(repos) {
    var own = repos.filter(isOwn);
    var items = own.map(toItem).sort(function (a, b) { return b.d - a.d; });
    topDlName = '';
    var topN = 0;
    items.forEach(function (it) { var n = (it.rel && it.rel.downloadsTotal) || 0; if (n > topN) { topN = n; topDlName = it.name; } });
    renderWorks(items);
    renderFeed(items);
    renderExp(items);
    afterFirstPaint(function () { checkSites(items); });
    var rels = items.filter(function (it) { return it.rel; });
    document.getElementById('statRel').textContent = rels.length;
    document.getElementById('statDl').textContent = rels.reduce(function (n, it) { return n + (it.rel.downloadsTotal || 0); }, 0);
    var lr = rels.slice().sort(function (a, b) { return new Date(b.rel.date || 0) - new Date(a.rel.date || 0); })[0], le = document.getElementById('latestRel');
    if (lr && lr.rel.date && le) { le.textContent = '🚀 ' + iso(lr.name + ' ' + lr.rel.tag) + ' yayınlandı · ' + ago(new Date(lr.rel.date)); le.href = '#' + encodeURIComponent(lr.name); le.hidden = false; }
    setMeterProjects(items.map(function (it) { return { n: it.name, d: it.d }; }));
    if (status.textContent !== 'Bu filtreye uyan proje yok.') status.hidden = true;
    if (!hashHandled && openFromHash()) hashHandled = true;
  }
  function applyRepos(repos) {
    hasData = true;
    stat.textContent = repos.length;
    updateSkills(repos);
    showProjects(repos);
    updateReleases(repos, function () { showProjects(repos); });
  }

  function toRepoLike(b) {
    return { name: b.name, html_url: b.url, description: b.description || '', language: b.language || '', fork: false, archived: false,
      pushed_at: b.pushed_at, updated_at: b.pushed_at, has_pages: !!b.site, homepage: b.site || '',
      stargazers_count: b.stars || 0, topics: b.topics || [], created_at: b.created_at };
  }
  function older(a, b) { return !a || new Date(a) < new Date(b); }
  // data.json'daki bilgiler (README özeti, simge, diller, sürümler) önbelleklere yazılır
  var dataTime = 0, hideSet = {};
  function isOwn(r) { return !r.fork && !r.archived && r.name.toLowerCase() !== USER.toLowerCase() + '.github.io' && !hideSet[r.name.toLowerCase()]; }
  // data.json'daki bilgiler (README özeti, simge, diller, sürümler) önbelleklere yazılır.
  // Önbellekteki kayıt data.json'dan eskiyse (ya da aynı depo için daha eski çekilmişse) data.json kazanır.
  function seedFromBase(d) {
    dataTime = new Date(d.generated || 0).getTime() || 0;
    hideSet = {};
    (d.hide || []).forEach(function (n) { hideSet[String(n).toLowerCase()] = 1; });
    descMap = {};
    var dd = d.descriptions || {};
    Object.keys(dd).forEach(function (n) { descMap[n.toLowerCase()] = dd[n]; });
    (d.repos || []).forEach(function (b) {
      extras[b.name] = { readme: b.readme || '', icon: b.icon || '', files: b.files || [], shots: b.shots || [], activity: b.activity || [], i18n: b.i18n || null };
      var lc = langCache[b.name], rc = relCache[b.name], bp = new Date(b.pushed_at).getTime();
      if (!lc || new Date(lc.p).getTime() <= bp) langCache[b.name] = { p: b.pushed_at, l: b.langs || {} };
      if (!rc || new Date(rc.p).getTime() < bp || (rc.p === b.pushed_at && dataTime > rc.t)) relCache[b.name] = { p: b.pushed_at, t: dataTime || Date.now(), r: b.release || null };
    });
  }
  function loadBase() {
    return fetch('data.json?v=' + Math.floor(Date.now() / 300000), { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { return d && d.repos ? d : null; })
      .catch(function () { return null; });
  }
  function fetchApiRepos() {
    return fetch('https://api.github.com/users/' + USER + '/repos?per_page=100&sort=pushed')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (repos) {
        var m = repos.map(function (r) {
          return { name: r.name, html_url: r.html_url, description: r.description, language: r.language, fork: r.fork, archived: r.archived,
            pushed_at: r.pushed_at, updated_at: r.updated_at, has_pages: r.has_pages, homepage: r.homepage,
            stargazers_count: r.stargazers_count, topics: r.topics, created_at: r.created_at };
        });
        try { localStorage.setItem(CACHE_KEY, JSON.stringify(m)); } catch (e) {}
        return m;
      })
      .catch(function () { return null; });
  }
  // Sıralama için canlı liste (en yeni push), zengin bilgi için data.json kullanılır
  // Son yayınlanan sürümler (tek istek): data.json'dan yeniyse o projenin sürümü hemen yeniden çekilir
  function fetchReleaseEvents() {
    return fetch('https://api.github.com/users/' + USER + '/events/public?per_page=30')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (ev) {
        return ev.filter(function (e) { return e.type === 'ReleaseEvent'; })
          .map(function (e) { return { n: e.repo.name.split('/')[1], t: new Date(e.created_at).getTime() }; });
      })
      .catch(function () { return []; });
  }
  var stampEl = document.getElementById('dataStamp');
  function setStamp(d) {
    if (!d || !d.generated) return;
    var t = new Date(d.generated);
    stampEl.textContent = 'Veriler: ' + longDate(t) + ' ' + t.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }) + ' · ';
    var a = el('a', '', 'Verileri yenile'); a.href = '#';
    a.onclick = function (e) {
      e.preventDefault();
      try { localStorage.removeItem(REL_KEY); localStorage.removeItem(LANG_KEY); localStorage.removeItem(CACHE_KEY); localStorage.removeItem(FULL_NOTES_KEY); } catch (x) {}
      location.reload();
    };
    stampEl.appendChild(a);
  }
  function loadRepos() {
    lastLoad = Date.now();
    Promise.all([loadBase(), fetchApiRepos(), fetchReleaseEvents()]).then(function (res) {
      var d = res[0], repos = res[1];
      if (d) seedFromBase(d);
      if (repos) setStamp({ generated: new Date().toISOString() });   // depo listesi şu an canlı alındı
      else if (d) setStamp(d);
      res[2].forEach(function (e) { var c = relCache[e.n]; if (c && c.t < e.t) c.t = 0; });
      if (!repos && d) repos = d.repos.map(toRepoLike);
      if (!repos) {
        if (!hasData) {
          stat.textContent = '4+';
          status.hidden = false;
          status.textContent = 'Projeler şu an yüklenemedi. Tüm projeler için github.com/' + USER + ' adresine bakabilirsin.';
          if (skillStatus) skillStatus.textContent = 'Yetenekler şu an yüklenemedi.';
        }
        return;
      }
      applyRepos(repos);
    });
  }

  try {
    var cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (cached && cached.length) applyRepos(cached);
  } catch (e) {}
  loadRepos();
  setInterval(loadRepos, 5 * 60 * 1000);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && Date.now() - lastLoad > 60 * 1000) loadRepos();
  });

  /* İletişim formu: e-posta uygulamanı açar */
  var mailShow = document.getElementById('mailShow');
  /* e-posta artık "göster" düğmesiyle açılır */
  var form = document.getElementById('form'), msg = document.getElementById('formMsg');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    if (!f.n.value.trim() || !f.e.value.trim() || !f.m.value.trim()) { msg.textContent = 'Ad, e-posta ve mesaj alanlarını doldur.'; return; }
    if (!EMAIL) { msg.textContent = 'E-posta adresi henüz eklenmedi. Şimdilik GitHub üzerinden ulaşabilirsin.'; return; }
    if (f._honey && f._honey.value) return;
    var btn = form.querySelector('button[type=submit]');
    btn.disabled = true; msg.textContent = 'Gönderiliyor…';
    fetch('https://formsubmit.co/ajax/' + EMAIL, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ name: f.n.value, email: f.e.value, _replyto: f.e.value, _subject: f.s.value || 'Site mesajı', message: f.m.value, _template: 'table', _captcha: 'false' })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && (d.success === true || d.success === 'true')) { msg.textContent = 'Mesajın gönderildi, teşekkürler!'; form.reset(); }
      else throw new Error('gönderilemedi');
    }).catch(function () {
      var body = f.m.value + '\n\n— ' + f.n.value + ' (' + f.e.value + ')';
      location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(f.s.value || 'Site mesajı') + '&body=' + encodeURIComponent(body);
      msg.textContent = 'Form servisine ulaşılamadı; e-posta uygulaman açılıyor.';
    }).then(function () { btn.disabled = false; });
  });
  var topDlName = '';
  /* ---------- İndirme geçmişi grafiği ---------- */
  function loadStats() {
    var box = document.getElementById('dlChart'), svg = document.getElementById('dlSvg'), cap = document.getElementById('dlCap');
    fetch('stats.json?v=' + Math.floor(Date.now() / 300000), { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (st) {
        var days = (st && st.days) || {}, keys = Object.keys(days).sort();
        if (!keys.length) return;
        var DAY = 86400000, n = new Date(), end = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()), pts = [], i, k;
        for (i = 29; i >= 0; i--) {
          var key = new Date(end - i * DAY).toISOString().slice(0, 10), v = null;
          for (k = keys.length - 1; k >= 0; k--) { if (keys[k] <= key) { v = days[keys[k]].total; break; } }
          pts.push(v);
        }
        var vals = pts.filter(function (v) { return v !== null; }), lastV = vals[vals.length - 1];
        if (!vals.length || !lastV) return;   // henüz indirme yok
        box.hidden = false;
        if (vals.length < 2) { cap.textContent = 'Toplam ' + lastV + ' indirme · grafik birkaç günlük veri biriktikçe oluşacak.'; return; }
        var W = 600, H = 140, P = 10, mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), span = Math.max(1, mx - mn);
        var step = (W - 2 * P) / (pts.length - 1), line = '', fx = 0, lx = 0, ly = 0, first = true;
        pts.forEach(function (v, idx) {
          if (v === null) return;
          var x = P + idx * step, y = H - P - (v - mn) / span * (H - 2 * P);
          line += (first ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
          if (first) fx = x;
          first = false; lx = x; ly = y;
        });
        svg.innerHTML = '<defs><linearGradient id="dlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a45" stop-opacity=".35"/><stop offset="1" stop-color="#ff7a45" stop-opacity="0"/></linearGradient></defs>'
          + '<path d="' + line + 'L' + lx.toFixed(1) + ' ' + (H - P) + ' L' + fx.toFixed(1) + ' ' + (H - P) + ' Z" fill="url(#dlg)"/>'
          + '<path d="' + line + '" fill="none" stroke="#ffa24a" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>'
          + '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="4" fill="#ffd27a"/>';
        cap.textContent = 'Son 30 günde +' + (lastV - vals[0]) + ' indirme · toplam ' + lastV;
      })
      .catch(function () {});
  }
  afterFirstPaint(loadStats);

  /* ---------- Ctrl+K: hızlı arama ---------- */
  var cmd = document.getElementById('cmd'), cmdInput = document.getElementById('cmdInput'), cmdList = document.getElementById('cmdList'), cmdSel = 0, cmdRes = [];
  var CMD_SECTIONS = ['home', 'about', 'resume', 'services', 'portfolio', 'contact'];
  function cmdOpen() {
    if (cmd.showModal) { if (!cmd.open) cmd.showModal(); } else cmd.setAttribute('open', '');
    cmdInput.value = ''; cmdBuild(''); cmdInput.focus();
  }
  function cmdClose() { if (cmd.close) cmd.close(); else cmd.removeAttribute('open'); }
  function cmdBuild(q) {
    q = searchKey(q).trim(); cmdRes = [];
    currentItems.forEach(function (it, i) {
      var hay = searchKey([it.name, it.desc || '', it.lang || '', (it.topics || []).join(' '), (it.rel && it.rel.tag) || ''].filter(Boolean).join(' '));
      if (!q || hay.indexOf(q) > -1) cmdRes.push({ t: it.name, s: [it.lang, it.rel && it.rel.tag].filter(Boolean).join(' · '), go: function () { openPreview(i, true); } });
    });
    CMD_SECTIONS.forEach(function (id) {
      var a = document.querySelector('nav a[href="#' + id + '"]'), label = a ? a.textContent : id;
      if (!q || searchKey(label).indexOf(q) > -1) cmdRes.push({ t: label, s: '#' + id, go: function () { document.getElementById(id).scrollIntoView({ behavior: 'smooth' }); } });
    });
    cmdRes = cmdRes.slice(0, 14); cmdSel = 0; cmdDraw();
  }
  function cmdDraw() {
    cmdList.innerHTML = '';
    if (!cmdRes.length) { T(cmdList, 'li', '', 'Sonuç yok'); return; }
    cmdRes.forEach(function (r, i) {
      var li = T(cmdList, 'li', i === cmdSel ? 'sel' : '');
      T(li, 'span', '', r.t); T(li, 'span', 's', r.s);
      li.onclick = function () { cmdRun(i); };
    });
    var cur = cmdList.children[cmdSel];
    if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
  }
  function cmdRun(i) { var r = cmdRes[i]; if (!r) return; cmdClose(); setTimeout(r.go, 30); }
  cmdInput.addEventListener('input', function () { cmdBuild(cmdInput.value); });
  function cmdKeydown(e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); cmdSel = Math.min(cmdRes.length - 1, cmdSel + 1); cmdDraw(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); cmdSel = Math.max(0, cmdSel - 1); cmdDraw(); }
    else if (e.key === 'Enter') { e.preventDefault(); cmdRun(cmdSel); }
    else if (e.key === 'Escape') { e.preventDefault(); cmdClose(); }
  }
  cmdInput.addEventListener('keydown', cmdKeydown);
  cmdList.addEventListener('keydown', cmdKeydown);
  cmd.addEventListener('click', function (e) { if (e.target === cmd) cmdClose(); });
  document.getElementById('cmdBtn').addEventListener('click', cmdOpen);
  document.addEventListener('keydown', function (e) {
    var inField = e.target.closest && e.target.closest('input,textarea,select,[contenteditable]');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmdOpen(); }
    else if (e.key === '/' && !inField && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); cmdOpen(); }
  });

  /* ---------- Uygulamayı yükle (ana ekrana ekle) ---------- */
  var deferredInstall = null, pwaBtn = document.getElementById('pwaBtn');
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferredInstall = e; if (!standalone) pwaBtn.hidden = false; });
  window.addEventListener('appinstalled', function () { pwaBtn.hidden = true; deferredInstall = null; });
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) pwaBtn.hidden = false;
  pwaBtn.addEventListener('click', function () {
    if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; pwaBtn.hidden = true; }
    else alert(({ en: 'Safari: tap the Share icon, then "Add to Home Screen".', ru: 'Safari: нажмите «Поделиться», затем «На экран „Домой“».', az: 'Safari: Paylaş simgesinə toxunun, sonra «Ana Ekrana Əlavə et» seçin.', ar: 'Safari: اضغط على أيقونة المشاركة ثم «إضافة إلى الشاشة الرئيسية».', fa: 'Safari: روی نماد اشتراک‌گذاری بزنید و «افزودن به صفحهٔ اصلی» را انتخاب کنید.', kk: 'Safari: «Бөлісу» белгішесін басып, «Басты экранға қосу» таңдаңыз.', uz: 'Safari: «Ulashish» belgisini bosing, so‘ng «Bosh ekranga qo‘shish» ni tanlang.', ku: 'Safari: Îkona Parvekirinê bitikîne, paşê «Li Ekrana Malê Zêde Bike» hilbijêre.', ur: 'Safari: شیئر کا آئیکن دبائیں، پھر «ہوم اسکرین میں شامل کریں» منتخب کریں۔', he: 'Safari: הקישו על סמל השיתוף ואז על „הוספה למסך הבית”.' })[LANG] || 'Safari: Paylaş simgesine dokun, ardından "Ana Ekrana Ekle".');
  });
  var rssLink = document.getElementById('rssLink');
  var rssFile = LANG === 'tr' ? 'feed.xml' : 'feed-' + LANG + '.xml';
  rssLink.href = rssFile;
  rssLink.setAttribute('hreflang', LANG);
  afterFirstPaint(function () {
    fetch(rssFile, { method: 'HEAD', cache: 'no-store' }).then(function (r) { if (r.ok) rssLink.hidden = false; }, function () {});
  });

  /* ---------- İletişim bilgileri: botlara karşı tıklayınca açılır ---------- */
  var PHONE = ['90', '535', '831', '74', '54'].join('');
  document.querySelectorAll('[data-wa]').forEach(function (a) { a.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent('Merhaba, web sitenizden ulaşıyorum.'); });
  document.querySelectorAll('[data-mail]').forEach(function (a) { a.href = 'mailto:' + EMAIL; });
  document.querySelectorAll('.reveal[data-reveal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var a = document.createElement('a');
      if (btn.dataset.reveal === 'phone') { a.href = 'tel:+' + PHONE; a.textContent = '+90 (535) 831-74-54'; }
      else { a.href = 'mailto:' + EMAIL; a.textContent = EMAIL; }
      a.dir = 'ltr';
      btn.replaceWith(a);
    });
  });
  var priv = document.getElementById('privacy');
  document.getElementById('privBtn').addEventListener('click', function () { if (priv.showModal) priv.showModal(); else priv.setAttribute('open', ''); });
  document.getElementById('privClose').addEventListener('click', function () { if (priv.close) priv.close(); else priv.removeAttribute('open'); });
  priv.addEventListener('click', function (e) { if (e.target === priv && priv.close) priv.close(); });

  /* ---------- Kişi kartı (.vcf): rehbere tek dokunuşla eklenir ---------- */
  var vcardPhotoPromise = null;
  function vcardPhoto() {
    var ic = document.querySelector('link[rel="apple-touch-icon"]');
    if (!ic) return Promise.resolve('');
    var inline = ic.href.match(/^data:image\/jpeg;base64,(.*)$/);
    if (inline) return Promise.resolve(inline[1]);
    if (!vcardPhotoPromise) {
      vcardPhotoPromise = fetch(ic.href).then(function (response) {
        if (!response.ok) throw new Error('Profil fotoğrafı indirilemedi');
        return response.blob();
      }).then(function (blob) {
        return new Promise(function (resolve, reject) {
          var reader = new FileReader();
          reader.onload = function () { resolve(String(reader.result).split(',')[1] || ''); };
          reader.onerror = function () { reject(new Error('Profil fotoğrafı okunamadı')); };
          reader.readAsDataURL(blob);
        });
      }).catch(function () {
        vcardPhotoPromise = null;
        return '';
      });
    }
    return vcardPhotoPromise;
  }
  document.getElementById('vcardBtn').addEventListener('click', function (e) {
    e.preventDefault();
    vcardPhoto().then(function (ph) {
      var v = ['BEGIN:VCARD', 'VERSION:3.0', 'N:UYGUR;Mustafa;;;', 'FN:Mustafa UYGUR', 'TITLE:Yazılım geliştirici', 'TEL;TYPE=CELL:+' + PHONE,
        'EMAIL:' + EMAIL, 'URL:' + location.href.split('#')[0], 'URL:https://github.com/' + USER, 'NOTE:Web, sistem araçları ve uygulama projeleri'];
      if (ph) v.push('PHOTO;ENCODING=b;TYPE=JPEG:' + ph);
      v.push('END:VCARD');
      function fold(l) { var o = []; while (l.length > 74) { o.push(l.slice(0, 74)); l = ' ' + l.slice(74); } o.push(l); return o.join('\r\n'); }
      var blob = new Blob([v.map(fold).join('\r\n')], { type: 'text/vcard;charset=utf-8' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'Mustafa-UYGUR.vcf';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
  });

  /* ---------- Dil: Türkçe / İngilizce (sayfa yeniden yüklenerek değişir) ---------- */
  var EN = {"Ara":"Search","Hızlı arama":"Quick search","Proje veya bölüm ara…":"Search projects or sections…","↑ ↓ ile seç · Enter ile aç · Esc ile kapat":"↑ ↓ to select · Enter to open · Esc to close","Sonuç yok":"No results","İndirme geçmişi":"Download history","Sorun bildir":"Report an issue","Uygulamayı yükle":"Install app","Siteler kontrol ediliyor…":"Checking sites…","Numarayı göster": "Show number", "E-postayı göster": "Show email", "Gizlilik": "Privacy", "Sürüm geçmişi": "Release history", "En çok indirilen": "Most downloaded", "Gizlilik ve veri kullanımı": "Privacy and data use", "Bu site çerez kullanmaz ve ziyaretçiyi izlemez. Tarayıcında yalnızca dil tercihin ve proje bilgilerinin geçici bir kopyası saklanır.": "This site uses no cookies and does not track visitors. Your browser only stores your language choice and a temporary copy of project information.", "İletişim formunu doldurursan adın, e-postan ve mesajın FormSubmit servisi üzerinden bana e-posta olarak iletilir; yalnızca sana yanıt vermek için kullanılır.": "If you fill in the contact form, your name, email and message are sent to me by email through the FormSubmit service and are used only to reply to you.", "Proje bilgileri GitHub'dan alınır; bu sırada IP adresin GitHub tarafından görülür. \"Telefona QR\" düğmesindeki QR kodu tarayıcında yerel olarak oluşturulur; bağlantı üçüncü taraf bir QR servisiyle paylaşılmaz. Proje önizlemeleri ilgili proje sitelerini yükler.": "Project information is fetched from GitHub, so GitHub can see your IP address. The QR code for \"QR for phone\" is generated locally in your browser; the link is not shared with a third-party QR service. Project previews load the respective project sites.", "Ziyaret sayacı etkinleştirilirse GoatCounter kullanılır; bu servis çerez kullanmaz ve kişisel veri toplamaz.": "If the visit counter is enabled, GoatCounter is used; it uses no cookies and collects no personal data.", "Verilerinin silinmesini istersen iletişim bölümünden bana yaz.": "If you want your data deleted, write to me from the contact section.","Verileri yenile":"Refresh data","Sürümü olan proje":"Projects with releases","Toplam indirme":"Total downloads","Kişi kartını indir":"Save contact card","Menü": "Menu", "Ana menü": "Main menu", "Ana sayfa": "Home", "Hakkımda": "About", "Özgeçmiş": "Resume", "Hizmetler": "Services", "Portfolyo": "Portfolio", "İletişim": "Contact", "Merhaba!": "Hello!", "Ben": "I'm", "Projeleri gör": "View projects", "İletişime geç": "Get in touch", "WhatsApp'tan yaz": "Message on WhatsApp", "E-posta": "Email", "Son güncellenen projeler": "Recently updated projects", "Savaşta": "In battle", "Çözüldü": "Solved", "Beni biraz daha yakından tanı": "Get to know me a little better", "Mustafa UYGUR profil fotoğrafı": "Mustafa UYGUR profile photo", "Fareni üzerine getir": "Hover over me", "Artvin Devlet Hastanesi Temizlik Personeliyim": "I'm Cleaning Staff at Artvin State Hospital", "Artvin Devlet Hastanesi'nde temizlik personeli olarak çalışıyorum.": "I work as cleaning staff at Artvin State Hospital.", "Mesai dışında kendi teknik projelerimi geliştiriyorum: web siteleri, sistem araçları ve uygulamalar. Bir fikri kullanılabilir bir araca dönüştürmeyi seviyorum.": "Outside work hours I build my own technical projects: websites, system tools and applications. I enjoy turning an idea into a tool people can actually use.", "Çalışma:": "Work:", "Artvin Devlet Hastanesi": "Artvin State Hospital", "Alanlar:": "Areas:", "Web, sistem, uygulama": "Web, systems, apps", "Telefon:": "Phone:", "Bana ulaş": "Reach me", "Herkese açık depo": "Public repositories", "Öne çıkan proje": "Featured projects", "Çalışma alanı": "Fields of work", "Yetenekler": "Skills", "Oranlar, GitHub'daki tüm projelerimde yazdığım kod miktarına göre otomatik hesaplanır. Hiç yazmadığım diller 0% görünür; kullandıkça payı artar ve sıralamada yukarı çıkar.": "Percentages are calculated automatically from the amount of code I have written across all my GitHub projects. Languages I have never written show 0%; as I use them their share grows and they move up the list.", "Yetenekler yükleniyor…": "Loading skills…", "İlgi alanları": "Interests", "Yazılım geliştirme": "Software development", "Oyun araçları": "Game tools", "Sistem ve ağ": "Systems and networks", "Problem çözme": "Problem solving", "Çalışmalarım ve yaklaşımım": "My work and approach", "Deneyim": "Experience", "Temizlik Personeli": "Cleaning Staff", "Artvin Devlet Hastanesi'nde temizlik personeli olarak görev yapıyorum.": "I serve as cleaning staff at Artvin State Hospital.", "Bağımsız Geliştirici": "Independent Developer", "Kendi projeleri": "Own projects", "Fikirden yayına kadar tüm süreci tek başıma yürütüyorum: tasarım, geliştirme, test ve GitHub üzerinden yayın.": "I run the whole process on my own, from idea to release: design, development, testing and publishing on GitHub.", "Geliştirici": "Developer", "Paket yakalama istemcisi, ingest API'si ve PostgreSQL ile topluluk kaynaklı pazar verisi.": "Packet-capture client, ingest API and PostgreSQL for community-sourced market data.", "Puantaj ve nöbet sistemi; Windows kurulum paketi ve GitHub Pages paneli.": "Timesheet and duty roster system; Windows installer and GitHub Pages panel.", "Çalışma biçimi": "How I work", "Önce çalışan hâli": "Working version first", "Yaklaşım": "Approach", "Küçük ve çalışan bir sürümü önce yayına alır, sonra geliştiririm.": "I release a small working version first, then improve it.", "Ücretsiz altyapı": "Free infrastructure", "Barındırmayı mümkün olduğunca ücretsiz kaynaklarla, GitHub üzerinde çözerim.": "I host as much as possible on free resources, on GitHub.", "Hata avcılığı": "Bug hunting", "08Analiz'de çeviri dosyalarının asenkron yüklenmesinden doğan bir yarış durumunu bulup düzelttim.": "In 08Analiz I found and fixed a race condition caused by the asynchronous loading of translation files.", "Yapabildiklerim": "What I can do", "Web geliştirme": "Web development", "HTML, CSS ve JavaScript ile hızlı, duyarlı siteler ve yönetim panelleri. GitHub Pages'te yayına alırım.": "Fast, responsive sites and admin panels with HTML, CSS and JavaScript. I publish them on GitHub Pages.", "Sistem araçları": "System tools", "Paket yakalama gibi düşük seviyeli işleri yapan istemciler ve yardımcı araçlar.": "Clients and helper tools that do low-level work such as packet capture.", "Masaüstü uygulamaları": "Desktop applications", "Windows kurulum paketiyle dağıtılan, günlük işi kolaylaştıran uygulamalar.": "Applications distributed as Windows installers that make everyday work easier.", "API ve veritabanı": "APIs and databases", "Veri alan API'ler ve PostgreSQL ile güvenilir depolama.": "APIs that ingest data, with reliable storage in PostgreSQL.", "Hata ayıklama": "Debugging", "Zamanlama, asenkron yükleme ve yarış durumu gibi inatçı hataları kök nedenine kadar izlerim.": "I trace stubborn bugs such as timing, asynchronous loading and race conditions down to the root cause.", "JavaScript'ten TypeScript'e": "From JavaScript to TypeScript", "Mevcut JavaScript projelerini adım adım TypeScript'e taşırım.": "I migrate existing JavaScript projects to TypeScript step by step.", "Çalışmalarım": "My work", "Proje filtresi": "Project filter", "Tümü": "All", "Uygulama": "App", "İndirilebilir": "Downloadable", "Proje ara…": "Search projects…", "Proje ara": "Search projects", "Projeler yükleniyor…": "Loading projects…", "Son güncellemeler": "Latest updates", "Bana ulaşın": "Contact me", "Telefon": "Phone", "Doğrudan mesaj gönderebilirsin.": "You can message me directly.", "Adınız": "Your name", "Konu": "Subject", "Mesajınız": "Your message", "Mesaj gönder": "Send message", "Başa dön": "Back to top", "Proje önizlemesi": "Project preview", "Kapat": "Close", "Bağlantıyı kopyala": "Copy link", "Depoyu aç": "Open repo", "Siteyi aç": "Open site", "Yükle": "Install", "Sürümler": "Releases", "İndir": "Download", "Depo": "Repository", "Yükleyiciler": "Installers", "Diller": "Languages", "Yeni": "New", "GitHub profilinde ara": "Find on GitHub profile", "GitHub profilini aç": "Open GitHub profile", "GitHub profili": "GitHub profile", "Açıklama henüz eklenmedi.": "No description yet.", "Bu filtreye uyan proje yok.": "No project matches this filter.", "Bu proje için yayınlanmış bir site yok.": "No site has been published for this project.", "Bilgisayar": "Desktop", "Henüz yayınlanmış bir sürüm yok.": "No release has been published yet.", "Sürüm yayınlanmış ama indirilebilir dosya eklenmemiş.": "A release exists but no downloadable file was attached.", "Kurulum notu": "Installation note", "Telefona QR": "QR for phone", "Sitenin diğer sayfaları": "Other pages of the site", "Son 12 hafta": "Last 12 weeks", "Dil bilgisi yok.": "No language data.", "Kopyalandı ✓": "Copied ✓", "Gönderiliyor…": "Sending…", "Mesajın gönderildi, teşekkürler!": "Your message has been sent, thank you!", "Yetenekler şu an yüklenemedi.": "Skills could not be loaded right now.", "Henüz listelenecek bir dil bulunamadı.": "No languages found yet.", "Ad, e-posta ve mesaj alanlarını doldur.": "Please fill in name, email and message.", "Paket": "Package", "Windows 'bilinmeyen yayıncı' uyarısı verirse: Ek bilgi → Yine de çalıştır.": "If Windows shows an 'unknown publisher' warning: More info → Run anyway.", "Mac açmazsa: dosyaya sağ tıkla → Aç.": "If your Mac won't open it: right-click the file → Open.", "AppImage için önce şunu çalıştır: chmod +x dosyaadi.AppImage": "For an AppImage, first run: chmod +x filename.AppImage", "Android, bilinmeyen kaynaklardan kuruluma izin ister; ayarlardan açman gerekir.": "Android asks for permission to install from unknown sources; enable it in settings.", "Arşivi (.rar/.zip) bir klasöre çıkarıp içindeki programı çalıştır.": "Extract the archive (.rar/.zip) to a folder and run the program inside.", "Site erişilebilir": "Site is reachable", "Siteye ulaşılamıyor": "Site is unreachable", "Form servisine ulaşılamadı; e-posta uygulaman açılıyor.": "Could not reach the form service; opening your email app."};
  var EN_RX = [
    [/^Son 30 günde \+(\d+) indirme · toplam (\d+)$/, 'Last 30 days: +$1 downloads · total $2'],
    [/^Toplam (\d+) indirme · grafik birkaç günlük veri biriktikçe oluşacak\.$/, 'Total $1 downloads · the chart appears once a few days of data accumulate.'],
    [/Tüm proje siteleri erişilebilir /, 'All project sites are reachable '],
    [/ site erişilebilir · ulaşılamayan: /, ' sites reachable · unreachable: '],
    [/ yayınlandı · /, ' released · '],
    [/^Veriler: /, 'Data: '],
    [/^Geliştirici · /, 'Developer · '],
    [/(\d+) saat önce/g, '$1 h ago'],
    [/(\d+) gün önce/g, '$1 d ago'],
    [/(\d+) ay önce/g, '$1 mo ago'],
    [/(\d+) yıl önce/g, '$1 y ago'],
    [/\baz önce\b/g, 'just now'],
    [/^Son güncelleme: /, 'Last updated: '],
    [/ · (\d+) indirme/g, ' · $1 downloads'],
    [/\(ön sürüm\)/g, '(pre-release)'],
    [/\(depoda\)/g, '(in repo)'],
    [/ sürümü yayınlandı$/, ' release published'],
    [/ güncellendi$/, ' updated'],
    [/^Yükle · (.+)$/, 'Install · $1'],
    [/^SHA256 (.+)… \(kopyala\)$/, 'SHA256 $1… (copy)'],
    [/^SHA256 kopyalandı ✓$/, 'SHA256 copied ✓'],
    [/^Projeler şu an yüklenemedi\. Tüm projeler için (.+) adresine bakabilirsin\.$/, 'Projects could not be loaded right now. See $1 for all projects.'],
    [/^Bağlantı:/, 'Link:']
  ];
  var DICT = { en: EN, ru: {"Menü": "Меню", "Ana menü": "Главное меню", "Ana sayfa": "Главная", "Hakkımda": "Обо мне", "Özgeçmiş": "Резюме", "Hizmetler": "Услуги", "Portfolyo": "Портфолио", "İletişim": "Контакты", "Merhaba!": "Привет!", "Ben": "Я", "Projeleri gör": "Смотреть проекты", "İletişime geç": "Связаться", "WhatsApp'tan yaz": "Написать в WhatsApp", "E-posta": "Эл. почта", "Son güncellenen projeler": "Недавно обновлённые проекты", "Savaşta": "В бою", "Çözüldü": "Решено", "Beni biraz daha yakından tanı": "Узнайте меня немного ближе", "Mustafa UYGUR profil fotoğrafı": "Фото профиля Mustafa UYGUR", "Fareni üzerine getir": "Наведите курсор", "Artvin Devlet Hastanesi Temizlik Personeliyim": "Я сотрудник службы уборки Государственной больницы Артвина", "Artvin Devlet Hastanesi'nde temizlik personeli olarak çalışıyorum.": "Я работаю в службе уборки Государственной больницы Артвина.", "Mesai dışında kendi teknik projelerimi geliştiriyorum: web siteleri, sistem araçları ve uygulamalar. Bir fikri kullanılabilir bir araca dönüştürmeyi seviyorum.": "В свободное время я делаю собственные технические проекты: сайты, системные инструменты и приложения. Мне нравится превращать идею в рабочий инструмент.", "Çalışma:": "Работа:", "Artvin Devlet Hastanesi": "Государственная больница Артвина", "Alanlar:": "Направления:", "Web, sistem, uygulama": "Веб, системы, приложения", "Telefon:": "Телефон:", "Bana ulaş": "Связаться со мной", "Herkese açık depo": "Публичные репозитории", "Öne çıkan proje": "Избранные проекты", "Çalışma alanı": "Направления работы", "Yetenekler": "Навыки", "Oranlar, GitHub'daki tüm projelerimde yazdığım kod miktarına göre otomatik hesaplanır. Hiç yazmadığım diller 0% görünür; kullandıkça payı artar ve sıralamada yukarı çıkar.": "Проценты автоматически считаются по объёму кода во всех моих проектах на GitHub. Языки, на которых я ещё не писал, показаны как 0%; по мере использования их доля растёт и они поднимаются в списке.", "Yetenekler yükleniyor…": "Загрузка навыков…", "İlgi alanları": "Интересы", "Yazılım geliştirme": "Разработка ПО", "Oyun araçları": "Игровые инструменты", "Sistem ve ağ": "Системы и сети", "Problem çözme": "Решение проблем", "Çalışmalarım ve yaklaşımım": "Мои работы и подход", "Deneyim": "Опыт", "Temizlik Personeli": "Сотрудник службы уборки", "Artvin Devlet Hastanesi'nde temizlik personeli olarak görev yapıyorum.": "Работаю в службе уборки Государственной больницы Артвина.", "Bağımsız Geliştirici": "Независимый разработчик", "Kendi projeleri": "Собственные проекты", "Fikirden yayına kadar tüm süreci tek başıma yürütüyorum: tasarım, geliştirme, test ve GitHub üzerinden yayın.": "Весь путь от идеи до релиза я прохожу сам: дизайн, разработка, тестирование и публикация на GitHub.", "Geliştirici": "Разработчик", "Çalışma biçimi": "Как я работаю", "Önce çalışan hâli": "Сначала рабочая версия", "Yaklaşım": "Подход", "Küçük ve çalışan bir sürümü önce yayına alır, sonra geliştiririm.": "Сначала выпускаю небольшую рабочую версию, потом развиваю её.", "Ücretsiz altyapı": "Бесплатная инфраструктура", "Barındırmayı mümkün olduğunca ücretsiz kaynaklarla, GitHub üzerinde çözerim.": "Хостинг по возможности решаю бесплатными средствами на GitHub.", "Hata avcılığı": "Охота на баги", "08Analiz'de çeviri dosyalarının asenkron yüklenmesinden doğan bir yarış durumunu bulup düzelttim.": "В 08Analiz я нашёл и исправил состояние гонки, вызванное асинхронной загрузкой файлов переводов.", "Yapabildiklerim": "Что я умею", "Web geliştirme": "Веб-разработка", "HTML, CSS ve JavaScript ile hızlı, duyarlı siteler ve yönetim panelleri. GitHub Pages'te yayına alırım.": "Быстрые адаптивные сайты и панели управления на HTML, CSS и JavaScript. Публикую на GitHub Pages.", "Sistem araçları": "Системные инструменты", "Paket yakalama gibi düşük seviyeli işleri yapan istemciler ve yardımcı araçlar.": "Клиенты и вспомогательные инструменты для низкоуровневых задач, например перехвата пакетов.", "Masaüstü uygulamaları": "Настольные приложения", "Windows kurulum paketiyle dağıtılan, günlük işi kolaylaştıran uygulamalar.": "Приложения с установщиком для Windows, облегчающие повседневную работу.", "API ve veritabanı": "API и базы данных", "Veri alan API'ler ve PostgreSQL ile güvenilir depolama.": "API для приёма данных и надёжное хранение в PostgreSQL.", "Hata ayıklama": "Отладка", "Zamanlama, asenkron yükleme ve yarış durumu gibi inatçı hataları kök nedenine kadar izlerim.": "Упрямые ошибки — тайминги, асинхронная загрузка, состояния гонки — прослеживаю до первопричины.", "JavaScript'ten TypeScript'e": "С JavaScript на TypeScript", "Mevcut JavaScript projelerini adım adım TypeScript'e taşırım.": "Постепенно перевожу существующие JavaScript-проекты на TypeScript.", "Çalışmalarım": "Мои работы", "Proje filtresi": "Фильтр проектов", "Tümü": "Все", "Uygulama": "Приложения", "İndirilebilir": "Доступно для скачивания", "Proje ara…": "Поиск проектов…", "Proje ara": "Поиск проектов", "Projeler yükleniyor…": "Загрузка проектов…", "Son güncellemeler": "Последние обновления", "Bana ulaşın": "Свяжитесь со мной", "Telefon": "Телефон", "Doğrudan mesaj gönderebilirsin.": "Можно написать напрямую.", "Adınız": "Ваше имя", "Konu": "Тема", "Mesajınız": "Ваше сообщение", "Mesaj gönder": "Отправить сообщение", "Başa dön": "Наверх", "Proje önizlemesi": "Предпросмотр проекта", "Kapat": "Закрыть", "Bağlantıyı kopyala": "Скопировать ссылку", "Depoyu aç": "Открыть репозиторий", "Siteyi aç": "Открыть сайт", "Yükle": "Установить", "Sürümler": "Релизы", "İndir": "Скачать", "Depo": "Репозиторий", "Yükleyiciler": "Установщики", "Diller": "Языки", "Yeni": "Новое", "GitHub profilinde ara": "Найти в профиле GitHub", "GitHub profilini aç": "Открыть профиль GitHub", "GitHub profili": "Профиль GitHub", "Açıklama henüz eklenmedi.": "Описание пока не добавлено.", "Bu filtreye uyan proje yok.": "Нет проектов, подходящих под фильтр.", "Bu proje için yayınlanmış bir site yok.": "Для этого проекта нет опубликованного сайта.", "Bilgisayar": "Компьютер", "Henüz yayınlanmış bir sürüm yok.": "Релизов пока нет.", "Sürüm yayınlanmış ama indirilebilir dosya eklenmemiş.": "Релиз опубликован, но файлы для скачивания не добавлены.", "Kurulum notu": "Заметка об установке", "Telefona QR": "QR для телефона", "Sitenin diğer sayfaları": "Другие страницы сайта", "Son 12 hafta": "Последние 12 недель", "Dil bilgisi yok.": "Нет данных о языках.", "Kopyalandı ✓": "Скопировано ✓", "Gönderiliyor…": "Отправка…", "Mesajın gönderildi, teşekkürler!": "Сообщение отправлено, спасибо!", "Yetenekler şu an yüklenemedi.": "Не удалось загрузить навыки.", "Henüz listelenecek bir dil bulunamadı.": "Языков для списка пока нет.", "Ad, e-posta ve mesaj alanlarını doldur.": "Заполните имя, почту и сообщение.", "Paket": "Пакет", "Windows 'bilinmeyen yayıncı' uyarısı verirse: Ek bilgi → Yine de çalıştır.": "Если Windows показывает предупреждение о неизвестном издателе: Подробнее → Выполнить в любом случае.", "Mac açmazsa: dosyaya sağ tıkla → Aç.": "Если Mac не открывает файл: щёлкните правой кнопкой → Открыть.", "AppImage için önce şunu çalıştır: chmod +x dosyaadi.AppImage": "Для AppImage сначала выполните: chmod +x имя_файла.AppImage", "Android, bilinmeyen kaynaklardan kuruluma izin ister; ayarlardan açman gerekir.": "Android запрашивает разрешение на установку из неизвестных источников; включите его в настройках.", "Arşivi (.rar/.zip) bir klasöre çıkarıp içindeki programı çalıştır.": "Распакуйте архив (.rar/.zip) в папку и запустите программу.", "Site erişilebilir": "Сайт доступен", "Siteye ulaşılamıyor": "Сайт недоступен", "Form servisine ulaşılamadı; e-posta uygulaman açılıyor.": "Не удалось связаться с сервисом формы; открывается почтовое приложение.", "Verileri yenile": "Обновить данные", "Sürümü olan proje": "Проекты с релизами", "Toplam indirme": "Всего скачиваний", "Kişi kartını indir": "Скачать визитку", "Numarayı göster": "Показать номер", "E-postayı göster": "Показать почту", "Gizlilik": "Конфиденциальность", "Sürüm geçmişi": "История релизов", "En çok indirilen": "Самое скачиваемое", "Gizlilik ve veri kullanımı": "Конфиденциальность и использование данных", "Bu site çerez kullanmaz ve ziyaretçiyi izlemez. Tarayıcında yalnızca dil tercihin ve proje bilgilerinin geçici bir kopyası saklanır.": "Этот сайт не использует cookie и не отслеживает посетителей. В браузере хранится только ваш выбор языка и временная копия информации о проектах.", "İletişim formunu doldurursan adın, e-postan ve mesajın FormSubmit servisi üzerinden bana e-posta olarak iletilir; yalnızca sana yanıt vermek için kullanılır.": "Если вы заполните форму, ваше имя, почта и сообщение будут отправлены мне по e-mail через сервис FormSubmit и использованы только для ответа вам.", "Proje bilgileri GitHub'dan alınır; bu sırada IP adresin GitHub tarafından görülür. \"Telefona QR\" düğmesindeki QR kodu tarayıcında yerel olarak oluşturulur; bağlantı üçüncü taraf bir QR servisiyle paylaşılmaz. Proje önizlemeleri ilgili proje sitelerini yükler.": "Информация о проектах берётся с GitHub, поэтому GitHub видит ваш IP-адрес. QR-код для «QR для телефона» создаётся локально в вашем браузере; ссылка не передаётся стороннему QR-сервису. Предпросмотры проектов загружают сайты соответствующих проектов.", "Ziyaret sayacı etkinleştirilirse GoatCounter kullanılır; bu servis çerez kullanmaz ve kişisel veri toplamaz.": "Если включён счётчик посещений, используется GoatCounter; этот сервис не использует cookie и не собирает персональные данные.", "Verilerinin silinmesini istersen iletişim bölümünden bana yaz.": "Если хотите удалить свои данные, напишите мне через раздел «Контакты».", "Sorun bildir": "Сообщить о проблеме", "Uygulamayı yükle": "Установить приложение", "Siteler kontrol ediliyor…": "Проверка сайтов…", "Ara": "Поиск", "Hızlı arama": "Быстрый поиск", "Proje veya bölüm ara…": "Найти проект или раздел…", "↑ ↓ ile seç · Enter ile aç · Esc ile kapat": "↑ ↓ — выбор · Enter — открыть · Esc — закрыть", "Sonuç yok": "Нет результатов", "İndirme geçmişi": "История скачиваний"}, az: {"Menü": "Menyu", "Ana menü": "Əsas menyu", "Ana sayfa": "Ana səhifə", "Hakkımda": "Haqqımda", "Özgeçmiş": "Rezyume", "Hizmetler": "Xidmətlər", "Portfolyo": "Portfolio", "İletişim": "Əlaqə", "Merhaba!": "Salam!", "Ben": "Mən", "Projeleri gör": "Layihələrə bax", "İletişime geç": "Əlaqə saxla", "WhatsApp'tan yaz": "WhatsApp-da yaz", "E-posta": "E-poçt", "Son güncellenen projeler": "Son yenilənən layihələr", "Savaşta": "Döyüşdə", "Çözüldü": "Həll olundu", "Beni biraz daha yakından tanı": "Məni bir az yaxından tanıyın", "Mustafa UYGUR profil fotoğrafı": "Mustafa UYGUR profil şəkli", "Fareni üzerine getir": "Kursoru üzərinə gətirin", "Artvin Devlet Hastanesi Temizlik Personeliyim": "Artvin Dövlət Xəstəxanasında təmizlik işçisiyəm", "Artvin Devlet Hastanesi'nde temizlik personeli olarak çalışıyorum.": "Artvin Dövlət Xəstəxanasında təmizlik işçisi kimi çalışıram.", "Mesai dışında kendi teknik projelerimi geliştiriyorum: web siteleri, sistem araçları ve uygulamalar. Bir fikri kullanılabilir bir araca dönüştürmeyi seviyorum.": "İş saatlarından sonra öz texniki layihələrimi hazırlayıram: veb saytlar, sistem alətləri və tətbiqlər. İdeyanı işlək alətə çevirməyi sevirəm.", "Çalışma:": "İş:", "Artvin Devlet Hastanesi": "Artvin Dövlət Xəstəxanası", "Alanlar:": "Sahələr:", "Web, sistem, uygulama": "Veb, sistem, tətbiq", "Telefon:": "Telefon:", "Bana ulaş": "Mənimlə əlaqə", "Herkese açık depo": "Açıq repozitoriyalar", "Öne çıkan proje": "Seçilmiş layihələr", "Çalışma alanı": "İş sahələri", "Yetenekler": "Bacarıqlar", "Oranlar, GitHub'daki tüm projelerimde yazdığım kod miktarına göre otomatik hesaplanır. Hiç yazmadığım diller 0% görünür; kullandıkça payı artar ve sıralamada yukarı çıkar.": "Faizlər GitHub-dakı bütün layihələrimdə yazdığım kodun həcminə görə avtomatik hesablanır. Heç yazmadığım dillər 0% görünür; istifadə etdikcə payı artır və siyahıda yuxarı qalxır.", "Yetenekler yükleniyor…": "Bacarıqlar yüklənir…", "İlgi alanları": "Maraqlar", "Yazılım geliştirme": "Proqram təminatı hazırlanması", "Oyun araçları": "Oyun alətləri", "Sistem ve ağ": "Sistem və şəbəkə", "Problem çözme": "Problemlərin həlli", "Çalışmalarım ve yaklaşımım": "İşlərim və yanaşmam", "Deneyim": "Təcrübə", "Temizlik Personeli": "Təmizlik işçisi", "Artvin Devlet Hastanesi'nde temizlik personeli olarak görev yapıyorum.": "Artvin Dövlət Xəstəxanasında təmizlik işçisi kimi çalışıram.", "Bağımsız Geliştirici": "Müstəqil developer", "Kendi projeleri": "Şəxsi layihələr", "Fikirden yayına kadar tüm süreci tek başıma yürütüyorum: tasarım, geliştirme, test ve GitHub üzerinden yayın.": "İdeyadan buraxılışa qədər bütün prosesi tək aparıram: dizayn, hazırlanma, test və GitHub üzərindən nəşr.", "Geliştirici": "Developer", "Çalışma biçimi": "İş üsulum", "Önce çalışan hâli": "Əvvəlcə işləyən versiya", "Yaklaşım": "Yanaşma", "Küçük ve çalışan bir sürümü önce yayına alır, sonra geliştiririm.": "Əvvəlcə kiçik işləyən versiyanı buraxır, sonra inkişaf etdirirəm.", "Ücretsiz altyapı": "Pulsuz infrastruktur", "Barındırmayı mümkün olduğunca ücretsiz kaynaklarla, GitHub üzerinde çözerim.": "Hostinqi mümkün qədər pulsuz resurslarla, GitHub üzərində həll edirəm.", "Hata avcılığı": "Xəta ovu", "08Analiz'de çeviri dosyalarının asenkron yüklenmesinden doğan bir yarış durumunu bulup düzelttim.": "08Analiz layihəsində tərcümə fayllarının asinxron yüklənməsindən yaranan yarış vəziyyətini tapıb düzəltdim.", "Yapabildiklerim": "Bacardıqlarım", "Web geliştirme": "Veb inkişaf", "HTML, CSS ve JavaScript ile hızlı, duyarlı siteler ve yönetim panelleri. GitHub Pages'te yayına alırım.": "HTML, CSS və JavaScript ilə sürətli, uyğunlaşan saytlar və idarə panelləri. GitHub Pages-də yayımlayıram.", "Sistem araçları": "Sistem alətləri", "Paket yakalama gibi düşük seviyeli işleri yapan istemciler ve yardımcı araçlar.": "Paket tutma kimi aşağı səviyyəli işləri görən müştərilər və köməkçi alətlər.", "Masaüstü uygulamaları": "Masaüstü tətbiqlər", "Windows kurulum paketiyle dağıtılan, günlük işi kolaylaştıran uygulamalar.": "Windows quraşdırma paketi ilə yayılan, gündəlik işi asanlaşdıran tətbiqlər.", "API ve veritabanı": "API və verilənlər bazası", "Veri alan API'ler ve PostgreSQL ile güvenilir depolama.": "Məlumat qəbul edən API-lər və PostgreSQL ilə etibarlı saxlama.", "Hata ayıklama": "Xəta axtarışı", "Zamanlama, asenkron yükleme ve yarış durumu gibi inatçı hataları kök nedenine kadar izlerim.": "Zamanlama, asinxron yükləmə və yarış vəziyyəti kimi inadkar xətaları kök səbəbinə qədər izləyirəm.", "JavaScript'ten TypeScript'e": "JavaScript-dən TypeScript-ə", "Mevcut JavaScript projelerini adım adım TypeScript'e taşırım.": "Mövcud JavaScript layihələrini addım-addım TypeScript-ə keçirirəm.", "Çalışmalarım": "İşlərim", "Proje filtresi": "Layihə filtri", "Tümü": "Hamısı", "Uygulama": "Tətbiq", "İndirilebilir": "Yüklənə bilən", "Proje ara…": "Layihə axtar…", "Proje ara": "Layihə axtar", "Projeler yükleniyor…": "Layihələr yüklənir…", "Son güncellemeler": "Son yenilənmələr", "Bana ulaşın": "Mənimlə əlaqə saxlayın", "Telefon": "Telefon", "Doğrudan mesaj gönderebilirsin.": "Birbaşa mesaj göndərə bilərsiniz.", "Adınız": "Adınız", "Konu": "Mövzu", "Mesajınız": "Mesajınız", "Mesaj gönder": "Mesaj göndər", "Başa dön": "Yuxarı qayıt", "Proje önizlemesi": "Layihə önizləməsi", "Kapat": "Bağla", "Bağlantıyı kopyala": "Keçidi kopyala", "Depoyu aç": "Repozitoriyanı aç", "Siteyi aç": "Saytı aç", "Yükle": "Quraşdır", "Sürümler": "Buraxılışlar", "İndir": "Yüklə", "Depo": "Repozitoriya", "Yükleyiciler": "Quraşdırıcılar", "Diller": "Dillər", "Yeni": "Yeni", "GitHub profilinde ara": "GitHub profilində axtar", "GitHub profilini aç": "GitHub profilini aç", "GitHub profili": "GitHub profili", "Açıklama henüz eklenmedi.": "Təsvir hələ əlavə olunmayıb.", "Bu filtreye uyan proje yok.": "Bu filtrə uyğun layihə yoxdur.", "Bu proje için yayınlanmış bir site yok.": "Bu layihə üçün yayımlanmış sayt yoxdur.", "Bilgisayar": "Kompüter", "Henüz yayınlanmış bir sürüm yok.": "Hələ buraxılış yoxdur.", "Sürüm yayınlanmış ama indirilebilir dosya eklenmemiş.": "Buraxılış var, lakin yüklənə bilən fayl əlavə olunmayıb.", "Kurulum notu": "Quraşdırma qeydi", "Telefona QR": "Telefon üçün QR", "Sitenin diğer sayfaları": "Saytın digər səhifələri", "Son 12 hafta": "Son 12 həftə", "Dil bilgisi yok.": "Dil məlumatı yoxdur.", "Kopyalandı ✓": "Kopyalandı ✓", "Gönderiliyor…": "Göndərilir…", "Mesajın gönderildi, teşekkürler!": "Mesajınız göndərildi, təşəkkürlər!", "Yetenekler şu an yüklenemedi.": "Bacarıqlar indi yüklənə bilmədi.", "Henüz listelenecek bir dil bulunamadı.": "Siyahıya əlavə ediləcək dil hələ tapılmadı.", "Ad, e-posta ve mesaj alanlarını doldur.": "Ad, e-poçt və mesaj sahələrini doldurun.", "Paket": "Paket", "Windows 'bilinmeyen yayıncı' uyarısı verirse: Ek bilgi → Yine de çalıştır.": "Windows «naməlum nəşriyyatçı» xəbərdarlığı versə: Ətraflı → Yenə də işlət.", "Mac açmazsa: dosyaya sağ tıkla → Aç.": "Mac açmasa: fayla sağ klik → Aç.", "AppImage için önce şunu çalıştır: chmod +x dosyaadi.AppImage": "AppImage üçün əvvəlcə bunu işlədin: chmod +x fayladi.AppImage", "Android, bilinmeyen kaynaklardan kuruluma izin ister; ayarlardan açman gerekir.": "Android naməlum mənbələrdən quraşdırmaya icazə istəyir; ayarlardan aktivləşdirin.", "Arşivi (.rar/.zip) bir klasöre çıkarıp içindeki programı çalıştır.": "Arxivi (.rar/.zip) qovluğa çıxarıb içindəki proqramı işlədin.", "Site erişilebilir": "Sayt əlçatandır", "Siteye ulaşılamıyor": "Sayta çatmaq mümkün deyil", "Form servisine ulaşılamadı; e-posta uygulaman açılıyor.": "Form xidmətinə çatmaq olmadı; e-poçt tətbiqiniz açılır.", "Verileri yenile": "Məlumatları yenilə", "Sürümü olan proje": "Buraxılışı olan layihələr", "Toplam indirme": "Cəmi yükləmə", "Kişi kartını indir": "Vizit kartını yüklə", "Numarayı göster": "Nömrəni göstər", "E-postayı göster": "E-poçtu göstər", "Gizlilik": "Məxfilik", "Sürüm geçmişi": "Buraxılış tarixçəsi", "En çok indirilen": "Ən çox yüklənən", "Gizlilik ve veri kullanımı": "Məxfilik və məlumatların istifadəsi", "Bu site çerez kullanmaz ve ziyaretçiyi izlemez. Tarayıcında yalnızca dil tercihin ve proje bilgilerinin geçici bir kopyası saklanır.": "Bu sayt çərəzlərdən istifadə etmir və ziyarətçini izləmir. Brauzerinizdə yalnız dil seçiminiz və layihə məlumatlarının müvəqqəti surəti saxlanılır.", "İletişim formunu doldurursan adın, e-postan ve mesajın FormSubmit servisi üzerinden bana e-posta olarak iletilir; yalnızca sana yanıt vermek için kullanılır.": "Əlaqə formunu doldursanız, adınız, e-poçtunuz və mesajınız FormSubmit xidməti vasitəsilə mənə e-poçtla göndərilir və yalnız sizə cavab vermək üçün istifadə olunur.", "Proje bilgileri GitHub'dan alınır; bu sırada IP adresin GitHub tarafından görülür. \"Telefona QR\" düğmesindeki QR kodu tarayıcında yerel olarak oluşturulur; bağlantı üçüncü taraf bir QR servisiyle paylaşılmaz. Proje önizlemeleri ilgili proje sitelerini yükler.": "Layihə məlumatları GitHub-dan alınır, buna görə GitHub IP ünvanınızı görə bilir. «Telefon üçün QR» düyməsindəki QR kodu bravzerinizdə yerli olaraq yaradılır; keçid üçüncü tərəf QR xidməti ilə paylaşılmır. Layihə önizləmələri müvafiq layihə saytlarını yükləyir.", "Ziyaret sayacı etkinleştirilirse GoatCounter kullanılır; bu servis çerez kullanmaz ve kişisel veri toplamaz.": "Ziyarət sayğacı aktiv edilərsə, GoatCounter istifadə olunur; bu xidmət çərəzlərdən istifadə etmir və şəxsi məlumat toplamır.", "Verilerinin silinmesini istersen iletişim bölümünden bana yaz.": "Məlumatlarınızın silinməsini istəyirsinizsə, əlaqə bölməsindən mənə yazın.", "Sorun bildir": "Problem bildir", "Uygulamayı yükle": "Tətbiqi quraşdır", "Siteler kontrol ediliyor…": "Saytlar yoxlanılır…", "Ara": "Axtar", "Hızlı arama": "Sürətli axtarış", "Proje veya bölüm ara…": "Layihə və ya bölmə axtar…", "↑ ↓ ile seç · Enter ile aç · Esc ile kapat": "↑ ↓ ilə seç · Enter ilə aç · Esc ilə bağla", "Sonuç yok": "Nəticə yoxdur", "İndirme geçmişi": "Yükləmə tarixçəsi"} };
  DICT.ru['Language'] = 'Язык'; DICT.az['Language'] = 'Dil';
  var RXS = { en: EN_RX, ru: [
    [/^Son 30 günde \+(\d+) indirme · toplam (\d+)$/, 'Скачиваний за 30 дней: +$1 · всего $2'],
    [/^Toplam (\d+) indirme · grafik birkaç günlük veri biriktikçe oluşacak\.$/, 'Всего скачиваний: $1 · график появится, когда накопятся данные за несколько дней.'],
    [/Tüm proje siteleri erişilebilir /, 'Все сайты проектов доступны '],
    [/ site erişilebilir · ulaşılamayan: /, ' сайтов доступно · недоступны: '],
    [/ yayınlandı · /, ' — релиз · '],
    [/^Veriler: /, 'Данные: '],
    [/^Geliştirici · /, 'Разработчик · '],
    [/(\d+) saat önce/g, '$1 ч назад'],
    [/(\d+) gün önce/g, '$1 дн. назад'],
    [/(\d+) ay önce/g, '$1 мес. назад'],
    [/(\d+) yıl önce/g, '$1 г. назад'],
    [/\baz önce\b/g, 'только что'],
    [/^Son güncelleme: /, 'Обновлено: '],
    [/ · (\d+) indirme/g, ' · скачиваний: $1'],
    [/\(ön sürüm\)/g, '(предварительная версия)'],
    [/\(depoda\)/g, '(в репозитории)'],
    [/ sürümü yayınlandı$/, ' — релиз опубликован'],
    [/ güncellendi$/, ' — обновлён'],
    [/^Yükle · (.+)$/, 'Установить · $1'],
    [/^SHA256 (.+)… \(kopyala\)$/, 'SHA256 $1… (копировать)'],
    [/^SHA256 kopyalandı ✓$/, 'SHA256 скопирован ✓'],
    [/^Projeler şu an yüklenemedi\. Tüm projeler için (.+) adresine bakabilirsin\.$/, 'Не удалось загрузить проекты. Все проекты: $1.'],
    [/^Bağlantı:/, 'Ссылка:']
  ], az: [
    [/^Son 30 günde \+(\d+) indirme · toplam (\d+)$/, 'Son 30 gündə +$1 yükləmə · cəmi $2'],
    [/^Toplam (\d+) indirme · grafik birkaç günlük veri biriktikçe oluşacak\.$/, 'Cəmi $1 yükləmə · qrafik bir neçə günlük məlumat toplandıqca yaranacaq.'],
    [/Tüm proje siteleri erişilebilir /, 'Bütün layihə saytları əlçatandır '],
    [/ site erişilebilir · ulaşılamayan: /, ' sayt əlçatandır · əlçatmaz: '],
    [/ yayınlandı · /, ' buraxıldı · '],
    [/^Veriler: /, 'Məlumat: '],
    [/^Geliştirici · /, 'Developer · '],
    [/(\d+) saat önce/g, '$1 saat əvvəl'],
    [/(\d+) gün önce/g, '$1 gün əvvəl'],
    [/(\d+) ay önce/g, '$1 ay əvvəl'],
    [/(\d+) yıl önce/g, '$1 il əvvəl'],
    [/\baz önce\b/g, 'indicə'],
    [/^Son güncelleme: /, 'Son yenilənmə: '],
    [/ · (\d+) indirme/g, ' · $1 yükləmə'],
    [/\(ön sürüm\)/g, '(ilkin versiya)'],
    [/\(depoda\)/g, '(repozitoriyada)'],
    [/ sürümü yayınlandı$/, ' versiyası buraxıldı'],
    [/ güncellendi$/, ' yeniləndi'],
    [/^Yükle · (.+)$/, 'Quraşdır · $1'],
    [/^SHA256 (.+)… \(kopyala\)$/, 'SHA256 $1… (kopyala)'],
    [/^SHA256 kopyalandı ✓$/, 'SHA256 kopyalandı ✓'],
    [/^Projeler şu an yüklenemedi\. Tüm projeler için (.+) adresine bakabilirsin\.$/, 'Layihələr indi yüklənə bilmədi. Bütün layihələr üçün $1 ünvanına baxın.'],
    [/^Bağlantı:/, 'Keçid:']
  ] };
  var KIND = { en: 'App', ru: 'Приложение', az: 'Tətbiq' };
  var TITLES = { en: 'Mustafa UYGUR | Artvin State Hospital', ru: 'Mustafa UYGUR | Государственная больница Артвина', az: 'Mustafa UYGUR | Artvin Dövlət Xəstəxanası' };
  var FEED_TITLES = { tr: 'Güncellemeler', en: 'Updates', ru: 'Обновления', az: 'Yeniləmələr', kk: 'Жаңартулар', uz: 'Yangilanishlar', ku: 'Nûkirin', ar: 'التحديثات', fa: 'به‌روزرسانی‌ها', ur: 'اپ ڈیٹس', he: 'עדכונים' };
  DICT.ar = {"Menü": "القائمة", "Ana menü": "القائمة الرئيسية", "Ana sayfa": "الرئيسية", "Hakkımda": "نبذة عني", "Özgeçmiş": "السيرة الذاتية", "Hizmetler": "الخدمات", "Portfolyo": "معرض الأعمال", "İletişim": "تواصل", "Merhaba!": "مرحباً!", "Ben": "أنا", "Projeleri gör": "عرض المشاريع", "İletişime geç": "تواصل معي", "WhatsApp'tan yaz": "راسلني على واتساب", "E-posta": "البريد الإلكتروني", "Son güncellenen projeler": "المشاريع المحدّثة مؤخراً", "Savaşta": "في المعركة", "Çözüldü": "تم الحل", "Beni biraz daha yakından tanı": "تعرّف عليّ عن قرب", "Mustafa UYGUR profil fotoğrafı": "الصورة الشخصية لـ Mustafa UYGUR", "Fareni üzerine getir": "مرّر المؤشر فوقي", "Artvin Devlet Hastanesi Temizlik Personeliyim": "أعمل في النظافة بمستشفى أرتفين الحكومي", "Artvin Devlet Hastanesi'nde temizlik personeli olarak çalışıyorum.": "أعمل موظف نظافة في مستشفى أرتفين الحكومي.", "Mesai dışında kendi teknik projelerimi geliştiriyorum: web siteleri, sistem araçları ve uygulamalar. Bir fikri kullanılabilir bir araca dönüştürmeyi seviyorum.": "خارج ساعات العمل أطوّر مشاريعي التقنية الخاصة: مواقع ويب وأدوات نظام وتطبيقات. أحب تحويل الفكرة إلى أداة قابلة للاستخدام.", "Çalışma:": "العمل:", "Artvin Devlet Hastanesi": "مستشفى أرتفين الحكومي", "Alanlar:": "المجالات:", "Web, sistem, uygulama": "الويب والأنظمة والتطبيقات", "Telefon:": "الهاتف:", "Bana ulaş": "تواصل معي", "Herkese açık depo": "مستودعات عامة", "Öne çıkan proje": "مشاريع مميزة", "Çalışma alanı": "مجالات العمل", "Yetenekler": "المهارات", "Oranlar, GitHub'daki tüm projelerimde yazdığım kod miktarına göre otomatik hesaplanır. Hiç yazmadığım diller 0% görünür; kullandıkça payı artar ve sıralamada yukarı çıkar.": "تُحسب النسب تلقائياً من حجم الشيفرة التي كتبتها في جميع مشاريعي على GitHub. اللغات التي لم أكتب بها بعد تظهر 0%؛ وكلما استخدمتها ازدادت حصتها وصعدت في الترتيب.", "Yetenekler yükleniyor…": "جارٍ تحميل المهارات…", "İlgi alanları": "الاهتمامات", "Yazılım geliştirme": "تطوير البرمجيات", "Oyun araçları": "أدوات الألعاب", "Sistem ve ağ": "الأنظمة والشبكات", "Problem çözme": "حل المشكلات", "Çalışmalarım ve yaklaşımım": "أعمالي ومنهجي", "Deneyim": "الخبرة", "Temizlik Personeli": "موظف نظافة", "Artvin Devlet Hastanesi'nde temizlik personeli olarak görev yapıyorum.": "أعمل موظف نظافة في مستشفى أرتفين الحكومي.", "Bağımsız Geliştirici": "مطوّر مستقل", "Kendi projeleri": "مشاريع خاصة", "Fikirden yayına kadar tüm süreci tek başıma yürütüyorum: tasarım, geliştirme, test ve GitHub üzerinden yayın.": "أدير العملية كاملة بمفردي من الفكرة حتى النشر: التصميم والتطوير والاختبار والنشر على GitHub.", "Geliştirici": "مطوّر", "Çalışma biçimi": "طريقة عملي", "Önce çalışan hâli": "النسخة العاملة أولاً", "Yaklaşım": "المنهج", "Küçük ve çalışan bir sürümü önce yayına alır, sonra geliştiririm.": "أُصدر أولاً نسخة صغيرة تعمل، ثم أطوّرها.", "Ücretsiz altyapı": "بنية تحتية مجانية", "Barındırmayı mümkün olduğunca ücretsiz kaynaklarla, GitHub üzerinde çözerim.": "أحرص على الاستضافة بموارد مجانية قدر الإمكان على GitHub.", "Hata avcılığı": "صيد الأخطاء", "08Analiz'de çeviri dosyalarının asenkron yüklenmesinden doğan bir yarış durumunu bulup düzelttim.": "في مشروع 08Analiz وجدتُ وأصلحتُ حالة تسابق ناتجة عن التحميل غير المتزامن لملفات الترجمة.", "Yapabildiklerim": "ما أستطيع فعله", "Web geliştirme": "تطوير الويب", "HTML, CSS ve JavaScript ile hızlı, duyarlı siteler ve yönetim panelleri. GitHub Pages'te yayına alırım.": "مواقع سريعة ومتجاوبة ولوحات إدارة باستخدام HTML وCSS وJavaScript، أنشرها على GitHub Pages.", "Sistem araçları": "أدوات النظام", "Paket yakalama gibi düşük seviyeli işleri yapan istemciler ve yardımcı araçlar.": "عملاء وأدوات مساعدة لمهام منخفضة المستوى مثل التقاط الحزم.", "Masaüstü uygulamaları": "تطبيقات سطح المكتب", "Windows kurulum paketiyle dağıtılan, günlük işi kolaylaştıran uygulamalar.": "تطبيقات تُوزَّع بحزمة تثبيت لنظام Windows وتسهّل العمل اليومي.", "API ve veritabanı": "واجهات API وقواعد البيانات", "Veri alan API'ler ve PostgreSQL ile güvenilir depolama.": "واجهات API لاستقبال البيانات مع تخزين موثوق في PostgreSQL.", "Hata ayıklama": "تصحيح الأخطاء", "Zamanlama, asenkron yükleme ve yarış durumu gibi inatçı hataları kök nedenine kadar izlerim.": "أتتبّع الأخطاء العنيدة مثل التوقيت والتحميل غير المتزامن وحالات التسابق حتى سببها الجذري.", "JavaScript'ten TypeScript'e": "من JavaScript إلى TypeScript", "Mevcut JavaScript projelerini adım adım TypeScript'e taşırım.": "أنقل مشاريع JavaScript القائمة إلى TypeScript خطوة بخطوة.", "Çalışmalarım": "أعمالي", "Proje filtresi": "تصفية المشاريع", "Tümü": "الكل", "Uygulama": "تطبيقات", "İndirilebilir": "قابل للتنزيل", "Proje ara…": "ابحث عن مشروع…", "Proje ara": "ابحث عن مشروع", "Projeler yükleniyor…": "جارٍ تحميل المشاريع…", "Son güncellemeler": "آخر التحديثات", "Bana ulaşın": "تواصلوا معي", "Telefon": "الهاتف", "Doğrudan mesaj gönderebilirsin.": "يمكنك مراسلتي مباشرة.", "Adınız": "اسمك", "Konu": "الموضوع", "Mesajınız": "رسالتك", "Mesaj gönder": "إرسال الرسالة", "Başa dön": "العودة للأعلى", "Proje önizlemesi": "معاينة المشروع", "Kapat": "إغلاق", "Bağlantıyı kopyala": "نسخ الرابط", "Depoyu aç": "فتح المستودع", "Siteyi aç": "فتح الموقع", "Yükle": "تثبيت", "Sürümler": "الإصدارات", "İndir": "تنزيل", "Depo": "المستودع", "Yükleyiciler": "ملفات التثبيت", "Diller": "اللغات", "Yeni": "جديد", "GitHub profilinde ara": "ابحث في ملف GitHub الشخصي", "GitHub profilini aç": "فتح ملف GitHub الشخصي", "GitHub profili": "ملف GitHub الشخصي", "Açıklama henüz eklenmedi.": "لم يُضف وصف بعد.", "Bu filtreye uyan proje yok.": "لا توجد مشاريع تطابق هذا المرشّح.", "Bu proje için yayınlanmış bir site yok.": "لا يوجد موقع منشور لهذا المشروع.", "Bilgisayar": "حاسوب", "Henüz yayınlanmış bir sürüm yok.": "لا يوجد إصدار منشور بعد.", "Sürüm yayınlanmış ama indirilebilir dosya eklenmemiş.": "الإصدار منشور لكن لم تُرفق ملفات قابلة للتنزيل.", "Kurulum notu": "ملاحظة التثبيت", "Telefona QR": "رمز QR للهاتف", "Sitenin diğer sayfaları": "صفحات أخرى من الموقع", "Son 12 hafta": "آخر 12 أسبوعاً", "Dil bilgisi yok.": "لا توجد معلومات عن اللغات.", "Kopyalandı ✓": "تم النسخ ✓", "Gönderiliyor…": "جارٍ الإرسال…", "Mesajın gönderildi, teşekkürler!": "تم إرسال رسالتك، شكراً!", "Yetenekler şu an yüklenemedi.": "تعذّر تحميل المهارات الآن.", "Henüz listelenecek bir dil bulunamadı.": "لم يُعثر على لغات لعرضها بعد.", "Ad, e-posta ve mesaj alanlarını doldur.": "يرجى تعبئة حقول الاسم والبريد والرسالة.", "Paket": "حزمة", "Windows 'bilinmeyen yayıncı' uyarısı verirse: Ek bilgi → Yine de çalıştır.": "إذا ظهر تحذير «ناشر غير معروف» في Windows: مزيد من المعلومات ← تشغيل على أي حال.", "Mac açmazsa: dosyaya sağ tıkla → Aç.": "إذا لم يفتح Mac الملف: انقر بزر الماوس الأيمن ← فتح.", "AppImage için önce şunu çalıştır: chmod +x dosyaadi.AppImage": "لملفات AppImage نفّذ أولاً: chmod +x filename.AppImage", "Android, bilinmeyen kaynaklardan kuruluma izin ister; ayarlardan açman gerekir.": "يطلب Android إذناً للتثبيت من مصادر غير معروفة؛ فعّله من الإعدادات.", "Arşivi (.rar/.zip) bir klasöre çıkarıp içindeki programı çalıştır.": "استخرج الأرشيف (.rar/.zip) إلى مجلد ثم شغّل البرنامج بداخله.", "Site erişilebilir": "الموقع متاح", "Siteye ulaşılamıyor": "تعذّر الوصول إلى الموقع", "Form servisine ulaşılamadı; e-posta uygulaman açılıyor.": "تعذّر الوصول إلى خدمة النموذج؛ يتم فتح تطبيق البريد.", "Verileri yenile": "تحديث البيانات", "Sürümü olan proje": "مشاريع لها إصدارات", "Toplam indirme": "إجمالي التنزيلات", "Kişi kartını indir": "تنزيل بطاقة الاتصال", "Numarayı göster": "إظهار الرقم", "E-postayı göster": "إظهار البريد", "Gizlilik": "الخصوصية", "Sürüm geçmişi": "سجل الإصدارات", "En çok indirilen": "الأكثر تنزيلاً", "Gizlilik ve veri kullanımı": "الخصوصية واستخدام البيانات", "Bu site çerez kullanmaz ve ziyaretçiyi izlemez. Tarayıcında yalnızca dil tercihin ve proje bilgilerinin geçici bir kopyası saklanır.": "لا يستخدم هذا الموقع ملفات تعريف الارتباط ولا يتتبّع الزوار. يحتفظ متصفحك فقط باختيار اللغة ونسخة مؤقتة من معلومات المشاريع.", "İletişim formunu doldurursan adın, e-postan ve mesajın FormSubmit servisi üzerinden bana e-posta olarak iletilir; yalnızca sana yanıt vermek için kullanılır.": "إذا ملأت نموذج التواصل فسيُرسل اسمك وبريدك ورسالتك إليّ بالبريد الإلكتروني عبر خدمة FormSubmit، ولا تُستخدم إلا للرد عليك.", "Proje bilgileri GitHub'dan alınır; bu sırada IP adresin GitHub tarafından görülür. \"Telefona QR\" düğmesindeki QR kodu tarayıcında yerel olarak oluşturulur; bağlantı üçüncü taraf bir QR servisiyle paylaşılmaz. Proje önizlemeleri ilgili proje sitelerini yükler.": "تُجلب معلومات المشاريع من GitHub، ولذلك يرى GitHub عنوان IP الخاص بك. يتم إنشاء رمز QR لزر «رمز QR للهاتف» محلياً في متصفحك؛ ولا تتم مشاركة الرابط مع خدمة QR خارجية. تحمّل معاينات المشاريع مواقع المشاريع المعنية.", "Ziyaret sayacı etkinleştirilirse GoatCounter kullanılır; bu servis çerez kullanmaz ve kişisel veri toplamaz.": "إذا فُعّل عدّاد الزيارات فسيُستخدم GoatCounter؛ وهذه الخدمة لا تستخدم ملفات تعريف الارتباط ولا تجمع بيانات شخصية.", "Verilerinin silinmesini istersen iletişim bölümünden bana yaz.": "إذا أردت حذف بياناتك فراسلني من قسم التواصل.", "Sorun bildir": "الإبلاغ عن مشكلة", "Uygulamayı yükle": "تثبيت التطبيق", "Siteler kontrol ediliyor…": "جارٍ فحص المواقع…", "Ara": "بحث", "Hızlı arama": "بحث سريع", "Proje veya bölüm ara…": "ابحث عن مشروع أو قسم…", "↑ ↓ ile seç · Enter ile aç · Esc ile kapat": "↑ ↓ للاختيار · Enter للفتح · Esc للإغلاق", "Sonuç yok": "لا نتائج", "İndirme geçmişi": "سجل التنزيلات", "Language": "اللغة"};
  DICT.fa = {"Menü": "منو", "Ana menü": "منوی اصلی", "Ana sayfa": "خانه", "Hakkımda": "درباره من", "Özgeçmiş": "رزومه", "Hizmetler": "خدمات", "Portfolyo": "نمونه‌کارها", "İletişim": "تماس", "Merhaba!": "سلام!", "Ben": "من", "Projeleri gör": "مشاهدهٔ پروژه‌ها", "İletişime geç": "تماس با من", "WhatsApp'tan yaz": "پیام در واتس‌اپ", "E-posta": "ایمیل", "Son güncellenen projeler": "پروژه‌های به‌روزشدهٔ اخیر", "Savaşta": "در نبرد", "Çözüldü": "حل شد", "Beni biraz daha yakından tanı": "کمی بیشتر با من آشنا شوید", "Mustafa UYGUR profil fotoğrafı": "عکس پروفایل Mustafa UYGUR", "Fareni üzerine getir": "نشانگر را روی من ببرید", "Artvin Devlet Hastanesi Temizlik Personeliyim": "کارمند نظافت بیمارستان دولتی آرتوین هستم", "Artvin Devlet Hastanesi'nde temizlik personeli olarak çalışıyorum.": "در بیمارستان دولتی آرتوین به‌عنوان کارمند نظافت کار می‌کنم.", "Mesai dışında kendi teknik projelerimi geliştiriyorum: web siteleri, sistem araçları ve uygulamalar. Bir fikri kullanılabilir bir araca dönüştürmeyi seviyorum.": "خارج از ساعت کاری پروژه‌های فنی خودم را توسعه می‌دهم: وب‌سایت، ابزارهای سیستمی و برنامه‌ها. دوست دارم یک ایده را به ابزاری قابل‌استفاده تبدیل کنم.", "Çalışma:": "کار:", "Artvin Devlet Hastanesi": "بیمارستان دولتی آرتوین", "Alanlar:": "حوزه‌ها:", "Web, sistem, uygulama": "وب، سیستم، برنامه", "Telefon:": "تلفن:", "Bana ulaş": "با من تماس بگیرید", "Herkese açık depo": "مخازن عمومی", "Öne çıkan proje": "پروژه‌های برجسته", "Çalışma alanı": "حوزه‌های کاری", "Yetenekler": "مهارت‌ها", "Oranlar, GitHub'daki tüm projelerimde yazdığım kod miktarına göre otomatik hesaplanır. Hiç yazmadığım diller 0% görünür; kullandıkça payı artar ve sıralamada yukarı çıkar.": "درصدها به‌طور خودکار از حجم کدی که در همهٔ پروژه‌هایم در GitHub نوشته‌ام محاسبه می‌شود. زبان‌هایی که هنوز با آن‌ها کد ننوشته‌ام 0% نشان داده می‌شوند؛ هرچه بیشتر استفاده کنم سهمشان بیشتر می‌شود و در فهرست بالاتر می‌روند.", "Yetenekler yükleniyor…": "در حال بارگذاری مهارت‌ها…", "İlgi alanları": "علایق", "Yazılım geliştirme": "توسعهٔ نرم‌افزار", "Oyun araçları": "ابزارهای بازی", "Sistem ve ağ": "سیستم و شبکه", "Problem çözme": "حل مسئله", "Çalışmalarım ve yaklaşımım": "کارها و رویکرد من", "Deneyim": "تجربه", "Temizlik Personeli": "کارمند نظافت", "Artvin Devlet Hastanesi'nde temizlik personeli olarak görev yapıyorum.": "در بیمارستان دولتی آرتوین به‌عنوان کارمند نظافت خدمت می‌کنم.", "Bağımsız Geliştirici": "توسعه‌دهندهٔ مستقل", "Kendi projeleri": "پروژه‌های شخصی", "Fikirden yayına kadar tüm süreci tek başıma yürütüyorum: tasarım, geliştirme, test ve GitHub üzerinden yayın.": "کل مسیر را از ایده تا انتشار خودم انجام می‌دهم: طراحی، توسعه، آزمایش و انتشار در GitHub.", "Geliştirici": "توسعه‌دهنده", "Çalışma biçimi": "شیوهٔ کار من", "Önce çalışan hâli": "ابتدا نسخهٔ کارا", "Yaklaşım": "رویکرد", "Küçük ve çalışan bir sürümü önce yayına alır, sonra geliştiririm.": "ابتدا یک نسخهٔ کوچک و کارا منتشر می‌کنم، سپس آن را بهبود می‌دهم.", "Ücretsiz altyapı": "زیرساخت رایگان", "Barındırmayı mümkün olduğunca ücretsiz kaynaklarla, GitHub üzerinde çözerim.": "میزبانی را تا حد امکان با منابع رایگان در GitHub انجام می‌دهم.", "Hata avcılığı": "شکار باگ", "08Analiz'de çeviri dosyalarının asenkron yüklenmesinden doğan bir yarış durumunu bulup düzelttim.": "در 08Analiz یک شرایط رقابتی ناشی از بارگذاری ناهمگام فایل‌های ترجمه را پیدا و رفع کردم.", "Yapabildiklerim": "کارهایی که از من برمی‌آید", "Web geliştirme": "توسعهٔ وب", "HTML, CSS ve JavaScript ile hızlı, duyarlı siteler ve yönetim panelleri. GitHub Pages'te yayına alırım.": "وب‌سایت‌ها و پنل‌های مدیریت سریع و واکنش‌گرا با HTML، CSS و JavaScript؛ انتشار روی GitHub Pages.", "Sistem araçları": "ابزارهای سیستمی", "Paket yakalama gibi düşük seviyeli işleri yapan istemciler ve yardımcı araçlar.": "کلاینت‌ها و ابزارهای کمکی برای کارهای سطح پایین مانند ضبط بسته‌های شبکه.", "Masaüstü uygulamaları": "برنامه‌های دسکتاپ", "Windows kurulum paketiyle dağıtılan, günlük işi kolaylaştıran uygulamalar.": "برنامه‌هایی با نصب‌کنندهٔ ویندوز که کارهای روزمره را آسان می‌کنند.", "API ve veritabanı": "API و پایگاه داده", "Veri alan API'ler ve PostgreSQL ile güvenilir depolama.": "APIهایی برای دریافت داده با ذخیره‌سازی مطمئن در PostgreSQL.", "Hata ayıklama": "اشکال‌زدایی", "Zamanlama, asenkron yükleme ve yarış durumu gibi inatçı hataları kök nedenine kadar izlerim.": "باگ‌های سمج مانند زمان‌بندی، بارگذاری ناهمگام و شرایط رقابتی را تا ریشه دنبال می‌کنم.", "JavaScript'ten TypeScript'e": "از JavaScript به TypeScript", "Mevcut JavaScript projelerini adım adım TypeScript'e taşırım.": "پروژه‌های JavaScript موجود را گام‌به‌گام به TypeScript منتقل می‌کنم.", "Çalışmalarım": "کارهای من", "Proje filtresi": "فیلتر پروژه‌ها", "Tümü": "همه", "Uygulama": "برنامه", "İndirilebilir": "قابل دانلود", "Proje ara…": "جست‌وجوی پروژه…", "Proje ara": "جست‌وجوی پروژه", "Projeler yükleniyor…": "در حال بارگذاری پروژه‌ها…", "Son güncellemeler": "آخرین به‌روزرسانی‌ها", "Bana ulaşın": "با من در تماس باشید", "Telefon": "تلفن", "Doğrudan mesaj gönderebilirsin.": "می‌توانید مستقیم پیام بدهید.", "Adınız": "نام شما", "Konu": "موضوع", "Mesajınız": "پیام شما", "Mesaj gönder": "ارسال پیام", "Başa dön": "بازگشت به بالا", "Proje önizlemesi": "پیش‌نمایش پروژه", "Kapat": "بستن", "Bağlantıyı kopyala": "کپی پیوند", "Depoyu aç": "باز کردن مخزن", "Siteyi aç": "باز کردن سایت", "Yükle": "نصب", "Sürümler": "نسخه‌ها", "İndir": "دانلود", "Depo": "مخزن", "Yükleyiciler": "نصب‌کننده‌ها", "Diller": "زبان‌ها", "Yeni": "جدید", "GitHub profilinde ara": "جست‌وجو در پروفایل GitHub", "GitHub profilini aç": "باز کردن پروفایل GitHub", "GitHub profili": "پروفایل GitHub", "Açıklama henüz eklenmedi.": "هنوز توضیحی افزوده نشده است.", "Bu filtreye uyan proje yok.": "پروژه‌ای با این فیلتر مطابقت ندارد.", "Bu proje için yayınlanmış bir site yok.": "برای این پروژه سایتی منتشر نشده است.", "Bilgisayar": "رایانه", "Henüz yayınlanmış bir sürüm yok.": "هنوز نسخه‌ای منتشر نشده است.", "Sürüm yayınlanmış ama indirilebilir dosya eklenmemiş.": "نسخه منتشر شده اما فایل قابل دانلودی پیوست نشده است.", "Kurulum notu": "نکتهٔ نصب", "Telefona QR": "QR برای گوشی", "Sitenin diğer sayfaları": "صفحه‌های دیگر سایت", "Son 12 hafta": "12 هفتهٔ اخیر", "Dil bilgisi yok.": "اطلاعات زبان موجود نیست.", "Kopyalandı ✓": "کپی شد ✓", "Gönderiliyor…": "در حال ارسال…", "Mesajın gönderildi, teşekkürler!": "پیام شما ارسال شد، سپاس!", "Yetenekler şu an yüklenemedi.": "اکنون امکان بارگذاری مهارت‌ها نیست.", "Henüz listelenecek bir dil bulunamadı.": "هنوز زبانی برای نمایش یافت نشد.", "Ad, e-posta ve mesaj alanlarını doldur.": "لطفاً نام، ایمیل و پیام را پر کنید.", "Paket": "بسته", "Windows 'bilinmeyen yayıncı' uyarısı verirse: Ek bilgi → Yine de çalıştır.": "اگر ویندوز هشدار «ناشر ناشناس» داد: اطلاعات بیشتر ← به‌هرحال اجرا کن.", "Mac açmazsa: dosyaya sağ tıkla → Aç.": "اگر مک فایل را باز نکرد: راست‌کلیک ← باز کردن.", "AppImage için önce şunu çalıştır: chmod +x dosyaadi.AppImage": "برای AppImage ابتدا این را اجرا کنید: chmod +x filename.AppImage", "Android, bilinmeyen kaynaklardan kuruluma izin ister; ayarlardan açman gerekir.": "اندروید برای نصب از منابع ناشناس اجازه می‌خواهد؛ آن را از تنظیمات فعال کنید.", "Arşivi (.rar/.zip) bir klasöre çıkarıp içindeki programı çalıştır.": "آرشیو (.rar/.zip) را در یک پوشه استخراج کنید و برنامهٔ داخل آن را اجرا کنید.", "Site erişilebilir": "سایت در دسترس است", "Siteye ulaşılamıyor": "دسترسی به سایت ممکن نیست", "Form servisine ulaşılamadı; e-posta uygulaman açılıyor.": "دسترسی به سرویس فرم ممکن نبود؛ برنامهٔ ایمیل شما باز می‌شود.", "Verileri yenile": "به‌روزرسانی داده‌ها", "Sürümü olan proje": "پروژه‌های دارای نسخه", "Toplam indirme": "مجموع دانلودها", "Kişi kartını indir": "دانلود کارت تماس", "Numarayı göster": "نمایش شماره", "E-postayı göster": "نمایش ایمیل", "Gizlilik": "حریم خصوصی", "Sürüm geçmişi": "تاریخچهٔ نسخه‌ها", "En çok indirilen": "پردانلودترین", "Gizlilik ve veri kullanımı": "حریم خصوصی و استفاده از داده‌ها", "Bu site çerez kullanmaz ve ziyaretçiyi izlemez. Tarayıcında yalnızca dil tercihin ve proje bilgilerinin geçici bir kopyası saklanır.": "این سایت از کوکی استفاده نمی‌کند و بازدیدکنندگان را ردیابی نمی‌کند. مرورگر شما فقط انتخاب زبان و یک نسخهٔ موقت از اطلاعات پروژه‌ها را نگه می‌دارد.", "İletişim formunu doldurursan adın, e-postan ve mesajın FormSubmit servisi üzerinden bana e-posta olarak iletilir; yalnızca sana yanıt vermek için kullanılır.": "اگر فرم تماس را پر کنید، نام، ایمیل و پیام شما از طریق سرویس FormSubmit به‌صورت ایمیل برای من ارسال می‌شود و فقط برای پاسخ به شما استفاده می‌شود.", "Proje bilgileri GitHub'dan alınır; bu sırada IP adresin GitHub tarafından görülür. \"Telefona QR\" düğmesindeki QR kodu tarayıcında yerel olarak oluşturulur; bağlantı üçüncü taraf bir QR servisiyle paylaşılmaz. Proje önizlemeleri ilgili proje sitelerini yükler.": "اطلاعات پروژه‌ها از GitHub گرفته می‌شود؛ بنابراین GitHub می‌تواند آدرس IP شما را ببیند. کد QR دکمه «QR برای گوشی» به‌صورت محلی در مرورگر شما ساخته می‌شود و پیوند با سرویس QR شخص ثالث به اشتراک گذاشته نمی‌شود. پیش‌نمایش پروژه‌ها سایت‌های مربوطه را بارگیری می‌کنند.", "Ziyaret sayacı etkinleştirilirse GoatCounter kullanılır; bu servis çerez kullanmaz ve kişisel veri toplamaz.": "اگر شمارندهٔ بازدید فعال شود از GoatCounter استفاده می‌شود؛ این سرویس کوکی استفاده نمی‌کند و داده‌های شخصی جمع نمی‌کند.", "Verilerinin silinmesini istersen iletişim bölümünden bana yaz.": "اگر می‌خواهید داده‌هایتان حذف شود، از بخش تماس به من پیام بدهید.", "Sorun bildir": "گزارش مشکل", "Uygulamayı yükle": "نصب برنامه", "Siteler kontrol ediliyor…": "در حال بررسی سایت‌ها…", "Ara": "جست‌وجو", "Hızlı arama": "جست‌وجوی سریع", "Proje veya bölüm ara…": "جست‌وجوی پروژه یا بخش…", "↑ ↓ ile seç · Enter ile aç · Esc ile kapat": "↑ ↓ برای انتخاب · Enter برای باز کردن · Esc برای بستن", "Sonuç yok": "نتیجه‌ای نیست", "İndirme geçmişi": "تاریخچهٔ دانلودها", "Language": "زبان"};
  var RXS_AR = [
    [/^Son 30 günde \+(\d+) indirme · toplam (\d+)$/, 'التنزيلات خلال 30 يوماً: +$1 · الإجمالي $2'],
    [/^Toplam (\d+) indirme · grafik birkaç günlük veri biriktikçe oluşacak\.$/, 'الإجمالي $1 تنزيل · سيظهر الرسم عند تجمّع بيانات عدة أيام.'],
    [/Tüm proje siteleri erişilebilir /, 'جميع مواقع المشاريع متاحة '],
    [/ site erişilebilir · ulaşılamayan: /, ' موقعاً متاحاً · غير متاح: '],
    [/ yayınlandı · /, ' صدر · '],
    [/^Veriler: /, 'البيانات: '],
    [/^Geliştirici · /, 'مطوّر · '],
    [/(\d+) saat önce/g, 'قبل $1 ساعة'],
    [/(\d+) gün önce/g, 'قبل $1 يوم'],
    [/(\d+) ay önce/g, 'قبل $1 شهر'],
    [/(\d+) yıl önce/g, 'قبل $1 سنة'],
    [/\baz önce\b/g, 'الآن'],
    [/^Son güncelleme: /, 'آخر تحديث: '],
    [/ · (\d+) indirme/g, ' · $1 تنزيل'],
    [/\(ön sürüm\)/g, '(إصدار تجريبي)'],
    [/\(depoda\)/g, '(في المستودع)'],
    [/ sürümü yayınlandı$/, ' — صدر الإصدار'],
    [/ güncellendi$/, ' — تم التحديث'],
    [/^Yükle · (.+)$/, 'تثبيت · $1'],
    [/^SHA256 (.+)… \(kopyala\)$/, 'SHA256 $1… (نسخ)'],
    [/^SHA256 kopyalandı ✓$/, 'تم نسخ SHA256 ✓'],
    [/^Projeler şu an yüklenemedi\. Tüm projeler için (.+) adresine bakabilirsin\.$/, 'تعذّر تحميل المشاريع الآن. جميع المشاريع في $1.'],
    [/^Bağlantı:/, 'الرابط:']
  ], RXS_FA = [
    [/^Son 30 günde \+(\d+) indirme · toplam (\d+)$/, 'دانلودهای 30 روز اخیر: +$1 · مجموع $2'],
    [/^Toplam (\d+) indirme · grafik birkaç günlük veri biriktikçe oluşacak\.$/, 'مجموع $1 دانلود · نمودار پس از جمع‌شدن داده‌های چند روز ظاهر می‌شود.'],
    [/Tüm proje siteleri erişilebilir /, 'همهٔ سایت‌های پروژه‌ها در دسترس‌اند '],
    [/ site erişilebilir · ulaşılamayan: /, ' سایت در دسترس · غیرقابل‌دسترس: '],
    [/ yayınlandı · /, ' منتشر شد · '],
    [/^Veriler: /, 'داده‌ها: '],
    [/^Geliştirici · /, 'توسعه‌دهنده · '],
    [/(\d+) saat önce/g, '$1 ساعت پیش'],
    [/(\d+) gün önce/g, '$1 روز پیش'],
    [/(\d+) ay önce/g, '$1 ماه پیش'],
    [/(\d+) yıl önce/g, '$1 سال پیش'],
    [/\baz önce\b/g, 'همین حالا'],
    [/^Son güncelleme: /, 'آخرین به‌روزرسانی: '],
    [/ · (\d+) indirme/g, ' · $1 دانلود'],
    [/\(ön sürüm\)/g, '(نسخهٔ آزمایشی)'],
    [/\(depoda\)/g, '(در مخزن)'],
    [/ sürümü yayınlandı$/, ' — نسخه منتشر شد'],
    [/ güncellendi$/, ' — به‌روز شد'],
    [/^Yükle · (.+)$/, 'نصب · $1'],
    [/^SHA256 (.+)… \(kopyala\)$/, 'SHA256 $1… (کپی)'],
    [/^SHA256 kopyalandı ✓$/, 'SHA256 کپی شد ✓'],
    [/^Projeler şu an yüklenemedi\. Tüm projeler için (.+) adresine bakabilirsin\.$/, 'اکنون بارگذاری پروژه‌ها ممکن نیست. همهٔ پروژه‌ها: $1.'],
    [/^Bağlantı:/, 'پیوند:']
  ];
  RXS.ar = RXS_AR; RXS.fa = RXS_FA;
  KIND.ar = 'تطبيق'; KIND.fa = 'برنامه';
  TITLES.ar = 'Mustafa UYGUR | مستشفى أرتفين الحكومي'; TITLES.fa = 'Mustafa UYGUR | بیمارستان دولتی آرتوین';
  DICT.ru['Site'] = 'Сайт'; DICT.az['Site'] = 'Sayt'; DICT.ar['Site'] = 'الموقع'; DICT.fa['Site'] = 'سایت';
  DICT.ru['Web'] = 'Веб'; DICT.az['Web'] = 'Veb'; DICT.ar['Web'] = 'ويب'; DICT.fa['Web'] = 'وب';
  var WEBK = { ru: 'Веб', az: 'Veb', ar: 'ويب', fa: 'وب' };
  DICT.kk = {"Menü": "Мәзір", "Ana menü": "Басты мәзір", "Ana sayfa": "Басты бет", "Hakkımda": "Мен туралы", "Özgeçmiş": "Түйіндеме", "Hizmetler": "Қызметтер", "Portfolyo": "Портфолио", "İletişim": "Байланыс", "Merhaba!": "Сәлем!", "Ben": "Мен", "Projeleri gör": "Жобаларды көру", "İletişime geç": "Байланысу", "WhatsApp'tan yaz": "WhatsApp-қа жазу", "E-posta": "Эл. пошта", "Son güncellenen projeler": "Жақында жаңартылған жобалар", "Savaşta": "Шайқаста", "Çözüldü": "Шешілді", "Beni biraz daha yakından tanı": "Мені жақынырақ танып алыңыз", "Mustafa UYGUR profil fotoğrafı": "Mustafa UYGUR профиль суреті", "Fareni üzerine getir": "Меңзерді үстіне апарыңыз", "Artvin Devlet Hastanesi Temizlik Personeliyim": "Артвин мемлекеттік ауруханасында тазалық қызметкеріммін", "Artvin Devlet Hastanesi'nde temizlik personeli olarak çalışıyorum.": "Артвин мемлекеттік ауруханасында тазалық қызметкері болып жұмыс істеймін.", "Mesai dışında kendi teknik projelerimi geliştiriyorum: web siteleri, sistem araçları ve uygulamalar. Bir fikri kullanılabilir bir araca dönüştürmeyi seviyorum.": "Жұмыстан тыс уақытта өз техникалық жобаларымды жасаймын: сайттар, жүйелік құралдар және қосымшалар. Идеяны жұмыс істейтін құралға айналдыруды жақсы көремін.", "Çalışma:": "Жұмыс:", "Artvin Devlet Hastanesi": "Артвин мемлекеттік ауруханасы", "Alanlar:": "Бағыттар:", "Web, sistem, uygulama": "Веб, жүйелер, қосымшалар", "Telefon:": "Телефон:", "Bana ulaş": "Менімен байланысу", "Herkese açık depo": "Ашық репозиторийлер", "Öne çıkan proje": "Таңдаулы жобалар", "Çalışma alanı": "Жұмыс бағыттары", "Yetenekler": "Дағдылар", "Oranlar, GitHub'daki tüm projelerimde yazdığım kod miktarına göre otomatik hesaplanır. Hiç yazmadığım diller 0% görünür; kullandıkça payı artar ve sıralamada yukarı çıkar.": "Пайыздар GitHub-тағы барлық жобаларымда жазған код көлемі бойынша автоматты түрде есептеледі. Әлі жазбаған тілдерім 0% болып көрінеді; пайдаланған сайын үлесі артып, тізімде жоғарылайды.", "Yetenekler yükleniyor…": "Дағдылар жүктелуде…", "İlgi alanları": "Қызығушылықтар", "Yazılım geliştirme": "Бағдарламалық қамтамасыз ету әзірлеу", "Oyun araçları": "Ойын құралдары", "Sistem ve ağ": "Жүйелер мен желілер", "Problem çözme": "Мәселелерді шешу", "Çalışmalarım ve yaklaşımım": "Жұмыстарым және көзқарасым", "Deneyim": "Тәжірибе", "Temizlik Personeli": "Тазалық қызметкері", "Artvin Devlet Hastanesi'nde temizlik personeli olarak görev yapıyorum.": "Артвин мемлекеттік ауруханасында тазалық қызметкері болып қызмет етемін.", "Bağımsız Geliştirici": "Тәуелсіз әзірлеуші", "Kendi projeleri": "Жеке жобалар", "Fikirden yayına kadar tüm süreci tek başıma yürütüyorum: tasarım, geliştirme, test ve GitHub üzerinden yayın.": "Идеядан жариялауға дейінгі барлық процесті өзім жүргіземін: дизайн, әзірлеу, тестілеу және GitHub арқылы жариялау.", "Geliştirici": "Әзірлеуші", "Çalışma biçimi": "Жұмыс тәсілім", "Önce çalışan hâli": "Алдымен жұмыс істейтін нұсқа", "Yaklaşım": "Көзқарас", "Küçük ve çalışan bir sürümü önce yayına alır, sonra geliştiririm.": "Алдымен шағын, жұмыс істейтін нұсқаны шығарамын, содан кейін дамытамын.", "Ücretsiz altyapı": "Тегін инфрақұрылым", "Barındırmayı mümkün olduğunca ücretsiz kaynaklarla, GitHub üzerinde çözerim.": "Хостингті мүмкіндігінше тегін ресурстармен, GitHub-та шешемін.", "Hata avcılığı": "Қателерді аулау", "08Analiz'de çeviri dosyalarının asenkron yüklenmesinden doğan bir yarış durumunu bulup düzelttim.": "08Analiz жобасында аударма файлдарының асинхронды жүктелуінен туындаған жарыс жағдайын тауып, түзеттім.", "Yapabildiklerim": "Не істей аламын", "Web geliştirme": "Веб-әзірлеу", "HTML, CSS ve JavaScript ile hızlı, duyarlı siteler ve yönetim panelleri. GitHub Pages'te yayına alırım.": "HTML, CSS және JavaScript арқылы жылдам, бейімделгіш сайттар мен басқару панельдері. GitHub Pages-те жариялаймын.", "Sistem araçları": "Жүйелік құралдар", "Paket yakalama gibi düşük seviyeli işleri yapan istemciler ve yardımcı araçlar.": "Пакеттерді ұстау сияқты төмен деңгейлі міндеттерге арналған клиенттер мен көмекші құралдар.", "Masaüstü uygulamaları": "Десктоп қосымшалар", "Windows kurulum paketiyle dağıtılan, günlük işi kolaylaştıran uygulamalar.": "Windows орнату пакетімен таратылатын, күнделікті жұмысты жеңілдететін қосымшалар.", "API ve veritabanı": "API және дерекқор", "Veri alan API'ler ve PostgreSQL ile güvenilir depolama.": "Деректер қабылдайтын API және PostgreSQL-де сенімді сақтау.", "Hata ayıklama": "Қателерді жөндеу", "Zamanlama, asenkron yükleme ve yarış durumu gibi inatçı hataları kök nedenine kadar izlerim.": "Уақыт, асинхронды жүктеу, жарыс жағдайы сияқты қиын қателерді түпкі себебіне дейін іздеймін.", "JavaScript'ten TypeScript'e": "JavaScript-тен TypeScript-ке", "Mevcut JavaScript projelerini adım adım TypeScript'e taşırım.": "Бар JavaScript жобаларын TypeScript-ке біртіндеп көшіремін.", "Çalışmalarım": "Жұмыстарым", "Proje filtresi": "Жоба сүзгісі", "Tümü": "Барлығы", "Uygulama": "Қосымшалар", "İndirilebilir": "Жүктеуге болады", "Proje ara…": "Жоба іздеу…", "Proje ara": "Жоба іздеу", "Projeler yükleniyor…": "Жобалар жүктелуде…", "Son güncellemeler": "Соңғы жаңартулар", "Bana ulaşın": "Менімен байланысыңыз", "Telefon": "Телефон", "Doğrudan mesaj gönderebilirsin.": "Тікелей хабарлама жібере аласыз.", "Adınız": "Атыңыз", "Konu": "Тақырып", "Mesajınız": "Хабарламаңыз", "Mesaj gönder": "Хабарлама жіберу", "Başa dön": "Жоғарыға", "Proje önizlemesi": "Жобаны алдын ала қарау", "Kapat": "Жабу", "Bağlantıyı kopyala": "Сілтемені көшіру", "Depoyu aç": "Репозиторийді ашу", "Siteyi aç": "Сайтты ашу", "Yükle": "Орнату", "Sürümler": "Релиздер", "İndir": "Жүктеу", "Depo": "Репозиторий", "Yükleyiciler": "Орнатушылар", "Diller": "Тілдер", "Yeni": "Жаңа", "GitHub profilinde ara": "GitHub профилінен іздеу", "GitHub profilini aç": "GitHub профилін ашу", "GitHub profili": "GitHub профилі", "Açıklama henüz eklenmedi.": "Сипаттама әлі қосылмаған.", "Bu filtreye uyan proje yok.": "Бұл сүзгіге сәйкес жоба жоқ.", "Bu proje için yayınlanmış bir site yok.": "Бұл жоба үшін жарияланған сайт жоқ.", "Bilgisayar": "Компьютер", "Henüz yayınlanmış bir sürüm yok.": "Жарияланған релиз әлі жоқ.", "Sürüm yayınlanmış ama indirilebilir dosya eklenmemiş.": "Релиз жарияланған, бірақ жүктеуге болатын файл қосылмаған.", "Kurulum notu": "Орнату туралы ескертпе", "Telefona QR": "Телефонға QR", "Sitenin diğer sayfaları": "Сайттың басқа беттері", "Son 12 hafta": "Соңғы 12 апта", "Dil bilgisi yok.": "Тілдер туралы дерек жоқ.", "Kopyalandı ✓": "Көшірілді ✓", "Gönderiliyor…": "Жіберілуде…", "Mesajın gönderildi, teşekkürler!": "Хабарламаңыз жіберілді, рахмет!", "Yetenekler şu an yüklenemedi.": "Дағдыларды қазір жүктеу мүмкін болмады.", "Henüz listelenecek bir dil bulunamadı.": "Тізімге қосылатын тіл әлі табылмады.", "Ad, e-posta ve mesaj alanlarını doldur.": "Аты, пошта және хабарлама өрістерін толтырыңыз.", "Paket": "Пакет", "Windows 'bilinmeyen yayıncı' uyarısı verirse: Ek bilgi → Yine de çalıştır.": "Windows «белгісіз жариялаушы» туралы ескерту көрсетсе: Толығырақ → Бәрібір орындау.", "Mac açmazsa: dosyaya sağ tıkla → Aç.": "Mac ашпаса: файлды тінтуірдің оң жағымен басыңыз → Ашу.", "AppImage için önce şunu çalıştır: chmod +x dosyaadi.AppImage": "AppImage үшін алдымен мынаны орындаңыз: chmod +x filename.AppImage", "Android, bilinmeyen kaynaklardan kuruluma izin ister; ayarlardan açman gerekir.": "Android белгісіз көздерден орнатуға рұқсат сұрайды; оны баптаулардан қосыңыз.", "Arşivi (.rar/.zip) bir klasöre çıkarıp içindeki programı çalıştır.": "Мұрағатты (.rar/.zip) қалтаға шығарып, ішіндегі бағдарламаны іске қосыңыз.", "Site erişilebilir": "Сайт қолжетімді", "Siteye ulaşılamıyor": "Сайтқа қол жетпейді", "Form servisine ulaşılamadı; e-posta uygulaman açılıyor.": "Форма қызметіне қосылу мүмкін болмады; пошта қосымшасы ашылуда.", "Verileri yenile": "Деректерді жаңарту", "Sürümü olan proje": "Релизі бар жобалар", "Toplam indirme": "Барлық жүктеулер", "Kişi kartını indir": "Визиткені жүктеу", "Numarayı göster": "Нөмірді көрсету", "E-postayı göster": "Поштаны көрсету", "Gizlilik": "Құпиялылық", "Sürüm geçmişi": "Релиздер тарихы", "En çok indirilen": "Ең көп жүктелген", "Gizlilik ve veri kullanımı": "Құпиялылық және деректерді пайдалану", "Bu site çerez kullanmaz ve ziyaretçiyi izlemez. Tarayıcında yalnızca dil tercihin ve proje bilgilerinin geçici bir kopyası saklanır.": "Бұл сайт cookie файлдарын қолданбайды және келушілерді бақыламайды. Браузеріңізде тек тіл таңдауыңыз бен жоба мәліметтерінің уақытша көшірмесі сақталады.", "İletişim formunu doldurursan adın, e-postan ve mesajın FormSubmit servisi üzerinden bana e-posta olarak iletilir; yalnızca sana yanıt vermek için kullanılır.": "Байланыс формасын толтырсаңыз, атыңыз, поштаңыз және хабарламаңыз FormSubmit қызметі арқылы маған электрондық поштамен жіберіледі және тек сізге жауап беру үшін қолданылады.", "Proje bilgileri GitHub'dan alınır; bu sırada IP adresin GitHub tarafından görülür. \"Telefona QR\" düğmesindeki QR kodu tarayıcında yerel olarak oluşturulur; bağlantı üçüncü taraf bir QR servisiyle paylaşılmaz. Proje önizlemeleri ilgili proje sitelerini yükler.": "Жоба ақпараттары GitHub-тан алынады, сондықтан GitHub сіздің IP-мекенжайыңызды көре алады. «Телефонға QR» түймесіндегі QR коды браузеріңізде жергілікті түрде жасалады; сілтеме үшінші тарап QR қызметімен бөліспейді. Жобаларды алдын ала қарау тиісті жоба сайттарын жүктейді.", "Ziyaret sayacı etkinleştirilirse GoatCounter kullanılır; bu servis çerez kullanmaz ve kişisel veri toplamaz.": "Келу есептегіші қосылса, GoatCounter қолданылады; бұл қызмет cookie қолданбайды және жеке деректерді жинамайды.", "Verilerinin silinmesini istersen iletişim bölümünden bana yaz.": "Деректеріңізді жоюды қаласаңыз, байланыс бөлімі арқылы маған жазыңыз.", "Sorun bildir": "Мәселе туралы хабарлау", "Uygulamayı yükle": "Қосымшаны орнату", "Siteler kontrol ediliyor…": "Сайттар тексерілуде…", "Ara": "Іздеу", "Hızlı arama": "Жылдам іздеу", "Proje veya bölüm ara…": "Жоба немесе бөлім іздеу…", "↑ ↓ ile seç · Enter ile aç · Esc ile kapat": "↑ ↓ — таңдау · Enter — ашу · Esc — жабу", "Sonuç yok": "Нәтиже жоқ", "İndirme geçmişi": "Жүктеулер тарихы", "Language": "Тіл", "Site": "Сайт", "Web": "Веб"};
  DICT.uz = {"Menü": "Menyu", "Ana menü": "Asosiy menyu", "Ana sayfa": "Bosh sahifa", "Hakkımda": "Men haqimda", "Özgeçmiş": "Rezyume", "Hizmetler": "Xizmatlar", "Portfolyo": "Portfolio", "İletişim": "Aloqa", "Merhaba!": "Salom!", "Ben": "Men", "Projeleri gör": "Loyihalarni ko‘rish", "İletişime geç": "Bog‘lanish", "WhatsApp'tan yaz": "WhatsApp’da yozish", "E-posta": "E-pochta", "Son güncellenen projeler": "So‘nggi yangilangan loyihalar", "Savaşta": "Jangda", "Çözüldü": "Hal qilindi", "Beni biraz daha yakından tanı": "Meni yaqinroq taniting", "Mustafa UYGUR profil fotoğrafı": "Mustafa UYGUR profil surati", "Fareni üzerine getir": "Kursorni ustiga olib keling", "Artvin Devlet Hastanesi Temizlik Personeliyim": "Artvin davlat kasalxonasida tozalash xodimiman", "Artvin Devlet Hastanesi'nde temizlik personeli olarak çalışıyorum.": "Artvin davlat kasalxonasida tozalash xodimi bo‘lib ishlayman.", "Mesai dışında kendi teknik projelerimi geliştiriyorum: web siteleri, sistem araçları ve uygulamalar. Bir fikri kullanılabilir bir araca dönüştürmeyi seviyorum.": "Ish vaqtidan tashqari o‘z texnik loyihalarimni ishlab chiqaman: veb-saytlar, tizim vositalari va ilovalar. G‘oyani ishlaydigan vositaga aylantirishni yaxshi ko‘raman.", "Çalışma:": "Ish:", "Artvin Devlet Hastanesi": "Artvin davlat kasalxonasi", "Alanlar:": "Yo‘nalishlar:", "Web, sistem, uygulama": "Veb, tizim, ilova", "Telefon:": "Telefon:", "Bana ulaş": "Men bilan bog‘lanish", "Herkese açık depo": "Ochiq repozitoriylar", "Öne çıkan proje": "Tanlangan loyihalar", "Çalışma alanı": "Ish yo‘nalishlari", "Yetenekler": "Ko‘nikmalar", "Oranlar, GitHub'daki tüm projelerimde yazdığım kod miktarına göre otomatik hesaplanır. Hiç yazmadığım diller 0% görünür; kullandıkça payı artar ve sıralamada yukarı çıkar.": "Foizlar GitHub’dagi barcha loyihalarimda yozgan kodim hajmi bo‘yicha avtomatik hisoblanadi. Hali yozmagan tillarim 0% ko‘rinadi; ishlatgan sari ulushi oshadi va ro‘yxatda yuqoriga chiqadi.", "Yetenekler yükleniyor…": "Ko‘nikmalar yuklanmoqda…", "İlgi alanları": "Qiziqishlar", "Yazılım geliştirme": "Dasturiy ta’minot ishlab chiqish", "Oyun araçları": "O‘yin vositalari", "Sistem ve ağ": "Tizim va tarmoq", "Problem çözme": "Muammolarni hal qilish", "Çalışmalarım ve yaklaşımım": "Ishlarim va yondashuvim", "Deneyim": "Tajriba", "Temizlik Personeli": "Tozalash xodimi", "Artvin Devlet Hastanesi'nde temizlik personeli olarak görev yapıyorum.": "Artvin davlat kasalxonasida tozalash xodimi sifatida xizmat qilaman.", "Bağımsız Geliştirici": "Mustaqil dasturchi", "Kendi projeleri": "Shaxsiy loyihalar", "Fikirden yayına kadar tüm süreci tek başıma yürütüyorum: tasarım, geliştirme, test ve GitHub üzerinden yayın.": "G‘oyadan nashrgacha butun jarayonni o‘zim olib boraman: dizayn, ishlab chiqish, sinov va GitHub orqali nashr.", "Geliştirici": "Dasturchi", "Çalışma biçimi": "Ish uslubim", "Önce çalışan hâli": "Avval ishlaydigan versiya", "Yaklaşım": "Yondashuv", "Küçük ve çalışan bir sürümü önce yayına alır, sonra geliştiririm.": "Avval kichik, ishlaydigan versiyani chiqaraman, keyin rivojlantiraman.", "Ücretsiz altyapı": "Bepul infratuzilma", "Barındırmayı mümkün olduğunca ücretsiz kaynaklarla, GitHub üzerinde çözerim.": "Hostingni imkon qadar bepul resurslar bilan, GitHub’da hal qilaman.", "Hata avcılığı": "Xatolarni ovlash", "08Analiz'de çeviri dosyalarının asenkron yüklenmesinden doğan bir yarış durumunu bulup düzelttim.": "08Analiz loyihasida tarjima fayllarining asinxron yuklanishidan kelib chiqqan poyga holatini topib, tuzatdim.", "Yapabildiklerim": "Nima qila olaman", "Web geliştirme": "Veb-ishlab chiqish", "HTML, CSS ve JavaScript ile hızlı, duyarlı siteler ve yönetim panelleri. GitHub Pages'te yayına alırım.": "HTML, CSS va JavaScript bilan tez, moslashuvchan saytlar va boshqaruv panellari. GitHub Pages’da nashr qilaman.", "Sistem araçları": "Tizim vositalari", "Paket yakalama gibi düşük seviyeli işleri yapan istemciler ve yardımcı araçlar.": "Paketlarni ushlash kabi quyi darajadagi vazifalar uchun mijozlar va yordamchi vositalar.", "Masaüstü uygulamaları": "Desktop ilovalar", "Windows kurulum paketiyle dağıtılan, günlük işi kolaylaştıran uygulamalar.": "Windows o‘rnatish paketi bilan tarqatiladigan, kundalik ishni yengillashtiradigan ilovalar.", "API ve veritabanı": "API va ma’lumotlar bazasi", "Veri alan API'ler ve PostgreSQL ile güvenilir depolama.": "Ma’lumot qabul qiladigan API’lar va PostgreSQL’da ishonchli saqlash.", "Hata ayıklama": "Xatolarni tuzatish", "Zamanlama, asenkron yükleme ve yarış durumu gibi inatçı hataları kök nedenine kadar izlerim.": "Vaqt, asinxron yuklash va poyga holati kabi o‘jar xatolarni ildiz sababigacha kuzataman.", "JavaScript'ten TypeScript'e": "JavaScript’dan TypeScript’ga", "Mevcut JavaScript projelerini adım adım TypeScript'e taşırım.": "Mavjud JavaScript loyihalarini bosqichma-bosqich TypeScript’ga o‘tkazaman.", "Çalışmalarım": "Ishlarim", "Proje filtresi": "Loyiha filtri", "Tümü": "Hammasi", "Uygulama": "Ilovalar", "İndirilebilir": "Yuklab olish mumkin", "Proje ara…": "Loyiha qidirish…", "Proje ara": "Loyiha qidirish", "Projeler yükleniyor…": "Loyihalar yuklanmoqda…", "Son güncellemeler": "So‘nggi yangilanishlar", "Bana ulaşın": "Men bilan bog‘laning", "Telefon": "Telefon", "Doğrudan mesaj gönderebilirsin.": "To‘g‘ridan-to‘g‘ri xabar yuborishingiz mumkin.", "Adınız": "Ismingiz", "Konu": "Mavzu", "Mesajınız": "Xabaringiz", "Mesaj gönder": "Xabar yuborish", "Başa dön": "Yuqoriga", "Proje önizlemesi": "Loyiha ko‘rinishi", "Kapat": "Yopish", "Bağlantıyı kopyala": "Havolani nusxalash", "Depoyu aç": "Repozitoriyni ochish", "Siteyi aç": "Saytni ochish", "Yükle": "O‘rnatish", "Sürümler": "Relizlar", "İndir": "Yuklab olish", "Depo": "Repozitoriy", "Yükleyiciler": "O‘rnatuvchilar", "Diller": "Tillar", "Yeni": "Yangi", "GitHub profilinde ara": "GitHub profilida qidirish", "GitHub profilini aç": "GitHub profilini ochish", "GitHub profili": "GitHub profili", "Açıklama henüz eklenmedi.": "Tavsif hali qo‘shilmagan.", "Bu filtreye uyan proje yok.": "Bu filtrga mos loyiha yo‘q.", "Bu proje için yayınlanmış bir site yok.": "Bu loyiha uchun e’lon qilingan sayt yo‘q.", "Bilgisayar": "Kompyuter", "Henüz yayınlanmış bir sürüm yok.": "Hali e’lon qilingan reliz yo‘q.", "Sürüm yayınlanmış ama indirilebilir dosya eklenmemiş.": "Reliz e’lon qilingan, ammo yuklab olinadigan fayl qo‘shilmagan.", "Kurulum notu": "O‘rnatish eslatmasi", "Telefona QR": "Telefon uchun QR", "Sitenin diğer sayfaları": "Saytning boshqa sahifalari", "Son 12 hafta": "So‘nggi 12 hafta", "Dil bilgisi yok.": "Tillar haqida ma’lumot yo‘q.", "Kopyalandı ✓": "Nusxalandi ✓", "Gönderiliyor…": "Yuborilmoqda…", "Mesajın gönderildi, teşekkürler!": "Xabaringiz yuborildi, rahmat!", "Yetenekler şu an yüklenemedi.": "Ko‘nikmalarni hozir yuklab bo‘lmadi.", "Henüz listelenecek bir dil bulunamadı.": "Ro‘yxatga qo‘shiladigan til hali topilmadi.", "Ad, e-posta ve mesaj alanlarını doldur.": "Ism, e-pochta va xabar maydonlarini to‘ldiring.", "Paket": "Paket", "Windows 'bilinmeyen yayıncı' uyarısı verirse: Ek bilgi → Yine de çalıştır.": "Agar Windows «noma’lum nashriyotchi» haqida ogohlantirsa: Batafsil → Baribir ishga tushirish.", "Mac açmazsa: dosyaya sağ tıkla → Aç.": "Agar Mac ochmasa: faylni sichqonchaning o‘ng tugmasi bilan bosing → Ochish.", "AppImage için önce şunu çalıştır: chmod +x dosyaadi.AppImage": "AppImage uchun avval buni bajaring: chmod +x filename.AppImage", "Android, bilinmeyen kaynaklardan kuruluma izin ister; ayarlardan açman gerekir.": "Android noma’lum manbalardan o‘rnatishga ruxsat so‘raydi; uni sozlamalardan yoqing.", "Arşivi (.rar/.zip) bir klasöre çıkarıp içindeki programı çalıştır.": "Arxivni (.rar/.zip) papkaga chiqarib, ichidagi dasturni ishga tushiring.", "Site erişilebilir": "Sayt mavjud", "Siteye ulaşılamıyor": "Saytga ulanib bo‘lmayapti", "Form servisine ulaşılamadı; e-posta uygulaman açılıyor.": "Forma xizmatiga ulanib bo‘lmadi; pochta ilovasi ochilmoqda.", "Verileri yenile": "Ma’lumotlarni yangilash", "Sürümü olan proje": "Relizli loyihalar", "Toplam indirme": "Jami yuklab olishlar", "Kişi kartını indir": "Vizitkani yuklab olish", "Numarayı göster": "Raqamni ko‘rsatish", "E-postayı göster": "Pochtani ko‘rsatish", "Gizlilik": "Maxfiylik", "Sürüm geçmişi": "Relizlar tarixi", "En çok indirilen": "Eng ko‘p yuklangan", "Gizlilik ve veri kullanımı": "Maxfiylik va ma’lumotlardan foydalanish", "Bu site çerez kullanmaz ve ziyaretçiyi izlemez. Tarayıcında yalnızca dil tercihin ve proje bilgilerinin geçici bir kopyası saklanır.": "Bu sayt cookie fayllaridan foydalanmaydi va tashrif buyuruvchilarni kuzatmaydi. Brauzeringizda faqat til tanlovingiz va loyiha ma’lumotlarining vaqtinchalik nusxasi saqlanadi.", "İletişim formunu doldurursan adın, e-postan ve mesajın FormSubmit servisi üzerinden bana e-posta olarak iletilir; yalnızca sana yanıt vermek için kullanılır.": "Aloqa formasini to‘ldirsangiz, ismingiz, e-pochtangiz va xabaringiz FormSubmit xizmati orqali menga elektron pochta bilan yuboriladi va faqat sizga javob berish uchun ishlatiladi.", "Proje bilgileri GitHub'dan alınır; bu sırada IP adresin GitHub tarafından görülür. \"Telefona QR\" düğmesindeki QR kodu tarayıcında yerel olarak oluşturulur; bağlantı üçüncü taraf bir QR servisiyle paylaşılmaz. Proje önizlemeleri ilgili proje sitelerini yükler.": "Loyiha ma’lumotlari GitHub’dan olinadi, shuning uchun GitHub IP manzilingizni ko‘rishi mumkin. «Telefon uchun QR» tugmasidagi QR kodi browsersiz mahalliy ravishda yaratiladi; havola uchinchi tomon QR xizmati bilan bo‘linmaydi. Loyiha ko‘rinishlari tegishli loyiha saytlarini yuklaydi.", "Ziyaret sayacı etkinleştirilirse GoatCounter kullanılır; bu servis çerez kullanmaz ve kişisel veri toplamaz.": "Tashriflar hisoblagichi yoqilsa, GoatCounter ishlatiladi; bu xizmat cookie ishlatmaydi va shaxsiy ma’lumot yig‘maydi.", "Verilerinin silinmesini istersen iletişim bölümünden bana yaz.": "Ma’lumotlaringiz o‘chirilishini istasangiz, aloqa bo‘limi orqali menga yozing.", "Sorun bildir": "Muammo haqida xabar berish", "Uygulamayı yükle": "Ilovani o‘rnatish", "Siteler kontrol ediliyor…": "Saytlar tekshirilmoqda…", "Ara": "Qidirish", "Hızlı arama": "Tezkor qidiruv", "Proje veya bölüm ara…": "Loyiha yoki bo‘lim qidirish…", "↑ ↓ ile seç · Enter ile aç · Esc ile kapat": "↑ ↓ — tanlash · Enter — ochish · Esc — yopish", "Sonuç yok": "Natija yo‘q", "İndirme geçmişi": "Yuklab olishlar tarixi", "Language": "Til", "Site": "Sayt", "Web": "Veb"};
  RXS.kk = [
    [/^Son 30 günde \+(\d+) indirme · toplam (\d+)$/, 'Соңғы 30 күндегі жүктеулер: +$1 · барлығы $2'],
    [/^Toplam (\d+) indirme · grafik birkaç günlük veri biriktikçe oluşacak\.$/, 'Барлығы $1 жүктеу · бірнеше күннің деректері жиналған соң график пайда болады.'],
    [/Tüm proje siteleri erişilebilir /, 'Барлық жоба сайттары қолжетімді '],
    [/ site erişilebilir · ulaşılamayan: /, ' сайт қолжетімді · қолжетімсіз: '],
    [/ yayınlandı · /, ' шықты · '],
    [/^Veriler: /, 'Деректер: '],
    [/^Geliştirici · /, 'Әзірлеуші · '],
    [/(\d+) saat önce/g, '$1 сағат бұрын'],
    [/(\d+) gün önce/g, '$1 күн бұрын'],
    [/(\d+) ay önce/g, '$1 ай бұрын'],
    [/(\d+) yıl önce/g, '$1 жыл бұрын'],
    [/\baz önce\b/g, 'дәл қазір'],
    [/^Son güncelleme: /, 'Соңғы жаңарту: '],
    [/ · (\d+) indirme/g, ' · жүктеулер: $1'],
    [/\(ön sürüm\)/g, '(алдын ала нұсқа)'],
    [/\(depoda\)/g, '(репозиторийде)'],
    [/ sürümü yayınlandı$/, ' — релиз жарияланды'],
    [/ güncellendi$/, ' — жаңартылды'],
    [/^Yükle · (.+)$/, 'Орнату · $1'],
    [/^SHA256 (.+)… \(kopyala\)$/, 'SHA256 $1… (көшіру)'],
    [/^SHA256 kopyalandı ✓$/, 'SHA256 көшірілді ✓'],
    [/^Projeler şu an yüklenemedi\. Tüm projeler için (.+) adresine bakabilirsin\.$/, 'Жобаларды қазір жүктеу мүмкін болмады. Барлық жобалар: $1.'],
    [/^Bağlantı:/, 'Сілтеме:']
  ];
  RXS.uz = [
    [/^Son 30 günde \+(\d+) indirme · toplam (\d+)$/, 'So‘nggi 30 kunda yuklab olishlar: +$1 · jami $2'],
    [/^Toplam (\d+) indirme · grafik birkaç günlük veri biriktikçe oluşacak\.$/, 'Jami $1 ta yuklab olish · bir necha kunlik ma’lumot yig‘ilgach grafik paydo bo‘ladi.'],
    [/Tüm proje siteleri erişilebilir /, 'Barcha loyiha saytlari mavjud '],
    [/ site erişilebilir · ulaşılamayan: /, ' ta sayt mavjud · mavjud emas: '],
    [/ yayınlandı · /, ' chiqdi · '],
    [/^Veriler: /, 'Ma’lumotlar: '],
    [/^Geliştirici · /, 'Dasturchi · '],
    [/(\d+) saat önce/g, '$1 soat oldin'],
    [/(\d+) gün önce/g, '$1 kun oldin'],
    [/(\d+) ay önce/g, '$1 oy oldin'],
    [/(\d+) yıl önce/g, '$1 yil oldin'],
    [/\baz önce\b/g, 'hozirgina'],
    [/^Son güncelleme: /, 'Oxirgi yangilanish: '],
    [/ · (\d+) indirme/g, ' · yuklab olishlar: $1'],
    [/\(ön sürüm\)/g, '(dastlabki versiya)'],
    [/\(depoda\)/g, '(repozitoriyda)'],
    [/ sürümü yayınlandı$/, ' — reliz e’lon qilindi'],
    [/ güncellendi$/, ' — yangilandi'],
    [/^Yükle · (.+)$/, 'O‘rnatish · $1'],
    [/^SHA256 (.+)… \(kopyala\)$/, 'SHA256 $1… (nusxalash)'],
    [/^SHA256 kopyalandı ✓$/, 'SHA256 nusxalandi ✓'],
    [/^Projeler şu an yüklenemedi\. Tüm projeler için (.+) adresine bakabilirsin\.$/, 'Loyihalarni hozir yuklab bo‘lmadi. Barcha loyihalar: $1.'],
    [/^Bağlantı:/, 'Havola:']
  ];
  KIND.kk = 'Қосымша'; KIND.uz = 'Ilova'; WEBK.kk = 'Веб'; WEBK.uz = 'Veb';
  TITLES.kk = 'Mustafa UYGUR | Артвин мемлекеттік ауруханасы'; TITLES.uz = 'Mustafa UYGUR | Artvin davlat kasalxonasi';
  DICT.ku = {"Menü": "Menû", "Ana menü": "Menûya sereke", "Ana sayfa": "Rûpela sereke", "Hakkımda": "Derbarê min de", "Özgeçmiş": "Jînenîgarî", "Hizmetler": "Xizmet", "Portfolyo": "Portfolyo", "İletişim": "Têkilî", "Merhaba!": "Silav!", "Ben": "Ez", "Projeleri gör": "Projeyan bibîne", "İletişime geç": "Têkilî bigire", "WhatsApp'tan yaz": "Li WhatsApp’ê binivîse", "E-posta": "E-name", "Son güncellenen projeler": "Projeyên herî dawî nûkirî", "Savaşta": "Di şer de", "Çözüldü": "Çareser bû", "Beni biraz daha yakından tanı": "Min hinekî nêzîktir nas bike", "Mustafa UYGUR profil fotoğrafı": "Wêneyê profîla Mustafa UYGUR", "Fareni üzerine getir": "Nîşankerê li ser min bibe", "Artvin Devlet Hastanesi Temizlik Personeliyim": "Ez karmendê paqijiyê yê Nexweşxaneya Dewletê ya Artvînê me", "Artvin Devlet Hastanesi'nde temizlik personeli olarak çalışıyorum.": "Ez li Nexweşxaneya Dewletê ya Artvînê wekî karmendê paqijiyê dixebitim.", "Mesai dışında kendi teknik projelerimi geliştiriyorum: web siteleri, sistem araçları ve uygulamalar. Bir fikri kullanılabilir bir araca dönüştürmeyi seviyorum.": "Li derveyî demjimêrên kar, projeyên xwe yên teknîkî pêş dixim: malper, amûrên pergalê û sepan. Hez dikim ramanekê veguherînim amûrekî bikêr.", "Çalışma:": "Kar:", "Artvin Devlet Hastanesi": "Nexweşxaneya Dewletê ya Artvînê", "Alanlar:": "Qad:", "Web, sistem, uygulama": "Web, pergal, sepan", "Telefon:": "Telefon:", "Bana ulaş": "Bi min re têkilî bigire", "Herkese açık depo": "Depoyên vekirî", "Öne çıkan proje": "Projeyên bijartî", "Çalışma alanı": "Qadên kar", "Yetenekler": "Jêhatînî", "Oranlar, GitHub'daki tüm projelerimde yazdığım kod miktarına göre otomatik hesaplanır. Hiç yazmadığım diller 0% görünür; kullandıkça payı artar ve sıralamada yukarı çıkar.": "Rêje li gorî mêjara koda ku min di hemû projeyên xwe yên li GitHub de nivîsandiye bi otomatîkî têne hesibandin. Zimanên ku min hê pê nenivîsandiye wekî 0% xuya dibin; her ku bikar bînim par û rêza wan zêde dibe û di lîsteyê de jor ve diçin.", "Yetenekler yükleniyor…": "Jêhatînî tên barkirin…", "İlgi alanları": "Dilgirî", "Yazılım geliştirme": "Pêşxistina nermalavê", "Oyun araçları": "Amûrên lîstikan", "Sistem ve ağ": "Pergal û tor", "Problem çözme": "Çareserkirina pirsgirêkan", "Çalışmalarım ve yaklaşımım": "Karên min û nêzîkatiya min", "Deneyim": "Ezmûn", "Temizlik Personeli": "Karmendê paqijiyê", "Artvin Devlet Hastanesi'nde temizlik personeli olarak görev yapıyorum.": "Ez li Nexweşxaneya Dewletê ya Artvînê wekî karmendê paqijiyê kar dikim.", "Bağımsız Geliştirici": "Pêşdebirê serbixwe", "Kendi projeleri": "Projeyên şexsî", "Fikirden yayına kadar tüm süreci tek başıma yürütüyorum: tasarım, geliştirme, test ve GitHub üzerinden yayın.": "Tevahiya pêvajoyê ji ramanê heta weşanê bi xwe dimeşînim: sêwiran, pêşxistin, ceribandin û weşan li ser GitHub.", "Geliştirici": "Pêşdebir", "Çalışma biçimi": "Awayê kar", "Önce çalışan hâli": "Pêşî guhertoya xebitî", "Yaklaşım": "Nêzîkatî", "Küçük ve çalışan bir sürümü önce yayına alır, sonra geliştiririm.": "Pêşî guhertoyeke biçûk û xebitî derdixim, paşê pêş dixim.", "Ücretsiz altyapı": "Binesaziya belaş", "Barındırmayı mümkün olduğunca ücretsiz kaynaklarla, GitHub üzerinde çözerim.": "Mêvandariyê heta ji dest tê bi çavkaniyên belaş li ser GitHub çareser dikim.", "Hata avcılığı": "Nêçîra xeletiyan", "08Analiz'de çeviri dosyalarının asenkron yüklenmesinden doğan bir yarış durumunu bulup düzelttim.": "Di 08Analiz de min rewşeke pêşbaziyê ya ji barkirina asenkron a pelên wergerê derketî dît û rast kir.", "Yapabildiklerim": "Ez çi dikarim", "Web geliştirme": "Pêşxistina webê", "HTML, CSS ve JavaScript ile hızlı, duyarlı siteler ve yönetim panelleri. GitHub Pages'te yayına alırım.": "Malper û panelên rêveberiyê yên bilez û bersivdar bi HTML, CSS û JavaScript. Ez wan li GitHub Pages diweşînim.", "Sistem araçları": "Amûrên pergalê", "Paket yakalama gibi düşük seviyeli işleri yapan istemciler ve yardımcı araçlar.": "Xerîdar û amûrên alîkar ji bo karên asta nizm wekî girtina pakêtan.", "Masaüstü uygulamaları": "Sepanên sermaseyê", "Windows kurulum paketiyle dağıtılan, günlük işi kolaylaştıran uygulamalar.": "Sepanên bi pakêta sazkirinê ya Windows têne belavkirin û karê rojane hêsan dikin.", "API ve veritabanı": "API û danegeh", "Veri alan API'ler ve PostgreSQL ile güvenilir depolama.": "API yên ku dane werdigirin û hilanîna pêbawer di PostgreSQL de.", "Hata ayıklama": "Rastkirina xeletiyan", "Zamanlama, asenkron yükleme ve yarış durumu gibi inatçı hataları kök nedenine kadar izlerim.": "Xeletiyên serhişk ên wekî demjimêrkirin, barkirina asenkron û rewşa pêşbaziyê heta sedema wan a bingehîn şopînim.", "JavaScript'ten TypeScript'e": "Ji JavaScript ber bi TypeScript ve", "Mevcut JavaScript projelerini adım adım TypeScript'e taşırım.": "Projeyên JavaScript yên heyî gav bi gav derbasî TypeScript dikim.", "Çalışmalarım": "Karên min", "Proje filtresi": "Parzûna projeyan", "Tümü": "Hemû", "Uygulama": "Sepan", "İndirilebilir": "Dikare were daxistin", "Proje ara…": "Projeyê bigere…", "Proje ara": "Projeyê bigere", "Projeler yükleniyor…": "Proje tên barkirin…", "Son güncellemeler": "Nûkirinên dawî", "Bana ulaşın": "Bi min re têkilî daynin", "Telefon": "Telefon", "Doğrudan mesaj gönderebilirsin.": "Hûn dikarin rasterast peyam bişînin.", "Adınız": "Navê we", "Konu": "Mijar", "Mesajınız": "Peyama we", "Mesaj gönder": "Peyamê bişîne", "Başa dön": "Biçe jor", "Proje önizlemesi": "Pêşdîtina projeyê", "Kapat": "Bigire", "Bağlantıyı kopyala": "Girêdanê kopî bike", "Depoyu aç": "Depoyê veke", "Siteyi aç": "Malperê veke", "Yükle": "Saz bike", "Sürümler": "Weşan", "İndir": "Daxe", "Depo": "Depo", "Yükleyiciler": "Sazker", "Diller": "Ziman", "Yeni": "Nû", "GitHub profilinde ara": "Di profîla GitHub de bigere", "GitHub profilini aç": "Profîla GitHub veke", "GitHub profili": "Profîla GitHub", "Açıklama henüz eklenmedi.": "Hê şirove nehatiye zêdekirin.", "Bu filtreye uyan proje yok.": "Tu proje bi vê parzûnê re nagunce.", "Bu proje için yayınlanmış bir site yok.": "Ji bo vê projeyê malperek nehatiye weşandin.", "Bilgisayar": "Komputer", "Henüz yayınlanmış bir sürüm yok.": "Hê guhertoyek nehatiye weşandin.", "Sürüm yayınlanmış ama indirilebilir dosya eklenmemiş.": "Guherto hatiye weşandin lê pelê daxistinê nehatiye zêdekirin.", "Kurulum notu": "Têbiniya sazkirinê", "Telefona QR": "QR ji bo têlefonê", "Sitenin diğer sayfaları": "Rûpelên din ên malperê", "Son 12 hafta": "12 hefteyên dawî", "Dil bilgisi yok.": "Agahiya zimanan tune ye.", "Kopyalandı ✓": "Hat kopîkirin ✓", "Gönderiliyor…": "Tê şandin…", "Mesajın gönderildi, teşekkürler!": "Peyama we hat şandin, spas!", "Yetenekler şu an yüklenemedi.": "Jêhatînî niha nehatin barkirin.", "Henüz listelenecek bir dil bulunamadı.": "Hê ziman nehatiye dîtin.", "Ad, e-posta ve mesaj alanlarını doldur.": "Ji kerema xwe qadên nav, e-name û peyamê tijî bikin.", "Paket": "Pakêt", "Windows 'bilinmeyen yayıncı' uyarısı verirse: Ek bilgi → Yine de çalıştır.": "Ger Windows hişyariya «weşanger nenas» nîşan bide: Zêdetir agahî → Dîsa jî bimeşîne.", "Mac açmazsa: dosyaya sağ tıkla → Aç.": "Ger Mac venekir: bi tikla rastê li pelê bixe → Veke.", "AppImage için önce şunu çalıştır: chmod +x dosyaadi.AppImage": "Ji bo AppImage pêşî vê bimeşîne: chmod +x filename.AppImage", "Android, bilinmeyen kaynaklardan kuruluma izin ister; ayarlardan açman gerekir.": "Android destûr dixwaze ku ji çavkaniyên nenas saz bike; wê ji mîhengan çalak bike.", "Arşivi (.rar/.zip) bir klasöre çıkarıp içindeki programı çalıştır.": "Arşîvê (.rar/.zip) di peldankekê de vekin û bernameya tê de bimeşînin.", "Site erişilebilir": "Malper gihîştî ye", "Siteye ulaşılamıyor": "Malper nayê gihîştin", "Form servisine ulaşılamadı; e-posta uygulaman açılıyor.": "Xizmeta formê nehat gihîştin; sepana e-nameyê tê vekirin.", "Verileri yenile": "Daneyan nû bike", "Sürümü olan proje": "Projeyên bi weşanê", "Toplam indirme": "Tevahiya daxistinan", "Kişi kartını indir": "Karta têkiliyê daxe", "Numarayı göster": "Jimarê nîşan bide", "E-postayı göster": "E-nameyê nîşan bide", "Gizlilik": "Nepenî", "Sürüm geçmişi": "Dîroka guhertoyan", "En çok indirilen": "Ya herî zêde hatî daxistin", "Gizlilik ve veri kullanımı": "Nepenî û bikaranîna daneyan", "Bu site çerez kullanmaz ve ziyaretçiyi izlemez. Tarayıcında yalnızca dil tercihin ve proje bilgilerinin geçici bir kopyası saklanır.": "Ev malper çerezan bi kar nayîne û mêvanan şop nake. Di geroka we de tenê tercîha zimanê we û kopîyeke demkî ya agahiyên projeyan tê tomarkirin.", "İletişim formunu doldurursan adın, e-postan ve mesajın FormSubmit servisi üzerinden bana e-posta olarak iletilir; yalnızca sana yanıt vermek için kullanılır.": "Heke hûn forma têkiliyê tijî bikin, nav, e-name û peyama we bi xizmeta FormSubmit ve wekî e-name ji min re tê şandin û tenê ji bo bersivdayîna we tê bikaranîn.", "Proje bilgileri GitHub'dan alınır; bu sırada IP adresin GitHub tarafından görülür. \"Telefona QR\" düğmesindeki QR kodu tarayıcında yerel olarak oluşturulur; bağlantı üçüncü taraf bir QR servisiyle paylaşılmaz. Proje önizlemeleri ilgili proje sitelerini yükler.": "Agahiyên projeyan ji GitHub tên stendin û ji ber wê GitHub navnîşana IP ya we dibîne. Koda QR ya bişkoka «QR ji bo têlefonê» li gerînendeya weya lokal tê çêkirin; girêdan bi xizmeta QR ya sêyem-partî re nayê parvekirin. Pêşdîtinên projeyan malperên projeyênที่เกี่ยวข้อง bar dikin.", "Ziyaret sayacı etkinleştirilirse GoatCounter kullanılır; bu servis çerez kullanmaz ve kişisel veri toplamaz.": "Heke jimarkerê serdanan were çalakkirin, GoatCounter tê bikaranîn; ev xizmet çerezan bi kar nayîne û daneyên şexsî kom nake.", "Verilerinin silinmesini istersen iletişim bölümünden bana yaz.": "Heke hûn dixwazin daneyên we werin jêbirin, ji beşa têkiliyê ji min re binivîsin.", "Sorun bildir": "Pirsgirêkê rapor bike", "Uygulamayı yükle": "Sepanê saz bike", "Siteler kontrol ediliyor…": "Malper têne kontrolkirin…", "Ara": "Lêgerîn", "Hızlı arama": "Lêgerîna bilez", "Proje veya bölüm ara…": "Proje an beşek bigere…", "↑ ↓ ile seç · Enter ile aç · Esc ile kapat": "↑ ↓ ji bo hilbijartinê · Enter ji bo vekirinê · Esc ji bo girtinê", "Sonuç yok": "Encam tune", "İndirme geçmişi": "Dîroka daxistinan", "Language": "Ziman", "Site": "Malper", "Web": "Web"};
  RXS.ku = [
    [/^Son 30 günde \+(\d+) indirme · toplam (\d+)$/, 'Daxistinên 30 rojên dawî: +$1 · tevahî $2'],
    [/^Toplam (\d+) indirme · grafik birkaç günlük veri biriktikçe oluşacak\.$/, 'Tevahî $1 daxistin · gava daneyên çend rojan kom bibin grafîk dê xuya bibe.'],
    [/Tüm proje siteleri erişilebilir /, 'Hemû malperên projeyan gihîştî ne '],
    [/ site erişilebilir · ulaşılamayan: /, ' malper gihîştî ne · negihîştî: '],
    [/ yayınlandı · /, ' hat weşandin · '],
    [/^Veriler: /, 'Dane: '],
    [/^Geliştirici · /, 'Pêşdebir · '],
    [/(\d+) saat önce/g, '$1 saet berê'],
    [/(\d+) gün önce/g, '$1 roj berê'],
    [/(\d+) ay önce/g, '$1 meh berê'],
    [/(\d+) yıl önce/g, '$1 sal berê'],
    [/\baz önce\b/g, 'niha'],
    [/^Son güncelleme: /, 'Nûkirina dawî: '],
    [/ · (\d+) indirme/g, ' · daxistin: $1'],
    [/\(ön sürüm\)/g, '(guhertoya pêşîn)'],
    [/\(depoda\)/g, '(di depoyê de)'],
    [/ sürümü yayınlandı$/, ' — guherto hat weşandin'],
    [/ güncellendi$/, ' — hat nûkirin'],
    [/^Yükle · (.+)$/, 'Saz bike · $1'],
    [/^SHA256 (.+)… \(kopyala\)$/, 'SHA256 $1… (kopî bike)'],
    [/^SHA256 kopyalandı ✓$/, 'SHA256 hat kopîkirin ✓'],
    [/^Projeler şu an yüklenemedi\. Tüm projeler için (.+) adresine bakabilirsin\.$/, 'Projeyên niha nehatin barkirin. Hemû proje: $1.'],
    [/^Bağlantı:/, 'Girêdan:']
  ];
  KIND.ku = 'Sepan'; WEBK.ku = 'Web';
  TITLES.ku = 'Mustafa UYGUR | Nexweşxaneya Dewletê ya Artvînê';
  DICT.ur = {"Menü":"مینو","Ana menü":"مرکزی مینو","Ana sayfa":"ہوم","Hakkımda":"میرے بارے میں","Özgeçmiş":"سی وی","Hizmetler":"خدمات","Portfolyo":"پورٹ فولیو","İletişim":"رابطہ","Merhaba!":"ہیلو!","Ben":"میں ہوں","Projeleri gör":"پروجیکٹس دیکھیں","İletişime geç":"رابطہ کریں","WhatsApp'tan yaz":"WhatsApp پر پیغام بھیجیں","E-posta":"ای میل","Son güncellenen projeler":"حال ہی میں اپ ڈیٹ ہونے والے پروجیکٹس","Savaşta":"مقابلہ جاری","Çözüldü":"حل ہو گیا","Beni biraz daha yakından tanı":"مجھے تھوڑا اور قریب سے جانیں","Mustafa UYGUR profil fotoğrafı":"Mustafa UYGUR کی پروفائل تصویر","Fareni üzerine getir":"ماؤس اوپر لائیں","Artvin Devlet Hastanesi Temizlik Personeliyim":"میں آرٹوین سرکاری ہسپتال میں صفائی کا کارکن ہوں","Artvin Devlet Hastanesi'nde temizlik personeli olarak çalışıyorum.":"میں آرٹوین سرکاری ہسپتال میں صفائی کارکن کے طور پر کام کرتا ہوں۔","Mesai dışında kendi teknik projelerimi geliştiriyorum: web siteleri, sistem araçları ve uygulamalar. Bir fikri kullanılabilir bir araca dönüştürmeyi seviyorum.":"ڈیوٹی کے اوقات کے بعد میں اپنے تکنیکی پروجیکٹس بناتا ہوں: ویب سائٹس، سسٹم ٹولز اور ایپلیکیشنز۔ مجھے کسی خیال کو قابلِ استعمال ٹول میں بدلنا پسند ہے۔","Çalışma:":"کام:","Artvin Devlet Hastanesi":"آرٹوین سرکاری ہسپتال","Alanlar:":"شعبے:","Web, sistem, uygulama":"ویب، سسٹم، ایپس","Telefon:":"فون:","Bana ulaş":"مجھ سے رابطہ کریں","Herkese açık depo":"عوامی ریپوزٹریز","Öne çıkan proje":"نمایاں پروجیکٹس","Çalışma alanı":"کام کے شعبے","Yetenekler":"مہارتیں","Oranlar, GitHub'daki tüm projelerimde yazdığım kod miktarına göre otomatik hesaplanır. Hiç yazmadığım diller 0% görünür; kullandıkça payı artar ve sıralamada yukarı çıkar.":"فیصد کا حساب GitHub پر میرے تمام پروجیکٹس میں لکھے گئے کوڈ کی مقدار سے خود بخود ہوتا ہے۔ جن زبانوں میں میں نے کبھی کوڈ نہیں لکھا وہ 0% دکھائی دیتی ہیں؛ استعمال کے ساتھ ان کا حصہ بڑھتا ہے اور وہ فہرست میں اوپر آتی ہیں۔","Yetenekler yükleniyor…":"مہارتیں لوڈ ہو رہی ہیں…","İlgi alanları":"دلچسپیاں","Yazılım geliştirme":"سافٹ ویئر ڈویلپمنٹ","Oyun araçları":"گیم ٹولز","Sistem ve ağ":"سسٹم اور نیٹ ورک","Problem çözme":"مسائل کا حل","Çalışmalarım ve yaklaşımım":"میرا کام اور طریقۂ کار","Deneyim":"تجربہ","Temizlik Personeli":"صفائی کارکن","Artvin Devlet Hastanesi'nde temizlik personeli olarak görev yapıyorum.":"میں آرٹوین سرکاری ہسپتال میں صفائی کارکن کے طور پر خدمات انجام دے رہا ہوں۔","Bağımsız Geliştirici":"آزاد ڈویلپر","Kendi projeleri":"ذاتی پروجیکٹس","Fikirden yayına kadar tüm süreci tek başıma yürütüyorum: tasarım, geliştirme, test ve GitHub üzerinden yayın.":"خیال سے لے کر اشاعت تک پورا عمل میں خود سنبھالتا ہوں: ڈیزائن، ڈویلپمنٹ، ٹیسٹنگ اور GitHub پر اشاعت۔","Geliştirici":"ڈویلپر","Çalışma biçimi":"میرا طریقۂ کار","Önce çalışan hâli":"پہلے چلتا ہوا ورژن","Yaklaşım":"طریقہ","Küçük ve çalışan bir sürümü önce yayına alır, sonra geliştiririm.":"پہلے ایک چھوٹا مگر چلتا ہوا ورژن جاری کرتا ہوں، پھر اسے بہتر بناتا ہوں۔","Ücretsiz altyapı":"مفت انفراسٹرکچر","Barındırmayı mümkün olduğunca ücretsiz kaynaklarla, GitHub üzerinde çözerim.":"جہاں تک ممکن ہو، ہوسٹنگ GitHub پر مفت وسائل سے کرتا ہوں۔","Hata avcılığı":"بگز کا شکار","08Analiz'de çeviri dosyalarının asenkron yüklenmesinden doğan bir yarış durumunu bulup düzelttim.":"08Analiz میں ترجمہ فائلوں کی async لوڈنگ سے پیدا ہونے والی ریس کنڈیشن تلاش کر کے ٹھیک کی۔","Yapabildiklerim":"میں کیا کر سکتا ہوں","Web geliştirme":"ویب ڈویلپمنٹ","HTML, CSS ve JavaScript ile hızlı, duyarlı siteler ve yönetim panelleri. GitHub Pages'te yayına alırım.":"HTML، CSS اور JavaScript سے تیز اور ریسپانسیو ویب سائٹس اور ایڈمن پینلز۔ انہیں GitHub Pages پر شائع کرتا ہوں۔","Sistem araçları":"سسٹم ٹولز","Paket yakalama gibi düşük seviyeli işleri yapan istemciler ve yardımcı araçlar.":"پیکٹ کیپچر جیسے نچلی سطح کے کام کرنے والے کلائنٹس اور معاون ٹولز۔","Masaüstü uygulamaları":"ڈیسک ٹاپ ایپلیکیشنز","Windows kurulum paketiyle dağıtılan, günlük işi kolaylaştıran uygulamalar.":"Windows انسٹالر کے ساتھ تقسیم ہونے والی ایپلیکیشنز جو روزمرہ کام آسان بناتی ہیں۔","API ve veritabanı":"API اور ڈیٹابیس","Veri alan API'ler ve PostgreSQL ile güvenilir depolama.":"ڈیٹا وصول کرنے والی APIs اور PostgreSQL میں قابلِ اعتماد ذخیرہ۔","Hata ayıklama":"ڈی بگنگ","Zamanlama, asenkron yükleme ve yarış durumu gibi inatçı hataları kök nedenine kadar izlerim.":"ٹائمنگ، async لوڈنگ اور ریس کنڈیشن جیسے ضدی بگز کو ان کی اصل وجہ تک تلاش کرتا ہوں۔","JavaScript'ten TypeScript'e":"JavaScript سے TypeScript تک","Mevcut JavaScript projelerini adım adım TypeScript'e taşırım.":"موجودہ JavaScript پروجیکٹس کو قدم بہ قدم TypeScript پر منتقل کرتا ہوں۔","Çalışmalarım":"میرا کام","Proje filtresi":"پروجیکٹ فلٹر","Tümü":"تمام","Uygulama":"ایپ","İndirilebilir":"ڈاؤن لوڈ کے قابل","Proje ara…":"پروجیکٹ تلاش کریں…","Proje ara":"پروجیکٹ تلاش کریں","Projeler yükleniyor…":"پروجیکٹس لوڈ ہو رہے ہیں…","Son güncellemeler":"تازہ ترین اپ ڈیٹس","Bana ulaşın":"مجھ سے رابطہ کریں","Telefon":"فون","Doğrudan mesaj gönderebilirsin.":"آپ مجھے براہِ راست پیغام بھیج سکتے ہیں۔","Adınız":"آپ کا نام","Konu":"موضوع","Mesajınız":"آپ کا پیغام","Mesaj gönder":"پیغام بھیجیں","Başa dön":"اوپر واپس جائیں","Proje önizlemesi":"پروجیکٹ کا پیش منظر","Kapat":"بند کریں","Bağlantıyı kopyala":"لنک کاپی کریں","Depoyu aç":"ریپوزٹری کھولیں","Siteyi aç":"سائٹ کھولیں","Yükle":"انسٹال کریں","Sürümler":"ریلیزز","İndir":"ڈاؤن لوڈ","Depo":"ریپوزٹری","Yükleyiciler":"انسٹالرز","Diller":"زبانیں","Yeni":"نیا","GitHub profilinde ara":"GitHub پروفائل پر تلاش کریں","GitHub profilini aç":"GitHub پروفائل کھولیں","GitHub profili":"GitHub پروفائل","Açıklama henüz eklenmedi.":"ابھی کوئی تفصیل شامل نہیں کی گئی۔","Bu filtreye uyan proje yok.":"اس فلٹر کے مطابق کوئی پروجیکٹ نہیں۔","Bu proje için yayınlanmış bir site yok.":"اس پروجیکٹ کی کوئی سائٹ شائع نہیں ہوئی۔","Bilgisayar":"کمپیوٹر","Henüz yayınlanmış bir sürüm yok.":"ابھی تک کوئی ریلیز شائع نہیں ہوئی۔","Sürüm yayınlanmış ama indirilebilir dosya eklenmemiş.":"ریلیز موجود ہے مگر ڈاؤن لوڈ کے لیے کوئی فائل منسلک نہیں۔","Kurulum notu":"انسٹالیشن نوٹ","Telefona QR":"فون کے لیے QR","Sitenin diğer sayfaları":"سائٹ کے دیگر صفحات","Son 12 hafta":"پچھلے 12 ہفتے","Dil bilgisi yok.":"زبانوں کی معلومات دستیاب نہیں۔","Kopyalandı ✓":"کاپی ہو گیا ✓","Gönderiliyor…":"بھیجا جا رہا ہے…","Mesajın gönderildi, teşekkürler!":"آپ کا پیغام بھیج دیا گیا، شکریہ!","Yetenekler şu an yüklenemedi.":"مہارتیں فی الحال لوڈ نہیں ہو سکیں۔","Henüz listelenecek bir dil bulunamadı.":"ابھی دکھانے کے لیے کوئی زبان نہیں ملی۔","Ad, e-posta ve mesaj alanlarını doldur.":"نام، ای میل اور پیغام کے خانے پُر کریں۔","Paket":"پیکج","Windows 'bilinmeyen yayıncı' uyarısı verirse: Ek bilgi → Yine de çalıştır.":"اگر Windows «نامعلوم ناشر» کی وارننگ دکھائے: مزید معلومات ← پھر بھی چلائیں۔","Mac açmazsa: dosyaya sağ tıkla → Aç.":"اگر Mac فائل نہ کھولے: فائل پر رائٹ کلک کریں ← کھولیں۔","AppImage için önce şunu çalıştır: chmod +x dosyaadi.AppImage":"AppImage کے لیے پہلے یہ چلائیں: chmod +x filename.AppImage","Android, bilinmeyen kaynaklardan kuruluma izin ister; ayarlardan açman gerekir.":"Android نامعلوم ذرائع سے انسٹال کی اجازت مانگتا ہے؛ اسے سیٹنگز میں آن کریں۔","Arşivi (.rar/.zip) bir klasöre çıkarıp içindeki programı çalıştır.":"آرکائیو (.rar/.zip) کو کسی فولڈر میں نکالیں اور اندر موجود پروگرام چلائیں۔","Site erişilebilir":"سائٹ دستیاب ہے","Siteye ulaşılamıyor":"سائٹ تک رسائی نہیں ہو رہی","Form servisine ulaşılamadı; e-posta uygulaman açılıyor.":"فارم سروس تک رسائی نہیں ہو سکی؛ آپ کی ای میل ایپ کھل رہی ہے۔","Verileri yenile":"ڈیٹا تازہ کریں","Sürümü olan proje":"ریلیز والے پروجیکٹس","Toplam indirme":"کل ڈاؤن لوڈز","Kişi kartını indir":"رابطہ کارڈ محفوظ کریں","Numarayı göster":"نمبر دکھائیں","E-postayı göster":"ای میل دکھائیں","Gizlilik":"رازداری","Sürüm geçmişi":"ریلیز کی تاریخ","En çok indirilen":"سب سے زیادہ ڈاؤن لوڈ شدہ","Gizlilik ve veri kullanımı":"رازداری اور ڈیٹا کا استعمال","Bu site çerez kullanmaz ve ziyaretçiyi izlemez. Tarayıcında yalnızca dil tercihin ve proje bilgilerinin geçici bir kopyası saklanır.":"یہ سائٹ کوکیز استعمال نہیں کرتی اور وزیٹرز کو ٹریک نہیں کرتی۔ آپ کے براؤزر میں صرف زبان کی ترجیح اور پروجیکٹ کی معلومات کی عارضی کاپی محفوظ ہوتی ہے۔","İletişim formunu doldurursan adın, e-postan ve mesajın FormSubmit servisi üzerinden bana e-posta olarak iletilir; yalnızca sana yanıt vermek için kullanılır.":"اگر آپ رابطہ فارم بھرتے ہیں تو آپ کا نام، ای میل اور پیغام FormSubmit سروس کے ذریعے مجھے ای میل کیا جاتا ہے اور صرف آپ کو جواب دینے کے لیے استعمال ہوتا ہے۔","Proje bilgileri GitHub'dan alınır; bu sırada IP adresin GitHub tarafından görülür. \"Telefona QR\" düğmesindeki QR kodu tarayıcında yerel olarak oluşturulur; bağlantı üçüncü taraf bir QR servisiyle paylaşılmaz. Proje önizlemeleri ilgili proje sitelerini yükler.":"پروجیکٹ کی معلومات GitHub سے لی جاتی ہیں، اس لیے GitHub آپ کا IP ایڈریس دیکھ سکتا ہے۔ \"فون کے لیے QR\" بٹن کا QR کوڈ آپ کے براؤزر میں مقامی طور پر بنایا جاتا ہے؛ لنک کسی تیسرے فریق QR سروس کے ساتھ شیئر نہیں کیا جاتا۔ پروجیکٹ کے پیش منظر متعلقہ سائٹس لوڈ کرتے ہیں۔","Ziyaret sayacı etkinleştirilirse GoatCounter kullanılır; bu servis çerez kullanmaz ve kişisel veri toplamaz.":"اگر وزٹ کاؤنٹر فعال کیا جائے تو GoatCounter استعمال ہوگا؛ یہ کوکیز استعمال نہیں کرتا اور ذاتی ڈیٹا جمع نہیں کرتا۔","Verilerinin silinmesini istersen iletişim bölümünden bana yaz.":"اگر آپ اپنا ڈیٹا حذف کروانا چاہیں تو رابطہ سیکشن سے مجھے لکھیں۔","Sorun bildir":"مسئلہ رپورٹ کریں","Uygulamayı yükle":"ایپ انسٹال کریں","Siteler kontrol ediliyor…":"سائٹس چیک ہو رہی ہیں…","Ara":"تلاش","Hızlı arama":"فوری تلاش","Proje veya bölüm ara…":"پروجیکٹ یا سیکشن تلاش کریں…","↑ ↓ ile seç · Enter ile aç · Esc ile kapat":"↑ ↓ سے منتخب کریں · Enter سے کھولیں · Esc سے بند کریں","Sonuç yok":"کوئی نتیجہ نہیں","İndirme geçmişi":"ڈاؤن لوڈ کی تاریخ","Language":"زبان","Site":"سائٹ","Web":"ویب"};
  DICT.he = {"Menü":"תפריט","Ana menü":"תפריט ראשי","Ana sayfa":"דף הבית","Hakkımda":"אודותיי","Özgeçmiş":"קורות חיים","Hizmetler":"שירותים","Portfolyo":"תיק עבודות","İletişim":"יצירת קשר","Merhaba!":"שלום!","Ben":"אני","Projeleri gör":"צפייה בפרויקטים","İletişime geç":"דברו איתי","WhatsApp'tan yaz":"הודעה ב-WhatsApp","E-posta":"דוא״ל","Son güncellenen projeler":"פרויקטים שעודכנו לאחרונה","Savaşta":"בקרב","Çözüldü":"נפתר","Beni biraz daha yakından tanı":"קצת יותר עליי","Mustafa UYGUR profil fotoğrafı":"תמונת הפרופיל של Mustafa UYGUR","Fareni üzerine getir":"העבירו את העכבר מעל התמונה","Artvin Devlet Hastanesi Temizlik Personeliyim":"אני עובד ניקיון בבית החולים הממשלתי בארטווין","Artvin Devlet Hastanesi'nde temizlik personeli olarak çalışıyorum.":"אני עובד בניקיון בבית החולים הממשלתי בארטווין.","Mesai dışında kendi teknik projelerimi geliştiriyorum: web siteleri, sistem araçları ve uygulamalar. Bir fikri kullanılabilir bir araca dönüştürmeyi seviyorum.":"מחוץ לשעות העבודה אני בונה פרויקטים טכניים משלי: אתרים, כלי מערכת ויישומים. אני אוהב להפוך רעיון לכלי שאנשים באמת יכולים להשתמש בו.","Çalışma:":"עבודה:","Artvin Devlet Hastanesi":"בית החולים הממשלתי בארטווין","Alanlar:":"תחומים:","Web, sistem, uygulama":"ווב, מערכות, יישומים","Telefon:":"טלפון:","Bana ulaş":"צרו איתי קשר","Herkese açık depo":"מאגרים ציבוריים","Öne çıkan proje":"פרויקטים נבחרים","Çalışma alanı":"תחומי עבודה","Yetenekler":"מיומנויות","Oranlar, GitHub'daki tüm projelerimde yazdığım kod miktarına göre otomatik hesaplanır. Hiç yazmadığım diller 0% görünür; kullandıkça payı artar ve sıralamada yukarı çıkar.":"האחוזים מחושבים אוטומטית לפי כמות הקוד שכתבתי בכל הפרויקטים שלי ב-GitHub. שפות שמעולם לא כתבתי בהן מוצגות כ-0%; ככל שאשתמש בהן, חלקן יגדל והן יעלו ברשימה.","Yetenekler yükleniyor…":"טוען מיומנויות…","İlgi alanları":"תחומי עניין","Yazılım geliştirme":"פיתוח תוכנה","Oyun araçları":"כלים למשחקים","Sistem ve ağ":"מערכות ורשתות","Problem çözme":"פתרון בעיות","Çalışmalarım ve yaklaşımım":"העבודה שלי והגישה שלי","Deneyim":"ניסיון","Temizlik Personeli":"עובד ניקיון","Artvin Devlet Hastanesi'nde temizlik personeli olarak görev yapıyorum.":"אני משמש כעובד ניקיון בבית החולים הממשלתי בארטווין.","Bağımsız Geliştirici":"מפתח עצמאי","Kendi projeleri":"פרויקטים אישיים","Fikirden yayına kadar tüm süreci tek başıma yürütüyorum: tasarım, geliştirme, test ve GitHub üzerinden yayın.":"אני מוביל לבד את כל התהליך, מהרעיון ועד ההשקה: עיצוב, פיתוח, בדיקות ופרסום ב-GitHub.","Geliştirici":"מפתח","Çalışma biçimi":"איך אני עובד","Önce çalışan hâli":"קודם גרסה שעובדת","Yaklaşım":"גישה","Küçük ve çalışan bir sürümü önce yayına alır, sonra geliştiririm.":"קודם מפרסם גרסה קטנה שעובדת, ואחר כך משפר אותה.","Ücretsiz altyapı":"תשתית חינמית","Barındırmayı mümkün olduğunca ücretsiz kaynaklarla, GitHub üzerinde çözerim.":"אני מארח ככל האפשר על משאבים חינמיים, ב-GitHub.","Hata avcılığı":"ציד באגים","08Analiz'de çeviri dosyalarının asenkron yüklenmesinden doğan bir yarış durumunu bulup düzelttim.":"ב-08Analiz מצאתי ותיקנתי מצב מרוץ (race condition) שנגרם מטעינה אסינכרונית של קובצי תרגום.","Yapabildiklerim":"מה אני יודע לעשות","Web geliştirme":"פיתוח אתרים","HTML, CSS ve JavaScript ile hızlı, duyarlı siteler ve yönetim panelleri. GitHub Pages'te yayına alırım.":"אתרים ופאנלי ניהול מהירים ורספונסיביים ב-HTML, CSS ו-JavaScript. אני מפרסם אותם ב-GitHub Pages.","Sistem araçları":"כלי מערכת","Paket yakalama gibi düşük seviyeli işleri yapan istemciler ve yardımcı araçlar.":"תוכנות לקוח וכלי עזר לעבודה ברמה נמוכה, כמו לכידת חבילות.","Masaüstü uygulamaları":"יישומי שולחן עבודה","Windows kurulum paketiyle dağıtılan, günlük işi kolaylaştıran uygulamalar.":"יישומים שמופצים כחבילת התקנה ל-Windows ומקלים על העבודה היומיומית.","API ve veritabanı":"API ומסדי נתונים","Veri alan API'ler ve PostgreSQL ile güvenilir depolama.":"ממשקי API לקליטת נתונים ואחסון אמין ב-PostgreSQL.","Hata ayıklama":"ניפוי שגיאות","Zamanlama, asenkron yükleme ve yarış durumu gibi inatçı hataları kök nedenine kadar izlerim.":"אני עוקב אחר באגים עקשניים, כמו תזמון, טעינה אסינכרונית ומצבי מרוץ, עד לשורש הבעיה.","JavaScript'ten TypeScript'e":"מ-JavaScript ל-TypeScript","Mevcut JavaScript projelerini adım adım TypeScript'e taşırım.":"אני מעביר פרויקטי JavaScript קיימים ל-TypeScript צעד אחר צעד.","Çalışmalarım":"העבודות שלי","Proje filtresi":"סינון פרויקטים","Tümü":"הכול","Uygulama":"יישום","İndirilebilir":"להורדה","Proje ara…":"חיפוש פרויקטים…","Proje ara":"חיפוש פרויקטים","Projeler yükleniyor…":"טוען פרויקטים…","Son güncellemeler":"עדכונים אחרונים","Bana ulaşın":"צרו איתי קשר","Telefon":"טלפון","Doğrudan mesaj gönderebilirsin.":"אפשר לשלוח לי הודעה ישירות.","Adınız":"השם שלכם","Konu":"נושא","Mesajınız":"ההודעה שלכם","Mesaj gönder":"שליחת הודעה","Başa dön":"חזרה למעלה","Proje önizlemesi":"תצוגה מקדימה של הפרויקט","Kapat":"סגירה","Bağlantıyı kopyala":"העתקת קישור","Depoyu aç":"פתיחת המאגר","Siteyi aç":"פתיחת האתר","Yükle":"התקנה","Sürümler":"גרסאות","İndir":"הורדה","Depo":"מאגר","Yükleyiciler":"קובצי התקנה","Diller":"שפות","Yeni":"חדש","GitHub profilinde ara":"חיפוש בפרופיל GitHub","GitHub profilini aç":"פתיחת פרופיל GitHub","GitHub profili":"פרופיל GitHub","Açıklama henüz eklenmedi.":"עדיין לא נוסף תיאור.","Bu filtreye uyan proje yok.":"אין פרויקטים שמתאימים לסינון.","Bu proje için yayınlanmış bir site yok.":"לפרויקט הזה לא פורסם אתר.","Bilgisayar":"מחשב","Henüz yayınlanmış bir sürüm yok.":"עדיין לא פורסמה גרסה.","Sürüm yayınlanmış ama indirilebilir dosya eklenmemiş.":"פורסמה גרסה, אך לא צורף קובץ להורדה.","Kurulum notu":"הערת התקנה","Telefona QR":"QR לטלפון","Sitenin diğer sayfaları":"דפים נוספים באתר","Son 12 hafta":"12 השבועות האחרונים","Dil bilgisi yok.":"אין מידע על שפות.","Kopyalandı ✓":"הועתק ✓","Gönderiliyor…":"שולח…","Mesajın gönderildi, teşekkürler!":"ההודעה נשלחה, תודה!","Yetenekler şu an yüklenemedi.":"לא ניתן לטעון את המיומנויות כרגע.","Henüz listelenecek bir dil bulunamadı.":"עדיין לא נמצאו שפות להצגה.","Ad, e-posta ve mesaj alanlarını doldur.":"יש למלא שם, דוא״ל והודעה.","Paket":"חבילה","Windows 'bilinmeyen yayıncı' uyarısı verirse: Ek bilgi → Yine de çalıştır.":"אם Windows מציג אזהרת «מפרסם לא ידוע»: מידע נוסף ← הפעל בכל זאת.","Mac açmazsa: dosyaya sağ tıkla → Aç.":"אם ה-Mac לא פותח את הקובץ: לחיצה ימנית על הקובץ ← פתח.","AppImage için önce şunu çalıştır: chmod +x dosyaadi.AppImage":"עבור AppImage הריצו קודם: chmod +x filename.AppImage","Android, bilinmeyen kaynaklardan kuruluma izin ister; ayarlardan açman gerekir.":"Android מבקש הרשאה להתקנה ממקורות לא ידועים; יש להפעיל אותה בהגדרות.","Arşivi (.rar/.zip) bir klasöre çıkarıp içindeki programı çalıştır.":"חלצו את הארכיון (.rar/.zip) לתיקייה והפעילו את התוכנה שבתוכו.","Site erişilebilir":"האתר זמין","Siteye ulaşılamıyor":"האתר לא זמין","Form servisine ulaşılamadı; e-posta uygulaman açılıyor.":"לא ניתן להגיע לשירות הטפסים; פותח את אפליקציית הדוא״ל.","Verileri yenile":"רענון נתונים","Sürümü olan proje":"פרויקטים עם גרסאות","Toplam indirme":"סך ההורדות","Kişi kartını indir":"שמירת כרטיס איש קשר","Numarayı göster":"הצגת מספר","E-postayı göster":"הצגת דוא״ל","Gizlilik":"פרטיות","Sürüm geçmişi":"היסטוריית גרסאות","En çok indirilen":"ההורדות הרבות ביותר","Gizlilik ve veri kullanımı":"פרטיות ושימוש בנתונים","Bu site çerez kullanmaz ve ziyaretçiyi izlemez. Tarayıcında yalnızca dil tercihin ve proje bilgilerinin geçici bir kopyası saklanır.":"האתר אינו משתמש בעוגיות ואינו עוקב אחר מבקרים. בדפדפן שלכם נשמרים רק בחירת השפה ועותק זמני של פרטי הפרויקטים.","İletişim formunu doldurursan adın, e-postan ve mesajın FormSubmit servisi üzerinden bana e-posta olarak iletilir; yalnızca sana yanıt vermek için kullanılır.":"אם תמלאו את טופס יצירת הקשר, השם, הדוא״ל וההודעה יישלחו אליי בדוא״ל דרך שירות FormSubmit, וישמשו רק כדי להשיב לכם.","Proje bilgileri GitHub'dan alınır; bu sırada IP adresin GitHub tarafından görülür. \"Telefona QR\" düğmesindeki QR kodu tarayıcında yerel olarak oluşturulur; bağlantı üçüncü taraf bir QR servisiyle paylaşılmaz. Proje önizlemeleri ilgili proje sitelerini yükler.":"פרטי הפרויקטים נמשכים מ-GitHub, ולכן GitHub יכול לראות את כתובת ה-IP שלכם. קוד ה-QR של כפתור \"QR לטלפון\" נוצר באופן מקומי בדפדפן שלכם; הקישור אינו משותף עם שירות QR של צד שלישי. התצוגות המקדימות טוענות את אתרי הפרויקטים הרלוונטיים.","Ziyaret sayacı etkinleştirilirse GoatCounter kullanılır; bu servis çerez kullanmaz ve kişisel veri toplamaz.":"אם מונה הביקורים יופעל, ייעשה שימוש ב-GoatCounter; הוא אינו משתמש בעוגיות ואינו אוסף מידע אישי.","Verilerinin silinmesini istersen iletişim bölümünden bana yaz.":"אם תרצו שהמידע שלכם יימחק, כתבו לי דרך אזור יצירת הקשר.","Sorun bildir":"דיווח על תקלה","Uygulamayı yükle":"התקנת האפליקציה","Siteler kontrol ediliyor…":"בודק אתרים…","Ara":"חיפוש","Hızlı arama":"חיפוש מהיר","Proje veya bölüm ara…":"חיפוש פרויקטים או אזורים בדף…","↑ ↓ ile seç · Enter ile aç · Esc ile kapat":"↑ ↓ לבחירה · Enter לפתיחה · Esc לסגירה","Sonuç yok":"אין תוצאות","İndirme geçmişi":"היסטוריית הורדות","Language":"שפה","Site":"אתר","Web":"ווב"};
  RXS.ur = [
    [/^Son 30 günde \+(\d+) indirme · toplam (\d+)$/, 'پچھلے 30 دن میں +$1 ڈاؤن لوڈز · کل $2'],
    [/^Toplam (\d+) indirme · grafik birkaç günlük veri biriktikçe oluşacak\.$/, 'کل $1 ڈاؤن لوڈز · چند دن کا ڈیٹا جمع ہونے پر گراف نظر آئے گا۔'],
    [/Tüm proje siteleri erişilebilir /, 'تمام پروجیکٹ سائٹس دستیاب ہیں '],
    [/ site erişilebilir · ulaşılamayan: /, ' سائٹس دستیاب · غیر دستیاب: '],
    [/ yayınlandı · /, ' جاری ہوا · '],
    [/^Veriler: /, 'ڈیٹا: '],
    [/^Geliştirici · /, 'ڈویلپر · '],
    [/(\d+) saat önce/g, function (m, n) { return n === '1' ? '1 گھنٹہ پہلے' : n + ' گھنٹے پہلے'; }],
    [/(\d+) gün önce/g, '$1 دن پہلے'],
    [/(\d+) ay önce/g, '$1 ماہ پہلے'],
    [/(\d+) yıl önce/g, '$1 سال پہلے'],
    [/\baz önce\b/g, 'ابھی ابھی'],
    [/^Son güncelleme: /, 'آخری اپ ڈیٹ: '],
    [/ · (\d+) indirme/g, ' · $1 ڈاؤن لوڈز'],
    [/\(ön sürüm\)/g, '(آزمائشی ورژن)'],
    [/\(depoda\)/g, '(ریپوزٹری میں)'],
    [/ sürümü yayınlandı$/, ' — ریلیز جاری'],
    [/ güncellendi$/, ' — اپ ڈیٹ ہوا'],
    [/^Yükle · (.+)$/, 'انسٹال کریں · $1'],
    [/^SHA256 (.+)… \(kopyala\)$/, 'SHA256 $1… (کاپی)'],
    [/^SHA256 kopyalandı ✓$/, 'SHA256 کاپی ہو گیا ✓'],
    [/^Projeler şu an yüklenemedi\. Tüm projeler için (.+) adresine bakabilirsin\.$/, 'پروجیکٹس فی الحال لوڈ نہیں ہو سکے۔ تمام پروجیکٹس $1 پر دیکھیں۔'],
    [/^Bağlantı:/, 'لنک:']
  ];
  // İbranicede 1 ve 2 için ayrı biçim kullanılır
  function heAgo(one, two, many) { return function (m, n) { return n === '1' ? one : n === '2' ? two : 'לפני ' + n + ' ' + many; }; }
  RXS.he = [
    [/^Son 30 günde \+(\d+) indirme · toplam (\d+)$/, 'ב-30 הימים האחרונים: +$1 הורדות · סך הכול $2'],
    [/^Toplam (\d+) indirme · grafik birkaç günlük veri biriktikçe oluşacak\.$/, 'סך הכול $1 הורדות · הגרף יופיע כשיצטברו נתונים של כמה ימים.'],
    [/Tüm proje siteleri erişilebilir /, 'כל אתרי הפרויקטים זמינים '],
    [/ site erişilebilir · ulaşılamayan: /, ' אתרים זמינים · לא זמינים: '],
    [/ yayınlandı · /, ' יצאה · '],
    [/^Veriler: /, 'נתונים: '],
    [/^Geliştirici · /, 'מפתח · '],
    [/(\d+) saat önce/g, heAgo('לפני שעה', 'לפני שעתיים', 'שעות')],
    [/(\d+) gün önce/g, heAgo('לפני יום', 'לפני יומיים', 'ימים')],
    [/(\d+) ay önce/g, heAgo('לפני חודש', 'לפני חודשיים', 'חודשים')],
    [/(\d+) yıl önce/g, heAgo('לפני שנה', 'לפני שנתיים', 'שנים')],
    [/\baz önce\b/g, 'ממש עכשיו'],
    [/^Son güncelleme: /, 'עדכון אחרון: '],
    [/ · (\d+) indirme/g, function (m, n) { return ' · ' + (n === '1' ? 'הורדה אחת' : n + ' הורדות'); }],
    [/\(ön sürüm\)/g, '(גרסה מקדימה)'],
    [/\(depoda\)/g, '(במאגר)'],
    [/ sürümü yayınlandı$/, ' — פורסמה גרסה'],
    [/ güncellendi$/, ' — עודכן'],
    [/^Yükle · (.+)$/, 'התקנה · $1'],
    [/^SHA256 (.+)… \(kopyala\)$/, 'SHA256 $1… (העתקה)'],
    [/^SHA256 kopyalandı ✓$/, 'SHA256 הועתק ✓'],
    [/^Projeler şu an yüklenemedi\. Tüm projeler için (.+) adresine bakabilirsin\.$/, 'לא ניתן לטעון את הפרויקטים כרגע. כל הפרויקטים נמצאים ב-$1.'],
    [/^Bağlantı:/, 'קישור:']
  ];
  KIND.ur = 'ایپ'; KIND.he = 'יישום'; WEBK.ur = 'ویب'; WEBK.he = 'ווב';
  TITLES.ur = 'Mustafa UYGUR | آرٹوین سرکاری ہسپتال'; TITLES.he = 'Mustafa UYGUR | בית החולים הממשלתי בארטווין';
  // Sonradan eklenen kısa metinler (tüm diller)
  var LATE = {
    'Sayfa': { en: 'Page', ru: 'Страница', az: 'Səhifə', ar: 'صفحة', fa: 'صفحه', kk: 'Бет', uz: 'Sahifa', ku: 'Rûpel', ur: 'صفحہ', he: 'דף' },
    'Kopyala:': { en: 'Copy:', ru: 'Скопируйте:', az: 'Kopyala:', ar: 'انسخ:', fa: 'کپی کنید:', kk: 'Көшіріңіз:', uz: 'Nusxa oling:', ku: 'Kopî bike:', ur: 'کاپی کریں:', he: 'העתקה:' },
    'QR kod': { en: 'QR code', ru: 'QR-код', az: 'QR kod', ar: 'رمز QR', fa: 'کد QR', kk: 'QR коды', uz: 'QR kod', ku: 'Koda QR', ur: 'QR کوڈ', he: 'קוד QR' },
    'çıkarım': { en: 'inference', ru: 'вывод', az: 'nəticə', ar: 'استدلال', fa: 'استنتاج', kk: 'қорытынды', uz: 'xulosa', ku: 'encam', ur: 'استنتاج', he: 'היסק' },
    'E-posta adresi henüz eklenmedi. Şimdilik GitHub üzerinden ulaşabilirsin.': { en: 'No email address yet. For now, you can reach me on GitHub.', ru: 'Адрес эл. почты пока не добавлен. Пока можно связаться через GitHub.', az: 'E-poçt ünvanı hələ əlavə edilməyib. Hələlik GitHub vasitəsilə əlaqə saxlaya bilərsən.', ar: 'لم يُضَف عنوان بريد إلكتروني بعد. يمكنك التواصل معي عبر GitHub حالياً.', fa: 'هنوز نشانی ایمیلی اضافه نشده است. فعلاً می‌توانید از طریق GitHub با من در تماس باشید.', kk: 'Электрондық пошта әлі қосылмаған. Әзірге GitHub арқылы хабарласуға болады.', uz: 'E-pochta manzili hali qo‘shilmagan. Hozircha GitHub orqali bog‘lanishingiz mumkin.', ku: 'Navnîşana e-nameyê hêj nehatiye zêdekirin. Niha tu dikarî bi rêya GitHubê bigihîjî min.', ur: 'ابھی ای میل پتہ شامل نہیں کیا گیا۔ فی الحال آپ GitHub کے ذریعے رابطہ کر سکتے ہیں۔', he: 'כתובת דוא״ל עדיין לא נוספה. בינתיים אפשר ליצור קשר דרך GitHub.' }
  };
  // Yeni filtre, sürüm özeti ve paylaşım metinleri (Türkçe kaynak metin).
  LATE['QR kodu oluşturulamadı'] = { en: 'QR code could not be created', ru: 'Не удалось создать QR-код', az: 'QR kodu yaradıla bilmədi', kk: 'QR кодын жасай алмады', uz: 'QR kod yaratib bo‘lmadi', fa: 'ایجاد کد QR انجام نشد', ar: 'تعذر إنشاء رمز QR', he: 'לא ניתן ליצור קוד QR', ur: 'کیو آر کوڈ نہیں بنایا جا سکا', ku: 'Koda QR çênedibe' };
  LATE['QR kod yükleniyor…'] = { en: 'Loading QR code…', ru: 'Загрузка QR-кода…', az: 'QR kodu yüklənir…', kk: 'QR код жүктелуде…', uz: 'QR kod yuklanmoqda…', fa: 'در حال بارگذاری کد QR…', ar: 'جارٍ تحميل رمز الاستجابة السريعة…', he: 'טוען קוד QR…', ur: 'کیو آر کوڈ لوڈ ہو رہا ہے…', ku: 'Koda QR tê barkirin…' };
  LATE['Tekrar dene'] = { en: 'Try again', ru: 'Повторить', az: 'Yenidən cəhd et', kk: 'Қайта көру', uz: 'Qayta urinish', fa: 'تلاش دوباره', ar: 'حاول مرة أخرى', he: 'נסו שוב', ur: 'دوبارہ کوشش کریں', ku: 'care din biceribîne' };
  LATE['QR indir'] = { en: 'Download QR code', ru: 'Скачать QR-код', az: 'QR kodu yüklə', kk: 'QR кодын жүктеу', uz: 'QR kodni yuklab olish', fa: 'دانلود کد QR', ar: 'تنزيل رمز QR', he: 'הורד קוד QR', ur: 'کیو آر کوڈ ڈاؤن لوڈ کریں', ku: 'Koda QR daxîne' };
  var UX = {
    "Kod dili": { en: "Code language", ru: "Язык кода", az: "Kod dili", kk: "Код тілі", uz: "Kod tili", ku: "Zimanê kodê", ar: "لغة البرمجة", fa: "زبان برنامه‌نویسی", ur: "کوڈ کی زبان", he: "שפת קוד" },
    "Tüm kod dilleri": { en: "All code languages", ru: "Все языки кода", az: "Bütün kod dilləri", kk: "Барлық код тілдері", uz: "Barcha kod tillari", ku: "Hemî zimanên kodê", ar: "جميع لغات البرمجة", fa: "همه زبان‌های برنامه‌نویسی", ur: "تمام کوڈ کی زبانیں", he: "כל שפות הקוד" },
    "Sürüm durumu": { en: "Release status", ru: "Состояние релиза", az: "Buraxılış vəziyyəti", kk: "Релиз статусы", uz: "Reliz holati", ku: "Rewşa weşanê", ar: "حالة الإصدار", fa: "وضعیت انتشار", ur: "ریلیز کی حالت", he: "מצב גרסה" },
    "Tüm sürümler": { en: "All releases", ru: "Все релизы", az: "Bütün buraxılışlar", kk: "Барлық релиздер", uz: "Barcha relizlar", ku: "Hemî weşanê", ar: "جميع الإصدارات", fa: "همه انتشارها", ur: "تمام ریلیز", he: "כל הגרסאות" },
    "Sürümü var": { en: "Has a release", ru: "Есть релиз", az: "Buraxılışı var", kk: "Релизі бар", uz: "Relizi bor", ku: "Weşanê wê heye", ar: "له إصدار", fa: "انتشار دارد", ur: "ریلیز موجود ہے", he: "יש גרסה" },
    "Ön sürüm": { en: "Pre-release", ru: "Предварительный релиз", az: "Ön buraxılış", kk: "Алдын ала релиз", uz: "Oldindan reliz", ku: "Weşana pêşîn", ar: "إصدار تجريبي", fa: "نسخه پیش‌انتشار", ur: "پری ریلیز", he: "גרסה מוקדמת" },
    "Sürümü yok": { en: "No release", ru: "Релиза нет", az: "Buraxılışı yoxdur", kk: "Релизі жоқ", uz: "Relizi yo‘q", ku: "Weşanê wê tune", ar: "لا يوجد إصدار", fa: "انتشار ندارد", ur: "ریلیز نہیں ہے", he: "אין גרסה" },
    "Filtreleri temizle": { en: "Clear filters", ru: "Сбросить фильтры", az: "Filtrləri təmizlə", kk: "Фильтрлерді тазалау", uz: "Filtrlarni tozalash", ku: "Parzûnan bide paqijkirin", ar: "مسح عوامل التصفية", fa: "پاک کردن فیلترها", ur: "فلٹر صاف کریں", he: "ניקוי מסננים" },
    "Sonuç:": { en: "Results:", ru: "Результаты:", az: "Nəticə:", kk: "Нәтиже:", uz: "Natija:", ku: "Encam:", ar: "النتائج:", fa: "نتایج:", ur: "نتائج:", he: "תוצאות:" },
    "Sürüm notları": { en: "Release notes", ru: "Примечания к релизу", az: "Buraxılış qeydləri", kk: "Релиз ескертулері", uz: "Reliz eslatmalari", ku: "Notên weşanê", ar: "ملاحظات الإصدار", fa: "یادداشت‌های انتشار", ur: "ریلیز کے نوٹس", he: "הערות גרסה" },
    "Paylaş": { en: "Share", ru: "Поделиться", az: "Paylaş", kk: "Бөлісу", uz: "Ulashish", ku: "Parvekê", ar: "مشاركة", fa: "اشتراک‌گذاری", ur: "شیئر کریں", he: "שיתוף" }
  };
  Object.keys(UX).forEach(function (k) { Object.keys(UX[k]).forEach(function (l) { if (DICT[l]) DICT[l][k] = UX[k][l]; }); });
  Object.keys(LATE).forEach(function (k) { Object.keys(LATE[k]).forEach(function (l) { DICT[l][k] = LATE[k][l]; }); });
  // "ProjeAdı ekran görüntüsü" ve "ProjeAdı site önizlemesi" kalıpları
  var SHOT = { en: ' screenshot', ru: ' — снимок экрана', az: ' ekran görüntüsü', ar: ' — لقطة شاشة', fa: ' — تصویر صفحه', kk: ' — экран суреті', uz: ' — ekran tasviri', ku: ' — wêneya ekranê', ur: ' — اسکرین شاٹ', he: ' — צילום מסך' };
  var PREV = { en: ' site preview', ru: ' — предпросмотр сайта', az: ' saytının önizləməsi', ar: ' — معاينة الموقع', fa: ' — پیش‌نمایش سایت', kk: ' — сайтты алдын ала қарау', uz: ' — sayt ko‘rinishi', ku: ' — pêşdîtina malperê', ur: ' — سائٹ کا پیش منظر', he: ' — תצוגה מקדימה של האתר' };
  Object.keys(SHOT).forEach(function (l) { RXS[l].push([/ ekran görüntüsü$/, SHOT[l]], [/ site önizlemesi$/, PREV[l]]); });
  function tx(k) {
    var d = DICT[LANG] || {};
    if (d[k] !== undefined) return d[k];
    var o = k;
    (RXS[LANG] || []).forEach(function (r) { o = o.replace(r[0], r[1]); });
    if (KIND[LANG] && /^(Uygulama|Web)( · |$)/.test(o)) o = o.replace(/\bUygulama\b/g, KIND[LANG]).replace(/\bWeb\b/g, WEBK[LANG] || 'Web');
    return o;
  }
  function trNode(n) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(n.nodeValue);
    if (!m || !m[2]) return;
    var k = m[2].replace(/\s+/g, ' '), v = tx(k);
    if (v !== k) n.nodeValue = m[1] + v + m[3];
  }
  function trTree(root) {
    if (root.nodeType === 3) { trNode(root); return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(root.nodeName)) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) { if (!/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) list.push(n); }
    list.forEach(trNode);
    [root].concat(Array.prototype.slice.call(root.querySelectorAll('[placeholder],[aria-label],[title],[alt]'))).forEach(function (e) {
      ATTRS.forEach(function (a) { trAttr(e, a); });
    });
  }
  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  function trAttr(e, a) {
    var v = e.getAttribute(a);
    if (!v) return;
    var k = v.replace(/\s+/g, ' ').trim(), t = tx(k);
    if (t !== k) e.setAttribute(a, t);
  }
  if (LANG !== 'tr') {
    document.documentElement.lang = LANG;
    document.title = TITLES[LANG] || document.title;
    trTree(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') trNode(m.target);
        else if (m.type === 'attributes') trAttr(m.target, m.attributeName);
        else m.addedNodes.forEach(trTree);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  var langSel = document.getElementById('langSel');
  langSel.value = LANG;
  var feedLink = document.querySelector('link[rel="alternate"][type="application/atom+xml"][hreflang="' + LANG + '"]');
  if (feedLink) {
    feedLink.href = rssFile;
    feedLink.title = 'Mustafa UYGUR | ' + (FEED_TITLES[LANG] || FEED_TITLES.tr);
    feedLink.setAttribute('hreflang', LANG);
  }
  langSel.addEventListener('change', function () {
    try { localStorage.setItem('lang', langSel.value); } catch (e) {}
    location.reload();
  });
})();
