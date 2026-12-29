/* Sitenin üyelik tarafı: ilk girişte tanışma, isimle karşılama, Üyeler sayfası ve "Eyaletimize katıl".
   Veritabanı kurulumu (kurulum-uyeler) yapılmadıysa tanışma ve Üyeler hiç görünmez, site eskisi gibi çalışır. */
(() => {
if (!$('#ana') || !window.UYE) return;
const U = UYE, ben = () => { const u = hafiza.al('uye'); return u && typeof u === 'object' ? u : null; };
const basla0 = {apikey: SB_KEY}, etiketi = id => [...$('#ittifak').options].find(o => o.value === id)?.text || id, ham = x => { x.translate = false; return x; };
const dg = (m, f, s) => { const b = el('button', m, s); b.type = 'button'; b.onclick = f; return b; };
const oku2 = async y => { const r = await fetch(SB + '/rest/v1/' + y, {headers: basla0, cache: 'no-store'}); if (!r.ok) throw Error(r.status); return r.json(); };
const depo = new Map();
const uyeOku = (itt, taze) => { if (taze || !depo.has(itt)) { const s = oku2(`uyeler?select=ad,rutbe&ittifak=eq.${encodeURIComponent(itt)}&durum=eq.onayli&order=id.asc&limit=1000`); depo.set(itt, s); s.catch(() => depo.delete(itt)); } return depo.get(itt); };
const katil = (itt, ad, eski) => fetch(SB + '/rest/v1/rpc/uye_katil', {method: 'POST', headers: {...basla0, 'Content-Type': 'application/json'}, body: JSON.stringify({p_itt: itt, p_ad: ad, p_eski: eski || null})}).then(r => r.ok ? r.json() : null).catch(() => null);
function hatirla(itt, s, ad) {
  const eski = ben(); hafiza.yaz('uye', {itt, ad: s.ad || ad, durum: s.durum});
  const p = hafiza.al('profil', {}); if (!p.ad || p.ad === eski?.ad) { hafiza.yaz('profil', {...p, ad: s.ad || ad}); planAra = s.ad || ad; }
  window.benimCiz?.();
  if (ittifak !== itt) { $('#ittifak').value = itt; $('#ittifak').dispatchEvent(new Event('change', {bubbles: true})); }
}
const HATA = {gecersiz: 'Bu isim uygun değil. 2 ile 30 harf arasında yaz.', dolu: 'Şu an çok istek var. Biraz sonra tekrar dene.', yavas: 'Şu an çok istek var. Biraz sonra tekrar dene.', red: 'Bu isim listeye alınmadı. Yanlışlık varsa oyunda R4’üne yaz.'};
/* ---------- tanışma penceresi ---------- */
function tanis(degis, ornek) {
  return new Promise(bitti => {
    const u = ben(), d = el('dialog', null, 'tanis'), f = el('form'), sec = el('div', null, 'tanisitt'), l = el('label', 'Oyundaki adın'), i = el('input'), h = el('p', null, 'tanishata'), b = el('button', degis ? 'Kaydet' : 'Katıl', 'dugme ana');
    const ops = [...$('#ittifak').options]; let secili = degis ? u?.itt : ops.length === 1 ? ops[0].value : '';
    const ciz = () => sec.replaceChildren(...ops.map(o => { const x = dg(o.text, () => { secili = o.value; ciz(); if (!i.value) i.focus(); }, secili === o.value ? 'secili' : ''); x.setAttribute('aria-pressed', secili === o.value); return ham(x); })); ciz();
    i.maxLength = 30; i.autocomplete = 'nickname'; i.placeholder = 'Oyundaki gibi yaz'; i.value = degis ? u?.ad || '' : hafiza.al('profil', {}).ad || ''; l.append(i); h.setAttribute('role', 'alert'); b.type = 'submit';
    const cik = dg(degis ? 'Vazgeç' : 'Sadece bakıyorum', () => d.close(), 'tanisgec'), alt = el('div', null, 'tanisalt'); alt.append(b, cik);
    f.append(el('h2', degis ? 'İsmini değiştir' : 'Hoş geldin!'), el('p', degis ? 'Yeni ismin, R4 onayladıktan sonra listede değişir.' : 'Bir kez yaz, seni bir daha sormadan tanıyalım.', 'soluk'), el('h3', 'İttifakın'), sec, l, h, alt, el('p', 'Adın, R4 onayladıktan sonra ittifakının üye listesinde herkese görünür.', 'tanisnot'));
    if (!degis) { const a = el('a', 'Bu eyalette değilim, katılmak istiyorum', 'taniskatil'); a.href = '#katil'; a.onclick = () => d.close(); f.append(a); }
    let sonuc = null;
    f.onsubmit = async ev => {
      ev.preventDefault(); if (ornek) return; const ad = i.value.trim().replace(/\s+/g, ' '); if (!secili) return h.textContent = 'Önce ittifakına dokun.'; if (ad.length < 2) { h.textContent = 'Oyundaki adını yaz.'; return i.focus(); }
      b.disabled = true; h.textContent = 'Gönderiliyor...'; const s = await katil(secili, ad, degis && u?.itt === secili && U.ozu(u.ad) !== U.ozu(ad) ? u.ad : null); b.disabled = false;
      if (!s) return h.textContent = 'Gönderilemedi. İnternetini kontrol edip tekrar dene.';
      if (HATA[s.durum]) return h.textContent = HATA[s.durum];
      hatirla(secili, s, ad); sonuc = s; d.close();
    };
    d.onclose = () => { d.remove(); if (ornek) return bitti(null); if (!degis && !sonuc) hafiza.yaz('uye', {bak: true}); bitti(sonuc); uyeCiz(true); };
    d.append(f); for (const [k, e] of Object.entries({baslik: 0, aciklama: 1, ittifakyazi: 2, ittifaklar: 3, ad: 4, uyari: 5, dugmeler: 6, not: 7, katil: 8})) if (f.children[e]) f.children[e].dataset.ek = k; if (ornek) d.classList.add('ornek'); if (degis) d.dataset.degis = '';
    document.body.append(d); if (ornek) return d.show(); d.showModal(); if (secili) i.focus(); else sec.querySelector('button')?.focus();
  });
}
/* ---------- karşılama: isim, rütbe, sıradaki etkinlik ve kurucunun mesajı tek kutuda ---------- */
const eskiKarsilama = window.karsilama;
function selamla(rutbe, yeni, ornek) {
  const u = ornek ? {ad: 'panda', itt: ittifak} : ben(); if (!u?.ad) return eskiKarsilama(); $('#karsilama')?.remove();
  const it = etiketi(u.itt), k = ayar.karsilama, mesaj = k?.aktif && k.metin?.trim(), sira = u.itt === ittifak && sonTakvim.filter(x => +new Date(x.utc) > Date.now())[0];
  const d = el('div'), g = el('p'), x = el('button', '✕', 'ince'), cizgi = el('i'), sn = Math.max(mesaj ? Math.min(60, Math.max(3, +k.sure || 8)) : 0, 7);
  const bas = el('span', null, 'selamad'); bas.append(el('span', (U.SIMGE[rutbe] || '❄️') + ' '), el('span', 'Hoş geldin'), ' ', ham(el('span', u.ad)), '!'); g.append(bas);
  const alt = (m, c) => { const s = el('small', m); if (c === false) ham(s); g.append(s); };
  if (rutbe === 'R5') { const s = el('small'); s.append(ham(el('span', it)), ' ', el('span', 'lideri burada.')); g.append(s); } else alt(rutbe === 'R4' ? it + ' R4' : it, false);
  if (yeni === 'bekliyor') alt('Kaydın alındı. R4 onaylayınca listede görünürsün.');
  if (sira && window.CICEK?.ozel(u.ad)) { const f = Math.max(1, Math.round((new Date(sira.utc) - Date.now()) / 6e4)), s = el('small'), gn = Math.floor(f / 1440), st = Math.floor(f % 1440 / 60); s.append(el('span', 'Sıradaki etkinlik'), ': ', el('span', sira.ad), ', ', el('span', gn ? `${gn} gün ${st} saat sonra` : st ? `${st} saat ${f % 60} dakika sonra` : `${f} dakika sonra`)); g.append(s); }
  if (mesaj) g.append(el('span', k.metin.trim(), 'selammesaj'));
  d.id = 'karsilama'; d.className = 'selam'; d.setAttribute('role', 'status'); x.type = 'button'; x.setAttribute('aria-label', 'Kapat'); cizgi.style.animationDuration = sn + 's';
  const git = () => { d.classList.add('git'); setTimeout(() => d.remove(), 400); }; x.onclick = git; d.append(g, x, cizgi); document.body.append(d); if (ornek) return;
  if (window.CICEK?.ozel(u.ad)) return CICEK.ac(d, g, git);
  let son = Date.now(), gecen = 0; const z = setInterval(() => { const n = Date.now(); if (!document.hidden) gecen += n - son; son = n; if (!d.isConnected || gecen >= sn * 1000) { clearInterval(z); if (d.isConnected) git(); } }, 200);
}
window.tanisAc = async () => { const s = await tanis(); if (s) selamla(s.rutbe, s.durum); };
window.karsilama = async () => {
  const bekle = async () => { for (let i = 0; i < 20 && !sonTakvim.length; i++) await new Promise(r => setTimeout(r, 150)); };
  let u = ben(), l = null; try { l = await uyeOku(u?.itt || ittifak); } catch {}
  const evde = ['', '#ana', '#uyeler'].includes(location.hash);
  if (!u && l && evde && !document.querySelector('dialog[open]')) { const s = await tanis(); if (s) { await bekle(); return selamla(s.rutbe, s.durum); } return eskiKarsilama(); }
  let gorduk = false; try { gorduk = !!sessionStorage.getItem('uye_selam'); sessionStorage.setItem('uye_selam', '1'); } catch {}
  if (!u?.ad || gorduk) return eskiKarsilama();
  await bekle(); const m = l?.find(x => U.ozu(x.ad) === U.ozu(u.ad)); if (m && u.durum !== 'onayli') hafiza.yaz('uye', {...u, durum: 'onayli'}); selamla(m?.rutbe);
};
/* ---------- sekmeler ---------- */
const sekme = () => { const d = el('div', null, 'anasekme'); d.setAttribute('role', 'navigation'); d.setAttribute('aria-label', 'Ana sayfa bölümleri'); for (const [h, m, s] of [['#ana', '🏠 Ana sayfa', ''], ['#uyeler', '👥 Üyeler', 'uyesek'], ['#katil', '❄️ Eyaletimize katıl', 'katilsek']]) { const a = el('a', m, s); a.href = h; if (s === 'uyesek') a.append(ham(el('em'))); d.append(a); } return d; };
const bolum = (id, ad, alt) => { const s = el('section'); s.id = id; s.hidden = true; s.append(el('h2', ad), el('p', alt, 'sayfaalt')); $('#ana').after(s); return s; };
const sk = bolum('katil', 'Eyaletimize katıl', 'Eyaletimizi ve ittifaklarımızı tanı, sana uygun olana yaz.'), su = bolum('uyeler', 'Üyeler', 'Seçili ittifakın üyeleri. Başka ittifak için üstteki listeyi değiştir.');
const ust = sekme(); $('#ana').before(ust);   // sekmeler bölümlerin dışında durur, sayfa düzeni onları oynatmaz
const menuBag = (h, m, once) => { const y = $(`#menu > a[href="${once}"]`); if (!y) return; const a = el('a'); a.href = h; a.append(el('span', m)); y.before(a); return a; };
const mu = menuBag('#uyeler', '👥 Üyeler', '#plan'); menuBag('#katil', '❄️ Eyaletimize katıl', '#kod');
const isaret = () => { const acik = [...document.querySelectorAll('main > section')].find(s => !s.hidden)?.id || 'ana'; ust.hidden = !['ana', 'uyeler', 'katil'].includes(acik); document.querySelectorAll('.anasekme a').forEach(a => { const v = a.getAttribute('href') === '#' + acik; a.classList.toggle('secili', v); v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); };
const uyeVar = v => { document.querySelectorAll('.uyesek').forEach(a => a.hidden = !v); if (mu) mu.hidden = !v; };
uyeVar(false);
/* ---------- Üyeler: her parça ayrı kutu, "Siteyi düzenle" hepsini taşır ---------- */
const kutucuk = (sec, id, s) => { const d = el('div', null, s); d.id = id; d.hidden = true; sec.append(d); return d; };
const UK = {ben: kutucuk(su, 'ub-ben', 'kart uyeben'), suz: kutucuk(su, 'ub-suz', 'uyesuz'), ara: kutucuk(su, 'ub-ara', 'uyearama'), bos: kutucuk(su, 'ub-bos', 'uyebos')};
for (const r of U.RUTBE) UK[r] = kutucuk(su, 'ub-' + r.toLowerCase(), 'uyegrup ' + r.toLowerCase());
const RUTBE_RESMI = {R5: 'events/hall-of-chief.png', R4: 'events/trusted-chief.png', R3: 'troops/infantry/infantry-t10.png', R2: 'troops/lancer/lancer-t10.png', R1: 'troops/marksman/marksman-t10.png'};
const rutbeResmi = r => { const i = el('img'); i.alt = ''; i.loading = 'lazy'; i.src = RESIM + RUTBE_RESMI[r]; i.onerror = () => i.replaceWith(el('i', U.SIMGE[r])); return i; };
const araKutu = el('input', null, 'adara'); araKutu.type = 'search'; araKutu.placeholder = 'Üye ara'; araKutu.setAttribute('aria-label', 'Üye ara'); araKutu.oninput = () => uyeListe(); UK.ara.append(araKutu);
let cizim = 0, uyeL = [], suzgec = '';
function uyeListe() {
  const q = U.ozu(araKutu.value), u = ben(), ara = uyeL.filter(m => U.ozu(m.ad).includes(q)); let gorunen = 0;
  UK.suz.replaceChildren(...['', ...U.RUTBE].map(r => { const b = dg(r || 'Hepsi', () => { suzgec = r; uyeListe(); }, (suzgec === r ? 'secili ' : '') + (r ? r.toLowerCase() : '')); b.setAttribute('aria-pressed', suzgec === r); b.append(ham(el('em', r ? uyeL.filter(m => m.rutbe === r).length : uyeL.length))); return b; }));
  for (const r of U.RUTBE) {
    const l = !suzgec || suzgec === r ? ara.filter(m => m.rutbe === r).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')) : [], k = UK[r], h = el('h3', r), ul = el('ul'); gorunen += l.length;
    h.append(ham(el('em', l.length))); ul.append(...l.map(m => { const li = el('li'); li.append(rutbeResmi(r), ham(el('span', m.ad))); if (r === 'R5') li.append(el('small', 'İttifak lideri')); if (u?.itt === ittifak && U.ozu(u.ad) === U.ozu(m.ad)) li.classList.add('benimki'); return li; }));
    k.replaceChildren(h, ul); k.hidden = !l.length;
  }
  UK.bos.hidden = !!gorunen; UK.bos.textContent = !uyeL.length ? 'Bu ittifakın listesi henüz boş. İlk sen katıl.' : q ? 'Bu isimde üye yok.' : 'Bu rütbede üye yok.';
}
async function uyeCiz(taze) {
  const itt = ittifak, no = ++cizim; let l; if (!itt) return;
  try { l = await uyeOku(itt, taze); uyeVar(true); } catch (h) { if (no !== cizim) return; if (+h.message >= 400) uyeVar(false); for (const k in UK) UK[k].hidden = true; UK.bos.hidden = false; UK.bos.textContent = 'Liste şu an okunamadı. Biraz sonra tekrar dene.'; return; }
  if (no !== cizim || itt !== ittifak) return; uyeL = l.map(x => ({...x, rutbe: U.rutbe(x.rutbe)}));
  document.querySelectorAll('.uyesek em').forEach(e => e.textContent = l.length || '');
  const u = ben(), y = el('div');
  if (u?.ad) { const m = uyeL.some(x => U.ozu(x.ad) === U.ozu(u.ad)), s = el('div', null, 'uyebens'); y.append(ham(el('b', u.ad)), el('span', u.itt !== itt ? etiketi(u.itt) : m ? 'Listedesin' : 'R4 onayı bekleniyor')); s.append(dg('İsmimi değiştir', () => tanis(true).then(r => { if (r) bildirimGoster(CEVIRI.cevir(r.durum === 'onayli' ? 'Kaydedildi' : 'R4 onayına gönderildi')); }), 'ince'), dg('Bu cihazda unut', () => { hafiza.yaz('uye', {bak: true}); uyeCiz(); }, 'ince')); UK.ben.replaceChildren(y, s); }
  else { y.append(el('b', 'Listede yok musun?'), el('span', 'İttifakını seç, adını yaz, R4 onaylasın.')); UK.ben.replaceChildren(y, dg('Listeye katıl', () => tanis().then(r => r && selamla(r.rutbe, r.durum)), 'dugme ana')); }
  UK.ben.hidden = false; UK.suz.hidden = !uyeL.length; UK.ara.hidden = uyeL.length < 9; uyeListe();
}
/* ---------- Eyaletimize katıl ---------- */
const KK = {ust: kutucuk(sk, 'kb-ust', 'katilust'), neden: kutucuk(sk, 'kb-neden', 'kart'), sart: kutucuk(sk, 'kb-sart', 'kart'), itt: kutucuk(sk, 'kb-itt'), adim: kutucuk(sk, 'kb-adim', 'kart katiladim')};
async function katilCiz() {
  let l = [], tak = []; try { [l, tak] = await Promise.all([oku2('yayinlar?select=ittifak,icerik&id=eq.katil'), oku2('veriler?select=ittifak,icerik&dosya=eq.etkinlikler').catch(() => [])]); } catch (h) { console.warn(h); }
  const g = U.katilDoldur(l.find(x => x.ittifak === '_site')?.icerik), no = ayar.state || '3104', p = hafiza.al('profil', {});
  const y = el('div'), h1 = el('h1', `${no} eyaletine gel`), im = el('img'); y.append(el('span', g.acik ? 'Yeni oyuncu alıyoruz' : 'Şu an yeni oyuncu almıyoruz', 'katildurum' + (g.acik ? '' : ' kapaliD')), h1, el('p', g.tanitim)); im.alt = ''; im.src = U.resimMi(g.gorsel) ? g.gorsel : RESIM + 'events/state-transfer-event.png'; im.onerror = () => im.remove(); if (U.resimMi(g.gorsel)) im.className = 'genis'; KK.ust.replaceChildren(y, im); KK.ust.hidden = false;
  const liste = (k, ad, d, tag = 'ul', ...ek) => { const u = el(tag); u.append(...d.map(x => el('li', x))); k.replaceChildren(el('h3', ad), u, ...ek); k.hidden = !d.length; };
  liste(KK.neden, 'Neden biz?', g.neden); liste(KK.sart, 'Beklentilerimiz', g.sart);
  const sirasi = [...$('#ittifak').options].map(o => o.value), kartlar = l.filter(x => sirasi.includes(x.ittifak) && !(g.gizli || []).includes(x.ittifak) && U.doluMu(x.icerik)).sort((a, b) => (a.icerik.alim === false) - (b.icerik.alim === false) || sirasi.indexOf(a.ittifak) - sirasi.indexOf(b.ittifak)), iz = el('div', null, 'ikartlar');
  iz.append(...kartlar.map(x => { const et = etiketi(x.ittifak), k = x.icerik; let alt; if (k.kime && k.alim !== false) alt = dg('Mesajı kopyala', () => kopyala(CEVIRI.dil === 'en' ? `Hi! I would like to join ${et} in state ${no}.${p.guc ? ` My power: ${p.guc}.` : ''}${p.ocak ? ` My furnace: ${p.ocak}.` : ''} Do you have room?` : `Merhaba! ${no} eyaletindeki ${et} ittifakına katılmak istiyorum.${p.guc ? ` Gücüm: ${p.guc}.` : ' Gücüm: '}${p.ocak ? ` Ocağım: ${p.ocak}.` : ' Ocağım: '} Yeriniz var mı?`), 'dugme ana'); return U.kart(et, k, tak.find(t => t.ittifak === x.ittifak)?.icerik?.etkinlikler, {alt}); }));
  KK.itt.replaceChildren(el('h2', 'İttifaklarımız'), kartlar.length ? iz : el('p', 'İttifak kartları hazırlanıyor. Kısa süre sonra yeniden bak.', 'kart')); KK.itt.hidden = false;
  const a = el('a', 'Kaç bilet gerekir? Hesapla', 'dugme'); a.href = '#h/transfer'; liste(KK.adim, 'Nasıl gelinir?', g.adim, 'ol', a, el('p', 'Transfer kuralları değişebilir. Taşınmadan önce oyundaki transfer ekranına bak.', 'soluk'));
}
/* Düzenleyici, pencereleri örnek olarak açar (ekduzen.js) */
window.UYE_ONIZLE = {tanis: () => tanis(false, true), selam: () => selamla('R4', '', true)};
const git = () => { isaret(); if (location.hash === '#uyeler') uyeCiz(true); if (location.hash === '#katil') katilCiz(); };
addEventListener('hashchange', git);
document.addEventListener('change', e => { if (e.target.id === 'ittifak') setTimeout(uyeCiz, 0); });
(async () => { for (let i = 0; i < 100 && !ittifak; i++) await new Promise(r => setTimeout(r, 100)); isaret(); sayfaGoster(); if (location.hash === '#katil') { for (let i = 0; i < 40 && !ayar.state; i++) await new Promise(r => setTimeout(r, 50)); katilCiz(); } uyeCiz(); })();
})();
