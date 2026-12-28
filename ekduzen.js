/* Sekmeler, pencereler ve operasyon odası için düzenleyici.
   Üst yarı herkese kayıtlı düzeni uygular, alt yarı yalnız kurucunun açtığı ekrandır.
   Kayıt: yayinlar > _site > ekduzen. Kayıt boş ya da bozuksa her şey hazır hâliyle görünür. */
(() => {
const SITE = !!document.querySelector('#menu'), KAYIT = 'portal_ekduzen';
/* tur: kutu = genişliği de değişir, sira = yalnız sırası ve boyu, pencere = sayfanın üstünde serbest durur, tek = yeri sabit */
const GRUP = SITE ? [
  {id: 'sekme', ad: 'Üst sekmeler', kap: '.anasekme', tur: 'sira', kilit: ['ana']},
  {id: 'tanis', ad: 'Giriş penceresi', oge: 'dialog.tanis:not([data-degis])', tur: 'pencere'},
  {id: 'tanisic', ad: 'Giriş penceresinin içi', kap: 'dialog.tanis:not([data-degis]) form', tur: 'sira', kilit: ['ittifaklar', 'ad', 'uyari', 'dugmeler', 'not']},
  {id: 'selam', ad: 'Karşılama yazısı', oge: '#karsilama', tur: 'pencere'}
] : [
  {id: 'bolumler', ad: 'Bölüm düğmeleri', kap: '#bolumler', tur: 'sira'},
  {id: 'selam', ad: 'R4/R5 karşılaması', oge: '#selam', tur: 'tek'},
  {id: 'selamic', ad: 'Karşılamanın içi', kap: '#selam', tur: 'sira'},
  {id: 'secim', ad: 'Etkinlik listesi', kap: '#secim', tur: 'kutu'}, {id: 'kartlar', ad: 'Etkinlik kartları', kap: '#etkKartlar', tur: 'sira'},
  {id: 'uye', ad: 'Üyeler', kap: '#uyeBolum', tur: 'kutu'}, {id: 'katil', ad: 'Eyalete katıl', kap: '#katilBolum', tur: 'kutu'},
  {id: 'nap', ad: 'Tesisler ve kale', kap: '#napBolum', tur: 'kutu'}, {id: 'kural', ad: 'Kurallar', kap: '#kuralBolum', tur: 'kutu'},
  {id: 'sohbet', ad: 'Sohbet', kap: '#sohbetBolum', tur: 'kutu'}, {id: 'hepsi', ad: 'İttifaklar', kap: '#hepsiBolum', tur: 'kutu'},
  {id: 'etkinlik', ad: 'Etkinlik planı', kap: '#etkinlik', tur: 'kutu'}, {id: 'duzen', ad: 'Planın iki yanı', kap: '#etkinlik>.duzen', tur: 'sira'}, {id: 'yan', ad: 'Planın yan kutuları', kap: '#etkinlik .yan', tur: 'sira'}
];
const grup = id => GRUP.find(g => g.id === id), y$ = (t, m, s) => { const e = document.createElement(t); if (m != null) e.textContent = m; if (s) e.className = s; return e; };
const kop = v => JSON.parse(JSON.stringify(v)), sinir = (n, a, b) => Math.min(b, Math.max(a, Math.round((+n || 0) * 10) / 10)), renkMi = r => /^#[0-9a-f]{6}$/i.test(r || '');
function temiz(v) {
  const o = {}; if (!v || typeof v !== 'object') return o;
  for (const g of GRUP_HEPSI(v)) {
    const k = v[g], y = o[g] = {sira: Array.isArray(k?.sira) ? k.sira.filter(x => typeof x === 'string').slice(0, 80) : [], oge: {}};
    for (const [id, a] of Object.entries(k?.oge || {})) {
      const b = {}; if (!a || typeof a !== 'object') continue;
      for (const r of ['zemin', 'yazi', 'cizgi']) if (renkMi(a[r])) b[r] = a[r];
      for (const [n, en, cok] of [['en', 15, 100], ['px', 220, 1200], ['boy', 24, 900], ['yb', 60, 200], ['kose', 0, 40], ['x', 5, 95], ['y', 0, 90]]) if (Number.isFinite(a[n])) b[n] = sinir(a[n], en, cok);
      if (a.g) b.g = 1;
      if (a.m && typeof a.m === 'object') { const m = Object.fromEntries(Object.entries(a.m).filter(([, s]) => typeof s === 'string').map(([k, s]) => [k.slice(0, 400), s.slice(0, 400)])); if (Object.keys(m).length) b.m = m; }
      if (Object.keys(b).length) y.oge[id] = b;
    }
    if (!y.sira.length && !Object.keys(y.oge).length) delete o[g];
  }
  return o;
}
/* Site ile oda aynı kaydı paylaşır; öteki sayfanın grupları olduğu gibi korunur ("oda." ile başlayanlar odanındır) */
const ON = SITE ? 'site.' : 'oda.', GRUP_HEPSI = v => Object.keys(v).filter(k => /^(site|oda)\.\w+$/.test(k));
let yayin = {}, taslak = null, acik = false; try { yayin = temiz(JSON.parse(localStorage.getItem(KAYIT))); } catch {}
const simdi = () => taslak || yayin, veri = id => simdi()[ON + id];

/* ---------- uygulama ---------- */
const asilYazi = n => n.__ekv !== undefined && n.nodeValue === n.__ekv ? n.__ek : n.__cv === n.nodeValue && n.__tr ? n.__tr : n.nodeValue;
const yazilar = e => { const l = [], w = document.createTreeWalker(e, 4, {acceptNode: n => n.nodeValue.trim() && !n.parentElement.closest('[translate=no],textarea,select,script,style,.hammetin') ? 1 : 2}); let n; while ((n = w.nextNode())) l.push(n); return l; };
const basligi = e => { const h = e.matches('h2,h3,p,button,a') ? e : e.querySelector('h2,h3,summary,b,button') || e, n = yazilar(h)[0]; return (n ? asilYazi(n) : '').trim(); };
const kimlik = (e, i) => e.dataset.ek || e.dataset.b || e.dataset.olay || (e.matches('.anasekme>a') ? e.getAttribute('href').slice(1) : '') || e.id || ['selamust', 'selamsoz', 'selamalt', 'selamis', 'duzen', 'yan'].find(s => e.classList.contains(s)) || (basligi(e).toLocaleLowerCase('tr').replace(/[^\p{L}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || e.tagName.toLowerCase() + i);
const OZELLIK = ['order', 'background', 'color', 'border-color', 'border-radius', 'min-height', 'zoom', '--yazi', '--soluk', '--zemin', '--kart', '--cizgi', '--acik', '--ek-en', '--ek-px', '--ek-x', '--ek-y'];
const parlak = r => { const [a, b, c] = [1, 3, 5].map(i => parseInt(r.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * a + .7152 * b + .0722 * c; };
const zit = (a, b) => { const x = parlak(a), y = parlak(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function bicimle(e, k, g, sira) {
  const s = {}; if (sira != null) s.order = sira;
  if (k) {
    if (k.zemin || k.yazi) {
      const z = k.zemin; let y = k.yazi; if (z && (!y || zit(y, z) < 3)) y = zit('#ffffff', z) >= zit('#10151d', z) ? '#ffffff' : '#10151d';   // okunmayan yazı rengi düzeltilir
      s.color = s['--yazi'] = y; s['--soluk'] = z ? `color-mix(in srgb,${y} 78%,${z})` : y;
      if (z) { s.background = s['--kart'] = z; s['--zemin'] = `color-mix(in srgb,${z} 91%,${y})`; s['--cizgi'] = `color-mix(in srgb,${z} 68%,${y})`; s['--acik'] = y; }
    }
    if (k.cizgi) s['border-color'] = k.cizgi; if (k.kose != null) s['border-radius'] = k.kose + 'px'; if (k.boy) s['min-height'] = k.boy + 'px'; if (k.yb && k.yb !== 100) s.zoom = k.yb / 100;
    if (g.tur === 'kutu' && k.en) s['--ek-en'] = k.en >= 100 ? '100%' : `calc(${k.en}% - ${(12 * (1 - k.en / 100)).toFixed(2)}px)`;
    if (g.tur === 'pencere') { if (k.px) s['--ek-px'] = k.px + 'px'; if (k.x != null) { s['--ek-x'] = k.x + '%'; s['--ek-y'] = k.y + '%'; } }
  }
  const im = JSON.stringify(s); if (e.__ekim !== im || (im !== '{}' && !e.getAttribute('style'))) { for (const a of e.__ekoz || []) if (!(a in s)) e.style.removeProperty(a); for (const a in s) if (OZELLIK.includes(a)) e.style.setProperty(a, s[a], a.startsWith('--') ? '' : 'important'); e.__ekoz = Object.keys(s); e.__ekim = im; }
  e.classList.toggle('ek-cizgi', !!k?.cizgi); e.classList.toggle('ek-gizli', !!k?.g); if (g.tur === 'pencere') { e.classList.toggle('ek-yer', k?.x != null); e.classList.toggle('ek-px', !!k?.px); }
  for (const n of k?.m || e.__ekm ? yazilar(e) : []) { const a = asilYazi(n), y = k?.m?.[a.trim()]; if (y !== undefined) { const v = a.replace(a.trim(), () => y); if (n.nodeValue !== v) n.nodeValue = v; n.__ek = a; n.__ekv = v; } else if (n.__ekv !== undefined && n.nodeValue === n.__ekv) { n.nodeValue = n.__ek; delete n.__ekv; } }
  e.__ekm = !!k?.m;
}
function ogeleri(g) {
  if (g.oge) return [...document.querySelectorAll(g.oge)].map(e => { e.__oge = {g: g.id, id: 'pencere'}; return e; });
  const kap = document.querySelector(g.kap); if (!kap) return []; const sayac = {};
  return [...kap.children].filter(e => !e.matches('script,style,.ek-arac')).map((e, i) => { let id = e.__oge?.g === g.id && !e.matches('[data-b],[data-olay]') ? e.__oge.id.replace(/~\d+$/, '') : kimlik(e, i); sayac[id] = (sayac[id] || 0) + 1; if (sayac[id] > 1) id += '~' + sayac[id]; e.__oge = {g: g.id, id}; return e; });
}
const sirali = g => { const v = veri(g.id)?.sira || [], l = ogeleri(g), var_ = l.map(e => e.__oge.id); if (!v.length) return l; const s = v.filter(x => var_.includes(x)); var_.forEach((x, i) => { if (!s.includes(x)) { const once = var_.slice(0, i).reverse().find(y => s.includes(y)); s.splice(once ? s.indexOf(once) + 1 : 0, 0, x); } }); return s.map(x => l[var_.indexOf(x)]); };   // sonradan eklenen parça eski komşusunun yanına gelir
function uygula() {
  for (const g of GRUP) {
    const v = veri(g.id), kap = g.kap && document.querySelector(g.kap); if (!v && !acik && !(kap || document.querySelector(g.oge || '-'))?.__ekvar) { continue; }
    const l = g.kap ? sirali(g) : ogeleri(g), dizili = !!v?.sira.length; l.forEach((e, i) => bicimle(e, v?.oge[e.__oge.id], g, dizili ? i : null));
    const isaret = kap || l[0]; if (isaret) isaret.__ekvar = !!v;
    if (kap) { kap.classList.toggle('ek-kutu', g.tur === 'kutu' && !!v); kap.classList.toggle('ek-sira', g.tur === 'sira' && dizili && ['selamic', 'tanisic'].includes(g.id)); }
  }
}
let bekle = 0; const gozcu = new MutationObserver(l => { if (bekle || !acik && !Object.keys(yayin).length) return; if (l.every(m => m.target.closest?.('.ek-arac,.sayac'))) return; bekle = requestAnimationFrame(() => { bekle = 0; guvenli(); if (acik) cerceve(); }); });
const guvenli = () => { try { uygula(); } catch (h) { console.warn('Ek düzen uygulanamadı', h); } };
gozcu.observe(document.body, {childList: true, subtree: true}); guvenli();
fetch(`${SB}/rest/v1/yayinlar?select=icerik&ittifak=eq._site&id=eq.ekduzen`, {headers: {apikey: SB_KEY}, cache: 'no-store'}).then(async r => { if (!r.ok) return; yayin = temiz((await r.json())[0]?.icerik); try { localStorage.setItem(KAYIT, JSON.stringify(yayin)); } catch {} if (!acik) guvenli(); }).catch(() => {});

/* ================= düzenleme ekranı ================= */
let oturum_, cubuk, panel, kutu_, secili = null, gecmis = [], yalin = '';
const dg = (m, f, s) => { const b = y$('button', m, s); b.type = 'button'; b.onclick = f; return b; };
const haber = m => { const e = cubuk.querySelector('.ek-haber'); e.textContent = m; clearTimeout(haber.t); haber.t = setTimeout(() => { if (cubuk.isConnected) e.textContent = durum(); }, 4000); };
const durum = () => JSON.stringify(taslak) === JSON.stringify(yayin) ? 'Yayındaki hâli' : 'Taslak: henüz kimse görmüyor';
const hatirla = () => { const j = JSON.stringify(taslak); if (gecmis.at(-1) !== j) gecmis.push(j); if (gecmis.length > 100) gecmis.shift(); };
const grupVeri = id => taslak[ON + id] ||= {sira: [], oge: {}}, ogeVeri = o => grupVeri(o.g).oge[o.id] ||= {};
const yenile = p => { taslak = Object.assign(taslak, {}); guvenli(); cerceve(); cubuk.querySelector('[data-e=geri]').disabled = !gecmis.length; cubuk.querySelector('.ek-haber').textContent = durum(); if (p) panelCiz(); };
const degis = f => { hatirla(); f(); yenile(true); };
const bul = o => o && ogeleri(grup(o.g)).find(e => e.__oge.id === o.id);
const adi = e => { const g = grup(e.__oge.g); return g.oge ? g.ad : basligi(e).slice(0, 40) || {duzen: 'Binalar ve yan kutular', yan: 'Yan kutular', selamust: 'İsim satırı', selamsoz: 'Söz', selamalt: 'İkinci söz', selamis: 'Kısayol düğmeleri', ittifaklar: 'İttifak düğmeleri', uyari: 'Uyarı satırı', dugmeler: 'Katıl düğmeleri'}[e.__oge.id] || e.querySelector('input,textarea')?.getAttribute('aria-label') || e.__oge.id; };
const enYakin = e => { while (e && e !== document.body) { if (e.__oge && grup(e.__oge.g) && bul(e.__oge) === e) return e; e = e.parentElement; } return null; };
function cerceve() {
  const e = bul(secili); kutu_.hidden = !e || !e.offsetWidth; if (kutu_.hidden) return; const r = e.getBoundingClientRect(); kutu_.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  document.querySelectorAll('.ek-secili').forEach(x => x !== e && x.classList.remove('ek-secili')); e.classList.add('ek-secili');
}
function sec(e) { secili = e ? {...e.__oge} : null; document.querySelectorAll('.ek-secili').forEach(x => x.classList.remove('ek-secili')); cerceve(); panelCiz(); }
/* sürükleme: kutular komşusunun yerine geçer, pencereler serbestçe gezer */
function tut(ev) {
  if (ev.target.closest('.ek-arac') && !ev.target.closest('.ek-kol')) return; if (ev.button) return; ev.stopPropagation();
  const kol = ev.target.closest('.ek-kol'), e = kol ? bul(secili) : enYakin(ev.target); if (!kol) ev.preventDefault(); if (!e) return; if (kol) ev.preventDefault();
  if (ev.pointerType === 'touch' && !kol && bul(secili) !== e) { dokunma(ev, e); return; }
  const g = grup(e.__oge.g), id = e.__oge.id, once = JSON.stringify(taslak), r = e.getBoundingClientRect(), kapW = (e.parentElement.clientWidth || innerWidth), yb = (taslak[ON + g.id]?.oge[id]?.yb || 100) / 100; let oldu = false, sonM = ev; if (!kol) sec(e);
  const kay = setInterval(() => { if (!oldu || kol || !g.kap) return; const y = sonM.clientY, alt = innerHeight - 90, h = y < 70 ? -(70 - y) / 3 : y > alt ? (y - alt) / 3 : 0; if (h) { const o = scrollY; scrollBy({top: h, behavior: 'instant'}); if (scrollY !== o) oyna(sonM); } }, 16);   // kenara gelince sayfa kayar
  const oyna = m => {
    sonM = m;
    if (!oldu && Math.hypot(m.clientX - ev.clientX, m.clientY - ev.clientY) < 5) return; if (!oldu) { oldu = true; document.body.classList.add('ek-suruyor'); } m.cancelable && m.preventDefault();
    const dx = m.clientX - ev.clientX, dy = m.clientY - ev.clientY, k = () => ogeVeri({g: g.id, id});
    if (kol) { if (g.tur === 'kutu') { const cs = getComputedStyle(e.parentElement), ic = kapW - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); k().en = Math.round(sinir((r.width + dx) / ic * 100, 15, 100)); } if (g.tur === 'pencere') k().px = Math.round(sinir((r.width + dx * 2) / yb, 220, 1200)); if (Math.abs(dy) > 3 || k().boy) k().boy = Math.round(sinir((r.height + dy) / yb, 24, 900)); }
    else if (g.tur === 'pencere') { k().x = sinir((r.left + r.width / 2 + dx) / innerWidth * 100, 5, 95); k().y = sinir((r.top + dy) / innerHeight * 100, 0, 90); }
    else if (g.kap) {
      const l = sirali(g).filter(x => x.offsetWidth), i = l.indexOf(e), j = l.findIndex(x => { if (x === e) return false; const b = x.getBoundingClientRect(); return m.clientX >= b.left && m.clientX <= b.right && m.clientY >= b.top && m.clientY <= b.bottom; }); if (j < 0) return;
      const b = l[j].getBoundingClientRect(), yatay = l.some(x => x !== l[j] && Math.abs(x.getBoundingClientRect().top - b.top) < 8), son = yatay ? m.clientX > b.left + b.width / 2 : m.clientY > b.top + b.height / 2; if (j > i !== son) return;
      const s = sirali(g).map(x => x.__oge.id).filter(x => x !== id); s.splice(s.indexOf(l[j].__oge.id) + (son ? 1 : 0), 0, id); grupVeri(g.id).sira = s;
    }
    guvenli(); cerceve();
  };
  const bit = () => { clearInterval(kay); removeEventListener('pointermove', oyna, true); removeEventListener('pointerup', bit, true); removeEventListener('pointercancel', bit, true); document.body.classList.remove('ek-suruyor'); if (oldu) { if (gecmis.at(-1) !== once) gecmis.push(once); yenile(true); } };
  addEventListener('pointermove', oyna, {capture: true, passive: false}); addEventListener('pointerup', bit, true); addEventListener('pointercancel', bit, true);
}
function dokunma(ev, e) { const b = u => { removeEventListener('pointerup', b, true); removeEventListener('pointercancel', c, true); if (Math.hypot(u.clientX - ev.clientX, u.clientY - ev.clientY) < 8) sec(e); }, c = () => { removeEventListener('pointerup', b, true); removeEventListener('pointercancel', c, true); }; addEventListener('pointerup', b, true); addEventListener('pointercancel', c, true); }
const yut = ev => { if (ev.target.closest('.ek-arac')) return; ev.preventDefault(); ev.stopPropagation(); };
const tus = ev => { if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(ev.target.tagName)) { ev.preventDefault(); geri(); } };
function kaydir(y) { const e = bul(secili), g = grup(secili.g), l = sirali(g), g2 = l.filter(x => x.offsetWidth), h = g2[g2.indexOf(e) + y]; if (!h) return; degis(() => { const s = l.map(x => x.__oge.id).filter(x => x !== secili.id); s.splice(s.indexOf(h.__oge.id) + (y > 0 ? 1 : 0), 0, secili.id); grupVeri(g.id).sira = s; }); }
/* ---------- sağ panel ---------- */
function alan(ad, girdi) { const l = y$('label', null, 'ek-alan'); l.append(y$('span', ad), girdi); return l; }
function surgu(ad, a, en, cok, hazir, birim) { const o = secili, i = y$('input'), v = y$('output'), d = () => taslak[ON + o.g]?.oge[o.id]?.[a]; i.type = 'range'; i.min = en; i.max = cok; i.value = d() ?? hazir; v.textContent = d() == null ? 'Hazır' : d() + birim; let ilk = true; i.oninput = () => { if (ilk) { hatirla(); ilk = false; } ogeVeri(o)[a] = +i.value; v.textContent = i.value + birim; yenile(); }; i.onchange = () => ilk = true; const l = alan(ad, i); l.append(v); return l; }
function renk(ad, a) { const o = secili, i = y$('input'), k = taslak[ON + o.g]?.oge[o.id]?.[a]; i.type = 'color'; i.value = k || {zemin: '#151d29', yazi: '#e9eef5', cizgi: '#ff912e'}[a]; let ilk = true; i.oninput = () => { if (ilk) { hatirla(); ilk = false; } ogeVeri(o)[a] = i.value; yenile(); }; i.onchange = () => panelCiz(); const l = alan(ad, i); if (k) l.append(dg('Kaldır', () => degis(() => delete ogeVeri(o)[a]), 'ek-kucuk')); else l.append(y$('output', 'Hazır')); return l; }
function panelCiz() {
  const e = bul(secili); if (!e) { panel.replaceChildren(y$('h3', 'Düzenle'), y$('p', 'Bir parçaya dokun. Tut ve sürükle, köşesinden çek, yazısını ve rengini değiştir.'), ...(gizliler().length ? [y$('h4', 'Gizlenenler'), ...gizliler().map(([o, ad]) => dg('👁 ' + ad, () => { hatirla(); delete ogeVeri(o).g; secili = o; yenile(true); }, 'ek-genis'))] : [])); return; }
  const g = grup(secili.g), k = taslak[ON + g.id]?.oge[secili.id] || {}, ust = enYakin(e.parentElement), l = [], kay = panel.scrollTop;
  const bas = y$('div', null, 'ek-bas'), kap = dg('✕', () => sec(null)); kap.setAttribute('aria-label', 'Kapat'); bas.append(y$('h3', adi(e)), kap); l.push(bas, y$('p', g.ad, 'ek-soluk')); if (ust) l.push(dg('↑ Dıştaki kutu: ' + adi(ust), () => sec(ust), 'ek-genis'));
  if (g.kap) { const s = y$('div', null, 'ek-ikili'); s.append(dg('◀ Öne al', () => kaydir(-1)), dg('Sona al ▶', () => kaydir(1))); l.push(s); }
  l.push(y$('h4', 'Boyut')); if (g.tur === 'kutu') l.push(surgu('Genişlik', 'en', 15, 100, 100, '%')); if (g.tur === 'pencere') l.push(surgu('Genişlik', 'px', 220, 1200, Math.round(e.offsetWidth), ' px'));
  l.push(surgu('Yükseklik', 'boy', 24, 900, Math.round(e.offsetHeight), ' px'), surgu('Yazı boyu', 'yb', 60, 200, 100, '%'), surgu('Köşe', 'kose', 0, 40, 12, ' px'));
  if (g.tur === 'pencere') l.push(surgu('Soldan', 'x', 5, 95, 50, '%'), surgu('Üstten', 'y', 0, 90, 16, '%'));
  l.push(y$('h4', 'Renk'), renk('Zemin', 'zemin'), renk('Yazı', 'yazi'), renk('Kenar', 'cizgi'));
  const m = [...new Set(yazilar(e).map(n => asilYazi(n).trim()).filter(t => t.length > 1 && !/\d/.test(t)))].slice(0, 30);
  if (m.length) l.push(y$('h4', 'Yazılar'), ...m.map(a => { const uzun = a.length > 34, i = y$(uzun ? 'textarea' : 'input'), o = {...secili}; i.value = k.m?.[a] ?? a; i.maxLength = 400; i.setAttribute('aria-label', a); if (uzun) i.rows = 3; i.onchange = () => { hatirla(); const v = i.value.trim(), d = ogeVeri(o); d.m ||= {}; if (v === a) delete d.m[a]; else d.m[a] = v; if (!Object.keys(d.m).length) delete d.m; yenile(); }; return i; }));
  const alt = y$('div', null, 'ek-ikili'); if (g.tur !== 'pencere' && g.id !== 'tanisic' || g.kap && !g.kilit?.includes(secili.id)) if (!g.kilit?.includes(secili.id)) alt.append(dg('Gizle', () => { hatirla(); ogeVeri(secili).g = 1; secili = null; yenile(true); haber('Gizlendi. Geri getirmek için boş yere dokun, "Gizlenenler"den seç.'); }));
  alt.append(dg('İlk hâline dön', () => degis(() => { delete grupVeri(g.id).oge[secili.id]; }))); l.push(alt); panel.replaceChildren(...l); panel.scrollTop = kay;
}
const gizliler = () => GRUP.flatMap(g => ogeleri(g).filter(e => taslak[ON + g.id]?.oge[e.__oge.id]?.g).map(e => [{...e.__oge}, adi(e)]));
const geri = () => { if (!gecmis.length) return; taslak = JSON.parse(gecmis.pop()); yenile(true); };
/* ---------- kaydetme ---------- */
const istek = async (y, o = {}) => { const g = () => fetch(SB + '/rest/v1/' + y, {cache: 'no-store', ...o, headers: {apikey: SB_KEY, 'Content-Type': 'application/json', Authorization: 'Bearer ' + oturum_.token, ...o.headers}}); let r = await g(); if (r.status === 401 && await OTURUM.yenile(oturum_, SB, SB_KEY)) r = await g(); if (!r.ok) throw Error(r.status === 401 ? 'Süre doldu. Yeniden giriş yap.' : 'Kaydedilemedi (' + r.status + ').'); return r; };
const oku = async (t, id) => (await (await istek(`${t}?select=icerik&ittifak=eq._site&id=eq.${id}`)).json())[0]?.icerik, koy = (t, id, icerik) => istek(`${t}?on_conflict=ittifak,id`, {method: 'POST', headers: {Prefer: 'resolution=merge-duplicates'}, body: JSON.stringify({ittifak: '_site', id, icerik})});
async function kaydet(b) {
  b.disabled = true; haber('Kaydediliyor...');
  try {
    const eski = temiz(await oku('yayinlar', 'ekduzen')), son = temiz(taslak); for (const k of Object.keys(eski)) if (!k.startsWith(ON)) son[k] = eski[k]; for (const k of Object.keys(son)) if (!k.startsWith(ON) && !eski[k]) delete son[k];
    const g = await oku('operasyon', 'gecmis-_site-ekduzen'); await koy('operasyon', 'gecmis-_site-ekduzen', {liste: [...(g?.liste || []), eski].slice(-5)}); await koy('yayinlar', 'ekduzen', son);
    yayin = son; taslak = kop(son); try { localStorage.setItem(KAYIT, JSON.stringify(son)); } catch {} gecmis = []; yenile(true); haber('✓ Kaydedildi. Herkes görüyor.');
  } catch (h) { haber(h.message); }
  b.disabled = false;
}
async function eskiler() {
  try { const l = (await oku('operasyon', 'gecmis-_site-ekduzen'))?.liste || []; secili = null; cerceve(); panel.replaceChildren(y$('h3', 'Önceki kayıtlar'), ...(l.length ? [...l].reverse().map((x, i) => dg(`${i + 1} önceki kayıt`, () => { degis(() => taslak = temiz(x)); haber('Açıldı. Beğenirsen Kaydet.'); }, 'ek-genis')) : [y$('p', 'Henüz önceki kayıt yok.')])); } catch (h) { haber(h.message); }
}
/* ---------- açma ve kapama ---------- */
const pencereler = () => { document.querySelector('dialog.tanis.ornek')?.close(); document.querySelector('#karsilama')?.remove(); };
function goster(id) {   // düzenlenecek bölümü ekrana getirir
  yalin = id; sec(null);
  if (SITE) { pencereler(); if (id === 'tanis') UYE_ONIZLE.tanis(); if (id === 'selam') UYE_ONIZLE.selam(); }
  else if (id === 'etkinlik') { const b = document.querySelector('#etkKartlar [data-olay]'); bolumAc('savas').then?.(() => b?.click()); setTimeout(() => document.querySelector('#etkKartlar [data-olay]')?.click(), 60); }
  else { document.querySelector('#selam')?.classList.remove('kucuk'); bolumAc({secim: 'savas', uye: 'uye', katil: 'katil', nap: 'nap', kural: 'kural', sohbet: 'sohbet', hepsi: 'hepsi'}[id]); }
  requestAnimationFrame(() => { guvenli(); cerceve(); });
}
window.ekDuzenAc = o => {
  if (acik || !o?.token || o.rol && o.rol !== 'kurucu') return; oturum_ = o; const p = document.querySelector('#yonetimPencere'); if (p?.open) { const f = p.onclose; p.onclose = null; p.close(); setTimeout(() => p.onclose = f, 300); }
  if (SITE) location.hash = '#ana'; acik = true; taslak = kop(yayin); gecmis = []; secili = null;
  cubuk = y$('div', null, 'ek-arac ek-cubuk'); panel = y$('aside', null, 'ek-arac ek-panel'); kutu_ = y$('div', null, 'ek-arac ek-cerceve'); kutu_.hidden = true; const kol = y$('i', null, 'ek-kol'); kol.title = 'Boyutunu değiştir'; kutu_.append(kol);
  const s = y$('select'); s.setAttribute('aria-label', 'Düzenlenecek yer'); s.append(...(SITE ? [['sekme', 'Üst sekmeler'], ['tanis', 'Giriş penceresi'], ['selam', 'Karşılama yazısı']] : [['secim', 'Etkinlik listesi'], ['etkinlik', 'Etkinlik planı'], ['uye', 'Üyeler'], ['nap', 'Tesisler ve kale'], ['kural', 'Kurallar'], ['sohbet', 'Sohbet'], ['katil', 'Eyalete katıl'], ['hepsi', 'İttifaklar']]).map(([v, a]) => new Option(a, v))); s.onchange = () => goster(s.value);
  const h = y$('span', '', 'ek-haber'), g = dg('↶ Geri al', geri), k = dg('Kaydet', () => kaydet(k), 'ek-ana'); h.setAttribute('role', 'status'); g.dataset.e = 'geri';
  cubuk.append(s, g, dg('Önceki kayıtlar', eskiler), h, k, dg('Çık', kapat)); document.body.append(kutu_, panel, cubuk); document.body.classList.add('ek-acik');
  document.addEventListener('pointerdown', tut, true); for (const t of ['click', 'submit', 'change', 'input', 'mousedown']) document.addEventListener(t, yut, true); addEventListener('keydown', tus); addEventListener('scroll', cerceve, true); addEventListener('resize', cerceve); addEventListener('beforeunload', uyar);
  let b = bolumAdi(); s.value = b; goster(b); yenile(true); haber('Bir parçayı tut, sürükle. Dokun, yazısını ve rengini değiştir.');
};
const bolumAdi = () => SITE ? 'sekme' : bolum === 'savas' ? (document.querySelector('#etkinlik').hidden ? 'secim' : 'etkinlik') : bolum;
const farkli = () => JSON.stringify(temiz(taslak)) !== JSON.stringify(yayin), uyar = e => { if (farkli()) e.preventDefault(); };
function kapat() {
  if (farkli() && !confirm('Kaydetmediğin değişiklikler silinsin mi?')) return; acik = false; taslak = null; secili = null; if (SITE) pencereler();
  document.removeEventListener('pointerdown', tut, true); for (const t of ['click', 'submit', 'change', 'input', 'mousedown']) document.removeEventListener(t, yut, true); removeEventListener('keydown', tus); removeEventListener('scroll', cerceve, true); removeEventListener('resize', cerceve); removeEventListener('beforeunload', uyar);
  cubuk.remove(); panel.remove(); kutu_.remove(); document.body.classList.remove('ek-acik'); document.querySelectorAll('.ek-secili').forEach(x => x.classList.remove('ek-secili')); guvenli();
}
if (!SITE) document.querySelector('#odaDuzenle').onclick = () => ekDuzenAc(oturum);
})();
