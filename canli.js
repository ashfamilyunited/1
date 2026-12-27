/* Canlı düzenleme. Üst yarı herkes için çalışır: kayıtlı değişiklikleri siteye uygular.
   Alt yarı yalnız kurucunun açtığı düzenleme ekranıdır. Kayıt yeri: yayinlar > _site > canli.
   Çalışma motoruna dokunmaz; kayıt bozuk ya da boşsa site ilk hâliyle açılır. */
(() => {
const BOS = () => ({metin: {}, sayfa: {}, sayi: {}, arac: []}), kop = v => JSON.parse(JSON.stringify(v)), ANAHTAR = 'canli', TASLAK = 'canli_taslak';
const duz = v => { const b = BOS(); if (!v || typeof v !== 'object') return b; for (const k of ['metin', 'sayfa', 'sayi']) if (v[k] && typeof v[k] === 'object' && !Array.isArray(v[k])) b[k] = v[k]; if (Array.isArray(v.arac)) b.arac = v.arac.filter(a => a && /^k-\w+$/.test(a.id) && Array.isArray(a.satirlar)); return b; };
let yayin = duz(hafiza.al(ANAHTAR)), taslak = null; const simdi = () => taslak || yayin;
/* ---------- metinler ---------- */
const sayfasi = n => { const e = n.nodeType === 3 ? n.parentElement : n, d = e?.ownerDocument; if (!d) return ''; if (d !== document) return decodeURIComponent(d.location.pathname.split('/').pop()).replace('.html', ''); return e.closest('main>section')?.id || 'genel'; };
/* Tablo hücresinde aynı sayı çok kez geçer; hücrenin yeri de anahtara girer */
const yeri = e => { const h = e?.closest('td,th'), t = h?.closest('table'); if (!t) return ''; const kok = t.closest('main>section') || t.ownerDocument.body; return `@${[...kok.querySelectorAll('table')].indexOf(t)}.${h.parentElement.rowIndex}.${h.cellIndex}`; };
const anahtari = (n, asil) => `${sayfasi(n)}|${yeri(n.parentElement)}|${asil.trim()}`;
let dolu = new Set(); const doldur = () => dolu = new Set(Object.keys(simdi().metin).map(k => k.split('|').slice(2).join('|')));
window.CANLI = {
  metin(n, asil) {   // ceviri.js her yazıda sorar
    const t = asil?.trim(); if (!t || !dolu.has(t)) return null;
    const v = simdi().metin[anahtari(n, asil)]; return typeof v === 'string' ? asil.replace(t, () => v) : null;
  },
  hazir: null, get kayit() { return simdi(); }
};
const tazele = () => { doldur(); if (window.CEVIRI) CEVIRI.ayarla(document.documentElement.lang || 'tr'); };
/* ---------- rehber sayfaları ---------- */
const ETIKET = new Set('H3,H4,P,UL,OL,LI,TABLE,TBODY,THEAD,TR,TD,TH,B,STRONG,I,EM,BR,A,SPAN,DIV,IMG'.split(','));
function temizHtml(kaynak) {
  const d = new DOMParser().parseFromString(typeof kaynak === 'string' ? kaynak : kaynak.innerHTML, 'text/html');
  for (const k of d.querySelectorAll('.kadroresim')) { const s = d.createElement('span'); s.dataset.kadro = [...k.querySelectorAll('small')].map(x => x.textContent.trim()).join(','); k.replaceWith(s); }
  for (const e of [...d.body.querySelectorAll('*')]) {
    if (/^(SCRIPT|STYLE|IFRAME|OBJECT|SVG|TEMPLATE)$/i.test(e.tagName) || e.matches('img.oyunresim,.c-ic')) { e.remove(); continue; }
    if (!ETIKET.has(e.tagName)) { e.replaceWith(...e.childNodes); continue; }
    const al = {}; if (e.tagName === 'A' && /^(#[\w/%.-]+|https:\/\/.+)$/i.test(e.getAttribute('href') || '')) al.href = e.getAttribute('href');
    if (e.tagName === 'IMG') { if (!/^https:\/\//.test(e.getAttribute('src') || '')) { e.remove(); continue; } al.src = e.getAttribute('src'); al.alt = ''; }
    for (const a of ['data-kadro', 'data-tesis']) if (e.hasAttribute(a)) al[a] = e.getAttribute(a);
    if (e.id === 'bakanlikYeri') { al.id = e.id; e.replaceChildren(); }
    for (const a of [...e.attributes]) e.removeAttribute(a.name); for (const a in al) e.setAttribute(a, al[a]); if (al.href?.startsWith('https')) { e.target = '_blank'; e.rel = 'noopener'; }
  }
  return d.body.innerHTML.trim();
}
const ilkSayfa = {}, rehberKutu = id => document.querySelector(`#${CSS.escape(id)}.byazisayfa>article.kart`);
function sayfaUygula() {
  for (const k of document.querySelectorAll('.byazisayfa>article.kart')) {
    const id = k.parentElement.id; ilkSayfa[id] ??= window.BILGI_HAM?.[id] ?? temizHtml(k);
    const yeni = simdi().sayfa[id] ?? ilkSayfa[id]; if (k.dataset.canli === undefined && simdi().sayfa[id] == null || k.__canli === yeni) continue;
    k.__canli = yeni; k.dataset.canli = ''; k.innerHTML = temizHtml(yeni); window.BILGI_ISLE?.(k);
  }
  if (document.getElementById('bakanlikYeri')) window.bakanlikYenile?.();
}
/* ---------- kurucunun eklediği hesaplayıcılar ---------- */
function aracUygula() {
  document.querySelectorAll('.canliarac').forEach(e => e.remove());
  for (const a of simdi().arac) {
    const s = el('section', null, 'canliarac hesapsayfa'), k = el('div', null, 'kart'), t = el('table'), top = el('p', '0', 'buyuk'), kay = hafiza.al(a.id, {}); s.id = a.id; s.hidden = location.hash !== '#' + a.id;
    const b = el('tr'); b.append(...['Ne', 'Miktar', 'Sonuç'].map(x => el('th', x))); t.append(b);
    const hes = () => { let n = 0; for (const r of t.rows) if (r.__k != null) { const v = (+r.__i.value || 0) * r.__k; n += v; r.cells[2].textContent = Math.round(v * 100) / 100; } top.textContent = `Toplam: ${(Math.round(n * 100) / 100).toLocaleString('tr-TR')} ${a.birim || ''}`; };
    a.satirlar.forEach(([ad, kat], i) => { const r = el('tr'), g = el('input'), h = el('td'); g.type = 'number'; g.min = 0; g.step = 'any'; g.inputMode = 'decimal'; g.value = kay[i] ?? ''; g.setAttribute('aria-label', ad); g.oninput = () => { kay[i] = g.value; hafiza.yaz(a.id, kay); hes(); }; h.append(g); r.append(el('td', ad), h, el('td')); r.__k = +kat || 0; r.__i = g; t.append(r); });
    k.append(...(a.aciklama ? [el('p', a.aciklama, 'soluk')] : []), t, top); s.append(el('h2', a.ad), k); document.querySelector('main').append(s); hes(); RESIMLER.susle(t);
    const m = el('a', null, 'ozel canliarac'); m.href = '#' + a.id; m.append(el('span', '🧮 ' + a.ad)); const yer = document.querySelector('#menu > a[href="#araclar"]'); yer ? yer.before(m) : document.querySelector('#menu').append(m);
    for (const kr of document.querySelectorAll('#araclar .karolar, #anaAraclar .karolar')) { const c = el('a', null, 'arac canliarac'), y = el('span'); c.href = '#' + a.id; y.append(el('b', a.ad), el('small', a.aciklama || '')); c.append(simge('hesap'), y); kr.append(c); }
  }
}
window.canliAraclar = aracUygula;
const uygula = () => { sayfaUygula(); aracUygula(); tazele(); };
CANLI.hazir = (async () => {
  try {
    const r = await fetch(`${SB}/rest/v1/yayinlar?select=icerik&ittifak=eq._site&id=eq.canli`, {headers: {apikey: SB_KEY}, cache: 'no-store'}); if (!r.ok) return;
    const v = duz((await r.json())[0]?.icerik), ayni = ayniMi(v, yayin); yayin = v; hafiza.yaz(ANAHTAR, v); if (!ayni && document.readyState !== 'loading') uygula();
  } catch (h) { console.warn(h); }
})();
document.readyState === 'loading' ? addEventListener('DOMContentLoaded', uygula) : uygula(); addEventListener('load', uygula);
try { sessionStorage.removeItem('canli_acik'); } catch {}

/* ================= düzenleme ekranı ================= */
let oturum, taban, gecmis = [], cubuk, panel, kip = 'yaz', rehberAcik = '';
const dg = (m, f, s) => { const b = el('button', m, s); b.type = 'button'; b.onclick = f; return b; };
const haber = m => { const e = cubuk.querySelector('.c-haber'); e.textContent = m; clearTimeout(haber.t); haber.t = setTimeout(() => e.textContent = durumYaz(), 5000); };
const sayisi = v => Object.keys(v.metin).length + Object.keys(v.sayfa).length + Object.values(v.sayi).reduce((n, x) => n + Object.keys(x).length, 0) + v.arac.length;
const durumYaz = () => ayniMi(taslak, yayin) ? 'Yayındaki hâli' : 'Taslak: üyeler henüz görmüyor';
const degis = f => { gecmis.push(JSON.stringify(taslak)); if (gecmis.length > 80) gecmis.shift(); f(taslak); for (const k in taslak.sayi) if (!Object.keys(taslak.sayi[k]).length) delete taslak.sayi[k]; sakla(); };
const sakla = () => { hafiza.yaz(TASLAK, taslak); uygula(); cubuk.querySelector('.c-haber').textContent = durumYaz(); cubuk.querySelector('[data-c=geri]').disabled = !gecmis.length; cubuk.querySelector('[data-c=liste]').textContent = `Değişiklikler (${sayisi(taslak)})`; };
const cerceve = () => document.querySelector('#hesap iframe'), hesapta = () => location.hash.startsWith('#h/');
const cerceveYenile = () => { const f = cerceve(); if (f) f.contentWindow.location.reload(); };
const istek = async (y, o = {}) => { const g = () => fetch(SB + y, {cache: 'no-store', ...o, headers: {apikey: SB_KEY, 'Content-Type': 'application/json', Authorization: 'Bearer ' + oturum.token, ...o.headers}}); let r = await g(); if (r.status === 401 && await OTURUM.yenile(oturum, SB, SB_KEY)) r = await g(); if (r.status === 401) throw Error('Süre doldu. Yönetimden yeniden giriş yap, taslağın duruyor.'); if (!r.ok) throw Error('Kaydedilemedi (' + r.status + '). Taslağın duruyor.'); return r; };
const koy = (tablo, id, icerik) => istek(`/rest/v1/${tablo}?on_conflict=ittifak,id`, {method: 'POST', headers: {Prefer: 'resolution=merge-duplicates'}, body: JSON.stringify({ittifak: '_site', id, icerik})});
const oku1 = async (tablo, id) => (await (await istek(`/rest/v1/${tablo}?select=icerik&ittifak=eq._site&id=eq.${id}`)).json())[0]?.icerik;
async function kaydet(b) {
  if (rehberAcik) rehberBitir(); b.disabled = true; haber('Kaydediliyor...');
  try {
    const s = await oku1('yayinlar', 'canli'), eski = duz(s), son = s ? duz(birlestir(taban, taslak, eski)) : kop(taslak), g = await oku1('operasyon', 'gecmis-_site-canli');
    if (s) await koy('operasyon', 'gecmis-_site-canli', {liste: [...(g?.liste || []), eski].slice(-5)});
    await koy('yayinlar', 'canli', son); yayin = kop(son); taslak = kop(son); taban = kop(son); hafiza.yaz(ANAHTAR, yayin); gecmis = []; sakla(); haber('✓ Kaydedildi. Herkes görüyor.');
  } catch (h) { haber(h.message); }
  b.disabled = false;
}
function panelAc(ad, ...ic) { const u = el('div', null, 'c-ust'), x = dg('✕', () => panel.hidden = true); x.setAttribute('aria-label', 'Kapat'); u.append(el('h3', ad), x); panel.replaceChildren(u, ...ic); panel.hidden = false; panel.scrollTop = 0; }
/* ---------- yazıya dokun, değiştir ---------- */
const BASKA = [['#kod .bilet,#anaKod li', 'Hediye kodları Yönetim > Hediye kodları bölümünden değişir.'], ['#etkinlik>.izgara,#anaHafta .hafta,#anaYaklasan li,#sonrakiAd,#sonrakiZaman,#sonrakiSayac,#bugun .bsatir', 'Etkinlik adı ve saati Yönetim > Etkinlik tarihleri bölümünden değişir.'], ['#plan>div,#anaPlan', 'Plan Operasyon odasından değişir.'], ['#kurallar>div', 'Kurallar Operasyon odası > Kurallar bölümünden değişir.'], ['.tliste,.thbilgi,.harita,.tbizim', 'Tesis sahipleri Operasyon odası > Tesisler ve kale bölümünden değişir.'], ['.ozelsayfa', 'Bu sayfa Yönetim > Sayfalar bölümünden değişir.'], ['.canliarac', 'Bu hesaplayıcıyı üstteki "+ Hesaplayıcı" bölümünden değiştir.'], ['.sayac,[translate=no],input,select,textarea', 'Bu alan kendiliğinden dolar, elle değişmez.']];
const HESAP_SONUC = '#ihtiyac,.sonuc,#u,#surekutu,#guckutu';
function dokun(ev) {
  if (kip !== 'yaz' || ev.target.closest('.c-cubuk,.c-panel,[contenteditable=true]')) return;
  ev.preventDefault(); ev.stopPropagation(); const d = ev.target.ownerDocument, e = ev.target, bas = BASKA.find(([s]) => e.closest(s));
  if (d === document && e.closest('.byazisayfa>article')) return rehberAc();
  if (bas) return haber(bas[1]); if (d !== document && e.closest(HESAP_SONUC)) return haber('Bu bir hesap sonucu. Sayıları "Hesap sayıları" bölümünden değiştir.');
  const p = d.caretRangeFromPoint?.(ev.clientX, ev.clientY)?.startContainer || d.caretPositionFromPoint?.(ev.clientX, ev.clientY)?.offsetNode, var_ = n => n?.nodeType === 3 && n.nodeValue.trim() && e.contains(n);
  let n = var_(p) ? p : null; if (!n) { const w = d.createTreeWalker(e, 4); while ((n = w.nextNode()) && !n.nodeValue.trim()); } if (!n || e === d.body || e.matches('main,section')) return haber('Bir yazının üstüne dokun.');
  metinPaneli(n);
}
function metinPaneli(n) {
  const asil = (n.__tr ?? n.nodeValue), k = anahtari(n, asil), a = el('textarea'), l = el('label', 'Yeni yazı'), b = asil.trim(); a.value = taslak.metin[k] ?? b; a.rows = Math.min(8, 2 + Math.ceil(b.length / 40)); l.append(a);
  const e = n.parentElement; e.classList.add('c-secili'); setTimeout(() => e.classList.remove('c-secili'), 1500);
  const uy = dg('Uygula', () => { const v = a.value.trim(); degis(t => { if (v === b) delete t.metin[k]; else t.metin[k] = v; }); panel.hidden = true; haber(v ? 'Değişti. Üyeler Kaydet deyince görür.' : 'Yazı gizlendi. Üyeler Kaydet deyince görür.'); }, 'c-ana');
  panelAc('Yazıyı değiştir', el('p', 'İlk hâli: ' + b, 'c-kucuk'), l, uy, ...(k in taslak.metin ? [dg('İlk hâline dön', () => { degis(t => delete t.metin[k]); panel.hidden = true; })] : []), el('p', 'Boş bırakırsan yazı gizlenir. Aynı sayfada aynı yazı birden çok yerdeyse hepsi değişir; tablo hücreleri ayrı ayrı değişir.', 'c-kucuk')); a.focus(); a.select();
}
/* ---------- rehber: Word gibi doğrudan yaz ---------- */
function rehberAc() {
  const id = document.querySelector('main>.byazisayfa:not([hidden])')?.id; if (!id) return haber('Önce menüden bir rehber ya da oyun bilgisi sayfası aç.'); if (rehberAcik) return;
  if (document.documentElement.lang !== 'tr') { const d = document.querySelector('#dil'); d.value = 'tr'; d.dispatchEvent(new Event('change')); }
  rehberAcik = id; const k = rehberKutu(id); k.contentEditable = 'true'; k.classList.add('c-yaz'); for (const s of k.querySelectorAll('.kadroresim,img')) s.contentEditable = 'false'; k.focus();
  const sec = () => { const s = getSelection(), e = s.anchorNode && (s.anchorNode.nodeType === 3 ? s.anchorNode.parentElement : s.anchorNode); return e && k.contains(e) && e !== k ? e : k.lastElementChild; };
  const blok = e => { while (e.parentElement !== k) e = e.parentElement; return e; }, git = e => { const r = document.createRange(); r.selectNodeContents(e); const s = getSelection(); s.removeAllRanges(); s.addRange(r); e.scrollIntoView({block: 'center'}); };
  const ekle = e => { const s = sec(); s ? blok(s).after(e) : k.append(e); git(e.querySelector('li,td') || e); };
  const satir = () => { const r = sec()?.closest('tr'); if (!r) return haber('Önce tabloda bir satıra dokun.'); const y = el('tr'); y.append(...[...r.cells].map(() => el('td', '...'))); r.after(y); git(y.cells[0]); };
  const arac = el('div', null, 'c-dugmeler'); arac.append(dg('+ Başlık', () => ekle(el('h3', 'Yeni başlık'))), dg('+ Yazı', () => ekle(el('p', 'Yeni yazı'))), dg('+ Madde', () => { const l = sec()?.closest('li'), y = el('li', 'Yeni madde'); if (l) { l.after(y); git(y); } else { const u = el('ul'); u.append(y); ekle(u); } }), dg('+ Tablo', () => { const t = el('table'), b = el('tr'), r = el('tr'); b.append(el('th', 'Başlık 1'), el('th', 'Başlık 2')); r.append(el('td', '...'), el('td', '...')); t.append(b, r); ekle(t); }), dg('+ Tablo satırı', satir), dg('Kalın', () => document.execCommand('bold')), dg('Seçili satırı sil', () => { const e = sec(), s = e?.closest('li,tr') || e && blok(e); if (s) { const u = s.parentElement; s.remove(); if (u !== k && !u.textContent.trim()) (u.closest('table') || u).remove(); } }));
  panelAc('Rehberi düzenle', el('p', 'Sayfadaki yazıya dokun ve doğrudan yaz. Kahraman, asker ve eşya adlarının resmi bitince kendiliğinden gelir.', 'c-kucuk'), arac, dg('Bitti', rehberBitir, 'c-ana'), dg('Vazgeç', () => rehberKapat()), ...(taslak.sayfa[id] != null ? [dg('Sayfayı ilk hâline döndür', () => { rehberKapat(); degis(t => delete t.sayfa[id]); })] : [])); panel.querySelector('.c-ust button').hidden = true;
}
function rehberKapat() { const k = rehberKutu(rehberAcik); rehberAcik = ''; k.contentEditable = 'false'; k.classList.remove('c-yaz'); k.__canli = null; k.dataset.canli = ''; panel.hidden = true; uygula(); }
function rehberBitir() { const id = rehberAcik, y = temizHtml(rehberKutu(id)); rehberKapat(); if (y === temizHtml(taslak.sayfa[id] ?? ilkSayfa[id])) return; degis(t => t.sayfa[id] = y); haber('Rehber değişti. Üyeler Kaydet deyince görür.'); }
/* ---------- hesaplayıcı sayıları ---------- */
const MALZEME = {meat: 'Et', wood: 'Odun', coal: 'Kömür', iron: 'Demir', steel: 'Çelik', Wood: 'Odun', Meat: 'Et', Coal: 'Kömür', Iron: 'Demir', 'Fire Crystals': 'Ateş kristali', 'fire-crystal': 'Ateş kristali', 'refined-fire-crystal': 'Rafine ateş kristali', 'fire-crystal-shard': 'Ateş kristali parçası', 'hardened-alloy': 'Sertleştirilmiş alaşım', 'polishing-solution': 'Parlatma solüsyonu', 'design-plans': 'Tasarım planı', 'lunar-amber': 'Ay kehribarı', 'charm-guide': 'Tılsım kılavuzu', 'charm-design': 'Tılsım tasarımı', 'charm-secrets': 'Tılsım sırrı', 'pet-food': 'Evcil hayvan yemi', kitap: 'Bilgi kitabı', yakinlik: 'Uzman tecrübesi', infantry: 'Piyade', lancer: 'Mızraklı', marksman: 'Nişancı', ad: 'Ad', g: 'Bölümler', 'essence-stones': 'Öz taşı', mithril: 'Mithril', 'enhancement-xp': 'Güçlendirme XP', 'taming-manual': 'Eğitim kitabı (evcil)', 'energizing-potion': 'Enerji iksiri', 'strengthening-serum': 'Güçlendirme serumu'};
/* Dizideki alanların adı: hangi veri, hangi derinlik */
const SEMA = {toplam: {2: ['Bölüm', 'Ad', 'Seviyeler'], 4: ['Malzemeler', 'Süre (saniye)', 'Güç']}, 'sef-ekipmani': {2: ['Ad', 'Malzemeler', 'Güç', 'Puan']}, 'sef-tilsimi': {2: ['Ad', 'Malzemeler', 'Güç', 'Puan']}, asker: {3: ['Seviye', 'Güç', 'Süre (saniye)', 'Malzemeler']}, binalar: {2: ['Ad', 'Seviyeler'], 4: ['Seviye', 'Süre (saniye)', 'Malzemeler', 'Gerekenler']}, 'etkinlik-puani': {4: ['Bölüm', 'Görevler'], 6: ['Görev', 'Puan']}, 'malzeme-cevirici': {2: ['Verilen', 'Verilen miktar', 'Alınan', 'Alınan miktar', 'Haftalık sınır']}, 'svs-planlayici': {2: ['Kod', 'Ad', 'Bir adet puanı', 'Günler', 'Birim']}, 'ayi-avi': {2: ['Güçlü kadro', 'Parasız kadro', 'Piyade %', 'Mızraklı %', 'Nişancı %']}, transfer: {2: ['Puan (milyon)', 'Bilet']}, kahramanlar: {2: ['Ad', 'Nadirlik', 'Sınıf', 'Nesil', 'Saldırı', 'Savunma', 'Resim', 'Yetenekler'], 4: ['Ad', 'Şans', 'Her kaç', 'Birim', 'Süre', 'Etkiler', 'Yıldızlar']}, cark: {2: ['Ödül', 'Miktar', 'Şans %']}, 'cark-esik': {2: ['Kaçıncı çevirme', 'Ek parça']}, 'ayaz-servet': {2: ['Ad', 'Şanslar'], 4: ['Taş', 'Şans %']}};
const KILIT = {'svs-planlayici': [0], kahramanlar: [1, 2, 6]};
const ADI = {cark: 'Çark ödülleri', 'cark-esik': 'Eşik ödülleri', mia: 'Küre bedelleri', vip: 'VIP puanları', 'hayat-agaci-oz': 'Hayat özü', 'hayat-agaci-uretim': 'Saatlik üretim', 'hayat-agaci-kamp': 'Kereste kampı', 'ayaz-servet': 'Ayaz Servet', 'sef-ekipmani': 'Şef ekipmanı', 'sef-tilsimi': 'Şef tılsımı', asker: 'Asker', binalar: 'Binalar', arastirma: 'Araştırma', 'evcil-hayvan': 'Evcil hayvan', uzman: 'Uzman', 'kahraman-ekipmani': 'Kahraman ekipmanı', 'etkinlik-puani': 'Etkinlik puanı', 'malzeme-cevirici': 'Malzeme çevirici', 'svs-planlayici': 'SvS planlayıcısı', 'ayi-avi': 'Ayı Avı', transfer: 'Eyalet transferi', kahramanlar: 'Kahramanlar'};
const BAS_AD = {mia: 'Küre', vip: 'VIP', 'hayat-agaci-oz': 'Hayat özü, seviye', 'hayat-agaci-uretim': 'Saatlik üretim, seviye', 'hayat-agaci-kamp': 'Kereste kampı, seviye'};
function sayiPaneli(ad, yol = []) {
  const w = cerceve()?.contentWindow, H = w?.CANLI_HAM; if (!hesapta() || !H) return haber('Önce bir hesaplayıcı aç.'); const adlar = Object.keys(H); if (!adlar.length) return haber('Bu araçta değiştirilecek sayı yok.');
  if (!ad && adlar.length > 1) return panelAc('Hesap sayıları', ...adlar.map(x => dg((ADI[x] || x) + ' ›', () => sayiPaneli(x), 'c-satir')));
  ad ||= adlar[0]; const bul = k => yol.reduce((v, x) => v?.[x], k), ham = bul(H[ad]), V = bul(w.CANLI_VERI[ad]), sema = SEMA[ad] || SEMA[w.CANLI_SEMA?.[ad]] || {};
  const adYeri = (sema[yol.length + 2] || []).indexOf('Ad'), ilk = v => typeof v === 'string' ? v : adYeri >= 0 && typeof v?.[adYeri] === 'string' ? v[adYeri] : Array.isArray(v) ? v.map(x => typeof x === 'string' && x ? x : '').filter(Boolean).slice(0, 2).pop() || '' : v?.ad || '', ismi = (k, i) => MALZEME[k] || sema[yol.length + 1]?.[k] && Array.isArray(ham) && sema[yol.length + 1][k] || (Array.isArray(ham) ? BAS_AD[ad] ? `${BAS_AD[ad]} ${+k + 1}` : `${ilk(ham[k]) || +k + 1}` : ilk(ham[k]) || k);
  const ust = el('div', null, 'c-dugmeler'); if (yol.length || adlar.length > 1) ust.append(dg('‹ Geri', () => yol.length ? sayiPaneli(ad, yol.slice(0, -1)) : sayiPaneli()));
  const l = Object.keys(ham).map(k => {
    const h = ham[k], isim = CEVIRI.cevir(String(ismi(k))), tam = [...yol, k].join('/'), degisik = Object.keys(taslak.sayi[ad] || {}).some(x => x === tam || x.startsWith(tam + '/'));
    if (h && typeof h === 'object') return Object.keys(h).length ? dg(`${isim} ›`, () => sayiPaneli(ad, [...yol, k]), 'c-satir' + (degisik ? ' c-degisik' : '')) : null;
    if (h === null || KILIT[ad]?.includes(+k) && yol.length === 1) return null;
    const e = el('label', isim, degisik ? 'c-degisik' : ''), i = el('input'); i.type = typeof h === 'number' ? 'number' : 'text'; i.step = 'any'; i.value = V[k]; e.append(i, el('small', degisik ? 'İlk hâli: ' + h : ''));
    i.onchange = () => { const v = typeof h === 'number' ? +i.value : i.value.trim(); if (i.value.trim() === '' || typeof v === 'number' && !(v >= 0 && Number.isFinite(v))) { i.value = V[k]; return haber('Geçerli bir sayı yaz.'); } degis(t => { const s = t.sayi[ad] ||= {}; if (v === h) delete s[tam]; else s[tam] = [v, h]; }); V[k] = v; e.className = v === h ? '' : 'c-degisik'; e.lastChild.textContent = v === h ? '' : 'İlk hâli: ' + h; yenile = true; haber('Değişti. Sonuçlara yansıması için "Uygula"ya dokun.'); }; return e;
  }).filter(Boolean);
  let yenile = false; const ara = el('input'); ara.type = 'search'; ara.placeholder = 'Listede ara'; ara.setAttribute('aria-label', 'Listede ara'); ara.oninput = () => l.forEach(x => x.hidden = !x.textContent.toLocaleLowerCase('tr').includes(ara.value.toLocaleLowerCase('tr')));
  panelAc('Hesap sayıları', ust, ...(l.length > 8 ? [ara] : []), ...l, dg('Uygula', () => { cerceveYenile(); haber('✓ Hesaplayıcı yeni sayılarla açıldı.'); }, 'c-ana'), el('p', 'Yalnızca değiştirdiğin sayı saklanır. Eski hâline döndürmek için ilk değerini yaz.', 'c-kucuk'));
}
/* ---------- kendi hesaplayıcın ---------- */
function aracPaneli(a) {
  if (!a) return panelAc('Kendi hesaplayıcıların', el('p', 'Her satır bir ad ve bir katsayıdır. Üye miktarı yazar, site çarpıp toplar.', 'c-kucuk'), ...taslak.arac.map(x => dg(x.ad + ' ›', () => aracPaneli(kop(x)), 'c-satir')), dg('+ Yeni hesaplayıcı', () => aracPaneli({id: 'k-' + Math.random().toString(36).slice(2, 8), ad: '', aciklama: '', birim: 'puan', satirlar: [['', 1]]}), 'c-ana'));
  const al = (m, k, n) => { const l = el('label', m), i = el('input'); i.value = a[k] || ''; i.maxLength = n; i.oninput = () => a[k] = i.value; l.append(i); return l; }, liste = el('div'), ciz = () => liste.replaceChildren(...a.satirlar.map((s, i) => { const r = el('div', null, 'c-ikili'), x = el('input'), y = el('input'); x.value = s[0]; x.placeholder = 'Ad, örn. Mithril'; x.maxLength = 60; x.oninput = () => s[0] = x.value; y.type = 'number'; y.step = 'any'; y.value = s[1]; y.setAttribute('aria-label', 'Katsayı'); y.oninput = () => s[1] = +y.value || 0; const sil = dg('✕', () => { a.satirlar.splice(i, 1); ciz(); }); sil.setAttribute('aria-label', 'Satırı sil'); r.append(x, y, sil); return r; })); ciz();
  panelAc('Hesaplayıcı', al('Adı', 'ad', 40), al('Açıklama', 'aciklama', 120), al('Sonucun birimi', 'birim', 20), el('h4', 'Satırlar: ad ve katsayı'), liste, dg('+ Satır', () => { a.satirlar.push(['', 1]); ciz(); }), dg('Uygula', () => { a.satirlar = a.satirlar.filter(s => s[0].trim()); if (!a.ad.trim() || !a.satirlar.length) { ciz(); return haber('Bir ad ve en az bir satır yaz.'); } degis(t => { const i = t.arac.findIndex(x => x.id === a.id); i < 0 ? t.arac.push(a) : t.arac[i] = a; }); location.hash = '#' + a.id; aracPaneli(); haber('Hesaplayıcı eklendi. Üyeler Kaydet deyince görür.'); }, 'c-ana'), ...(taslak.arac.some(x => x.id === a.id) ? [dg('Bu hesaplayıcıyı sil', () => { if (!confirm('Bu hesaplayıcı silinsin mi?')) return; degis(t => t.arac = t.arac.filter(x => x.id !== a.id)); location.hash = '#araclar'; aracPaneli(); }, 'c-sil')] : []), dg('‹ Geri', () => aracPaneli()));
}
/* ---------- değişiklik listesi ve yedek ---------- */
function listePaneli() {
  const s = [], satir = (yer, eski, yeni, geri) => { const d = el('div', null, 'c-kayit'); d.append(el('b', yer), el('p', eski && `${eski} → ${yeni || '(gizli)'}`), dg('İlk hâline dön', () => { degis(geri); if (hesapta()) cerceveYenile(); listePaneli(); })); s.push(d); };
  for (const [k, v] of Object.entries(taslak.metin)) { const [y, , ...m] = k.split('|'); satir((y === 'genel' ? 'Üst başlık ve menü' : document.querySelector(`#${CSS.escape(y)}>h2`)?.textContent.trim()) || aracBilgi(y + '.html')[0], m.join('|'), v, t => delete t.metin[k]); }
  for (const id in taslak.sayfa) satir('Rehber: ' + (document.querySelector(`#${CSS.escape(id)}>h2`)?.textContent.trim() || id), '', '', t => delete t.sayfa[id]);
  for (const ad in taslak.sayi) for (const [y, v] of Object.entries(taslak.sayi[ad])) satir('Sayı: ' + (ADI[ad] || CEVIRI.cevir(ad)), String(v?.[1]), String(v?.[0]), t => delete t.sayi[ad][y]);
  for (const a of taslak.arac) satir('Hesaplayıcı: ' + a.ad, '', '', t => t.arac = t.arac.filter(x => x.id !== a.id));
  const f = el('input'); f.type = 'file'; f.accept = '.json,application/json'; f.hidden = true;
  f.onchange = async () => { try { const y = JSON.parse(await f.files[0].text()); if (y.tur !== 'ash-canli') throw 0; if (!confirm(`${String(y.tarih).slice(0, 10)} yedeği açılsın mı? Taslağın değişir, Geri al ile dönebilirsin.`)) return; degis(() => taslak = duz(y.canli)); if (hesapta()) cerceveYenile(); listePaneli(); haber('Yedek açıldı. Beğenirsen Kaydet.'); } catch { haber('Bu dosya bir düzenleme yedeği değil.'); } };
  const eski = dg('Önceki kayıtlar', async () => { try { const g = (await oku1('operasyon', 'gecmis-_site-canli'))?.liste || []; panelAc('Önceki kayıtlar', ...(g.length ? [...g].reverse().map((x, i) => dg(`${i + 1} önceki kayıt (${sayisi(duz(x))} değişiklik)`, () => { degis(() => taslak = duz(kop(x))); if (hesapta()) cerceveYenile(); haber('Eski kayıt açıldı. Beğenirsen Kaydet.'); }, 'c-satir')) : [el('p', 'Henüz önceki kayıt yok.')]), dg('‹ Geri', listePaneli)); } catch (h) { haber(h.message); } });
  const b = el('div', null, 'c-dugmeler'); b.append(dg('site-yedek.json indir', () => { const a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({tur: 'ash-canli', tarih: new Date().toISOString(), canli: taslak}, null, 1)], {type: 'application/json'})); a.download = 'site-yedek.json'; a.click(); }), dg('Yedek yükle', () => f.click()), eski, f);
  panelAc('Değişiklikler', b, ...(s.length ? s : [el('p', 'Henüz değişiklik yok.')]));
}
function kipSec(k) { if (rehberAcik) return; kip = k; for (const b of cubuk.querySelectorAll('[data-k]')) { b.classList.toggle('secili', b.dataset.k === k); b.setAttribute('aria-pressed', b.dataset.k === k); } document.body.classList.toggle('c-duzen', k === 'yaz'); }
const cerceveBagla = () => { const f = cerceve(), d = f?.contentDocument; if (!d?.body || d.__canli || !taslak) return; d.__canli = 1; d.addEventListener('click', dokun, true); };
const gezinti = e => { if (rehberAcik && location.hash !== '#' + rehberAcik) { e?.stopImmediatePropagation(); location.hash = '#' + rehberAcik; } else if (panel) panel.hidden = true; };
window.canliAc = o => {
  if (taslak || !o?.token) return; oturum = o; const p = document.querySelector('#yonetimPencere'); if (p?.open) { const f = p.onclose; p.onclose = null; p.close(); setTimeout(() => p.onclose = f, 300); }
  taban = kop(yayin); taslak = kop(yayin); gecmis = []; try { sessionStorage.setItem('canli_acik', '1'); } catch {}
  cubuk = el('div', null, 'c-cubuk'); panel = el('aside', null, 'c-panel'); panel.hidden = true; const et = (b, k) => { b.dataset.c = k; return b; }, kp = (m, k) => { const b = dg(m, () => kipSec(k)); b.dataset.k = k; return b; }, h = el('span', '', 'c-haber'); h.setAttribute('role', 'status');
  const kay = dg('Kaydet', () => kaydet(kay), 'c-ana'), sira = el('div', null, 'c-sira');
  sira.append(kp('✏️ Düzenle', 'yaz'), kp('🧭 Gez', 'gez'), dg('Rehberi düzenle', rehberAc), dg('Hesap sayıları', () => sayiPaneli()), dg('+ Hesaplayıcı', () => aracPaneli()), et(dg('↶ Geri al', () => { if (!gecmis.length || rehberAcik) return; taslak = JSON.parse(gecmis.pop()); sakla(); if (hesapta()) cerceveYenile(); panel.hidden = true; }), 'geri'), et(dg('Değişiklikler', listePaneli), 'liste'), dg('Kutular ve renkler', () => { if (rehberAcik) return; canliKapat(); window.duzenAc?.(oturum); }));
  const alt = el('div', null, 'c-alt'); alt.append(h, kay, dg('Kapat', () => canliKapat())); cubuk.append(sira, alt); document.body.append(cubuk, panel); document.body.classList.add('c-acik');
  document.addEventListener('click', dokun, true); addEventListener('hashchange', gezinti, true); canliAc.z = setInterval(cerceveBagla, 500); addEventListener('beforeunload', uyar); kipSec('yaz');
  const eski = hafiza.al(TASLAK); if (eski && !ayniMi(duz(eski), yayin)) { gecmis.push(JSON.stringify(taslak)); taslak = duz(eski); sakla(); haber('Yarım kalan taslağın açıldı. İstemezsen Geri al.'); } else { sakla(); haber('Bir yazıya dokun, değiştir. Sayfalar arasında gezmek için "Gez"e geç.'); }
  if (hesapta()) cerceveYenile();
};
const uyar = e => { if (taslak && !ayniMi(taslak, yayin)) e.preventDefault(); };
function canliKapat() { if (rehberAcik) rehberBitir(); taslak = null; try { sessionStorage.removeItem('canli_acik'); } catch {} clearInterval(canliAc.z); document.removeEventListener('click', dokun, true); removeEventListener('hashchange', gezinti, true); removeEventListener('beforeunload', uyar); cubuk.remove(); panel.remove(); document.body.classList.remove('c-acik', 'c-duzen'); uygula(); if (hesapta()) cerceveYenile(); }
const st = el('style'); st.textContent = `
.canliarac td:first-child{width:45%;min-width:130px;overflow-wrap:normal}.canliarac td input{width:100%;min-height:44px;box-sizing:border-box;font-size:16px}.canliarac td:last-child,.canliarac th:last-child{text-align:end}.c-acik #sorAc,.c-acik .sor-dugme{display:none!important}
.c-cubuk{position:fixed;z-index:60;left:0;right:0;top:0;background:#0b0f16;border-bottom:1px solid #2b3a50;padding:8px 12px;display:grid;gap:6px;color:#e9eef5;font:500 .95rem Barlow,system-ui,sans-serif}.c-sira{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}.c-alt{display:flex;gap:6px;align-items:center}.c-haber{flex:1;min-width:0;color:#b4c0d2;font-size:.9rem}
.c-cubuk button,.c-panel button{flex:none;min-height:44px;padding:0 13px;border:1px solid #2b3a50;border-radius:9px;background:#1a2433;color:#e9eef5;font:600 .93rem Barlow,system-ui,sans-serif;cursor:pointer}.c-cubuk button:disabled{opacity:.4}.c-cubuk .secili{border-color:#fff;background:#33445e}.c-cubuk .c-ana,.c-panel .c-ana{background:#ff912e;border-color:#ff912e;color:#1d0f02}
.portal.c-acik{padding-top:112px}.portal.c-acik #menu{top:112px}.c-duzen main,.c-duzen #menu{cursor:text}.c-duzen main :is(h2,h3,p,li,td,th,b,span,small,label,a):hover{outline:1px dashed #ffffff66;outline-offset:2px}.c-secili{outline:2px solid #ff912e!important;outline-offset:3px}.c-yaz{outline:2px solid #ff912e;outline-offset:4px;cursor:text}
.c-panel{position:fixed;z-index:61;top:112px;right:0;bottom:0;width:min(360px,100%);overflow:auto;overscroll-behavior:contain;padding:14px 16px 60px;background:#111925;border-inline-start:1px solid #2b3a50;color:#e9eef5;font:500 .95rem Barlow,system-ui,sans-serif}.c-panel>button{display:block;width:100%;margin-top:8px}.c-panel .c-satir{text-align:start}.c-panel .c-sil{color:#ff9d96}
.c-ust{display:flex;align-items:center;gap:8px}.c-ust h3{flex:1;margin:0;font-size:1.25rem}.c-panel label{display:block;margin-top:10px;color:#b4c0d2}.c-panel input:not([type=file]),.c-panel textarea{display:block;width:100%;box-sizing:border-box;min-height:44px;margin-top:4px;padding:8px 10px;border:1px solid #2b3a50;border-radius:9px;background:#0b0f16;color:#e9eef5;font:inherit;font-size:16px}.c-panel [hidden]{display:none!important}
.c-kucuk{color:#9fb0c8;font-size:.87rem;overflow-wrap:anywhere}.c-dugmeler{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.c-ikili{display:grid;grid-template-columns:minmax(0,1fr) 84px 44px;gap:6px}.c-panel .c-ikili button{align-self:end;padding:0}.c-panel .c-degisik{color:#ffbd73;border-color:#ff912e}.c-kayit{padding:10px 0;border-top:1px solid #222d3d}.c-kayit p{margin:4px 0 8px;overflow-wrap:anywhere;color:#b4c0d2}.c-panel small{display:block;color:#9fb0c8}
@media(max-width:699px){.c-panel{top:auto;height:56vh;border:0;border-top:1px solid #2b3a50;border-radius:16px 16px 0 0}.c-acik main{padding-bottom:60vh}.c-acik .kisayollar{display:none}}`; document.head.append(st);
})();
