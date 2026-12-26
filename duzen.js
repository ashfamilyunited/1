/* Siteyi düzenle: ana sayfadaki kutuların yeri, boyutu, adı ve rengi.
   Üst yarısı herkese kayıtlı düzeni gösterir, alt yarısı yalnız kurucuya açılan düzenleme ekranıdır.
   Kayıt yeri: ayarlar > duzen.tuval. Kayıt bozuksa sayfa hazır düzeniyle açılır. */
(() => {
const izgara = document.querySelector('#ana .anagrid'); if (!izgara) return;
const SUTUN = 24, SATIR = 20, BOSLUK = 9;
/* sitenin kendi kutuları: [ad, seçici, başlığın yeri, başlık anahtarı, x, y, en, boy] */
const HAZIR = {
  vitrin: ['Sıradaki etkinlik', '.vitrin', '.yazi>p', 'sonraki', 0, 0, 16, 17],
  yaklasan: ['Yaklaşanlar', '#anaYaklasan', 'h2', 'yaklasan', 16, 0, 8, 17],
  plan: ['Yayındaki plan', '#anaPlan', '', '', 0, 17, 24, 5],
  araclar: ['Hesaplayıcılar', '#anaAraclar', 'h2', 'hesaplar', 0, 22, 24, 11],
  ittifak: ['İttifak kısayolları', '#anaIttifak', 'h2', 'g_ittifak2', 0, 33, 24, 8],
  hafta: ['Bu hafta', '#anaHafta', 'h2', 'hafta', 0, 41, 16, 14],
  kod: ['Hediye kodları', '#anaKod', 'h2', 'kod', 16, 41, 8, 14]};
const TURLER = {yazi: 'Yazı', duyuru: 'Duyuru', resim: 'Resim', video: 'Video', dugme: 'Düğme', sayac: 'Geri sayım', kisayol: 'Kısayol'};
const HEDEF = {   // kısayol kutuları: [ad, alt yazı, resim]
  '#nap': ['nap', 'nap_a', 'events/sunfire-castle.png'], '#plan': ['savasplani', 'savasplani_a', 'events/foundry-battle.png'],
  '#oda': ['oda', 'R4 / R5', 'events/canyon-clash.png'], '#kurallar': ['Kurallar', 'Yeni üyeler için', 'events/alliance-championship.png'],
  '#etkinlik': ['etkinlik', '', 'events/bear-hunt.png'], '#kod': ['kod', '', 'events/lucky-wheel.png'],
  '#rehber': ['rehber', '', 'events/hall-of-heroes.png'], '#araclar': ['hesaplar', '', 'chief-gear/Coat-Legendary.png']};
const kopyasi = v => JSON.parse(JSON.stringify(v)), sinirla = (n, a, b) => Math.min(b, Math.max(a, Math.round(+n) || 0));

/* ---------- renk hesapları ---------- */
const renkMi = r => /^#[0-9a-f]{6}$/i.test(r || '');
const rgb = r => [1, 3, 5].map(i => parseInt(r.slice(i, i + 2), 16));
const karistir = (a, b, o) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * o).toString(16).padStart(2, '0')).join(''); };
const isik = r => { const [a, b, c] = rgb(r).map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * a + .7152 * b + .0722 * c; };
const zitlik = (a, b) => { const x = isik(a), y = isik(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
/* Renk zeminde okunmuyorsa okunana kadar açar ya da koyulaştırır */
function okunur(r, zeminler, en = 4.5) {
  const l = [zeminler].flat(), kotu = c => Math.min(...l.map(z => zitlik(c, z)));
  if (kotu(r) >= en) return r;
  const uc = kotu('#ffffff') >= kotu('#0b0f16') ? '#ffffff' : '#0b0f16';
  for (let o = .15; o < 1; o += .15) { const c = karistir(r, uc, o); if (kotu(c) >= en) return c; }
  return uc;
}
const kokRenk = (ad, yedek) => { const v = getComputedStyle(document.documentElement).getPropertyValue(ad).trim(); return renkMi(v) ? v : yedek; };
function palet(z, z2, yazi, vurgu, cizgi) {
  const l = z2 ? [z, z2, karistir(z, z2, .5)] : [z], y = yazi ? okunur(yazi, l) : okunur('#e9eef5', l, 9), v = okunur(vurgu, l, 3);
  return {'--yazi': y, '--soluk': okunur(karistir(z, y, .68), l), '--kart': karistir(z, y, .07), '--zemin': karistir(z, y, .04), '--panel': z, '--cizgi': cizgi || karistir(z, y, .24), '--ates': v, '--acik': okunur(vurgu, l), '--t-ust': okunur('#1d0f02', v)};
}
const DEGISKEN = ['--yazi', '--soluk', '--kart', '--zemin', '--panel', '--cizgi', '--ates', '--acik', '--t-ust', 'background', 'color', 'border'];
function boya(e, r, yalnizYazi) {
  for (const d of DEGISKEN) e.style.removeProperty(d);
  const renkli = !!r && r.mod !== 'uyum'; e.classList.toggle('t-renkli', renkli);
  if (!renkli) return;
  const A = kokRenk('--ates', '#ff912e'), K = kokRenk('--kart', '#151d29');
  let z = K, z2 = '', c = '', v = A;
  if (r.mod === 'dolu') z = A;
  if (r.mod === 'hafif') { z = karistir(K, A, .2); c = karistir(K, A, .55); }
  if (r.mod === 'cerceve') c = A;
  if (r.mod === 'ozel') { z = r.zemin || K; z2 = r.zemin2 || ''; c = r.cizgi || ''; v = r.vurgu || A; }
  const p = palet(z, z2, r.mod === 'ozel' ? r.yazi : '', v, c);
  for (const [k, d] of Object.entries(p)) e.style.setProperty(k, d);
  if (yalnizYazi) return;
  e.style.background = z2 ? `linear-gradient(135deg,${z},${z2})` : z; e.style.color = p['--yazi'];
  e.style.border = `${r.mod === 'cerceve' ? 2 : 1}px solid ${p['--cizgi']}`;
}

/* ---------- düzeni denetleme: hatalı kayıt siteyi bozamaz ---------- */
const enAzEn = (id, g) => g === 'tel' ? (HAZIR[id] ? 11 : 6) : HAZIR[id] ? 5 : 3;   // bundan darında içerik sığmaz
function yerTemizle(k, enAz) {
  const w = sinirla(k.w, enAz, SUTUN), o = {x: sinirla(k.x, 0, SUTUN - w), y: sinirla(k.y, 0, 2000), w, h: sinirla(k.h, 2, 200)};
  if (k.g) o.g = 1; if (k.k) o.k = 1; return o;
}
const RENK_MOD = ['uyum', 'dolu', 'hafif', 'cerceve', 'ozel'];
function temizle(t) {
  if (!t || typeof t !== 'object' || !t.pc) return null;
  const s = {v: 1, zaman: t.zaman || '', kutular: {}, pc: {}, tel: null, sayfa: {}};
  for (const a of ['vurgu', 'zemin', 'menu']) if (renkMi(t.sayfa?.[a])) s.sayfa[a] = t.sayfa[a];
  for (const [id, k] of Object.entries({...Object.fromEntries(Object.keys(HAZIR).map(id => [id, {}])), ...t.kutular})) {
    if (!HAZIR[id] && !(/^k-\w+$/.test(id) && TURLER[k?.tur])) continue;
    const o = s.kutular[id] = {}; if (!HAZIR[id]) o.tur = k.tur;
    for (const [a, n] of [['ad', 60], ['metin', 2000], ['url', 500], ['hedef', 120], ['tarih', 30]]) if (typeof k[a] === 'string' && k[a]) o[a] = k[a].slice(0, n);
    if ([.85, 1.15, 1.3, 1.5].includes(k.yaziBoy)) o.yaziBoy = k.yaziBoy;
    if (Number.isFinite(k.kose)) o.kose = sinirla(k.kose, 0, 40);
    if (RENK_MOD.includes(k.renk?.mod) && k.renk.mod !== 'uyum') { o.renk = {mod: k.renk.mod}; for (const a of ['zemin', 'zemin2', 'yazi', 'cizgi', 'vurgu']) if (renkMi(k.renk[a])) o.renk[a] = k.renk[a]; }
  }
  for (const g of ['pc', 'tel']) {
    if (!t[g] || (g === 'tel' && t.telOto)) continue; s[g] = {};
    let alt = Math.max(0, ...Object.values(t[g]).map(k => (+k.y || 0) + (+k.h || 0)));
    for (const id of Object.keys(s.kutular)) {
      const h = HAZIR[id], k = t[g][id] || {x: 0, y: alt, w: SUTUN, h: h ? h[7] : 6};   // listede olmayan kutu en alta gelir
      if (!t[g][id]) alt += k.h; s[g][id] = yerTemizle(k, enAzEn(id, g));
    }
    s[g] = ayir(s[g]);
  }
  return s;
}
const carpisir = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/* Üst üste binmeyi çözer: kilitliler durur, taşınan kutu yerini alır, diğerleri aşağı kayar */
function ayir(yerler, tasinan) {
  const s = kopyasi(yerler), kondu = [], koy = k => { for (let n = 0, c; n < 300 && (c = kondu.filter(b => carpisir(k, b))).length; n++) k.y = Math.max(...c.map(b => b.y + b.h)); kondu.push(k); };
  const l = Object.entries(s).filter(([, k]) => !k.g), sira = ([a, k]) => a === tasinan ? 1 : k.k ? 0 : 2;
  l.sort((a, b) => sira(a) - sira(b) || a[1].y - b[1].y || a[1].x - b[1].x).forEach(([, k]) => koy(k)); return s;
}
/* Düzeni toparla: boşlukları kapatır, yan yana kutuların boyunu eşitler */
function toparla(yerler) {
  const s = kopyasi(yerler), l = Object.values(s).filter(k => !k.g).sort((a, b) => a.y - b.y || a.x - b.x), kondu = l.filter(k => k.k);
  for (const k of l) { if (k.k) continue; let y = k.y; while (y > 0 && !kondu.some(b => carpisir({...k, y: y - 1}, b))) y--; k.y = y; kondu.push(k); }
  for (const k of l) {
    if (k.k) continue;
    const es = l.filter(b => b !== k && Math.abs(b.y - k.y) <= 1 && Math.abs(b.h - k.h) <= 4), yeni = {...k};
    if (es.length) { yeni.y = Math.min(k.y, ...es.map(b => b.y)); yeni.h = Math.max(k.y + k.h, ...es.map(b => b.y + b.h)) - yeni.y; }
    const sag = Math.min(SUTUN, ...l.filter(b => b !== k && b.x >= k.x + k.w && b.y < k.y + k.h && k.y < b.y + b.h).map(b => b.x));
    if (sag - k.x - k.w <= 2) yeni.w = sag - k.x;
    if (!l.some(b => b !== k && carpisir(yeni, b))) Object.assign(k, yeni);
  }
  return ayir(s);
}
function ilkDuzen() {   // hiç düzen yokken: sitenin hazır hali ve yönetimde gizlenmiş bölümler
  const d = ayar.duzen || {}, gizli = {plan: 'plan', araclar: 'araclar', ittifak: 'ittifak', hafta: 'hafta', kod: 'hafta'}, pc = {};
  for (const [id, h] of Object.entries(HAZIR)) pc[id] = {x: h[4], y: h[5], w: h[6], h: h[7], ...((d.bolumGizli?.includes(gizli[id]) || (id === 'yaklasan' && d.panelGizli?.includes('etkinlik')) || (id === 'kod' && d.panelGizli?.includes('kod'))) && {g: 1})};
  return temizle({pc, kutular: {}, sayfa: {}});
}
/* Telefon düzeni ayrıca yapılmadıysa bilgisayar düzeninden çıkar: alt alta, küçükler ikişerli */
function telefonDuzeni(t) {
  const s = {}, l = Object.entries(t.pc).sort((a, b) => a[1].y - b[1].y || a[1].x - b[1].x); let y = 0;
  for (let i = 0; i < l.length; i++) {
    const [id, k] = l[i], kucuk = v => v && !v[1].g && v[1].w <= 6;
    if (kucuk(l[i]) && kucuk(l[i + 1])) { const h = Math.max(k.h, l[i + 1][1].h); s[id] = {x: 0, y, w: 12, h}; s[l[++i][0]] = {x: 12, y, w: 12, h}; y += h; }
    else { s[id] = {x: 0, y, w: SUTUN, h: 2, ...(k.g && {g: 1})}; if (!k.g) y += 2; }
  }
  return s;
}

/* ---------- gösterme ---------- */
let kayitli = null, taslak = null, gorunen = '', duzenliyor = false, zorla = '';
const guncel = () => duzenliyor ? taslak : kayitli;
const bicim = () => zorla || (izgara.parentElement.clientWidth >= 820 ? 'pc' : 'tel');
const elemani = id => HAZIR[id] ? document.querySelector('#ana ' + HAZIR[id][1]) : izgara.querySelector(`[data-tkutu="${id}"]`);
const yaz = (tag, m, s) => { const e = document.createElement(tag); if (m != null) e.textContent = m; if (s) e.className = s; return e; };
const cevrim = k => { const m = t(k); return m === k ? k : m; };
function kisayolBilgi(h) {
  if (h?.startsWith('#h/')) { const ad = decodeURIComponent(h.slice(3)) + '.html', b = aracBilgi(ad); return [b[0], b[3], KART_RESMI[ad]]; }
  const b = HEDEF[h] || HEDEF['#etkinlik']; return [cevrim(b[0]), b[1] && cevrim(b[1]), b[2]];
}
function icerik(e, k) {
  const l = [], guvenli = /^https:\/\//.test(k.url || ''), not = m => l.push(yaz('p', m, 't-ipucu'));
  if (k.ad && k.tur !== 'kisayol' && k.tur !== 'dugme') l.push(yaz('h2', k.ad));
  if (k.tur === 'yazi' || k.tur === 'duyuru') k.metin ? l.push(yaz('p', k.metin, 't-metin')) : !k.ad && not('Yazınızı sağdaki alana yazın.');
  if (k.tur === 'resim') { if (guvenli) { const i = yaz('img'); i.src = k.url; i.alt = k.ad || ''; i.loading = 'lazy'; l.push(i); } else not('Resim seçilmedi.'); }
  if (k.tur === 'video') { const v = ozelKutu({tur: 'video', url: k.url || ''}); v ? l.push(v) : not('YouTube bağlantısını yazın.'); }
  if (k.tur === 'dugme') { const a = yaz('a', k.ad || 'Düğme', 'dugme ana'); if (guvenli) { a.href = k.url; a.target = '_blank'; a.rel = 'noopener'; } else a.href = HEDEF[k.hedef] ? k.hedef : '#ana'; l.push(a); }
  if (k.tur === 'sayac') { const z = +new Date(k.tarih); if (z) { const s = yaz('div', null, 'sayac bloklu'); s.dataset.z = z; l.push(s); } else not('Tarih seçilmedi.'); }
  if (k.tur === 'kisayol') {
    const [ad, alt, res] = kisayolBilgi(k.hedef), a = yaz('a', null, 't-kisayol'), i = yaz('img'), y = yaz('span');
    a.href = k.hedef || '#etkinlik'; i.alt = ''; i.onerror = () => i.remove(); if (res) { i.src = RESIM + res; a.append(i); }
    y.append(yaz('b', k.ad || ad)); if (k.metin || alt) y.append(yaz('small', k.metin || alt)); a.append(y); l.push(a);
  }
  e.replaceChildren(...l); say();
}
function basliklar(kutular) {   // kutu adları: site yeniden çizilince de korunur
  for (const [id, h] of Object.entries(HAZIR)) {
    const e = h[2] && elemani(id)?.querySelector(h[2]); if (!e) continue;
    const ad = kutular[id]?.ad, n = [...e.childNodes].find(x => x.nodeType === 3); if (!n) continue;
    if (ad) { if (n.nodeValue !== ad) n.nodeValue = ad; e.dataset.tad = 1; } else if (e.dataset.tad) { n.nodeValue = t(h[3]); delete e.dataset.tad; }
  }
}
const bosMu = e => e.hidden || (e.id === 'anaAraclar' && !e.childElementCount);
let gozcu;
function uygula() {
  const d = guncel();
  if (!d) { if (izgara.classList.contains('tuval')) sifirlaGorunum(); return; }
  try {
    gorunen = bicim(); const yer = d[gorunen] || telefonDuzeni(d);
    izgara.classList.add('tuval'); izgara.classList.toggle('t-tel', gorunen === 'tel');
    for (const e of izgara.querySelectorAll('[data-tkutu]')) if (!d.kutular[e.dataset.tkutu]) e.remove();
    const l = [];
    for (const [id, k] of Object.entries(d.kutular)) {
      let e = elemani(id);
      if (!HAZIR[id]) {
        if (!e) { e = yaz('div'); e.dataset.tkutu = id; izgara.append(e); }
        e.className = 't-kutu t-' + k.tur; const im = JSON.stringify(k) + dil; if (e.dataset.im !== im) { e.dataset.im = im; icerik(e, k); }
      }
      if (!e) continue;
      e.classList.remove('gizliBolum'); if (id === 'yaklasan' || id === 'kod') e.hidden = false;
      boya(e, k.renk || (k.tur === 'duyuru' ? {mod: 'dolu'} : null));
      e.style.borderRadius = k.kose != null ? k.kose + 'px' : ''; e.style.setProperty('--t-yazi', k.yaziBoy || 1);
      const y = yer[id]; e.classList.toggle('t-gizli', !!y.g);
      const bos = bosMu(e); e.classList.toggle('t-bos', bos && duzenliyor);
      if (!y.g) l.push([e, y, bos && !duzenliyor]);
    }
    /* o an boş olan kutunun (yayında plan yoksa gibi) satırları kapanır, sayfada delik kalmaz */
    const dolu = new Set(), bosSatir = new Set();
    for (const [, y, bos] of l) for (let i = y.y; i < y.y + y.h; i++) (bos ? bosSatir : dolu).add(i);
    const kay = n => { let s = 0; for (const b of bosSatir) if (b < n && !dolu.has(b)) s++; return s; };
    for (const [e, y] of l) e.style.setProperty('grid-area', `${y.y - kay(y.y) + 1} / ${y.x + 1} / span ${y.h} / span ${y.w}`, 'important');
    basliklar(d.kutular); darlik();
  } catch (h) { console.warn('Düzen uygulanamadı, hazır düzen gösteriliyor', h); if (!duzenliyor) { kayitli = null; sifirlaGorunum(); } }
  gozcu?.takeRecords();   // kendi değişikliklerimiz yeniden çizdirmesin
}
function sifirlaGorunum() {
  izgara.classList.remove('tuval', 't-tel'); izgara.querySelectorAll('[data-tkutu]').forEach(e => e.remove());
  for (const id of Object.keys(HAZIR)) { const e = elemani(id); if (!e) continue; boya(e, null); e.classList.remove('t-gizli', 't-bos', 't-dar', 't-cokdar'); for (const s of ['grid-area', 'border-radius', '--t-yazi']) e.style.removeProperty(s); }
  basliklar({}); asilGorunum();
}
/* Dar kutunun içi, telefondaki gibi alt alta dizilir */
function darlik() { if (izgara.classList.contains('tuval')) for (const e of izgara.children) { const w = e.offsetWidth; if (!w) continue; e.classList.toggle('t-dar', w < 560); e.classList.toggle('t-cokdar', w < 330); } }
function sayfaRenk(belge) {
  const s = guncel()?.sayfa || {}, k = belge?.documentElement; if (!k) return;
  for (const d of ['--zemin', '--kart', '--panel', '--cizgi']) k.style.removeProperty(d);
  if (s.vurgu) { k.style.setProperty('--ates', okunur(s.vurgu, '#151d29', 3)); k.style.setProperty('--acik', okunur(s.vurgu, '#151d29')); }
  if (s.zemin) {   // yazılar her sayfada okunsun diye arka plan koyu tonda tutulur
    let z = s.zemin; while (zitlik('#8a99b0', z) < 5) z = karistir(z, '#000000', .12);
    k.style.setProperty('--zemin', z); k.style.setProperty('--panel', karistir(z, '#ffffff', .04)); k.style.setProperty('--kart', karistir(z, '#ffffff', .06)); k.style.setProperty('--cizgi', karistir(z, '#ffffff', .15));
  }
  if (belge !== document) return;
  document.body.classList.toggle('t-menulu', !!s.menu);
  for (const q of ['header', '#menu', '.kisayollar']) { const e = document.querySelector(q); if (!e) continue; boya(e, s.menu ? {mod: 'ozel', zemin: s.menu} : null); e.classList.remove('t-renkli'); e.style.border = ''; }
}
const asilGorunum = gorunum, asilRenk = renklendir;
renklendir = belge => { asilRenk(belge); try { sayfaRenk(belge); } catch (h) { console.warn(h); } };
gorunum = () => { try { kayitli = temizle(ayar.duzen?.tuval); } catch (h) { console.warn(h); kayitli = null; } asilGorunum(); uygula(); };
new ResizeObserver(() => { if (!guncel()) return; if (bicim() !== gorunen) uygula(); else darlik(); if (duzenliyor) kaplamaCiz(); }).observe(izgara.parentElement);
gozcu = new MutationObserver(l => { if (guncel() && l.some(m => !m.target.closest?.('.sayac'))) { uygula(); if (duzenliyor) kaplamaCiz(); } }); gozcu.observe(izgara, {childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']});

const css = yaz('style'); css.textContent = `
#ana .tuval{display:grid;grid-template-columns:repeat(${SUTUN},minmax(0,1fr));grid-auto-rows:minmax(${SATIR}px,auto);gap:0;margin:-${BOSLUK}px;position:relative}
#ana .tuval>*{margin:${BOSLUK}px!important;min-width:0;min-height:0;order:0!important}
#ana .tuval>.t-gizli{display:none!important}
.tuval>*>*{zoom:var(--t-yazi,1)}
.t-kutu{background:var(--kart);border:1px solid var(--cizgi);border-radius:14px;padding:16px 18px;color:var(--yazi);display:flex;flex-direction:column;justify-content:center;overflow:hidden}
.t-kutu h2{margin:0 0 6px;font-size:1.4rem;overflow-wrap:anywhere}.t-kutu p{margin:0;overflow-wrap:anywhere}.t-metin{white-space:pre-line;line-height:1.55}.t-ipucu{color:var(--soluk)}
.t-duyuru{font-weight:700;text-align:center}.t-resim{padding:0;position:relative}.t-resim img{display:block;width:100%;height:100%;min-height:80px;object-fit:cover;aspect-ratio:auto}.t-resim h2{position:absolute;left:0;right:0;bottom:0;margin:0;padding:8px 14px;background:#0b111bcc;color:#fff}.t-resim .t-ipucu{padding:16px}
.t-video{padding:0}.t-video h2{padding:10px 14px 0}.t-video iframe{display:block;width:100%;height:100%;min-height:150px;aspect-ratio:16/9;border:0;border-radius:0}.t-video .t-ipucu{padding:16px}
.t-dugme{background:none;border-color:transparent;padding:0}.t-dugme a{flex:1;justify-content:center;border-radius:inherit;font-size:1.05rem;text-align:center}.t-sayac{align-items:center;text-align:center}
.t-kisayol .t-kisayol{display:flex;align-items:center;gap:14px;color:inherit;text-decoration:none;flex:1}.t-kutu.t-kisayol{padding:10px 14px}.t-kisayol img{width:52px;height:52px;flex:none}.t-kisayol span{min-width:0}.t-kisayol b{display:block;font:700 1.1rem var(--baslik);overflow-wrap:anywhere}.t-kisayol small{display:block;color:var(--soluk)}
.t-cokdar .t-kisayol{flex-direction:column;justify-content:center;text-align:center;gap:6px}
#ana .t-renkli .dugme.ana,#ana .t-renkli button{color:var(--t-ust);background:var(--ates);border-color:var(--ates)}#ana .t-renkli button.ince{background:transparent;color:var(--acik);border-color:var(--cizgi)}
#ana .t-renkli .dugme:not(.ana){background:transparent;color:var(--yazi);border-color:var(--cizgi)}#ana .t-renkli .gun,#ana .t-renkli .bloklu>div{background:var(--kart)}#ana .t-renkli .yazi p,#ana .t-renkli .gunluk i{color:var(--soluk)}#ana .t-renkli h1,#ana .t-renkli h2{color:var(--yazi)}
#ana #anaAraclar.t-renkli,#ana #anaIttifak.t-renkli{padding:16px 18px;border-radius:14px}
#ana .tuval .karolar.arac-izgara{grid-template-columns:repeat(auto-fit,minmax(min(100%,112px),1fr))}#ana .tuval .t-dar .karolar.arac-izgara{grid-template-columns:repeat(auto-fit,minmax(min(100%,90px),1fr));gap:8px}
#ana .tuval .dortlu{grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr))}#ana .tuval .t-dar .dortlu{grid-template-columns:repeat(auto-fit,minmax(min(100%,125px),1fr));gap:8px}#ana .t-dar .dortlu a{flex-direction:column;text-align:center;gap:6px;padding:12px 6px}
#ana .tuval .vitrin img.firin{max-height:96%;object-fit:contain}
#ana .tuval .vitrin.t-dar{flex-direction:column;justify-content:center;text-align:center;padding:18px 10px 0}.vitrin.t-dar .yazi{max-width:100%}.vitrin.t-dar .bloklu,.vitrin.t-dar .vdugme{justify-content:center}.vitrin.t-dar .bloklu>div{min-width:0;flex:1 1 56px}#ana .vitrin.t-dar img.firin{position:static;width:min(180px,60%);margin:8px auto -12px}.vitrin.t-cokdar .bloklu{flex-wrap:wrap}.vitrin.t-cokdar .bloklu b{font-size:1.5rem}
#ana .t-dar .hafta{grid-template-columns:1fr;gap:6px}#ana .t-dar .gun{display:grid;grid-template-columns:44px 30px 1fr;align-items:center;gap:4px;min-height:44px;padding:6px 10px;text-align:start}.t-dar .gun>b{margin:0;font-size:1.2rem}.t-dar .gunluk>div{display:flex;align-items:center;gap:8px;margin:2px 0}.t-dar .gunluk img{width:28px;height:28px;margin:0}.t-dar .gunluk span{flex:1;font-size:.85rem}.t-dar .gunluk i{padding:0 0 0 36px}
.t-menulu #menu b{color:var(--soluk)!important}.t-menulu #araKutu::placeholder{color:var(--soluk);opacity:1}.t-menulu .kilitli,.t-menulu .logo em,.t-menulu .r4btn{color:var(--t-ust)!important}
.t-cokdar .satirlar li{flex-wrap:wrap;padding:8px 0;gap:6px 10px}.t-cokdar .satirlar div{flex:1 1 90px}#ana .t-cokdar h2{flex-wrap:wrap;gap:0 10px}.t-cokdar *{overflow-wrap:anywhere}.t-cokdar .dugme,.t-cokdar button{max-width:100%;white-space:normal}.t-cokdar .bloklu{flex-wrap:wrap;justify-content:center}`;
document.head.append(css);

/* ======================= DÜZENLEME EKRANI (kurucu) ======================= */
const SBU = SB + '/rest/v1/'; let oturum = null, secili = '', gecmis = [], ileri = [], yerler = {}, kaplama, cubuk, panel, panelTuru = '', sonYayin = '';
const istek = (yol, a = {}) => fetch(SBU + yol, {cache: 'no-store', ...a, headers: {apikey: SB_KEY, 'Content-Type': 'application/json', Authorization: 'Bearer ' + oturum.token, ...a.headers}});
async function cek(tablo, q) { const r = await istek(`${tablo}?select=icerik&${q}`); if (r.status === 401) throw Error('Süre doldu. Taslağın saklandı: çık, yönetimden tekrar gir.'); if (!r.ok) throw Error('Okunamadı (' + r.status + ').'); return (await r.json())[0]?.icerik ?? null; }
async function koy(tablo, anahtar, g) { const r = await istek(`${tablo}?on_conflict=ittifak,${anahtar}`, {method: 'POST', headers: {Prefer: 'resolution=merge-duplicates'}, body: JSON.stringify(g)}); if (r.status === 401) throw Error('Süre doldu. Taslağın saklandı: çık, yönetimden tekrar gir.'); if (!r.ok) throw Error('Kaydedilemedi (' + r.status + '). Taslağın duruyor.'); }
const GECMIS = 'ittifak=eq._site&id=eq.gecmis-genel-ayarlar';
async function yayinla(tuval) {   // eski hali saklanır; yönetimdeki "Son kaydı geri al" da çalışır
  const eski = await cek('veriler', 'ittifak=eq.&dosya=eq.ayarlar') ?? await (await fetch(yol('ayarlar.json') + '?v=' + Date.now())).json();
  const l = (await cek('operasyon', GECMIS))?.liste || [];
  await koy('operasyon', 'id', {ittifak: '_site', id: 'gecmis-genel-ayarlar', icerik: {liste: [...l, eski].slice(-5)}});
  const yeniAyar = {...eski, duzen: {...eski.duzen, tuval}}; if (!tuval) delete yeniAyar.duzen.tuval;
  await koy('veriler', 'dosya', {ittifak: '', dosya: 'ayarlar', icerik: yeniAyar}); ayar = yeniAyar; kayitli = temizle(tuval); sonYayin = JSON.stringify(taslak);
}
const TASLAK = 'duzen_taslak';
function sakla() { hafiza.yaz(TASLAK, taslak); const f = JSON.stringify(taslak) !== sonYayin; cubuk.querySelector('[data-t=durum]').textContent = f ? 'Taslak: üyeler henüz görmüyor' : 'Yayındaki düzen'; cubuk.querySelector('[data-t=geri]').disabled = !gecmis.length; cubuk.querySelector('[data-t=ileri]').disabled = !ileri.length; }
function hatirla() { gecmis.push(JSON.stringify(taslak)); if (gecmis.length > 60) gecmis.shift(); ileri = []; }
function degis(f) { hatirla(); const o = gorunen === 'tel' && JSON.stringify(taslak.tel); f(); if (o && taslak.tel && o !== JSON.stringify(taslak.tel)) delete taslak.telOto; yenile(true); }
function yenile(p) { uygula(); renklendir(document); uygula(); olc(); kaplamaCiz(); sakla(); if (p) panelCiz(); }
function don(a, b) { if (!a.length) return; b.push(JSON.stringify(taslak)); taslak = JSON.parse(a.pop()); if (!taslak.kutular[secili]) secili = ''; yenile(true); }
/* telefon düzenine elle dokunulmadıysa (telOto) bilgisayar düzenini izlemeyi sürdürür */
const yerlerim = () => { if (!taslak[gorunen]) { taslak[gorunen] = kopyasi(telefonDuzeni(taslak)); taslak.telOto = 1; } return taslak[gorunen]; };
/* İçi sığmayan kutu uzar; kayıtlı boy her zaman ekrandakiyle aynı olur */
function olc() {
  yerler = yerlerim(); const ust = izgara.getBoundingClientRect().top, y2 = kopyasi(yerler);
  for (const [id, k] of Object.entries(y2)) { const e = elemani(id); if (k.g || !e) continue; const r = e.getBoundingClientRect(); if (!r.height) continue; k.y = Math.max(0, Math.round((r.top - BOSLUK - ust) / SATIR)); k.h = Math.max(2, Math.round((r.height + BOSLUK * 2) / SATIR)); }
  const s = ayir(y2); if (JSON.stringify(s) !== JSON.stringify(yerler)) { yerler = taslak[gorunen] = s; uygula(); }
}
const adi = id => taslak.kutular[id].ad || (HAZIR[id] ? HAZIR[id][0] : taslak.kutular[id].tur === 'kisayol' ? kisayolBilgi(taslak.kutular[id].hedef)[0] : TURLER[taslak.kutular[id].tur]);

/* ---------- tutamaklar: sürükleme ve boyutlandırma ---------- */
function kaplamaCiz() {
  if (!duzenliyor) return;
  const g = izgara.getBoundingClientRect(), var_ = new Map([...kaplama.children].map(c => [c.dataset.id, c]));
  kaplama.style.cssText = `left:${g.left + scrollX}px;top:${g.top + scrollY}px;width:${g.width}px;height:${g.height}px`;
  for (const [id, k] of Object.entries(yerlerim())) {
    const e = elemani(id); let c = var_.get(id); var_.delete(id);
    if (k.g || !e) { c?.remove(); continue; }
    if (!c) {
      c = yaz('div', null, 't-tut'); c.dataset.id = id; c.tabIndex = 0; c.setAttribute('role', 'button');
      const ad = yaz('span', null, 't-ad'); c.append(ad, ...['sol', 'sag', 'alt', 'kose'].map(y => { const b = yaz('i', null, 't-b t-b' + y); b.dataset.yon = y; return b; }));
      c.onpointerdown = basla2; c.onkeydown = tus; c.onfocus = () => { if (secili !== id) sec(id); }; kaplama.append(c);
    }
    const r = e.getBoundingClientRect(); c.style.left = r.left - g.left + 'px'; c.style.top = r.top - g.top + 'px'; c.style.width = r.width + 'px'; c.style.height = r.height + 'px';
    c.classList.toggle('secili', id === secili); c.classList.toggle('kilitli', !!k.k); c.firstChild.textContent = (k.k ? '🔒 ' : '✥ ') + adi(id); c.setAttribute('aria-label', adi(id) + ' kutusu. Ok tuşlarıyla taşınır.');
  }
  var_.forEach(c => c.remove());
}
function sec(id) { secili = id; panelTuru = id ? 'kutu' : ''; kaplamaCiz(); panelCiz(); }
function basla2(e) {
  if (e.button) return;
  const c = e.currentTarget, id = c.dataset.id, yon = e.target.dataset.yon || '', tutma = yon || e.target.className === 't-ad';
  if (e.pointerType !== 'mouse' && !tutma) { c.onclick = () => { c.onclick = null; sec(id); }; return; }   // telefonda sayfa kaydırılabilsin: taşımak için ada basılır
  e.preventDefault(); c.focus({preventScroll: true});
  if (yerlerim()[id].k) return sec(id);
  const ilk = kopyasi(yerlerim()), k0 = ilk[id], hucre = izgara.clientWidth / SUTUN, bx = e.pageX, by = e.pageY, once = JSON.stringify(taslak), enAz = enAzEn(id, gorunen);
  let tasindi = false, son = '', fy = e.clientY, kare, sonE = e; c.setPointerCapture(e.pointerId);
  const kenarlar = Object.entries(ilk).filter(([i, k]) => i !== id && !k.g).flatMap(([, k]) => [k.y, k.y + k.h]);
  const cek2 = y => kenarlar.find(k => Math.abs(k - y) <= 1) ?? y;   // komşunun kenarına yakınsa ona oturur
  const oyna = m => {
    sonE = m; fy = m.clientY; const px = m.clientX + scrollX - bx, py = m.clientY + scrollY - by;
    if (!tasindi && Math.hypot(px, py) < 6) return;
    if (!tasindi) { tasindi = true; c.classList.add('tasiniyor'); document.body.classList.add('t-suruyor'); }
    const dx = Math.round(px / hucre), dy = Math.round(py / SATIR), k = {...k0};
    if (!yon) { k.x = sinirla(k0.x + dx, 0, SUTUN - k0.w); k.y = Math.max(0, cek2(k0.y + dy)); }
    if (yon === 'sag' || yon === 'kose') k.w = sinirla(k0.w + dx, enAz, SUTUN - k0.x);
    if (yon === 'sol') { k.x = sinirla(k0.x + dx, 0, k0.x + k0.w - enAz); k.w = k0.x + k0.w - k.x; }
    if (yon === 'alt' || yon === 'kose') k.h = Math.max(2, cek2(k0.y + k0.h + dy) - k0.y);
    const im = JSON.stringify(k); if (im === son) return; son = im;
    taslak[gorunen] = ayir({...ilk, [id]: k}, id); uygula(); kaplamaCiz();
  };
  const kaydir = () => { if (tasindi) { const p = fy < 90 ? -10 : fy > innerHeight - 70 ? 10 : 0; if (p) { scrollBy(0, p); oyna(sonE); } } kare = requestAnimationFrame(kaydir); }; kare = requestAnimationFrame(kaydir);
  c.onpointermove = oyna;
  c.onpointerup = c.onpointercancel = c.onlostpointercapture = () => {
    c.onpointermove = c.onpointerup = c.onpointercancel = c.onlostpointercapture = null; cancelAnimationFrame(kare); c.classList.remove('tasiniyor'); document.body.classList.remove('t-suruyor');
    if (!tasindi) return sec(id);
    gecmis.push(once); ileri = []; secili = id; if (gorunen === 'tel') delete taslak.telOto; panelTuru = 'kutu'; yenile(true);
  };
}
function tus(e) {
  const id = e.currentTarget.dataset.id, y = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key], k0 = yerlerim()[id];
  if (!y || k0.k) return; e.preventDefault();
  degis(() => { const k = {...k0}, enAz = enAzEn(id, gorunen); if (e.shiftKey) { k.w = sinirla(k.w + y[0], enAz, SUTUN - k.x); k.h = Math.max(2, k.h + y[1]); } else { k.x = sinirla(k.x + y[0], 0, SUTUN - k.w); k.y = Math.max(0, k.y + y[1]); } taslak[gorunen] = ayir({...yerlerim(), [id]: k}, id); });
}

/* ---------- yan panel ---------- */
const dugme = (m, f, s) => { const b = yaz('button', m, s); b.type = 'button'; b.onclick = f; return b; };
const grup = (ad, ...l) => { const d = yaz('div', null, 't-grup'); if (ad) d.append(yaz('h4', ad)); d.append(...l.filter(Boolean)); return d; };
const sira = (...l) => { const d = yaz('div', null, 't-sira'); d.append(...l.filter(Boolean)); return d; };
/* yazarken ve renk seçerken anında görünür, geri alma için tek adım sayılır */
function canli(e, f) { let basladi = false; e.addEventListener('input', () => { if (!basladi) { hatirla(); basladi = true; } f(e.value); uygula(); renklendir(document); uygula(); kaplamaCiz(); sakla(); }); e.addEventListener('change', () => { basladi = false; olc(); kaplamaCiz(); sakla(); }); return e; }
function alan2(ad, tur, deger, f, ek = {}) { const l = yaz('label', ad), i = yaz(tur === 'textarea' ? 'textarea' : 'input'); if (tur !== 'textarea') i.type = tur; Object.assign(i, ek); i.value = deger || ''; canli(i, f); l.append(i); return l; }
const RENKLERIM = ['#ff912e', '#e6c15a', '#4fd08a', '#2f9e8f', '#5fb2ff', '#2f5fd0', '#b79cff', '#7a3fc4', '#ff7a72', '#c02f45', '#151d29', '#0b0f16', '#5a6980', '#e9eef5'];
function renkSec(ad, deger, f, otoYazi) {
  const d = yaz('div', null, 't-renk'), i = yaz('input'); i.type = 'color'; i.value = renkMi(deger) ? deger : '#151d29'; i.setAttribute('aria-label', ad + ' için renk seç');
  canli(i, f); i.addEventListener('change', panelCiz);
  const p = yaz('div', null, 't-palet'); p.append(...RENKLERIM.map(r => { const b = dugme('', () => degis(() => f(r)), deger === r ? 'secili' : ''); b.style.background = r; b.title = r; b.setAttribute('aria-label', ad + ' ' + r); return b; }));
  const ust = sira(yaz('b', ad), dugme(otoYazi, () => degis(() => f('')), 't-oto' + (deger ? '' : ' secili')), i); d.append(ust, p); return d;
}
function yeniKutu(k, w = 8, h = 8) {
  const id = 'k-' + Math.random().toString(36).slice(2, 8); taslak.kutular[id] = k;
  const ekranUst = Math.max(0, Math.round((innerHeight * .35 - izgara.getBoundingClientRect().top) / SATIR));
  const bosBul = () => { const l = Object.values(taslak[gorunen]).filter(k => !k.g), en = gorunen === 'pc' ? w : SUTUN; for (let y = ekranUst; y < ekranUst + 14; y++) for (let x = 0; x + en <= SUTUN; x++) if (!l.some(b => carpisir({x, y, w: en, h}, b))) return {x, y}; }, yer = bosBul();
  for (const g of ['pc', 'tel']) if (taslak[g]) { const son = Math.max(0, ...Object.values(taslak[g]).filter(x => !x.g).map(x => x.y + x.h)); taslak[g][id] = {x: 0, y: g === gorunen ? Math.min(ekranUst, son) : son, w: g === 'pc' ? w : SUTUN, h, ...(g === gorunen && yer)}; taslak[g] = ayir(taslak[g], id); }
  return id;
}
function parcala2(id) {   // grup kutusu, her kısayolu ayrı kutu olacak şekilde ayrılır
  const l = [...elemani(id).querySelectorAll(id === 'ittifak' ? '.dortlu a' : 'a.arac')].filter(a => !a.hidden).map(a => a.getAttribute('href')); if (!l.length) return;
  degis(() => {
    const yeniler = l.map(h => { const n = 'k-' + Math.random().toString(36).slice(2, 8); taslak.kutular[n] = {tur: 'kisayol', hedef: h}; return n; });
    for (const g of ['pc', 'tel']) if (taslak[g]) {
      const k = taslak[g][id], w = Math.max(g === 'pc' ? 4 : 12, Math.floor(k.w / l.length)), kac = Math.max(1, Math.floor(k.w / w)), s = {...taslak[g]};
      const boy = Math.ceil(l.length / kac) * 5; for (const [i, x] of Object.entries(s)) if (i !== id && !x.g && !x.k && x.y >= k.y + k.h) x.y += Math.max(0, boy - k.h);
      yeniler.forEach((n, i) => s[n] = {x: k.x + i % kac * w, y: k.y + Math.floor(i / kac) * 5, w, h: 5}); s[id] = {...k, g: 1}; taslak[g] = ayir(s);
    }
    secili = yeniler[0];
  });
}
async function resimAl(f) {
  const bm = await createImageBitmap(f).catch(() => { throw Error('Bu dosya resim olarak açılamadı.'); }), o = Math.min(1, 1400 / Math.max(bm.width, bm.height)), c = yaz('canvas');
  c.width = Math.round(bm.width * o); c.height = Math.round(bm.height * o); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
  const b = await new Promise(t => c.toBlob(t, 'image/webp', .85)), ad = `resim-${Date.now()}.${(b.type || 'image/png').split('/')[1]}`;
  const r = await fetch(`${SB}/storage/v1/object/gorseller/${ad}`, {method: 'POST', headers: {apikey: SB_KEY, Authorization: 'Bearer ' + oturum.token, 'Content-Type': b.type}, body: b});
  if (!r.ok) throw Error('Resim yüklenemedi (' + r.status + ').'); return `${SB}/storage/v1/object/public/gorseller/${ad}`;
}
function kutuPaneli() {
  const id = secili, k = taslak.kutular[id], y = yerlerim()[id], l = [], hazir = !!HAZIR[id];
  const ver = a => v => { if (v) k[a] = v; else delete k[a]; };
  if (id !== 'plan') l.push(grup('', alan2(k.tur === 'dugme' ? 'Düğme yazısı' : 'Kutunun adı', 'text', k.ad, ver('ad'), {maxLength: 60, placeholder: adi(id)})));
  if (['yazi', 'duyuru'].includes(k.tur)) l.push(grup('', alan2('Yazı', 'textarea', k.metin, ver('metin'), {maxLength: 2000, rows: 5})));
  if (k.tur === 'kisayol') l.push(grup('', alan2('Alt yazı', 'text', k.metin, ver('metin'), {maxLength: 80})));
  if (k.tur === 'resim') { const i = yaz('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => { const f = i.files[0]; if (!f) return; bildir('Resim yükleniyor...'); try { const u = await resimAl(f); degis(() => k.url = u); bildir('✓ Resim eklendi.'); } catch (h) { bildir(h.message); } }; const e = yaz('label', 'Resim seç'); e.append(i); l.push(grup('', e)); }
  if (k.tur === 'video') l.push(grup('', alan2('YouTube bağlantısı', 'url', k.url, ver('url'), {placeholder: 'https://youtu.be/...'})));
  if (k.tur === 'sayac') { const z = k.tarih ? new Date(k.tarih) : null; l.push(grup('', alan2('Gün ve saat', 'datetime-local', z && new Date(z - z.getTimezoneOffset() * 6e4).toISOString().slice(0, 16), v => { if (v) k.tarih = new Date(v).toISOString(); else delete k.tarih; }))); }
  if (['kisayol', 'dugme'].includes(k.tur)) {
    const e = yaz('label', 'Nereye gitsin?'), s = yaz('select'); if (k.tur === 'dugme') s.append(new Option('Başka bir site (adres yaz)', ''));
    s.append(...Object.keys(HEDEF).map(h => new Option(kisayolBilgi(h)[0], h)), ...aracListe.map(a => new Option('Hesap: ' + aracBilgi(a)[0], '#h/' + encodeURIComponent(a.slice(0, -5)))).filter(() => k.tur === 'kisayol')); s.value = k.hedef || ''; s.onchange = () => degis(() => ver('hedef')(s.value)); e.append(s);
    l.push(grup('', e, k.tur === 'dugme' && !k.hedef && alan2('Adres', 'url', k.url, ver('url'), {placeholder: 'https://...'})));
  }
  /* renk: düzene uyan hazır seçenekler ya da tamamen kendi renklerin */
  const r = k.renk || {mod: k.tur === 'duyuru' ? 'dolu' : 'uyum'}, mod = m => degis(() => { if (m === 'uyum' && k.tur !== 'duyuru') delete k.renk; else k.renk = {...(k.renk || {}), mod: m}; });
  const ozel = a => v => { const n = {...(k.renk || {}), mod: 'ozel'}; if (v) n[a] = v; else delete n[a]; k.renk = n; };
  const uyum = [['uyum', 'Düzene uydur'], ['hafif', 'Hafif renkli'], ['dolu', 'Site rengi'], ['cerceve', 'Renkli çerçeve']].map(([m, a]) => dugme(a, () => mod(m), 't-mod t-mod-' + m + (r.mod === m ? ' secili' : '')));
  l.push(grup('Renk', yaz('p', 'Bunlar sitenin rengini izler:', 't-kucuk'), sira(...uyum), yaz('p', 'Ya da kendin seç:', 't-kucuk'),
    renkSec('Zemin', r.mod === 'ozel' ? r.zemin : '', ozel('zemin'), 'Uydur'), renkSec('Yazı', r.mod === 'ozel' ? r.yazi : '', ozel('yazi'), 'Otomatik'),
    (() => { const d = yaz('details'); d.open = !!(r.mod === 'ozel' && (r.zemin2 || r.vurgu || r.cizgi)); d.append(yaz('summary', 'Diğer renkler'), renkSec('Vurgu ve düğmeler', r.mod === 'ozel' ? r.vurgu : '', ozel('vurgu'), 'Uydur'), renkSec('Çerçeve', r.mod === 'ozel' ? r.cizgi : '', ozel('cizgi'), 'Uydur'), renkSec('İkinci zemin (geçişli)', r.mod === 'ozel' ? r.zemin2 : '', ozel('zemin2'), 'Yok')); return d; })(),
    dugme('Bu renkleri bütün kutulara uygula', () => degis(() => { for (const x of Object.values(taslak.kutular)) if (k.renk) x.renk = kopyasi(k.renk); else delete x.renk; }), 't-genis')));
  const en = (a, w) => dugme(a, () => degis(() => { const n = {...y, w, x: Math.min(y.x, SUTUN - w)}; taslak[gorunen] = ayir({...yerlerim(), [id]: n}, id); }), y.w === w ? 'secili' : '');
  l.push(grup('Genişlik', sira(en('Tam', 24), en('Üçte iki', 16), en('Yarım', 12), en('Üçte bir', 8), en('Dörtte bir', 6))));
  const yb = (a, v) => dugme(a, () => degis(() => ver('yaziBoy')(v === 1 ? 0 : v)), (k.yaziBoy || 1) === v ? 'secili' : ''), ks = (a, v) => dugme(a, () => degis(() => { if (v == null) delete k.kose; else k.kose = v; }), k.kose === v || (v == null && k.kose == null) ? 'secili' : '');
  l.push(grup('Yazı boyu', sira(yb('Küçük', .85), yb('Normal', 1), yb('Büyük', 1.15), yb('Çok büyük', 1.3))), grup('Köşeler', sira(ks('Normal'), ks('Keskin', 0), ks('Yuvarlak', 28))));
  l.push(grup('', (id === 'ittifak' || id === 'araclar') && dugme('Her kısayolu ayrı kutu yap', () => parcala2(id), 't-genis'),
    dugme(y.k ? '🔓 Kilidi aç' : '🔒 Yerini kilitle', () => degis(() => { const n = yerlerim()[id]; if (n.k) delete n.k; else n.k = 1; }), 't-genis'),
    dugme('Gizle', () => degis(() => { yerlerim()[id].g = 1; if (gorunen === 'pc' && taslak.tel?.[id]) taslak.tel[id].g = 1; secili = ''; panelTuru = 'ekle'; }), 't-genis'),
    !hazir && dugme('Kutuyu sil', () => degis(() => { delete taslak.kutular[id]; delete taslak.pc[id]; if (taslak.tel) delete taslak.tel[id]; secili = ''; panelTuru = ''; }), 't-genis t-sil')));
  return [adi(id), l];
}
function eklePaneli() {
  const ac = {yazi: [{tur: 'yazi', ad: 'Başlık'}, 8, 7], duyuru: [{tur: 'duyuru', metin: 'Duyurunuzu buraya yazın'}, 24, 4], resim: [{tur: 'resim'}, 8, 10], video: [{tur: 'video'}, 12, 16], dugme: [{tur: 'dugme', ad: 'Düğme', hedef: '#etkinlik'}, 6, 4], sayac: [{tur: 'sayac', ad: 'Geri sayım'}, 8, 9], kisayol: [{tur: 'kisayol', hedef: '#etkinlik'}, 6, 5]};
  const gizliler = Object.entries(yerlerim()).filter(([, k]) => k.g).map(([id]) => id);
  return ['Kutu ekle', [grup('', sira(...Object.entries(TURLER).map(([tur, a]) => dugme('+ ' + a, () => { degis(() => { secili = yeniKutu(...ac[tur]); panelTuru = 'kutu'; }); elemani(secili)?.scrollIntoView({block: 'center', behavior: 'smooth'}); })))),
    grup('Gizlenen kutular', ...(gizliler.length ? gizliler.map(id => dugme('↩ ' + adi(id), () => degis(() => { delete yerlerim()[id].g; if (gorunen === 'pc' && taslak.tel?.[id]) { delete taslak.tel[id].g; taslak.tel = ayir(taslak.tel); } taslak[gorunen] = ayir(yerlerim()); secili = id; panelTuru = 'kutu'; }), 't-genis')) : [yaz('p', 'Gizli kutu yok.', 't-kucuk')]))]];
}
function renkPaneli() {
  const s = taslak.sayfa, ver = a => v => { if (v) s[a] = v; else delete s[a]; };
  return ['Sitenin renkleri', [grup('', renkSec('Site rengi', s.vurgu, ver('vurgu'), 'Yönetimdeki')), grup('', renkSec('Arka plan', s.zemin, ver('zemin'), 'Hazır'), yaz('p', 'Diğer sayfalarda yazılar okunsun diye açık renkler koyulaştırılır.', 't-kucuk')), grup('', renkSec('Üst başlık ve menü', s.menu, ver('menu'), 'Uydur')),
    grup('', dugme('Bütün kutuları düzene uydur', () => degis(() => { for (const k of Object.values(taslak.kutular)) delete k.renk; }), 't-genis'), yaz('p', 'Kutulara tek tek verdiğin renkleri kaldırır.', 't-kucuk'))]];
}
function eskiPaneli() {
  const liste = yaz('div', 'Yükleniyor...', 't-grup');
  cek('operasyon', GECMIS).then(g => {
    const l = (g?.liste || []).map(a => a.duzen?.tuval).filter((x, i, d) => x?.zaman && d.findIndex(y => y?.zaman === x.zaman) === i).reverse();
    liste.replaceChildren(yaz('h4', 'Eski düzenler'), ...(l.length ? l.map(x => dugme('↩ ' + new Date(x.zaman).toLocaleString('tr', {dateStyle: 'medium', timeStyle: 'short'}), () => { const t2 = temizle(x); if (!t2) return bildir('Bu kayıt açılamadı.'); degis(() => { taslak = t2; secili = ''; }); bildir('Eski düzen açıldı. Beğenirsen Yayınla.'); }, 't-genis')) : [yaz('p', 'Henüz eski düzen yok.', 't-kucuk')]));
  }).catch(h => liste.textContent = h.message);
  return ['Eski düzenler', [liste, grup('', dugme('İlk haline döndür', () => { degis(() => { taslak = temizle({pc: Object.fromEntries(Object.entries(HAZIR).map(([id, h]) => [id, {x: h[4], y: h[5], w: h[6], h: h[7]}])), kutular: {}, sayfa: {}}); secili = ''; }); bildir('Sitenin ilk hali açıldı. Beğenirsen Yayınla.'); }, 't-genis'), taslak.tel && !taslak.telOto && dugme('Telefon düzenini otomatik yap', () => { degis(() => { taslak.tel = null; }); bildir('Telefon, bilgisayar düzenini izliyor.'); }, 't-genis'), yaz('p', 'Hepsi Geri al ile dönülebilir.', 't-kucuk'))]];
}
function panelCiz() {
  if (panelTuru === 'kutu' && !taslak.kutular[secili]) panelTuru = '';
  const p = {kutu: kutuPaneli, ekle: eklePaneli, renk: renkPaneli, eski: eskiPaneli}[panelTuru], kay = panel.scrollTop, ayni = panel.dataset.k === panelTuru + secili; panel.hidden = !p; document.body.classList.toggle('t-panelli', !!p); if (!p) return;
  const [ad, l] = p(), ust = yaz('div', null, 't-pust'); ust.append(yaz('h3', ad), dugme('✕', () => { panelTuru = ''; secili = ''; kaplamaCiz(); panelCiz(); }, 't-kapat')); ust.lastChild.setAttribute('aria-label', 'Kapat');
  panel.replaceChildren(ust, ...l); panel.dataset.k = panelTuru + secili; panel.scrollTop = ayni ? kay : 0;
  if (!ayni) { const b = panelTuru === 'kutu' && elemani(secili)?.getBoundingClientRect(); panel.classList.toggle('t-solda', !!b && b.right > innerWidth - 330 && b.left > 330); }   // seçilen kutunun üstünü örtmesin
  if (!ayni && innerWidth < 900 && panelTuru === 'kutu') { const b = elemani(secili)?.getBoundingClientRect(); if (b && (b.top < 80 || b.top > innerHeight * .4)) scrollBy({top: b.top - 100, behavior: 'smooth'}); }
}
let bildirZaman; function bildir(m) { const e = cubuk.querySelector('[data-t=mesaj]'); e.textContent = m; e.hidden = false; clearTimeout(bildirZaman); bildirZaman = setTimeout(() => e.hidden = true, 4500); }
function bicimSec(b) {
  if (taslak.telOto) { taslak.tel = null; delete taslak.telOto; }
  zorla = b; document.body.classList.toggle('t-telefonda', b === 'tel'); secili = ''; panelTuru = ''; for (const d of cubuk.querySelectorAll('[data-b]')) d.classList.toggle('secili', d.dataset.b === b);
  uygula(); olc(); kaplamaCiz(); panelCiz(); sakla();
}
function kapat() { duzenliyor = false; zorla = ''; document.body.classList.remove('duzenliyor', 't-telefonda', 't-panelli'); kaplama.remove(); cubuk.remove(); panel.remove(); removeEventListener('keydown', kisaTus); removeEventListener('hashchange', sabit); if (kayitli) uygula(); else sifirlaGorunum(); renklendir(document); if (kayitli) uygula(); }
const sabit = () => { if (location.hash !== '#ana') location.hash = '#ana'; };
function kisaTus(e) { if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z' || /INPUT|TEXTAREA/.test(e.target.tagName)) return; e.preventDefault(); e.shiftKey ? don(ileri, gecmis) : don(gecmis, ileri); }
/* Yönetim panelindeki "Siteyi düzenle" düğmesi bunu çağırır */
window.duzenAc = o => {
  if (duzenliyor || !o?.token) return; oturum = o;
  const p = document.querySelector('#yonetimPencere'); if (p?.open) { const f = p.onclose; p.onclose = null; p.close(); setTimeout(() => p.onclose = f, 300); }
  location.hash = '#ana'; sayfaGoster(); duzenliyor = true; document.body.classList.add('duzenliyor'); gecmis = []; ileri = [];
  const yayindaki = kayitli || ilkDuzen(); taslak = kopyasi(yayindaki);
  kaplama = yaz('div', null, 't-kaplama'); panel = yaz('aside', null, 't-panel'); panel.hidden = true; cubuk = yaz('div', null, 't-cubuk');
  const et = (b, t2) => { b.dataset.t = t2; return b; }, bc = (a, b) => { const d = dugme(a, () => bicimSec(b)); d.dataset.b = b; return d; }, ac = v => () => { panelTuru = panelTuru === v ? '' : v; secili = ''; kaplamaCiz(); panelCiz(); };
  const secim = yaz('div', null, 't-secim'); secim.append(bc('🖥 Bilgisayar', 'pc'), bc('📱 Telefon', 'tel'));
  const yb = dugme('Yayınla', async () => { yb.disabled = true; bildir('Yayınlanıyor...'); try { const y = temizle({...taslak, zaman: new Date().toISOString()}); await yayinla(y); hafiza.yaz(TASLAK, null); cubuk.querySelector('[data-t=durum]').textContent = 'Yayındaki düzen'; bildir('✓ Yayınlandı. Herkes yeni düzeni görüyor.'); } catch (h) { bildir(h.message); } yb.disabled = false; }, 't-yayin');
  cubuk.append(secim, et(dugme('↶ Geri al', () => don(gecmis, ileri)), 'geri'), et(dugme('↷', () => don(ileri, gecmis)), 'ileri'), dugme('+ Kutu ekle', ac('ekle')), dugme('🎨 Renkler', ac('renk')), dugme('Düzeni toparla', () => { degis(() => taslak[gorunen] = toparla(yerlerim())); bildir('✓ Hizalandı. Beğenmezsen Geri al.'); }), dugme('Eski düzenler', ac('eski')), et(yaz('span'), 'durum'), dugme('Çık', () => { const f = JSON.stringify(taslak) !== sonYayin; kapat(); if (f) bildirimGoster('Taslağın bu cihazda saklandı'); }), yb, et(yaz('p'), 'mesaj'));
  cubuk.querySelector('[data-t=mesaj]').hidden = true; cubuk.querySelector('[data-t=mesaj]').setAttribute('role', 'status'); cubuk.querySelector('[data-t=ileri]').setAttribute('aria-label', 'İleri al');
  document.body.append(kaplama, panel, cubuk); addEventListener('keydown', kisaTus); addEventListener('hashchange', sabit);
  const dar = innerWidth < 900; if (dar) cubuk.querySelector('[data-b=pc]').onclick = () => bildir('Bilgisayar düzeni için siteyi bilgisayardan aç.');
  uygula(); bicimSec(dar ? 'tel' : 'pc');
  sonYayin = JSON.stringify(taslak);
  const eski = temizle(hafiza.al(TASLAK)); sakla(); scrollTo(0, 0);
  if (eski && JSON.stringify(eski) !== sonYayin) { hatirla(); taslak = eski; yenile(true); bildir('Yarım kalan taslağın açıldı. İstemezsen Geri al.'); } else bildir('Kutuyu tut, sürükle. Kenarından çek, büyüt. Dokun, rengini değiştir.');
};
const ecss = yaz('style'); ecss.textContent = `
.t-kaplama{position:absolute;z-index:3;pointer-events:none;background:repeating-linear-gradient(90deg,#ffffff0a 0 1px,transparent 1px calc(100%/24))}
.duzenliyor header,.duzenliyor #menu,.duzenliyor .kisayollar,.duzenliyor footer{pointer-events:none}.duzenliyor .kisayollar{display:none}.duzenliyor main{padding-bottom:180px!important;padding-top:76px!important}.duzenliyor #toast{display:none}
.t-tut{position:absolute;pointer-events:auto;cursor:grab;border:1px dashed #ffffff55;border-radius:14px;outline:0}.t-tut:hover{border-color:#fff}.t-tut.secili{border:2px solid #fff;box-shadow:0 0 0 2px #0b0f16}.t-tut.tasiniyor{cursor:grabbing;background:#ffffff1f;z-index:2}.t-tut.kilitli{cursor:default}
.t-ad{position:absolute;left:8px;top:-21px;max-width:calc(100% - 16px);padding:4px 10px;border-radius:8px;background:#e9eef5;color:#0b0f16;font:600 .8rem/1.3 Barlow,system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;touch-action:none;user-select:none;-webkit-user-select:none}
.t-b{position:absolute;touch-action:none}.t-bsag,.t-bsol{top:18px;bottom:22px;width:16px;cursor:ew-resize}.t-bsag{right:-8px}.t-bsol{left:-8px}.t-balt{left:18px;right:26px;bottom:-8px;height:16px;cursor:ns-resize}.t-bkose{right:-8px;bottom:-8px;width:26px;height:26px;cursor:nwse-resize}
.t-tut.secili .t-b::after,.t-tut:hover .t-b::after{content:'';position:absolute;inset:0;margin:auto;background:#fff;border:1px solid #0b0f16;border-radius:6px;width:8px;height:32px}.t-tut .t-balt::after{width:32px!important;height:8px!important}.t-tut .t-bkose::after{width:16px!important;height:16px!important}.kilitli .t-b{display:none}
.t-suruyor{user-select:none;-webkit-user-select:none}
.t-bos{display:flex!important;align-items:center;justify-content:center;border:1px dashed var(--cizgi)}.t-bos::before{content:'Yayında plan olunca burada görünür';color:var(--soluk)}#anaAraclar.t-bos::before{content:'Hesaplayıcılar'}
.t-cubuk{position:fixed;z-index:20;top:0;left:0;right:0;display:flex;align-items:center;gap:6px;padding:8px 12px;background:#0b0f16;border-bottom:1px solid #2b3a50;overflow-x:auto;scrollbar-width:none}
.t-cubuk button,.t-panel button{flex:none;min-height:42px;padding:0 13px;border:1px solid #2b3a50;border-radius:9px;background:#1a2433;color:#e9eef5;font:600 .92rem Barlow,system-ui,sans-serif;cursor:pointer;white-space:nowrap}.t-cubuk button:hover,.t-panel button:hover{border-color:#8a99b0}.t-cubuk button:disabled{opacity:.35;cursor:default}
.t-cubuk .secili,.t-panel .secili{border-color:#fff!important;background:#33445e;color:#fff}.t-cubuk .t-yayin{background:#ff912e;border-color:#ff912e;color:#1d0f02;font-weight:700}
.t-secim{display:flex;gap:4px;flex:none}.t-cubuk [data-t=durum]{margin-inline-start:auto;color:#9fb0c8;font:500 .85rem Barlow,sans-serif;white-space:nowrap}.t-cubuk [data-t=mesaj]{position:fixed;left:50%;translate:-50%;bottom:20px;margin:0;max-width:min(92vw,520px);padding:12px 18px;border-radius:12px;background:#e9eef5;color:#0b0f16;font:600 .95rem/1.4 Barlow,sans-serif;text-align:center;box-shadow:0 8px 24px #000a}
.t-panel{position:fixed;z-index:19;top:59px;right:0;bottom:0;width:320px;overflow:auto;overscroll-behavior:contain;padding:14px 16px 90px;background:#111925;border-inline-start:1px solid #2b3a50;color:#e9eef5;font:500 .92rem Barlow,system-ui,sans-serif}
.t-pust{display:flex;align-items:center;gap:8px;margin-bottom:10px}.t-pust h3{flex:1;margin:0;font:700 1.25rem 'Barlow Condensed',sans-serif;overflow-wrap:anywhere}.t-grup{padding:0 0 14px;margin-bottom:14px;border-bottom:1px solid #222d3d}.t-grup h4{margin:0 0 8px;font:700 1rem Barlow,sans-serif}.t-sira{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.t-panel button.t-genis{display:block;width:100%;margin-top:8px;text-align:start;white-space:normal}.t-panel .t-sil{color:#ff9d96;border-color:#7f3a3a}.t-panel label{display:block;color:#b4c0d2}.t-panel label+label{margin-top:10px}.t-panel input:not([type=color]),.t-panel textarea,.t-panel select{display:block;width:100%;min-height:44px;margin-top:4px;padding:8px 10px;border:1px solid #2b3a50;border-radius:9px;background:#0b0f16;color:#e9eef5;font:inherit}
.t-kucuk{margin:0 0 8px;color:#9fb0c8;font-size:.86rem}.t-sira+.t-kucuk{margin-top:12px}.t-renk{margin-top:12px}.t-renk b{flex:1;font-weight:600}.t-panel .t-oto{min-height:34px;padding:0 10px;font-size:.84rem}.t-panel input[type=color]{width:44px;height:36px;padding:2px;border:1px solid #2b3a50;border-radius:8px;background:none;cursor:pointer}
.t-palet{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:6px}.t-panel .t-palet button{min-height:32px;padding:0;border:1px solid #ffffff40}.t-panel .t-palet .secili{outline:2px solid #fff;outline-offset:1px}
.t-panel .t-mod-hafif{background:color-mix(in srgb,var(--ates) 25%,#151d29)}.t-panel .t-mod-dolu{background:var(--ates);color:#1d0f02}.t-panel .t-mod-cerceve{border:2px solid var(--ates)}.t-panel .t-mod.secili{outline:2px solid #fff;outline-offset:1px}.t-panel summary{min-height:40px;display:flex;align-items:center;cursor:pointer;color:#b4c0d2}
.t-telefonda #ana{width:390px;max-width:100%;margin-inline:auto}
@media(min-width:900px){.t-panel.t-solda{right:auto;left:0;border:0;border-inline-end:1px solid #2b3a50}}
@media(max-width:899px){.t-panel{top:auto;left:0;width:auto;height:46vh;border-top:1px solid #2b3a50;border-radius:16px 16px 0 0;padding-bottom:24px}.t-panelli main{padding-bottom:52vh!important}.t-cubuk [data-t=mesaj]{bottom:auto;top:66px}.t-cubuk [data-t=durum]{display:none}.t-b{scale:1.3}}`;
document.head.append(ecss);
if (Object.keys(ayar).length) gorunum();   // ayarlar bu dosyadan önce geldiyse
})();
