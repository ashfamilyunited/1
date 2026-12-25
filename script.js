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
/* "Kaç günde bir" doluysa geçmiş tarih bir sonraki tekrara taşınır */
function ileriTarih(x) {
  const ara = +x.tekrar * 864e5, z = +new Date(x.utc);
  if (!(ara > 0) || !z) return x;
  const n = Math.max(0, Math.ceil((Date.now() - z) / ara));
  return {...x, utc: new Date(z + n * ara).toISOString(), son_tarih: ''};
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
  const etkinlikler = etk?.etkinlikler?.map(ileriTarih).filter(gecerli).sort((a, b) => new Date(a.utc) - new Date(b.utc));
  const kodlar = kod?.kodlar?.filter(gecerli);
  doldur('etkinlik', etkinlikler, etkinlikSatiri, `veri/${secim}/etkinlikler.json`);
  doldur('kod', kodlar, kodBileti, 'veri/kodlar.json');
  doldur('kadro', kadro?.gruplar, kadroTablosu, `veri/${secim}/kadro.json`);
  $('#rehber .izgara').replaceChildren(...(rehber?.rehberler || []).map(x => pencere(x.baslik, el('p', x.metin, 'rehber-metin'), x.metin)));
  const napKutu = $('#nap .izgara');
  if (!nap) napKutu.replaceChildren(kart(t('hata'), 'veri/eyalet-nap.json'));
  else napKutu.replaceChildren(
    pencere(t('kale'), kaleHaritasi(nap.kale), metinListe(nap.kale)),
    pencere(t('tesisler'), tesisler(nap.tesisler), metinListe(nap.tesisler)),
    pencere(t('kurallar'), kurallar(nap.kurallar), nap.kurallar.join('\n')));
  anaSayfa(etkinlikler, kodlar, nap, kadro);
  say();
  planlariCiz();
  katalogCiz();
  hazirRehber();
}
/* R4/R5 operasyon odasından yayınlanan planlar */
let planSecili = '', planLejyon = 0, planAra = '';
async function planlariCiz() {
  const secim = ittifak, kutu = $('#plan > div');
  if (!kutu) return;
  let l = [];
  try {
    const r = await fetch(`${SB}/rest/v1/yayinlar?select=id,icerik&ittifak=eq.${encodeURIComponent(secim)}`, {headers: {apikey: SB_KEY}, cache: 'no-store'});
    if (r.ok) l = await r.json();
  } catch (e) { console.warn(e); }
  if (secim !== ittifak) return;
  // 12 saatten eski planlar kendiliğinden gizlenir
  l = l.map(x => x.icerik).filter(p => OLAYLAR[p.olay] && +new Date(p.saat) > Date.now() - 432e5).sort((a, b) => new Date(a.saat) - new Date(b.saat));
  const ana = $('#anaPlan');
  ana.hidden = !l.length;
  if (l.length) ana.replaceChildren(el('small', 'Yayında olan plan'), el('b', OLAYLAR[l[0].olay].ad), el('span', new Date(l[0].saat).toLocaleString(dil, {dateStyle: 'medium', timeStyle: 'short'}) + ' · Görevini gör →'));
  const rehber = el('div');
  rehber.append(el('h3', 'Bina bilgileri'), ...['dokumhane', 'kanyon'].map(id => { const d = el('details', null, 'kart'); d.append(el('summary', OLAYLAR[id].ad + ': binalar ve bonuslar'), binaRehberi(OLAYLAR[id])); return d; }));
  if (!l.length) return kutu.replaceChildren(kart('Henüz yayınlanmış plan yok', 'R4/R5 bir plan yayınlayınca burada görünür.'), rehber);
  const p = l.find(x => x.olay === planSecili) || l[0];
  planSecili = p.olay; if (planLejyon >= p.lejyonlar.length) planLejyon = 0;
  const sekmeler = el('div', null, 'sekmeler'), lejSekme = el('div', null, 'sekmeler'), harita = el('div'), liste = el('div', null, 'gorevler'), benim = el('p', null, 'benim');
  sekmeler.append(...l.map(x => { const b = el('button', OLAYLAR[x.olay].ad, x.olay === planSecili ? 'secili' : ''); b.onclick = () => { planSecili = x.olay; planLejyon = 0; planlariCiz(); }; return b; }));
  lejSekme.hidden = p.lejyonlar.length < 2;
  const lejyonCiz = () => {
    const lj = p.lejyonlar[planLejyon];
    lejSekme.replaceChildren(...p.lejyonlar.map((_, i) => { const b = el('button', `${i + 1}. Lejyon`, i === planLejyon ? 'secili' : ''); b.onclick = () => { planLejyon = i; lejyonCiz(); }; return b; }));
    haritaCiz(harita, p.bolgeler, id => lj.binalar[id] || [], p.arka);
    liste.replaceChildren(...p.bolgeler.filter(b => lj.binalar[b.id]?.length).map(b => kart(b.ad, lj.binalar[b.id].join('\n'))), ...(lj.yedek.length ? [kart('Yedekler', lj.yedek.join('\n'))] : []));
  };
  const ara = el('input'); ara.type = 'search'; ara.placeholder = 'Adını yaz, görevini gör'; ara.setAttribute('aria-label', 'Adını yaz'); ara.value = planAra; ara.className = 'adara';
  const bul = () => {
    planAra = ara.value;
    const q = ara.value.trim().toLocaleLowerCase('tr'), bulunan = [];
    if (q.length > 1) p.lejyonlar.forEach((lj, i) => {
      const yaz = (ad, yer) => { if (ad.toLocaleLowerCase('tr').includes(q)) bulunan.push(`${ad.replace('★', '')}: ${yer}${p.lejyonlar.length > 1 ? ` (${i + 1}. lejyon)` : ''}`); };
      for (const b of p.bolgeler) (lj.binalar[b.id] || []).forEach(ad => yaz(ad, b.ad));
      lj.yedek.forEach(ad => yaz(ad, 'Yedek'));
    });
    benim.hidden = q.length < 2; benim.textContent = bulunan.join('\n') || 'Bu isim planda yok.';
  };
  ara.oninput = bul;
  const zaman = el('article', null, 'kart planzaman'), s = el('div', null, 'sayac'); s.dataset.z = +new Date(p.saat);
  zaman.append(el('b', OLAYLAR[p.olay].ad), el('span', new Date(p.saat).toLocaleString(dil, {dateStyle: 'full', timeStyle: 'short'}) + ` (UTC ${p.saat.slice(11, 16)})`), s);
  if (p.talimat) zaman.append(el('p', p.talimat));
  lejyonCiz(); bul();
  kutu.replaceChildren(sekmeler, zaman, ara, benim, lejSekme, harita, liste, rehber);
  say();
}
/* Açılır kutu: başlıkta resim, ad ve kısa bilgi; dokununca ayrıntı açılır */
function acilir(ad, alt, resim, ...icerik) {
  const d = el('details', null, 'acilir'), s = el('summary'), y = el('span', null, 'ayazi');
  if (resim) {
    const i = el('img'); i.src = 'https://raw.githubusercontent.com/chiefpansancolt/whiteout-survival-data/main/images/events/' + resim + '.png';
    i.alt = ''; i.loading = 'lazy'; i.onerror = () => i.remove(); s.append(i);
  }
  y.append(el('b', ad), el('small', alt)); s.append(y); d.append(s, ...icerik); return d;
}
/* Oyundaki etkinlikler hazır gelir; kimsenin girmesi gerekmez */
function katalogCiz() {
  const kutu = $('#katalog');
  if (!kutu || kutu.childElementCount) return;
  for (const tur of ['İttifak', 'Kişisel']) {
    const izgara = el('div', null, 'katalog');
    izgara.append(...KATALOG.filter(x => x[1] === tur).map(([ad, , zaman, sure]) => {
      const [resim, ne, ipucu] = KATALOG_BILGI[ad] || [];
      return acilir(ad, zaman, resim, el('p', ne), el('p', 'Süre: ' + sure, 'asure'), el('p', 'İpucu: ' + ipucu, 'aipucu'));
    }));
    kutu.append(el('h3', tur + ' etkinlikleri'), izgara);
  }
}
/* Hazır bina rehberleri: yönetimden rehber girilmese de sayfa dolu gelir */
function hazirRehber() {
  if ($('#hazirRehber') || !$('#rehber')) return;
  const k = el('div', null, 'katalog'); k.id = 'hazirRehber';
  k.append(...Object.values(OLAYLAR).map(o => {
    const resim = Object.entries(KATALOG_BILGI).find(([ad]) => o.ad.startsWith(ad.split(' ')[0]))?.[1][0];
    return acilir(o.ad, 'Ne yapılır, binalar ve bonuslar', resim, binaRehberi(o));
  }));
  $('#rehber').append(k);
}
const metinListe = l => l.map(x => `${x.ad}: ${x.sahip}${x.kilit ? ' 🔒' : ''}`).join('\n');
/* Başlık çubuklu pencere */
function pencere(baslik, icerik, kopya, adres) {
  const p = el('article', null, 'pencere'), u = el('div', null, 'pbaslik'), g = el('div', null, 'pgovde');
  u.append(el('h3', baslik));
  if (adres) { const a = el('a', t('tumu')); a.href = adres; u.append(a); }
  if (kopya) { const d = el('button', t('kopyala'), 'ince'); d.onclick = () => kopyala(baslik + '\n' + kopya); u.append(d); }
  // Başlığa dokununca kutu kapanır/açılır; seçim bu cihazda hatırlanır
  const ok = el('button', null, 'ok'); ok.setAttribute('aria-label', baslik + ' aç/kapat'); u.prepend(ok);
  const ayarla = kapali => { p.classList.toggle('kapali', kapali); ok.setAttribute('aria-expanded', !kapali); };
  let kapali = false; try { kapali = localStorage.getItem('kutu:' + baslik) === '1'; } catch {}
  ayarla(kapali);
  u.onclick = e => {
    if (e.target.closest('a, button:not(.ok)')) return;
    const k = !p.classList.contains('kapali'); ayarla(k);
    try { localStorage.setItem('kutu:' + baslik, k ? '1' : ''); } catch {}
  };
  g.append(...[icerik].flat()); p.append(u, g); return p;
}
function etkinlikSatiri(x) {
  const z = new Date(x.utc), r = el('article', null, 'etkinlik');
  const tarih = el('div', null, 'tarih'); tarih.append(el('b', z.getDate()), el('span', z.toLocaleString(dil, {month: 'short'})));
  const orta = el('div', null, 'orta');
  orta.append(el('b', x.ad), el('span', `${z.toLocaleTimeString(dil, {hour: '2-digit', minute: '2-digit'})} (UTC ${x.utc.slice(11, 16)})`));
  const s = el('div', null, 'sayac'); s.dataset.z = +z;
  const d = el('button', t('kopyala'), 'ince'); d.onclick = () => kopyala(`${x.ad}: ${x.utc.slice(0, 16).replace('T', ' ')} UTC`);
  if (x.aciklama) orta.append(el('span', x.aciklama, 'talimat'));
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
  for (const [kap, secici, once] of [[menu, ':scope > a[href^="#"]', son], [$('.kisayollar'), 'a', null]]) {
    const l = [...kap.querySelectorAll(secici)], ids = l.map(a => a.getAttribute('href').slice(1));
    l.forEach(a => a.hidden = (d.menuGizli || []).includes(a.getAttribute('href').slice(1)));
    // yeni bölüm, eski kayıtlı menü sırasında yoksa ana sayfanın altına gelsin
    const sira = d.menu && !d.menu.includes('plan') ? d.menu.flatMap(x => x === 'ana' ? ['ana', 'plan'] : [x]) : d.menu;
    if (d.menu) sirala(ids, sira).forEach(id => kap.insertBefore(l[ids.indexOf(id)], once));
  }
}
/* Her bölüm ayrı ekran gibi açılır */
function sayfaGoster() {
  const h = location.hash.slice(1), arac = h.startsWith('h/') ? decodeURIComponent(h.slice(2)) + '.html' : '';
  const hedef = arac ? $('#hesap') : document.getElementById(h);
  const aktif = hedef?.matches('main > section') ? hedef : $('#ana');
  document.querySelectorAll('main > section').forEach(b => b.hidden = b !== aktif);
  document.querySelectorAll('#menu a, .kisayol').forEach(a => a.classList.toggle('secili', a.getAttribute('href') === '#' + (arac ? h : aktif.id)));
  document.body.classList.toggle('hesapta', !!arac);
  document.body.classList.toggle('odada', aktif.id === 'oda');
  // Operasyon odası site içinde açılır; bir kez yüklenir, başka bölüme geçince silinmez
  if (aktif.id === 'oda' && !$('#oda iframe')) {
    const f = el('iframe'); f.title = 'Operasyon odası'; f.src = yol('operasyon.html'); $('#oda > div').replaceChildren(f);
  }
  if (arac) hesapAc(arac);
  scrollTo(0, 0);
}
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
/* Hesaplayıcılar: ana dizindeki .html dosyaları otomatik listelenir */
const SIMGE = {
  kalkan: 'M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z', tas: 'M6 3h12l4 6-10 12L2 9zM2 9h20', asker: 'M14 3h7v7L9 22l-7-7zM5 12l7 7',
  bina: 'M4 21V7l8-4 8 4v14M9 21v-5h6v5M8 10h2M14 10h2', kisi: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-6 16-6 16 0',
  kupa: 'M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 21h8', hesap: 'M5 3h14v18H5zM8 7h8M8 12h2M14 12h2M8 16h2M14 16h2'};
const ARAC = {
  'sef-ekipmani.html': ['Şef ekipmanı', 'Şef', 'kalkan', 'Malzeme, güç ve puan hesabı'],
  'sef-tilsimi.html': ['Şef tılsımı', 'Şef', 'tas', '18 tılsım için malzeme hesabı'],
  'asker.html': ['Asker eğitimi', 'Şehir ve asker', 'asker', 'Kaynak, süre ve yükseltme'],
  'binalar.html': ['Bina yükseltme', 'Şehir ve asker', 'bina', 'Seviye aralığı için maliyet'],
  'etkinlik-puanı.html': ['Etkinlik puanı', 'Etkinlik', 'kupa', 'SvS, KOI ve diğerleri'],
  'kahramanlar.html': ['Kahramanlar', 'Kahraman', 'kisi', 'Nesil ve sınıfa göre tablo']};
const RESIM = 'https://raw.githubusercontent.com/chiefpansancolt/whiteout-survival-data/main/images/';
const KART_RESMI = {'sef-ekipmani.html': 'chief-gear/Coat-Legendary.png', 'sef-tilsimi.html': 'chief-charm/Infantry-12.png', 'asker.html': 'troops/infantry/infantry-t10.png',
  'binalar.html': 'buildings/Furnace.png', 'etkinlik-puanı.html': 'events/svs-state-of-power.png', 'kahramanlar.html': 'heroes/Smith/Smith.png'};
function kartResmi(ad, ikon) {
  if (!KART_RESMI[ad]) return simge(ikon);
  const i = el('img', null, 'kartresim'); i.src = RESIM + KART_RESMI[ad]; i.alt = ''; i.onerror = () => i.replaceWith(simge(ikon)); return i;
}
const KATEGORI = ['Şef', 'Şehir ve asker', 'Etkinlik', 'Kahraman', 'Diğer'];
let aracListe = [];
const aracBilgi = ad => ARAC[ad] || [ad.slice(0, -5).replace(/-/g, ' ').replace(/^./, h => h.toLocaleUpperCase('tr')), 'Diğer', 'hesap', ''];
function simge(ad) {
  const ns = 'http://www.w3.org/2000/svg', g = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
  g.setAttribute('viewBox', '0 0 24 24'); g.setAttribute('aria-hidden', 'true'); p.setAttribute('d', SIMGE[ad]); g.append(p); return g;
}
function aracKartlari() {
  return KATEGORI.map((k, sira) => {
    const l = aracListe.filter(a => aracBilgi(a)[1] === k);
    if (!l.length) return null;
    const kutu = el('div', null, 'kategori renk' + sira), izgara = el('div', null, 'arac-izgara');
    izgara.append(...l.map(ad => {
      const [baslik, , ikon, aciklama] = aracBilgi(ad), a = el('a', null, 'arac'), m = el('span');
      a.href = '#h/' + encodeURIComponent(ad.slice(0, -5)); m.append(el('b', baslik), el('small', aciklama)); a.append(kartResmi(ad, ikon), m); return a;
    }));
    kutu.append(el('h3', k), izgara); return kutu;
  }).filter(Boolean);
}
async function araclar() {
  let liste = Object.keys(ARAC);
  const c = hafiza.al('araclar4'), g = ayar.github || {};
  if (c && Date.now() - c.z < 6e5) liste = c.liste;
  else if (g.kullanici && g.depo) try {
    const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(g.kullanici)}/${encodeURIComponent(g.depo)}/contents`);
    if (!r.ok) throw Error(r.status);
    liste = (await r.json()).map(f => f.name).filter(n => n.endsWith('.html') && !['index.html', '404.html', 'yonetim.html', 'operasyon.html', 'ornek-hesaplayici.html'].includes(n) && !n.includes('('));
    hafiza.yaz('araclar4', {z: Date.now(), liste});
  } catch { liste = c?.liste || liste; }
  aracListe = liste;
  $('#araclar div').replaceChildren(...aracKartlari());
  const gizli = (ayar.duzen?.menuGizli || []).includes('araclar');
  $('#anaAraclar').replaceChildren(...(gizli ? [] : aracKartlari()));
  if (!gizli) {
    const alt = el('div', null, 'altmenu');
    alt.append(...[...liste].sort((a, b) => KATEGORI.indexOf(aracBilgi(a)[1]) - KATEGORI.indexOf(aracBilgi(b)[1])).map(ad => {
      const a = el('a', aracBilgi(ad)[0]); a.href = '#h/' + encodeURIComponent(ad.slice(0, -5)); return a;
    }));
    $('#menu > a[href="#araclar"]').after(alt);
  }
  sayfaGoster();
}
async function hesapAc(ad) {
  const kutu = $('#hesap > div:last-child');
  $('#hesap h2').textContent = aracBilgi(ad)[0];
  if (kutu.dataset.ad === ad) return;
  kutu.dataset.ad = ad; kutu.replaceChildren();
  const src = yol(encodeURIComponent(ad));
  let tamam = true;
  try { tamam = (await fetch(src, {method: 'HEAD'})).ok; } catch { tamam = false; }
  if (kutu.dataset.ad !== ad) return;
  if (!tamam) { delete kutu.dataset.ad; return kutu.replaceChildren(kart(t('bakimda'), ad)); }
  const f = el('iframe'); f.title = aracBilgi(ad)[0]; f.onload = () => gonder(f); f.src = src; kutu.replaceChildren(f);
}
const gonder = f => f.contentWindow.postMessage({tur: 'ayar', dil, ittifak}, location.origin);
addEventListener('message', e => {
  if (e.origin !== location.origin || e.data?.tur !== 'boy') return;
  const f = [...document.querySelectorAll('iframe:not(#hesap iframe)')].find(f => f.contentWindow === e.source);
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
  if (i.tagName === 'IMG' && !i.dataset.yedek && !i.onerror) { i.dataset.yedek = 1; i.src = yol('gorseller/logo.svg'); }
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
if ($('#ana')) { addEventListener('hashchange', sayfaGoster); sayfaGoster(); }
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
