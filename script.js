/* Ortak motor. Tüm yollar bu dosyanın konumundan çözülür (GitHub Pages alt klasörü sorun olmaz). */
const KOK = new URL('.', document.currentScript.src);
const yol = p => new URL(p.split('/').pop(), KOK).href;   // tüm dosyalar ana dizinde
const $ = s => document.querySelector(s);
const hafiza = {
  al(k, v) { try { return JSON.parse(localStorage.getItem('portal_' + k)) ?? v; } catch { return v; } },
  yaz(k, v) { try { localStorage.setItem('portal_' + k, JSON.stringify(v)); } catch {} }
};
let sozluk = {}, ayar = {}, dil, ittifak;
const t = k => sozluk[k] || k;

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
  const [kod, nap, kadro, etk] = await Promise.all([
    oku('veri/kodlar.json'), oku('veri/eyalet-nap.json'),
    oku(`veri/${secim}/kadro.json`), oku(`veri/${secim}/etkinlikler.json`)]);
  if (secim !== ittifak) return;
  doldur('kod', kod?.kodlar?.filter(gecerli), x => kart(x.kod, x.aciklama, x.kod), 'veri/kodlar.json');
  doldur('etkinlik', etk?.etkinlikler?.filter(gecerli), x => {
    const z = new Date(x.utc);
    const metin = `${x.ad}: ${x.utc.slice(0,16).replace('T',' ')} UTC`;
    const k = kart(x.ad, z.toLocaleString(dil), metin);
    const s = el('div', null, 'sayac'); s.dataset.z = +z; k.append(s);
    return k;
  }, `veri/${secim}/etkinlikler.json`);
  doldur('kadro', kadro?.gruplar, g => {
    const m = g.oyuncular.map(o => `${o.ad} - ${o.guc}`).join('\n');
    return kart(g.ad, m, g.ad + '\n' + m);
  }, `veri/${secim}/kadro.json`);
  doldur('nap', nap && [
    {ad: t('kurallar'), m: nap.kurallar.join('\n')},
    {ad: t('tesisler'), m: nap.tesisler.map(x => `${x.ad}: ${x.sahip}${x.kilit ? ' 🔒' : ''}`).join('\n')},
    {ad: t('kale'), m: nap.kale.map(x => `${x.ad}: ${x.sahip}${x.kilit ? ' 🔒' : ''}`).join('\n')}
  ], x => kart(x.ad, x.m, x.ad + '\n' + x.m), 'veri/eyalet-nap.json');
  say();
}
function say() {
  document.querySelectorAll('.sayac').forEach(s => {
    let n = Math.floor((s.dataset.z - Date.now()) / 1000);
    if (n <= 0) return s.textContent = t('basladi');
    const g = Math.floor(n / 86400);
    s.textContent = (g ? g + t('gun') + ' ' : '') + new Date(n % 86400 * 1000).toISOString().slice(11, 19);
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
async function dilAyarla(kod) {
  sozluk = await oku(`diller/${kod}.json`) || await oku('diller/tr.json') || {};
  dil = kod; hafiza.yaz('dil', kod);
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
