/* Ortak motor. Tüm yollar bu dosyanın konumundan çözülür (GitHub Pages alt klasörü sorun olmaz). */
const KOK = new URL('.', document.currentScript.src);
const yol = p => new URL(p.split('/').pop(), KOK).href;   // tüm dosyalar ana dizinde
const $ = s => document.querySelector(s);
const hafiza = {
  al(k, v) { try { return JSON.parse(localStorage.getItem('portal_' + k)) ?? v; } catch { return v; } },
  yaz(k, v) { try { localStorage.setItem('portal_' + k, JSON.stringify(v)); } catch {} }
};
let sozluk = {}, ayar = {}, dil, ittifak;
// Ana sayfa yazıları (yeni dil eklerken buraya da satır ekleyin)
const EK = {
  tr: {rehber: 'Etkinlik rehberleri', tumu: 'Tümü', oyuncu: 'oyuncu', toplam: 'toplam güç', guclu: 'En güçlü oyuncular', u_gun: 'gün', u_saat: 'saat', u_dk: 'dakika', u_sn: 'saniye', ana: 'Ana sayfa', sonraki: 'Sıradaki etkinlik', yok: 'Yaklaşan etkinlik yok', g_ittifak: 'İttifak', g_eyalet: 'Eyalet'},
  en: {rehber: 'Event guides', tumu: 'See all', oyuncu: 'players', toplam: 'total power', guclu: 'Top players', u_gun: 'days', u_saat: 'hours', u_dk: 'minutes', u_sn: 'seconds', ana: 'Home', sonraki: 'Next event', yok: 'No upcoming events', g_ittifak: 'Alliance', g_eyalet: 'State'},
  ru: {rehber: 'Гайды по событиям', tumu: 'Все', oyuncu: 'игроков', toplam: 'общая мощь', guclu: 'Сильнейшие игроки', u_gun: 'дней', u_saat: 'часов', u_dk: 'минут', u_sn: 'секунд', ana: 'Главная', sonraki: 'Следующее событие', yok: 'Событий пока нет', g_ittifak: 'Альянс', g_eyalet: 'Штат'},
  ar: {rehber: 'أدلة الفعاليات', tumu: 'الكل', oyuncu: 'لاعبين', toplam: 'القوة الكلية', guclu: 'أقوى اللاعبين', u_gun: 'أيام', u_saat: 'ساعات', u_dk: 'دقائق', u_sn: 'ثوان', ana: 'الرئيسية', sonraki: 'الفعالية القادمة', yok: 'لا توجد فعاليات قادمة', g_ittifak: 'التحالف', g_eyalet: 'الولاية'}
};
const t = k => sozluk[k] || (EK[dil] || EK.en)?.[k] || k;

/* Önbellek kıran, hataya dayanıklı veri okuma */
const SB = 'https://kublpqfyydhamuxlcwop.supabase.co', SB_KEY = 'sb_publishable_ZR41-FZrJC-2Yb8sZCALwg_q0ArAjbu';
async function oku(dosya) {
  // Önce Supabase; kayıt yoksa depodaki dosya
  const p = dosya.split('/'), ad = p.at(-1).replace('.json', '');
  if (p[0] === 'veri') try {
    const itt = p.length > 2 ? p[1] : '';
    const r = await fetch(`${SB}/rest/v1/veriler?select=icerik&ittifak=eq.${encodeURIComponent(itt)}&dosya=eq.${ad}`, {headers: {apikey: SB_KEY}, cache: 'no-store'});
    if (r.ok) {
      const [kayit] = await r.json();
      if (kayit) return kayit.icerik;
      if (itt && itt !== 'TUR') return {gruplar: [], etkinlikler: []};
    }
  } catch (e) { console.warn(e); }
  try {
    const r = await fetch(yol(dosya) + '?v=' + Date.now());
    if (!r.ok) throw Error(r.status);
    return await r.json();
  } catch (e) { console.warn(dosya, e); return null; }
}
function el(tag, metin, sinif) {            // textContent: XSS koruması
  const e = document.createElement(tag);
  if (metin != null) e.textContent = metin;
  if (sinif) e.className = sinif;
  return e;
}
function bildirimGoster(m) {
  $('#toast')?.remove();
  const d = el('div', m); d.id = 'toast'; document.body.append(d);
  setTimeout(() => d.remove(), 2000);
}
async function kopyala(m) {
  try { await navigator.clipboard.writeText(m); bildirimGoster(t('kopyalandi')); }
  catch { bildirimGoster(t('kopyalanamadi')); }
}
function kart(baslik, metin, kopya) {
  const k = el('article', null, 'kart');
  k.append(el('b', baslik), el('p', metin));
  if (kopya) { const b = el('button', t('kopyala')); b.onclick = () => kopyala(kopya); k.append(b); }
  return k;
}
const gecerli = x => !x.son_tarih || new Date(x.son_tarih + 'T23:59:59Z') >= new Date();
function doldur(id, liste, yap, hata) {
  const kutu = $('#' + id + ' .izgara');
  if (!liste) return kutu.replaceChildren(kart(t('hata'), hata));
  kutu.replaceChildren(...(liste.length ? liste.map(yap) : [kart(t('bos'), '')]));
}
async function ciz() {
  const secim = ittifak;
  const [rehber, kod, nap, kadro, etk] = await Promise.all([
    oku('veri/rehberler.json'),
    oku('veri/kodlar.json'), oku('veri/eyalet-nap.json'),
    oku(`veri/${secim}/kadro.json`), oku(`veri/${secim}/etkinlikler.json`)]);
  if (secim !== ittifak) return;
  const etkinlikler = etk?.etkinlikler?.filter(gecerli).sort((a, b) => new Date(a.utc) - new Date(b.utc));
  const kodlar = kod?.kodlar?.filter(gecerli);
  doldur('etkinlik', etkinlikler, etkinlikSatiri, `veri/${secim}/etkinlikler.json`);
  doldur('kod', kodlar, kodBileti, 'veri/kodlar.json');
  doldur('kadro', kadro?.gruplar, kadroTablosu, `veri/${secim}/kadro.json`);
  doldur('rehber', rehber?.rehberler || [], x => pencere(x.baslik, el('p', x.metin, 'rehber-metin'), x.metin), '');
  const napKutu = $('#nap .izgara');
  if (!nap) napKutu.replaceChildren(kart(t('hata'), 'veri/eyalet-nap.json'));
  else napKutu.replaceChildren(
    pencere(t('kale'), kaleHaritasi(nap.kale), metinListe(nap.kale)),
    pencere(t('tesisler'), tesisler(nap.tesisler), metinListe(nap.tesisler)),
    pencere(t('kurallar'), kurallar(nap.kurallar), nap.kurallar.join('\n')));
  anaSayfa(etkinlikler, kodlar, nap, kadro);
  say();
}
const metinListe = l => l.map(x => `${x.ad}: ${x.sahip}${x.kilit ? ' 🔒' : ''}`).join('\n');
/* Başlık çubuklu pencere */
function pencere(baslik, icerik, kopya, adres) {
  const p = el('article', null, 'pencere'), u = el('div', null, 'pbaslik'), g = el('div', null, 'pgovde');
  u.append(el('h3', baslik));
  if (adres) { const a = el('a', t('tumu')); a.href = adres; u.append(a); }
  if (kopya) { const d = el('button', t('kopyala'), 'ince'); d.onclick = () => kopyala(baslik + '\n' + kopya); u.append(d); }
  g.append(...[icerik].flat()); p.append(u, g); return p;
}
function etkinlikSatiri(x) {
  const z = new Date(x.utc), r = el('article', null, 'etkinlik');
  const tarih = el('div', null, 'tarih'); tarih.append(el('b', z.getDate()), el('span', z.toLocaleString(dil, {month: 'short'})));
  const orta = el('div', null, 'orta');
  orta.append(el('b', x.ad), el('span', `${z.toLocaleTimeString(dil, {hour: '2-digit', minute: '2-digit'})} (UTC ${x.utc.slice(11, 16)})`));
  const s = el('div', null, 'sayac'); s.dataset.z = +z;
  const d = el('button', t('kopyala'), 'ince'); d.onclick = () => kopyala(`${x.ad}: ${x.utc.slice(0, 16).replace('T', ' ')} UTC`);
  r.append(tarih, orta, s, d); return r;
}
function kodBileti(x) {
  const r = el('article', null, 'bilet'), sol = el('div');
  sol.append(el('code', x.kod), el('span', x.aciklama));
  const d = el('button', t('kopyala')); d.onclick = () => kopyala(x.kod);
  r.append(sol, d); return r;
}
/* "245,120,000", "98.5M" gibi güç yazılarını sayıya çevirir */
function gucSayi(m) {
  const s = String(m || '').trim().toUpperCase(), c = {K: 1e3, M: 1e6, B: 1e9}[s.slice(-1)];
  return c ? parseFloat(s.replace(',', '.')) * c || 0 : +s.replace(/\D/g, '') || 0;
}
const kisalt = n => n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : String(n);
function kadroTablosu(g) {
  const tablo = el('table');
  g.oyuncular.forEach((o, i) => { const tr = el('tr'); tr.append(el('td', i + 1), el('td', o.ad), el('td', o.guc)); tablo.append(tr); });
  const toplam = g.oyuncular.reduce((n, o) => n + gucSayi(o.guc), 0);
  return pencere(g.ad, [el('p', `${g.oyuncular.length} ${t('oyuncu')}, ${t('toplam')} ${kisalt(toplam)}`, 'ozet'), tablo],
    g.oyuncular.map(o => `${o.ad} - ${o.guc}`).join('\n'));
}
/* Ortada Güneş Kalesi, çevresinde taretler */
function kaleHaritasi(l) {
  const h = el('div', null, l.length === 5 ? 'harita' : 'tesisler');
  h.append(...l.map(x => yapiKutusu(x))); return h;
}
function yapiKutusu(x) {
  const bos = !x.sahip || x.sahip === '-', k = el('div', null, 'yapi' + (bos ? ' bos' : ''));
  k.append(el('span', x.ad + (x.kilit ? ' 🔒' : '')), el('b', bos ? '?' : x.sahip)); return k;
}
function tesisler(l) { const k = el('div', null, 'tesisler'); k.append(...l.map(yapiKutusu)); return k; }
function kurallar(l) { const u = el('ul'); u.append(...l.map(m => el('li', m))); return u; }
function anaSayfa(etkinlikler = [], kodlar = [], nap, kadro) {
  if (!$('#ana')) return;
  const gelecek = etkinlikler.filter(x => new Date(x.utc) > Date.now()), ilk = gelecek[0];
  $('#sonrakiAd').textContent = ilk ? ilk.ad : t('yok');
  $('#sonrakiZaman').textContent = ilk ? new Date(ilk.utc).toLocaleString(dil, {dateStyle: 'full', timeStyle: 'short'}) : '';
  const s = $('#sonrakiSayac'); s.textContent = ''; delete s.dataset.z;
  if (ilk) s.dataset.z = +new Date(ilk.utc);
  const bos = () => el('p', t('bos'), 'ozet');
  const oyuncular = (kadro?.gruplar || []).flatMap(g => g.oyuncular);
  const guclu = [...oyuncular].sort((a, b) => gucSayi(b.guc) - gucSayi(a.guc)).slice(0, 5);
  const tablo = el('table');
  guclu.forEach((o, i) => { const tr = el('tr'); tr.append(el('td', i + 1), el('td', o.ad), el('td', o.guc)); tablo.append(tr); });
  const paneller = {
    etkinlik: pencere(t('etkinlik'), gelecek.length ? gelecek.slice(0, 3).map(etkinlikSatiri) : bos(), null, '#etkinlik'),
    kale: pencere(t('kale'), nap ? kaleHaritasi(nap.kale) : bos(), null, '#nap'),
    kod: pencere(t('kod'), kodlar.length ? kodlar.slice(0, 3).map(kodBileti) : bos(), null, '#kod'),
    guclu: pencere(t('guclu'), guclu.length ? tablo : bos(), null, '#kadro')};
  const gizli = ayar.duzen?.panelGizli || [];
  $('#pano').replaceChildren(...sirala(Object.keys(paneller), ayar.duzen?.panel).filter(k => !gizli.includes(k)).map(k => paneller[k]));
}
/* Yönetim panelinde seçilen sıraya göre dizer; listede olmayanlar sona kalır */
const sirala = (l, sira = []) => [...l].sort((a, b) => ((sira.indexOf(a) + 1) || 99) - ((sira.indexOf(b) + 1) || 99));
function menuDuzeni() {
  const d = ayar.duzen;
  if (!d || !$('.kisayollar')) return;
  const menu = $('#menu'), son = menu.querySelector('a[href="yonetim.html"]');
  menu.querySelectorAll('b').forEach(b => b.hidden = !!d.menu);
  for (const [kap, secici, once] of [[menu, 'a[href^="#"]', son], [$('.kisayollar'), 'a', null]]) {
    const l = [...kap.querySelectorAll(secici)], ids = l.map(a => a.getAttribute('href').slice(1));
    l.forEach(a => a.hidden = (d.menuGizli || []).includes(a.getAttribute('href').slice(1)));
    if (d.menu) sirala(ids, d.menu).forEach(id => kap.insertBefore(l[ids.indexOf(id)], once));
  }
}
/* Her bölüm ayrı ekran gibi açılır */
function sayfaGoster() {
  const hedef = document.getElementById(location.hash.slice(1));
  const aktif = hedef?.matches('main > section') ? hedef : $('#ana');
  document.querySelectorAll('main > section').forEach(b => b.hidden = b !== aktif);
  document.querySelectorAll('#menu a, .kisayol').forEach(a => a.classList.toggle('secili', a.getAttribute('href') === '#' + aktif.id));
  scrollTo(0, 0);
}
if ($('#ana')) { addEventListener('hashchange', sayfaGoster); sayfaGoster(); }
function say() {
  document.querySelectorAll('.sayac[data-z]').forEach(s => {
    let n = Math.floor((s.dataset.z - Date.now()) / 1000);
    if (n <= 0) return s.textContent = t('basladi');
    const g = Math.floor(n / 86400), saat = new Date(n % 86400 * 1000).toISOString().slice(11, 19);
    if (!s.classList.contains('bloklu')) return s.textContent = (g ? g + t('gun') + ' ' : '') + saat;
    s.replaceChildren(...[g, ...saat.split(':')].map((v, i) => {
      const k = el('div'); k.append(el('b', String(v).padStart(2, '0')), el('span', t(['u_gun', 'u_saat', 'u_dk', 'u_sn'][i]))); return k;
    }));
  });
}
/* araclar/ klasörünü GitHub'dan tarar; 10 dk saklar */
async function araclar() {
  let liste = ['ornek-hesaplayici.html'];
  const c = hafiza.al('araclar3'), g = ayar.github || {};
  if (c && Date.now() - c.z < 6e5) liste = c.liste;
  else if (g.kullanici && g.depo) try {
    const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(g.kullanici)}/${encodeURIComponent(g.depo)}/contents`);
    if (!r.ok) throw Error(r.status);
    liste = (await r.json()).map(f => f.name).filter(n => n.endsWith('.html') && !['index.html','404.html','yonetim.html'].includes(n) && !n.includes('('));
    hafiza.yaz('araclar3', {z: Date.now(), liste});
  } catch { liste = c?.liste || liste; }
  const kutu = $('#araclar div');
  for (const ad of liste) {
    const baslik = ad.slice(0, -5).replace(/-/g, ' ').replace(/^./, h => h.toLocaleUpperCase('tr'));
    const src = yol('araclar/' + encodeURIComponent(ad));
    const h = el('h3', baslik); kutu.append(h);
    try { if (!(await fetch(src, {method: 'HEAD'})).ok) throw 0; }
    catch { kutu.append(kart(t('bakimda'), ad)); continue; }
    const f = el('iframe'); f.title = baslik; f.loading = 'lazy'; f.onload = () => gonder(f); f.src = src;
    kutu.append(f);
  }
}
const gonder = f => f.contentWindow.postMessage({tur: 'ayar', dil, ittifak}, location.origin);
addEventListener('message', e => {
  if (e.origin !== location.origin || e.data?.tur !== 'boy') return;
  const f = [...document.querySelectorAll('iframe')].find(f => f.contentWindow === e.source);
  if (f) f.style.height = Math.min(+e.data.boy || 360, 4000) + 'px';
});
let anaBaslik;
async function dilAyarla(kod) {
  sozluk = await oku(`diller/${kod}.json`) || await oku('diller/tr.json') || {};
  dil = kod;
  anaBaslik = true; hafiza.yaz('dil', kod);
  document.documentElement.lang = kod;
  document.documentElement.dir = ['ar','fa','he','ur'].includes(kod) ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
}
/* Kırık görsel yerine logo */
addEventListener('error', e => {
  const i = e.target;
  if (i.tagName === 'IMG' && !i.dataset.yedek) { i.dataset.yedek = 1; i.src = yol('gorseller/logo.svg'); }
}, true);

async function basla() {
  ayar = await oku('veri/ayarlar.json') || {};
  const liste = (await oku('veri/ittifaklar.json'))?.ittifaklar || [{id:'TUR', etiket:'TUR'}];
  const diller = [{kod:'tr', ad:'Türkçe'}, {kod:'en', ad:'English'}, {kod:'ru', ad:'Русский'}, {kod:'ar', ad:'العربية'}];  // yeni dil buraya
  $('#dil').append(...diller.map(d => new Option(d.ad, d.kod)));
  $('#ittifak').append(...liste.map(i => new Option(i.etiket, i.id)));
  const tarayici = navigator.language.slice(0, 2);
  let ilk = hafiza.al('dil', tarayici);
  if (!diller.some(d => d.kod === ilk)) ilk = diller.some(d => d.kod === 'en') ? 'en' : 'tr';
  ittifak = hafiza.al('ittifak', liste[0].id);
  if (!liste.some(i => i.id === ittifak)) ittifak = liste[0].id;
  $('#dil').value = ilk; $('#ittifak').value = ittifak;
  await dilAyarla(ilk);
  if (ayar.ad) $('#ad').textContent = ayar.ad;
  if (ayar.logo?.startsWith(SB + '/storage/')) {
    const img = el('img'); img.alt = ''; img.src = ayar.logo; img.style.cssText = 'width:44px;height:44px';
    $('header').prepend(img);
  }
  menuDuzeni();
  if (ayar.state) $('#state').textContent = 'State ' + ayar.state;
  if (ayar.discord?.startsWith('https://')) { $('#discord').href = ayar.discord; $('#discord').hidden = false; }
  if (ayar.duyuru?.aktif) { $('#duyuru').textContent = ayar.duyuru.metin; $('#duyuru').hidden = false; }
  $('#menuBtn').onclick = () => $('#menu').classList.toggle('acik');
  $('#menu').onclick = () => $('#menu').classList.remove('acik');
  const degisti = async () => { await ciz(); document.querySelectorAll('iframe').forEach(gonder); };
  $('#dil').onchange = async e => { await dilAyarla(e.target.value); degisti(); };
  $('#ittifak').onchange = e => { ittifak = e.target.value; hafiza.yaz('ittifak', ittifak); degisti(); };
  await ciz(); setInterval(say, 1000); araclar();
}
if ($('#menu')) basla();

/* Ana ekrana ekleme (PWA) ve çevrimdışı destek */
document.head.append(Object.assign(document.createElement('link'), {rel: 'manifest', href: yol('manifest.json')}));
document.head.append(Object.assign(document.createElement('link'), {rel: 'apple-touch-icon', href: yol('icon.png')}));
if ('serviceWorker' in navigator) navigator.serviceWorker.register(yol('sw.js')).catch(console.warn);

/* Yönetim panelini ana sayfanın içinde açar */
const yonetimLink = $('#menu a[href="yonetim.html"]');
if (yonetimLink) {
  let pencere;
  yonetimLink.addEventListener('click', e => {
    e.preventDefault();
    if (!pencere) {
      pencere = el('dialog'); pencere.id = 'yonetimPencere';
      pencere.style.cssText = 'width:min(700px,100%);height:90vh;max-width:100%;padding:8px;background:var(--zemin);color:var(--yazi);border:1px solid var(--buz);border-radius:12px';
      const kapat = el('button', '✖ Kapat');
      const f = document.createElement('iframe'); f.title = 'Yönetim';
      f.src = yol('yonetim.html'); f.style.height = 'calc(100% - 52px)';
      kapat.onclick = () => pencere.close();
      pencere.onclose = () => ciz();          // kapanınca site yenilenir
      pencere.append(kapat, f); document.body.append(pencere);
    }
    pencere.showModal();
  });
}
