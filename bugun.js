/* "Bugün ne yapmalıyım", "Profilim", bakanlık sırası ve hatırlatıcı. Kişisel bilgiler yalnız bu cihazda durur. */
(() => {
const profil = () => hafiza.al('profil', {}), gunNo = z => Math.floor(+new Date(z) / 864e5);
const resimli = (ad, metin, sinif) => { const d = el('div', null, sinif), i = etkinlikResmi(ad), y = el('div'); d.append(i, y); y.append(...[metin].flat()); return d; };
/* Gün gün puan veren uzun etkinlikler: [takvimdeki ad, kaç gün, günler] */
const SVS = ['Şef tılsımı, ateş kristali, hızlandırma', 'Ateş kristali, hızlandırma, şans çarkı, kahraman parçası, bilgi kitabı', 'Evcil hayvan, şef tılsımı, şans çarkı, kahraman parçası, canavar avı', 'Şef tılsımı, öz taşı, mithril, asker eğitme', 'Evcil hayvan, şef ekipmanı, öz taşı, mithril, ateş kristali, hızlandırma', 'Savaş günü: geçit 10:00 UTC, kale savaşı 12:00 UTC'];
const UZUN = {'SvS Eyalet Gücü': [6, SVS, '#h/svs-planlayici'], 'Buz Alanı Kralı': [7, null, '#h/etkinlik-puan%C4%B1'], 'Şefler Salonu': [6, null, '#h/etkinlik-puan%C4%B1'], 'İttifak Kapışması': [6, null, '#h/etkinlik-puan%C4%B1'], 'İttifak Seferberliği': [6, null, '#b-ittifak-etkinlikleri'], 'Tundra Ticaret Yolu': [6, null, '#b-ticaret-yolu'], 'İttifak Şampiyonası': [7, null, '#b-ittifak-sampiyonasi']};
const REHBER = {'Ayı Avı': '#b-ayi-avi', 'Dökümhane': '#b-dokumhane-savasi', 'Kanyon': '#b-kanyon-catismasi', 'SvS': '#b-svs-eyalet-savasi', 'Güneş Kalesi': '#b-gunes-kalesi', 'Çılgın Joe': '#b-cilgin-joe', 'Kale ve Sığınak': '#b-kale-ve-hisar-savasi', 'Buz Ateşi': '#b-buz-atesi-madeni', 'Tundra Silah': '#b-silah-ligi', 'Paralı Asker': '#b-parali-asker'};
const HAZIRLIK = {'Ayı Avı': 'Şehrini tuzağa yaklaştır, yürüyüşlerini geri çağır.', 'Dökümhane': 'Yürüyüş ve yaralı asker kalmasın, barikat yanmasın.', 'Kanyon': 'Yakıtını ve takım görevini kontrol et.', 'SvS': 'Oyunda olmayacaksan önceden kalkan aç.', 'Güneş Kalesi': 'Şifahaneni boşalt.', 'Çılgın Joe': 'Askerlerini çevrimiçi üyelere takviye gönder.'};
const bas = (o, ad) => Object.entries(o).find(([k]) => ad.startsWith(k))?.[1];
const GUNLUK = ['Günlük görevler ve ücretsiz VIP ödülü', 'Deniz feneri görevleri', 'İttifakta yardım ve bağış', 'Ücretsiz arena hakları', 'Keşif ödülleri', 'İnşaat, araştırma ve eğitim boş kalmasın', 'Çıkmadan önce birlikleri toplamaya gönder'];
const kucuk = m => String(m || '').replace('★', '').trim().toLocaleLowerCase('tr');

/* Adım hangi planda, hangi görevde? */
function gorevlerim(ad) {
  const q = kucuk(ad), l = []; if (q.length < 2) return l;
  for (const p of sonPlanlar) if (p.itt === ittifak && !SADE_OLAY.includes(p.olay)) p.lejyonlar.forEach((lj, i) => {
    const z = lejZaman(p, i), no = p.lejyonlar.length > 1 ? ` · ${i + 1}. ${DILIM(p.olay)}` : '', yaz = (yer, lider) => l.push({ad: OLAYLAR[p.olay].ad, ek: no, yer, lider, z});
    for (const b of p.bolgeler) (lj.binalar?.[b.id] || []).forEach(a => { if (kucuk(a) === q) yaz(b.ad, a.startsWith('★')); });
    (lj.yedek || []).forEach(a => { if (kucuk(a) === q) yaz('Yedek'); });
  });
  return l.filter(x => +new Date(x.z) > Date.now() - 36e5).sort((a, b) => new Date(a.z) - new Date(b.z));
}
let bakanlik = null;
async function bakanlikOku() {
  try { const r = await fetch(`${SB}/rest/v1/yayinlar?select=ittifak,icerik&id=eq.bakanlik`, {headers: {apikey: SB_KEY}, cache: 'no-store'}); const l = r.ok ? await r.json() : []; bakanlik = l.find(x => x.ittifak === ittifak)?.icerik || null; } catch { bakanlik = null; }
  bakanlikCiz(); return bakanlik;
}
const BAKAN = {yardimci: 'Başkan Yardımcısı', egitim: 'Eğitim Bakanı', saglik: 'Sağlık Bakanı', strateji: 'Strateji Bakanı', savunma: 'Savunma Bakanı', icisleri: 'İçişleri Bakanı'};
const siralar = () => Object.entries(bakanlik?.sira || {}).filter(([, ad]) => ad).map(([k, ad]) => { const [gun, saat, gorev] = k.split('|'); return {z: `${gun}T${saat}:00Z`, gorev: BAKAN[gorev] || gorev, ad}; }).filter(x => +new Date(x.z) > Date.now() - 36e5).sort((a, b) => a.z.localeCompare(b.z));
function bakanlikCiz() {
  const k = $('#bakanlikYeri'); if (!k) return;
  const l = siralar(); if (!l.length) return k.replaceChildren(el('p', 'Şu an yayınlanmış bakanlık sırası yok. R4 yayınlayınca burada görünür.'));
  const t = el('table'), b = el('tr'); b.append(...['Saat', 'Görev', 'Oyuncu'].map(x => el('th', x))); t.append(b);
  for (const x of l) { const r = el('tr'), a = el('td', x.ad); a.translate = false; if (kucuk(x.ad) === kucuk(profil().ad)) r.className = 'ben'; r.append(SAAT.koy(el('td'), x.z, {weekday: 'short', day: 'numeric', month: 'short'}), el('td', x.gorev), a); t.append(r); }
  k.replaceChildren(t);
}
window.bakanlikYenile = bakanlikCiz;
/* Ana sayfanın üstündeki kişiye özel şerit: görevin, hazırlığın, girmediğin kodlar */
window.benimCiz = () => {
  const k = $('#anaBenim'); if (!k) return;
  const u = hafiza.al('uye') || {}, ad = u.ad || profil().ad, sat = (sim, ...l) => { const d = el('div', null, 'benimsatir'), y = el('div'); y.append(...l.filter(Boolean)); d.append(typeof sim === 'string' ? el('i', sim) : sim, y); return d; };
  if (!ad) { const b = el('button', 'Adımı yaz', 'dugme ana'); b.type = 'button'; b.onclick = () => window.tanisAc ? tanisAc() : location.hash = '#profil'; const d = sat('👋', el('b', 'Seni tanıyalım'), el('span', 'Adını bir kez yaz, savaştaki görevin hep burada dursun.')); d.classList.add('genis'); return k.replaceChildren(d, b); }
  const isim = el('b', ad); isim.translate = false; const g = gorevlerim(ad).slice(0, 2), l = [], ilk = sonTakvim.find(x => +new Date(x.utc) > Date.now());
  l.push(sat('👋', isim, el('span', u.durum === 'bekliyor' ? 'Kaydın R4 onayı bekliyor.' : 'Senin için')));
  for (const x of g) { const s = el('u', null, 'sayac'); s.dataset.z = +new Date(x.z); const d = sat(etkinlikResmi(x.ad), el('b', x.ad + x.ek), el('span', (x.lider ? 'Ralli lideri · ' : '') + x.yer), el('small', SAAT.metin(x.z, {weekday: 'long'}))); d.append(s); l.push(d); }
  if (!g.length && ilk) { const h = bas(HAZIRLIK, ilk.ad), r = bas(REHBER, ilk.ad), a = r && el('a', 'Nasıl oynanır?'); if (a) a.href = r; l.push(sat(etkinlikResmi(ilk.ad), el('b', ilk.ad), el('span', h || 'Hazırlığını şimdiden yap.'), a)); }
  const yeni = sonKodlar.filter(x => !hafiza.al('kullandim', []).includes(x.kod)).length;
  if (yeni) { const a = el('a', 'Kodlara git'); a.href = '#kod'; l.push(sat('🎁', el('b', `${yeni} yeni hediye kodu`), a)); }
  k.replaceChildren(...l); say();
};
addEventListener('hashchange', () => { if (['', '#ana'].includes(location.hash)) benimCiz(); });
if (!(hafiza.al('uye')?.ad || profil().ad)) benimCiz();   // adı yoksa planları beklemeye gerek yok
window.bugunCiz = () => {
  benimCiz();
  const kutu = $('#bugun > div'); if (!kutu) return;
  const simdi = Date.now(), bugun = new Date().toISOString().slice(0, 10), p = profil(), parca = [];
  $('#bugunTarih').textContent = new Date().toLocaleDateString(dil, {weekday: 'long', day: 'numeric', month: 'long'}) + ' · UTC';
  if (!p.ad) { const k = el('article', null, 'kart bilgikart'), a = el('a', 'Profilimi doldur', 'dugme ana'); a.href = '#profil'; k.append(el('p', 'Oyundaki adını yazarsan savaştaki görevin ve bakanlık saatin burada çıkar.'), a); parca.push(k); }
  const gorev = gorevlerim(p.ad), sira = siralar().filter(x => p.ad && kucuk(x.ad) === kucuk(p.ad));
  if (gorev.length || sira.length) {
    const k = el('article', null, 'kart'); k.append(el('h3', 'Senin görevlerin'));
    for (const x of gorev) { const s = el('u', null, 'sayac'); s.dataset.z = +new Date(x.z); const d = resimli(x.ad, [el('b', x.ad + x.ek), el('span', (x.lider ? 'Ralli lideri · ' : '') + x.yer), el('small', SAAT.metin(x.z, {weekday: 'long'}))], 'bsatir'); d.append(s); k.append(d); }
    for (const x of sira) { const s = el('u', null, 'sayac'); s.dataset.z = +new Date(x.z); const d = resimli('SvS', [el('b', x.gorev), el('small', SAAT.metin(x.z, {weekday: 'long'}))], 'bsatir'); d.append(s); k.append(d); }
    parca.push(k);
  }
  // önümüzdeki 24 saat
  const yakin = sonTakvim.filter(x => { const z = +new Date(x.utc); return z > simdi - 18e5 && z < simdi + 864e5; }), k1 = el('article', null, 'kart'); k1.append(el('h3', 'Önümüzdeki 24 saat'));
  if (!yakin.length) k1.append(el('p', 'Takvimde etkinlik yok.', 'soluk'));
  for (const x of yakin) {
    const s = el('u', null, 'sayac'), h = bas(HAZIRLIK, x.ad), g = bas(REHBER, x.ad); s.dataset.z = +new Date(x.utc);
    const y = [el('b', x.ad), el('small', SAAT.metin(x.utc, {weekday: 'long'}))]; if (h) y.push(el('span', h)); if (g) { const a = el('a', 'Nasıl oynanır?'); a.href = g; y.push(a); }
    const d = resimli(x.ad, y, 'bsatir'); d.append(s); k1.append(d);
  }
  parca.push(k1);
  // günlerdir süren etkinlikler
  for (const x of sonTakvim) {
    const u = Object.entries(UZUN).find(([ad]) => x.ad.startsWith(ad)); if (!u) continue;
    const [sure, gunler, adres] = u[1], tekrar = +x.tekrar || 0, ilk = gunNo(x.utc) > gunNo(simdi) && tekrar ? gunNo(x.utc) - tekrar : gunNo(x.utc), n = gunNo(simdi) - ilk + 1;
    if (n < 1 || n > sure) continue;
    const k = el('article', null, 'kart'), a = el('a', gunler ? 'Planlayıcıyı aç' : 'Puan listesine bak', 'dugme'); a.href = adres;
    k.append(resimli(x.ad, [el('b', x.ad), el('small', `${n}. gün / ${sure}`), el('span', gunler ? 'Bugün puan verenler: ' + gunler[n - 1] : 'Bugünün puan listesini kontrol et, ona göre harca.')], 'bsatir'), a); parca.push(k);
  }
  const kul = hafiza.al('kullandim', []), yeniKod = sonKodlar.filter(x => !kul.includes(x.kod));
  if (yeniKod.length) { const k = el('article', null, 'kart bilgikart'), a = el('a', 'Kodlara git', 'dugme'); a.href = '#kod'; k.append(el('p', `Kullanmadığın ${yeniKod.length} hediye kodu var.`), a); parca.push(k); }
  // günlük işler: her gün kendiliğinden sıfırlanır
  let isaret = hafiza.al('gunluk', {}); if (isaret.gun !== bugun) isaret = {gun: bugun, l: []};
  const k2 = el('article', null, 'kart'), sayac = el('span', '', 'soluk'), b = el('h3', 'Her gün yap'); k2.append(b, sayac);
  const say_ = () => sayac.textContent = `${isaret.l.length} / ${GUNLUK.length} tamam · 00:00 UTC'de sıfırlanır`; say_();
  GUNLUK.forEach((m, i) => { const l = el('label', null, 'tik'), c = el('input'); c.type = 'checkbox'; c.checked = isaret.l.includes(i); c.onchange = () => { isaret.l = c.checked ? [...isaret.l, i] : isaret.l.filter(x => x !== i); hafiza.yaz('gunluk', isaret); say_(); }; l.append(c, el('span', m)); k2.append(l); });
  parca.push(k2); kutu.replaceChildren(...parca); say();
};
/* ---------- profil ---------- */
const ALAN = [['ad', 'Oyundaki adın', 'text', 'Planlardaki adınla aynı yaz'], ['nesil', 'Eyaletin kahraman nesli', 'number', '1-19'], ['ocak', 'Ocak seviyesi', 'text', 'örn. 30 ya da FC5'], ['guc', 'Gücün', 'text', 'örn. 245M'], ['yuruyus', 'Yürüyüş kapasitesi', 'number', 'örn. 150000'], ['ralli', 'Ralli kapasitesi', 'number', 'örn. 1000000'], ['insaat', 'İnşaat hızı bonusu (%)', 'number', ''], ['arastirma', 'Araştırma hızı bonusu (%)', 'number', ''], ['egitim', 'Eğitim hızı bonusu (%)', 'number', ''], ['toplama', 'Toplama hızı bonusu (%)', 'number', ''], ['vip', 'VIP seviyesi', 'number', '1-12']];
function profilCiz() {
  const kutu = $('#profil > div'); if (!kutu) return;
  const p = profil(), f = el('form', null, 'kart profilform'), durum = el('p', null, 'soluk'); durum.setAttribute('role', 'status');
  for (const [k, ad, tur, ip] of ALAN) { const l = el('label', ad), i = el('input'); i.type = tur; i.name = k; i.value = p[k] ?? ''; i.placeholder = ip; if (tur === 'number') { i.min = 0; i.inputMode = 'decimal'; i.step = 'any'; } else i.maxLength = 30; l.append(i); f.append(l); }
  const b = el('button', 'Kaydet', 'dugme ana'), s = el('button', 'Profilimi sil', 'dugme'); s.type = 'button';
  s.onclick = () => { if (!confirm('Bu cihazdaki profilin silinsin mi?')) return; hafiza.yaz('profil', {}); planAra = ''; profilCiz(); planlariCiz(); };
  f.onsubmit = e => { e.preventDefault(); const y = {}; for (const [k] of ALAN) { const v = f.elements[k].value.trim(); if (v) y[k] = v; } hafiza.yaz('profil', y); planAra = y.ad || ''; durum.textContent = '✓ Kaydedildi. Hesaplayıcılardaki boş kutular buna göre dolacak.'; $('#hesap > div:last-child').dataset.ad = ''; planlariCiz(); };
  const d = el('div', null, 'vdugme'); d.append(b, s); f.append(d, durum); kutu.replaceChildren(f, hatirlatKarti());
}
/* ---------- hatırlatıcı: site ya da uygulama açıkken etkinlikten 15 dk önce bildirim ---------- */
const destek = () => 'Notification' in window && 'serviceWorker' in navigator;
function hatirlatKarti() {
  const k = el('div', null, 'kart'), l = el('label', null, 'tik'), c = el('input'), not = el('p', 'Site ya da uygulama açıkken çalışır. Kapalıyken de uyarı istersen etkinlikteki "Takvimime ekle" düğmesini kullan.', 'soluk');
  c.type = 'checkbox'; c.checked = destek() && hafiza.al('hatirlat', false) && Notification.permission === 'granted'; c.disabled = !destek();
  c.onchange = async () => { if (c.checked && await Notification.requestPermission() !== 'granted') { c.checked = false; not.textContent = 'Bildirim izni verilmedi. Tarayıcının site ayarlarından açabilirsin.'; } hafiza.yaz('hatirlat', c.checked); };
  l.append(c, el('span', 'Etkinlikten 15 dakika önce bildirim göster')); k.append(el('h3', 'Hatırlatıcı'), l, destek() ? not : el('p', 'Bu tarayıcı bildirim desteklemiyor. iPhone kullanıyorsan önce siteyi ana ekrana ekle.', 'soluk')); return k;
}
async function hatirlat() {
  if (!destek() || !hafiza.al('hatirlat', false) || Notification.permission !== 'granted') return;
  const eski = hafiza.al('hatirlatilan', []);
  for (const x of sonTakvim) {
    const k = +new Date(x.utc) - Date.now(), id = x.ad + x.utc; if (k <= 0 || k > 9e5 || eski.includes(id)) continue;
    eski.push(id); hafiza.yaz('hatirlatilan', eski.slice(-40));
    (await navigator.serviceWorker.ready).showNotification(CEVIRI.cevir(x.ad), {body: `${SAAT.metin(x.utc)} · ${Math.ceil(k / 6e4)} dk`, icon: yol('icon.png'), tag: id});
  }
}
setInterval(hatirlat, 3e4);
addEventListener('hashchange', () => { if (location.hash === '#bugun') bugunCiz(); if (location.hash === '#profil') profilCiz(); if (location.hash === '#b-baskan-bakan') bakanlikOku(); });
addEventListener('load', () => { for (const s of ['bugun', 'profil', 'plan', 'etkinlik', 'kod', 'nap', 'kurallar', 'araclar', 'rehber']) { const b = $(`#${s}>h2`), i = RESIMLER.yap({bugun: 'Bugün ne yapmalıyım', profil: 'Profilim', plan: 'Dökümhane', etkinlik: 'Yakındaki Canavarlar', kod: 'Hediye', nap: 'Güneş Kalesi', kurallar: 'Kurallar', araclar: 'Araştırma merkezi', rehber: 'Kanyon Çatışması'}[s]); if (b && i && !b.dataset.i18n) b.prepend(i); else if (b && i) { b.classList.add('resimbaslik'); b.before(i); i.classList.add('basresim'); } } profilCiz(); bakanlikOku().then(bugunCiz); });
document.addEventListener('change', e => { if (e.target.id === 'ittifak') setTimeout(() => bakanlikOku().then(bugunCiz), 50); });
})();
