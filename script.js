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
Object.assign(EK.tr, {gorevim: 'Görevimi gör', saatkopya: 'Saati kopyala', takvim: 'Etkinlik takvimi', yaklasan: 'Yaklaşanlar', hafta: 'Bu hafta', bosgun: 'Etkinlik yok', hesaplar: 'Hesaplayıcılar', g_ittifak2: 'İttifak', savasplani: 'Etkinlik planı', savasplani_a: 'Görevini adınla bul', kadro_a: 'Üyeler ve güçleri', nap_a: 'Kale ve kurallar', oda: 'Operasyon odası', tarihyok: 'Henüz tarih girilmedi', hepsi: 'Tümü'});
Object.assign(EK.en, {gorevim: 'See my task', saatkopya: 'Copy time', takvim: 'Event calendar', yaklasan: 'Upcoming', hafta: 'This week', bosgun: 'No event', hesaplar: 'Calculators', g_ittifak2: 'Alliance', savasplani: 'Event plan', savasplani_a: 'Find your task by name', kadro_a: 'Members and power', nap_a: 'Castle and rules', oda: 'War room', tarihyok: 'No date entered yet', hepsi: 'All'});
const t = k => sozluk[k] || EK[dil]?.[k] || EK.en[k] || k;

/* Önbellek kıran, hataya dayanıklı veri okuma */
const SB = 'https://kublpqfyydhamuxlcwop.supabase.co', SB_KEY = 'sb_publishable_ZR41-FZrJC-2Yb8sZCALwg_q0ArAjbu';
/* Ziyaret sayacı: her cihaz günde bir kez sayılır; isim ya da kimlik tutulmaz */
function ziyaretSay(itt) {
  const gun = new Date().toISOString().slice(0, 10);
  try { if (localStorage.getItem('ziyaret') === gun) return; localStorage.setItem('ziyaret', gun); } catch { return; }
  fetch(SB + '/rest/v1/ziyaretler', {method: 'POST', headers: {apikey: SB_KEY, 'Content-Type': 'application/json'}, body: JSON.stringify({gun, ittifak: itt, cihaz: matchMedia('(pointer:coarse)').matches ? 'telefon' : 'bilgisayar'})}).catch(() => {});
}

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
  const g = el('p', metin); if (baslik) g.translate = !/\n|^★/.test(metin);   // isim listeleri çevrilmez
  k.append(el('b', baslik), g);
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
  aileSec();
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
  kodBaglantilari();
  doldur('kadro', kadro?.gruplar, kadroTablosu, `veri/${secim}/kadro.json`);
  $('#rehber .izgara').replaceChildren(...(rehber?.rehberler || []).map(x => pencere(x.baslik, el('p', x.metin, 'rehber-metin'), x.metin)));
  const napKutu = $('#nap .izgara');
  if (!nap) napKutu.replaceChildren(kart(t('hata'), 'veri/eyalet-nap.json'));
  else napKutu.replaceChildren(
    TESIS.goster(nap, $('#ittifak').selectedOptions[0]?.text || secim, kaleHaritasi(nap.kale)),
    ...(nap.tesisler?.some(x => x.sahip && x.sahip !== '-') && !TESIS.dolu(nap) ? [pencere(t('tesisler'), tesisler(nap.tesisler), metinListe(nap.tesisler))] : []),
    ...(nap.kurallar?.length ? [pencere(t('kurallar'), kurallar(nap.kurallar), nap.kurallar.join('\n'))] : []));
  sonTakvim = etkinlikler || []; sonKodlar = kodlar || [];
  if (tumIttifaklar.length && etk && kod) hafiza.yaz('on', {z: Date.now(), ayar: {ad: ayar.ad, duzen: ayar.duzen}, sozluk, dil, itt: secim, liste: tumIttifaklar, etk: etk.etkinlikler || [], kod: kod.kodlar || []});
  anaSayfa(etkinlikler, kodlar);
  say();
  planlariCiz();
  katalogCiz();
  hazirRehber();
}
/* R4/R5 operasyon odasından yayınlanan planlar */
let planSecili = '', planLejyon = 0, planAra = hafiza.al('profil', {}).ad || '', sonTakvim = [], sonKodlar = [], sonPlanlar = [];
const ORNEK_MESAJ = 'Ralli liderleri ralli açar, herkes kendi grubunun rallisine katılır.';   // Ayı Avı'nın hazır mesajı sitede gösterilmez, R4'ün kendi yazdığı gösterilir
const SADE_OLAY = ['ayi', 'joe'];   // binası olmayan etkinlikler: harita, isim arama ve bina bilgisi gösterilmez
const lejZaman = (p, i) => p.lejyonlar[i]?.saat || p.saat, planSonu = p => Math.max(+new Date(p.saat) || 0, ...p.lejyonlar.map(l => +new Date(l.saat) || 0));   // her lejyonun saati ayrı olabilir
const planSiradaki = p => { const dolu = p.lejyonlar.map((l, i) => [l, lejZaman(p, i)]).filter(([l]) => l.saat || l.yedek?.length || Object.values(l.binalar || {}).some(x => x.length)).map(x => x[1]).sort((a, b) => new Date(a) - new Date(b)); return dolu.find(z => +new Date(z) > Date.now()) || dolu.at(-1) || p.saat; };
/* Tekrar eden etkinlikte son yayınlanan kadro kaybolmaz, sıradaki saate taşınır (en çok 120 gün) */
function planTasi(p, secim) {
  const ad = OLAYLAR[p.olay].ad, tk = p.itt === secim && sonTakvim.find(x => String(x.ad).startsWith(ad)), gun = tk ? +tk.tekrar : +KATALOG.find(x => x[0].startsWith(ad))?.[4];
  if (!(gun > 0) || Date.now() - planSonu(p) > 120 * 864e5) return p;
  const y = {...p, saat: siradakiTekrar(p.saat, gun), lejyonlar: p.lejyonlar.map(l => l.saat ? {...l, saat: siradakiTekrar(l.saat, gun)} : l)};
  y.tasindi = y.saat !== p.saat; return y;
}
async function planlariCiz() {
  const secim = ittifak, kutu = $('#plan > div');
  if (!kutu) return;
  let l = [];
  try {   // bütün ittifakların yayınları birlikte okunur
    const r = await fetch(`${SB}/rest/v1/yayinlar?select=ittifak,id,icerik&id=neq.katil`, {headers: {apikey: SB_KEY}, cache: 'no-store'});
    if (r.ok) l = await r.json();
  } catch (e) { console.warn(e); }
  if (secim !== ittifak) return;
  const etiket = id => [...$('#ittifak').options].find(o => o.value === id)?.text || id;
  // 12 saatten eski planlar kendiliğinden gizlenir
  l = l.filter(x => OLAYLAR[x.icerik?.olay]).map(x => planTasi({...x.icerik, itt: x.ittifak, anahtar: x.ittifak + '|' + x.icerik.olay}, secim))
    .filter(p => OLAYLAR[p.olay] && planSonu(p) > Date.now() - 432e5).sort((a, b) => new Date(a.saat) - new Date(b.saat));
  sonPlanlar = l; window.bugunCiz?.();
  const adi = p => `${etiket(p.itt)} · ${OLAYLAR[p.olay].ad}`;
  const bizim = l.find(x => x.itt === secim) || l[0];
  const rehber = el('div');
  rehber.append(el('h3', 'Bina bilgileri'), ...['dokumhane', 'kanyon'].map(id => { const d = el('details', null, 'kart'); d.append(el('summary', OLAYLAR[id].ad + ': binalar ve bonuslar'), binaRehberi(OLAYLAR[id])); return d; }));
  if (!l.length) {
    const bos = el('div', null, 'bosplan'), res = el('img'), y = el('div'), a = el('a', 'Operasyon odasını aç', 'dugme');
    res.alt = ''; res.src = RESIM + 'events/foundry-battle.png'; a.href = '#oda';
    y.append(el('b', 'Henüz yayınlanmış plan yok'), el('p', 'Hangi ittifak plan yayınlarsa haritası ve görevleri burada görünür.'), a);
    bos.append(res, y); const o = planSecili.startsWith('bos|') && OLAYLAR[planSecili.slice(4)]; return kutu.replaceChildren(planOzeti(l, secim), o ? planYok(planSecili.slice(4)) : bos, ...(o ? [] : [rehber]));
  }
  const bosOlay = planSecili.startsWith('bos|') && OLAYLAR[planSecili.slice(4)] && !l.some(x => x.itt === secim && x.olay === planSecili.slice(4));
  if (bosOlay) return kutu.replaceChildren(planOzeti(l, secim), planYok(planSecili.slice(4)));
  const p = l.find(x => x.anahtar === planSecili) || bizim;
  planSecili = p.anahtar; if (planLejyon >= p.lejyonlar.length) planLejyon = 0;
  const sekmeler = el('div', null, 'sekmeler'), lejSekme = el('div', null, 'sekmeler'), harita = el('div'), liste = el('div', null, 'gorevler'), benim = el('p', null, 'benim');
  sekmeler.append(...l.map(x => { const b = el('button', adi(x), x.anahtar === planSecili ? 'secili' : ''); b.onclick = () => { planSecili = x.anahtar; planLejyon = 0; planlariCiz(); }; return b; }));
  lejSekme.hidden = p.lejyonlar.length < 2;
  const zaman = el('article', null, 'kart planzaman');
  const ara = el('input'), sadeOlay = SADE_OLAY.includes(p.olay);
  const lejyonCiz = () => {
    const lj = p.lejyonlar[planLejyon], lz = lejZaman(p, planLejyon), s = el('div', null, 'sayac'), ms = [lj.talimat ?? p.talimat].filter(m => m !== ORNEK_MESAJ)[0]; s.dataset.z = +new Date(lz);
    zaman.replaceChildren(el('b', adi(p) + (p.lejyonlar.length > 1 ? ` · ${planLejyon + 1}. ${DILIM(p.olay)}` : '')), SAAT.koy(el('span'), lz, {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}), s, ...(p.tasindi ? [el('small', 'Son yayınlanan kadro. R4 değiştirince burada yenilenir.', 'tasindi')] : []), ...(ms ? [el('p', ms)] : []), takvimDugme({ad: OLAYLAR[p.olay].ad + (p.lejyonlar.length > 1 ? ` ${planLejyon + 1}. ${DILIM(p.olay)}` : ''), utc: lz, aciklama: ms || ''})); say();
    lejSekme.replaceChildren(...p.lejyonlar.map((_, i) => { const b = el('button', `${i + 1}. ${DILIM(p.olay)}`, i === planLejyon ? 'secili' : ''); b.onclick = () => { planLejyon = i; lejyonCiz(); }; return b; }));
    if (!sadeOlay) haritaCiz(harita, p.bolgeler.filter(b => !lj.kapali?.includes(b.id)), id => lj.binalar[id] || [], p.arka);
    liste.replaceChildren(...p.bolgeler.filter(b => !b.gorev && lj.binalar[b.id]?.length).map(b => kart(b.ad, lj.binalar[b.id].join('\n'))), ...(lj.yedek.length ? [kart('Yedekler', lj.yedek.join('\n'))] : []));
  };
  ara.type = 'search'; ara.placeholder = 'Adını yaz, görevini gör'; ara.setAttribute('aria-label', 'Adını yaz'); ara.value = planAra; ara.className = 'adara';
  const bul = () => {
    planAra = ara.value;
    const q = ara.value.trim().toLocaleLowerCase('tr'), bulunan = [];
    // ad bütün ittifakların planlarında aranır
    if (q.length > 1) l.filter(pl => !SADE_OLAY.includes(pl.olay)).forEach(pl => pl.lejyonlar.forEach((lj, i) => {
      const yaz = (ad, yer, gorev) => { if (ad.toLocaleLowerCase('tr').includes(q)) bulunan.push(`${ad.replace('★', '')}: ${ad.startsWith('★') ? 'RALLİ LİDERİ, ' : ''}${yer} (${adi(pl)}${pl.lejyonlar.length > 1 ? `, ${i + 1}. ${DILIM(pl.olay).toLocaleLowerCase('tr')}` : ''}, ${SAAT.metin(lejZaman(pl, i), {weekday: 'short'}, ' / ')})` + (gorev || []).map((g, n) => `\n   ${n + 1}. aşama: ${g}`).join('')); };
      for (const b of pl.bolgeler) (lj.binalar[b.id] || []).forEach(ad => yaz(ad, b.ad, b.gorev));
      lj.yedek.forEach(ad => yaz(ad, 'Yedek'));
    }));
    benim.hidden = q.length < 2; benim.textContent = bulunan.join('\n') || 'Bu isim planda yok.';
  };
  ara.oninput = bul;
  lejyonCiz(); bul();
  if (l.every(x => x.itt === secim)) sekmeler.hidden = true;
  kutu.replaceChildren(planOzeti(l, secim), sekmeler, lejSekme, zaman, ...(sadeOlay ? [] : [ara, benim, harita, liste, rehber]));
  say();
}
/* Bütün etkinlikler ve lejyonların saatleri; kadrosu yayınlanmamış olan da görünür */
function planOzeti(l, secim) {
  const k = el('div', null, 'planozet'), kisaZ = z => SAAT.metin(z, {weekday: 'short', day: 'numeric', month: 'short'}, ' / ');
  for (const [id, o] of Object.entries(OLAYLAR)) {
    const p = l.find(x => x.itt === secim && x.olay === id), b = el('button', null, planSecili === (p ? p.anahtar : 'bos|' + id) ? 'secili' : ''), y = el('span');
    const tk = sonTakvim.filter(x => String(x.ad).startsWith(o.ad)), sat = p ? p.lejyonlar.map((_, i) => [p.lejyonlar.length > 1 ? `${i + 1}. ${DILIM(id)}` : '', lejZaman(p, i)]) : tk.map(x => [/(\d)\. (Lejyon|Tuzak)/.exec(x.ad)?.[0] || String(x.ad).slice(o.ad.length).trim(), x.utc]);
    b.type = 'button'; y.append(el('b', o.ad), ...(sat.length ? sat.map(([a, z]) => el('small', (a ? a + ': ' : '') + kisaZ(z))) : [el('small', 'Saat girilmedi')]), ...(SADE_OLAY.includes(id) ? [] : [el('em', p ? 'Kadro yayında' : 'Kadro bekleniyor', p ? 'var' : '')]));
    const i = el('img'); i.alt = ''; i.loading = 'lazy'; i.src = RESIM + 'events/' + o.resim + '.png'; b.append(i, y);
    b.onclick = () => { planSecili = p ? p.anahtar : 'bos|' + id; planLejyon = 0; planlariCiz(); }; k.append(b);
  }
  return k;
}
function planYok(id) {
  const o = OLAYLAR[id], d = el('div', null, 'kart');
  if (SADE_OLAY.includes(id)) {
    const l = sonTakvim.filter(x => String(x.ad).startsWith(o.ad)), k = el('div', null, 'sadeplan');
    k.append(...(l.length ? l.map(x => { const a = el('article', null, 'kart planzaman'), s = el('div', null, 'sayac'); s.dataset.z = +new Date(x.utc); a.append(el('b', x.ad), SAAT.koy(el('span'), x.utc, {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}), s, takvimDugme(x)); return a; }) : [el('p', 'Saat girilmedi')])); setTimeout(say); return k;
  }
  d.append(el('h3', o.ad), el('p', 'Kadro henüz yayınlanmadı. Yayınlanınca görevin burada görünür. Şimdilik binaları öğrenebilirsin.'), binaRehberi(o)); return d; }
/* Telefon takvimine ekleme: Google bağlantısı ya da .ics dosyası; tekrar eden etkinlik takvimde de tekrar eder */
function takvimDugme(x) {
  const d = el('details', null, 'takvimEk'), z = new Date(x.utc), bit = new Date(+z + 36e5), f = a => a.toISOString().replace(/[-:]|\.\d+/g, ''), kural = +x.tekrar > 0 ? `RRULE:FREQ=DAILY;INTERVAL=${Math.round(x.tekrar)}` : '';
  const g = el('a', 'Google Takvim'), i = el('a', 'iPhone / diğer takvim'), kac = m => String(m).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  g.href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({action: 'TEMPLATE', text: x.ad, dates: f(z) + '/' + f(bit), details: x.aciklama || '', ...(kural && {recur: kural})}); g.target = '_blank'; g.rel = 'noopener';
  i.href = '#'; i.onclick = e => {
    e.preventDefault();
    const m = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ASH FamilyUnited//TR', 'BEGIN:VEVENT', `UID:${f(z)}-${encodeURIComponent(x.ad)}@ashfamilyunited`, 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(z), 'DTEND:' + f(bit), 'SUMMARY:' + kac(x.ad), ...(x.aciklama ? ['DESCRIPTION:' + kac(x.aciklama)] : []), ...(kural ? [kural] : []), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + kac(x.ad), 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = el('a'); a.href = URL.createObjectURL(new Blob([m], {type: 'text/calendar'})); a.download = 'etkinlik.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
  };
  d.append(el('summary', '📅 Takvimime ekle'), g, i); return d;
}
/* İttifak kuralları: operasyon odasında yazılır, burada okunur */
async function kurallarCiz() {
  const kutu = $('#kurallar > div');
  if (!kutu) return;
  let l = [];
  try {
    const r = await fetch(`${SB}/rest/v1/yayinlar?select=ittifak,icerik&id=eq.kurallar`, {headers: {apikey: SB_KEY}, cache: 'no-store'});
    if (r.ok) l = await r.json();
  } catch (e) { console.warn(e); }
  const etiket = id => [...$('#ittifak').options].find(o => o.value === id)?.text || id;
  l = l.filter(x => x.icerik?.metin).sort((a, b) => (b.ittifak === ittifak) - (a.ittifak === ittifak));
  kutu.replaceChildren(...(l.length ? l.map(x => {
    const a = el('article', null, 'kart kurallar'), ol = el('ol');
    ol.append(...x.icerik.metin.split('\n').map(s => s.trim()).filter(Boolean).map(s => el('li', s)));
    const kb = el('h3', etiket(x.ittifak)), ki = RESIMLER.yap('Kurallar'); if (ki) kb.prepend(ki); a.append(kb, ol); return a;
  }) : [el('p', 'Henüz kural yazılmadı.')]));
}
/* Açılır kutu: başlıkta resim, ad ve kısa bilgi; dokununca ayrıntı açılır */
function acilir(ad, alt, resim, ...icerik) {
  const d = el('details', null, 'acilir'), s = el('summary'), y = el('span', null, 'ayazi');
  if (resim) {
    const i = el('img'); i.src = 'https://cdn.jsdelivr.net/gh/chiefpansancolt/whiteout-survival-data@7358aa30ab22aa389da0821150a3a1c944567870/images/events/' + resim + '.png';
    i.alt = ''; i.loading = 'lazy'; i.onerror = () => i.remove(); s.append(i);
  }
  y.append(el('b', ad), el('small', alt)); s.append(y); d.append(s, ...icerik); return d;
}
/* Oyundaki etkinlikler hazır gelir; kimsenin girmesi gerekmez */
function katalogCiz() {
  const kutu = $('#katalog');
  if (!kutu || kutu.childElementCount) return;
  const sec = el('div', null, 'sec');
  sec.append(...[['', t('hepsi')], ['İttifak', 'İttifak'], ['Kişisel', 'Kişisel']].map(([deger, ad], i) => {
    const b = el('button', ad, i ? '' : 'secili');
    b.onclick = () => { sec.querySelectorAll('button').forEach(x => x.classList.toggle('secili', x === b)); kutu.querySelectorAll('[data-tur]').forEach(x => x.hidden = !!deger && x.dataset.tur !== deger); };
    return b;
  }));
  kutu.append(sec);
  for (const tur of ['İttifak', 'Kişisel']) {
    const izgara = el('div', null, 'katalog');
    izgara.append(...KATALOG.filter(x => x[1] === tur && x[0] !== 'Kale ve Sığınak Savaşı').map(([ad, , zaman, sure]) => {
      const [resim, ne, ipucu] = KATALOG_BILGI[ad] || [];
      return acilir(ad, zaman, resim, el('p', ne), el('p', 'Süre: ' + sure, 'asure'), el('p', 'İpucu: ' + ipucu, 'aipucu'));
    }));
    const grup = el('div'); grup.dataset.tur = tur; grup.append(el('h3', tur + ' etkinlikleri'), izgara); kutu.append(grup);
  }
}
/* Hazır bina rehberleri: yönetimden rehber girilmese de sayfa dolu gelir */
function hazirRehber() {
  if ($('#hazirRehber') || !$('#rehber')) return;
  const k = el('div', null, 'katalog'); k.id = 'hazirRehber';
  k.append(...Object.values(OLAYLAR).map(o => {
    const resim = o.resim;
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
  const z = SAAT.kay(x.utc), r = el('article', null, 'etkinlik');
  const tarih = el('div', null, 'tarih'); tarih.append(el('b', z.getDate()), el('span', z.toLocaleString(dil, {month: 'short'})));
  const orta = el('div', null, 'orta');
  orta.append(el('b', x.ad), SAAT.koy(el('span'), x.utc, {weekday: 'long'}));
  const s = el('div', null, 'sayac'); s.dataset.z = +new Date(x.utc);
  const d = el('button', t('kopyala'), 'ince'); d.onclick = () => kopyala(`${x.ad}: ${x.utc.slice(0, 16).replace('T', ' ')} UTC`);
  if (x.aciklama) orta.append(el('span', x.aciklama, 'talimat'));
  orta.append(takvimDugme(x)); r.append(tarih, orta, s, d); return r;
}
function kodBileti(x) {
  const r = el('article', null, 'bilet'), sol = el('div');
  const kd = el('code', x.kod); kd.translate = false; const kr = RESIMLER.yap('Hediye', 'kodresim'); if (kr) r.append(kr); sol.append(kd, el('span', x.aciklama));
  const d = el('button', t('kopyala')); d.onclick = () => kopyala(x.kod);
  const kul = hafiza.al('kullandim', []), b = el('button', '', 'ince kulla');   // hangi kodu girdiği yalnız bu cihazda durur
  const yaz = () => { const v = kul.includes(x.kod); r.classList.toggle('kullanildi', v); b.textContent = v ? '✓ Kullandım' : 'Kullandım'; b.setAttribute('aria-pressed', v); };
  b.onclick = () => { const s = hafiza.al('kullandim', []), v = s.includes(x.kod); hafiza.yaz('kullandim', v ? s.filter(k => k !== x.kod) : [...s, x.kod].slice(-300)); kul.splice(0, kul.length, ...hafiza.al('kullandim', [])); yaz(); };
  yaz(); r.append(sol, b, d); return r;
}
/* Kodların kullanıldığı resmi sayfa ve başka bir sitedeki güncel liste */
function kodBaglantilari() {
  if ($('#kodBag') || !$('#kod')) return;
  const d = el('div', null, 'vdugme'); d.id = 'kodBag';
  for (const [ad, u, s] of [['Kodu kullan (resmi site)', 'https://wos-giftcode.centurygame.com/', 'dugme ana'], ['Güncel kod listesi (wostools.net)', 'https://wostools.net/gift-codes', 'dugme']]) { const a = el('a', ad, s); a.href = u; a.target = '_blank'; a.rel = 'noopener'; d.append(a); }
  $('#kod').append(d);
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
  const yr = el('img', null, 'yapiresim'); yr.alt = ''; yr.src = x.ad.startsWith('Güneş') ? OYUN_RESIM + 'events/sunfire-castle.png' : 'tesis/s-taret.svg'; yr.onerror = () => yr.remove(); k.append(yr, el('span', x.ad + (x.kilit ? ' 🔒' : '')), el('b', bos ? 'Boş' : x.sahip)); return k;
}
function tesisler(l) { const k = el('div', null, 'tesisler'); k.append(...l.map(yapiKutusu)); return k; }
function kurallar(l) { const u = el('ul'); u.append(...l.map(m => el('li', m))); return u; }
const ETKINLIK_RESMI = {'Kale ve Sığınak Savaşı': 'sunfire-castle', 'Buz Ateşi Madeni': 'frostfire-mine', 'Tundra Silah Ligi': 'tundra-arms-league', 'Tundra Ticaret Yolu': 'tundra-trade-route', 'Paralı Asker İtibarı': 'mercenary-prestige', 'Buz Ejderi Zorbası': 'frostdragon-tyrant', 'Eyalet Transferi': 'state-transfer-event', 'SvS Kale Savaşı': 'svs-state-of-power', 'Ayı Avı': 'bear-hunt', 'Dökümhane Savaşı': 'foundry-battle', 'Kanyon Çatışması': 'canyon-clash', 'Güneş Kalesi Savaşı': 'sunfire-castle', 'SvS Eyalet Gücü': 'svs-state-of-power', 'Çılgın Joe': 'crazy-joe', 'İttifak Şampiyonası': 'alliance-championship', 'İttifak Seferberliği': 'alliance-mobilization', 'İttifak Kapışması': 'alliance-showdown', 'Buz Alanı Kralı': 'king-of-icefield', 'Şefler Salonu': 'hall-of-chief', 'Silah Arkadaşları': 'brothers-in-arms', 'Kahramanlar Salonu': 'hall-of-heroes', 'Şans Çarkı': 'lucky-wheel', 'Subay Projesi': 'officer-project', 'Yakındaki Canavarlar': 'defeat-nearby-beasts', 'Balık Turnuvası': 'fishing-tournament'};
function etkinlikResmi(ad) {
  const i = el('img'); i.alt = ''; i.loading = 'lazy';
  i.src = RESIM + 'events/' + (ETKINLIK_RESMI[ad] || ETKINLIK_RESMI[Object.keys(ETKINLIK_RESMI).find(k => ad.startsWith(k))] || 'tundra-games') + '.png'; i.onerror = () => i.remove(); return i;
}
function baslik(metin, adres, adresMetni) {
  const h = el('h2', metin);
  if (adres) { const a = el('a', adresMetni || t('tumu')); a.href = adres; h.append(a); }
  return h;
}
/* Önümüzdeki 7 gün; "kaç günde bir" tekrarları da sayılır */
function haftaCiz(etkinlikler) {
  const bugun = SAAT.kay(Date.now()); bugun.setHours(0, 0, 0, 0);   // günler, seçilen saate göre bölünür
  const izgara = el('div', null, 'hafta');
  for (let g = 0; g < 7; g++) {
    const bas = new Date(bugun); bas.setDate(bas.getDate() + g);
    const son = new Date(bas); son.setDate(son.getDate() + 1);
    const gunun = [];
    for (const x of etkinlikler) {
      const ilk = +new Date(x.utc), ara = +x.tekrar * 864e5, n = ara > 0 ? Math.max(0, Math.floor((+bas - ilk) / ara) - 1) : 0;
      for (let i = n; i <= n + (ara > 0 ? Math.ceil(3 * 864e5 / ara) + 2 : 0); i++) { const z = ilk + i * (ara || 0), g2 = +SAAT.kay(z); if (g2 >= +bas && g2 < +son) gunun.push({ad: x.ad, z}); }
    }
    gunun.sort((a, b) => a.z - b.z);
    const k = el('div', null, 'gun' + (g ? '' : ' bugun'));
    k.append(el('small', bas.toLocaleDateString(dil, {weekday: 'short'})), el('b', bas.getDate()));
    const l = el('div', null, 'gunluk');
    l.append(...gunun.map(x => { const d = el('div'); d.append(etkinlikResmi(x.ad), el('span', x.ad), SAAT.koy(el('u'), x.z)); return d; }));
    if (!gunun.length) l.append(el('i', t('bosgun')));
    k.append(l); izgara.append(k);
  }
  $('#anaHafta').replaceChildren(baslik(t('hafta'), '#etkinlik', t('takvim')), izgara);
}
function anaSayfa(etkinlikler = [], kodlar = []) {
  if (!$('#ana')) return;
  document.querySelectorAll('img[data-r]').forEach(i => i.src = RESIM + i.dataset.r);
  const gelecek = etkinlikler.filter(x => new Date(x.utc) > Date.now()), ilk = gelecek[0];
  $('#sonrakiAd').textContent = ilk ? ilk.ad : t('tarihyok');
  if (ilk) SAAT.koy($('#sonrakiZaman'), ilk.utc, {weekday: 'long', day: 'numeric', month: 'long'}); else $('#sonrakiZaman').textContent = '';
  $('#saatSec').dataset.bos = ilk ? '' : '1'; SAAT.ciz();
  const s = $('#sonrakiSayac'); s.textContent = ''; delete s.dataset.z; s.hidden = !ilk;
  if (ilk) s.dataset.z = +new Date(ilk.utc);
  const k = $('#saatKopya'); k.hidden = !ilk; $('#takvimGit').hidden = !!ilk;
  k.onclick = () => kopyala(`${ilk.ad}: ${ilk.utc.slice(0, 16).replace('T', ' ')} UTC`);
  const gizli = ayar.duzen?.panelGizli || [];
  // Yaklaşanlar: takvimdeki bütün etkinlikler, en yakından uzağa
  const yak = $('#anaYaklasan'); yak.hidden = gizli.includes('etkinlik');
  const liste = el('ul', null, 'satirlar');
  liste.append(...gelecek.map(x => {
    const li = el('li'), d = el('div'), z = new Date(x.utc), sayac = el('u', null, 'sayac');
    d.append(el('b', x.ad), SAAT.koy(el('span'), x.utc, {weekday: 'long'}));
    sayac.dataset.z = +z; li.append(etkinlikResmi(x.ad), d, sayac); return li;
  }));
  yak.replaceChildren(baslik(t('yaklasan'), '#etkinlik'), liste.childElementCount ? liste : el('p', t('bos'), 'bosyazi'));
  haftaCiz(etkinlikler);
  const kk = $('#anaKod'); kk.hidden = gizli.includes('kod');
  const kl = el('ul', null, 'satirlar kodlar');
  kl.append(...kodlar.slice(0, 3).map(x => { const li = el('li'), d = el('button', t('kopyala'), 'ince'); d.onclick = () => kopyala(x.kod); const kd = el('code', x.kod); kd.translate = false; li.append(kd, d); return li; }));
  kk.replaceChildren(baslik(t('kod'), '#kod'), kl.childElementCount ? kl : el('p', t('bos'), 'bosyazi'));
  say();
}
/* Yönetim panelinde seçilen sıraya göre dizer; listede olmayanlar sona kalır */
const sirala = (l, sira = []) => [...l].sort((a, b) => ((sira.indexOf(a) + 1) || 99) - ((sira.indexOf(b) + 1) || 99));
const RENKLER = {turuncu: ['#ff912e', '#ffbd73'], mavi: ['#5fb2ff', '#a3d2ff'], yesil: ['#4fd08a', '#96e6ba'], mor: ['#b79cff', '#d5c6ff'], kirmizi: ['#ff7a72', '#ffaea8'], altin: ['#e6c15a', '#f2da92']};
const tema = () => hafiza.al('tema', 'koyu');
function altMenu() {   // menünün altında: açık/koyu ve uygulama gibi ekleme
  if (!$('#menu') || $('#menuAlt')) return;
  const k = el('div'), a = el('button', '', 'ince'), b = el('button', '📲 Uygulama gibi ekle', 'ince'); k.id = 'menuAlt';
  const yaz = () => a.textContent = tema() === 'acik' ? '🌙 Koyu renk' : '☀️ Açık renk';
  a.onclick = () => { hafiza.yaz('tema', tema() === 'acik' ? 'koyu' : 'acik'); yaz(); renklendir(document); document.querySelectorAll('iframe').forEach(f => { try { renklendir(f.contentDocument); } catch {} }); gorunum(); };
  b.onclick = async () => { if (kurIstek) { kurIstek.prompt(); kurIstek = null; return; } uygulamaAnlat(); };
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) b.hidden = true;
  yaz(); k.append(a, b); $('#menu').append(k);
}
let kurIstek = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); kurIstek = e; });
function uygulamaAnlat() {
  const d = el('dialog', null, 'anlat'), ios = /iPhone|iPad/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, ol = el('ol'), k = el('button', 'Tamam');
  ol.append(...(ios ? ['Siteyi Safari ile aç.', 'Alttaki paylaş düğmesine bas (yukarı ok).', '“Ana Ekrana Ekle”yi seç.'] : ['Siteyi Chrome ile aç.', 'Sağ üstteki üç noktaya bas.', '“Ana ekrana ekle” ya da “Uygulamayı yükle”yi seç.']).map(x => el('li', x)));
  k.onclick = () => d.close(); d.onclose = () => d.remove(); d.append(el('h3', 'Uygulama gibi ekle'), ol, k); document.body.append(d); d.showModal();
}
/* Kurucunun yazdığı karşılama: girince görünür, süresi dolunca kendiliğinden kaybolur */
function karsilama() {
  const k = ayar.karsilama; if (!k?.aktif || !k.metin?.trim() || $('#karsilama')) return;
  try { if (sessionStorage.getItem('karsi') === k.metin) return; sessionStorage.setItem('karsi', k.metin); } catch {}   // aynı ziyarette bir kez
  const d = el('div'), p = el('p', k.metin.trim()), x = el('button', '✕', 'ince'), cizgi = el('i'), sn = Math.min(60, Math.max(3, +k.sure || 8)); d.id = 'karsilama'; d.setAttribute('role', 'status'); x.setAttribute('aria-label', 'Kapat');
  const git = () => { d.classList.add('git'); setTimeout(() => d.remove(), 400); }; x.onclick = git; cizgi.style.animationDuration = sn + 's'; d.append(p, x, cizgi); document.body.append(d);
  let son = Date.now(), gecen = 0; const s = setInterval(() => { const n = Date.now(); if (!document.hidden) gecen += n - son; son = n; if (!d.isConnected || gecen >= sn * 1000) { clearInterval(s); if (d.isConnected) git(); } }, 200);
}
function renklendir(belge) {
  const r = RENKLER[ayar.duzen?.renk] || RENKLER.turuncu;
  const acik = tema() === 'acik', s = belge?.documentElement; if (!s) return;
  acik ? s.dataset.tema = 'acik' : delete s.dataset.tema;
  s.style.setProperty('--ates', r[0]); s.style.setProperty('--acik', acik ? `color-mix(in srgb, ${r[0]} 62%, #000)` : r[1]);
}
const cerceveRenk = e => { if (e.target.tagName === 'IFRAME') try { renklendir(e.target.contentDocument); } catch {} };
/* Yönetimde seçilen renk, ana sayfa bölüm sırası ve büyük kutular */
function gorunum() {
  const d = ayar.duzen || {};
  renklendir(document); hafiza.yaz('renk', d.renk || 'turuncu');
  document.addEventListener('load', cerceveRenk, true);
  const bolum = {ust: ['.vitrin', '#anaYaklasan'], plan: ['#anaPlan'], araclar: ['#anaAraclar'], ittifak: ['#anaIttifak'], hafta: ['#anaHafta', '#anaKod']};
  const sira = sirala(Object.keys(bolum), d.bolum);
  sira.forEach((id, i) => bolum[id].forEach(q => { const e = $('.anagrid > ' + q); if (!e) return; e.style.order = i; e.classList.toggle('gizliBolum', id !== 'ust' && !!d.bolumGizli?.includes(id)); }));
  const kap = $('#anaIttifak .dortlu');
  if (!kap) return;
  const l = [...kap.children], ids = l.map(a => a.getAttribute('href').slice(1));
  sirala(ids, d.dort).forEach(id => kap.append(l[ids.indexOf(id)]));
  l.forEach((a, i) => a.hidden = !!d.dortGizli?.includes(ids[i]));
}
function menuDuzeni() {
  const d = ayar.duzen;
  if (!d || !$('.kisayollar')) return;
  const menu = $('#menu'), son = null;
  // Başlıklar açılır kapanır olduğu için hep görünür; kayıtlı sıra yalnız aynı başlık altındakilere uygulanır
  for (const [kap, secici] of [[menu, ':scope > a[href^="#"]:not(.byazi)'], [$('.kisayollar'), 'a']]) {
    const l = [...kap.querySelectorAll(secici)], ids = l.map(a => a.getAttribute('href').slice(1));
    l.forEach(a => a.hidden = (d.menuGizli || []).includes(a.getAttribute('href').slice(1)));
    if (!d.menu) continue;
    // yeni bölüm, eski kayıtlı menü sırasında yoksa ana sayfanın altına gelsin
    const sira = !d.menu.includes('plan') ? d.menu.flatMap(x => x === 'ana' ? ['ana', 'plan'] : [x]) : d.menu;
    const gruplar = []; let grup = [];
    for (const e of kap.children) if (e.tagName === 'B') { gruplar.push(grup); grup = []; } else if (l.includes(e)) grup.push(e);
    for (const g of [...gruplar, grup]) if (g.length > 1) {
      const yer = document.createComment(''), gid = g.map(a => a.getAttribute('href').slice(1));
      g.at(-1).after(yer); sirala(gid, sira).forEach(id => yer.before(g[gid.indexOf(id)])); yer.remove();
    }
  }
}
/* Yönetimden eklenen sayfalar: menüye ve ana sayfaya kendiliğinden gelir */
async function ozelSayfalar() {
  let l;
  try {
    const r = await fetch(`${SB}/rest/v1/yayinlar?select=icerik&ittifak=eq._site&id=eq.sayfalar`, {headers: {apikey: SB_KEY}, cache: 'no-store'});
    if (!r.ok) return;
    l = (await r.json())[0]?.icerik.sayfalar || [];
  } catch (e) { return console.warn(e); }
  document.querySelectorAll('.ozel').forEach(e => e.remove());
  for (const s of l.filter(x => !x.gizli && /^s-\w+$/.test(x.id))) {
    const a = el('a', null, 'ozel'); a.href = '#' + s.id; a.append(el('span', '📄 ' + s.baslik));
    const grup = $('#menu > b.bgrup'); grup ? grup.before(a) : $('#menu').append(a);
    const b = el('section', null, 'ozel ozelsayfa'); b.id = s.id; b.hidden = true; const ic = el('div', null, 'ozelic'); ic.append(...(s.kutular || []).map(ozelKutu).filter(Boolean)); b.append(el('h2', s.baslik), ic);
    $('main').append(b);
  }
}
function ozelKutu(k) {
  const guvenli = /^https:\/\//.test(k.url || '');
  if (k.tur === 'baslik') return k.metin && el('h3', k.metin);
  if (k.tur === 'yazi') return k.metin && el('p', k.metin);
  if (k.tur === 'resim' && guvenli) { const i = el('img'); i.src = k.url; i.alt = ''; i.loading = 'lazy'; return i; }
  if (k.tur === 'dugme' && guvenli && k.metin) { const a = el('a', k.metin, 'dugme ana'); a.href = k.url; a.target = '_blank'; a.rel = 'noopener'; return a; }
  if (k.tur === 'video') {
    const v = String(k.url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/)?.[1];
    if (!v) return;
    const f = el('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + v; f.title = 'Video'; f.allowFullscreen = true; f.loading = 'lazy'; f.referrerPolicy = 'strict-origin-when-cross-origin'; return f;
  }
}
/* Her bölüm ayrı ekran gibi açılır */
function sayfaGoster() {
  const h = location.hash.slice(1), arac = h.startsWith('h/') ? decodeURIComponent(h.slice(2)) + '.html' : '';
  const hedef = arac ? $('#hesap') : document.getElementById(h === 'kadro' ? 'ana' : h);   // kadro sayfası kaldırıldı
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
  if (aktif.id === 'kurallar') kurallarCiz();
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
  'ayi-avi.html': ['Ayı Avı', 'Etkinlik', 'hesap', 'Kadro, oran ve ralli sayısı'],
  'sans-carki.html': ['Şans Çarkı', 'Etkinlik', 'hesap', 'Çarkı dene, elması hesapla'],
  'mia-kureleri.html': ['Mia’nın küreleri', 'Etkinlik', 'hesap', 'Kaç jeton gider?'],
  'ayaz-servet.html': ['Ayaz Servet', 'Etkinlik', 'hesap', 'Görünümü alma şansın'],
  'sekilli-yazi.html': ['Şekilli yazı', 'Diğer', 'hesap', 'Nick ve duyuru süsle'],
  'svs-planlayici.html': ['SvS planlayıcısı', 'Etkinlik', 'hesap', 'Hangi malzeme hangi gün'],
  'ralli-zamani.html': ['Ralli zamanlama', 'Etkinlik', 'hesap', 'Aynı anda varış'],
  'sifahane.html': ['Şifahane', 'Şehir ve asker', 'hesap', 'Parti parti iyileştirme'],
  'transfer.html': ['Eyalet transferi', 'Diğer', 'hesap', 'Yaklaşık bilet ve kontrol listesi'],
  'arastirma.html': ['Araştırma', 'Şehir ve asker', 'hesap', 'Kaynak, süre ve güç'],
  'evcil-hayvan.html': ['Evcil hayvan', 'Kahraman', 'hesap', 'Yem ve malzeme'],
  'uzman.html': ['Uzman yetenekleri', 'Kahraman', 'hesap', 'Kitap ve tecrübe'],
  'kahraman-ekipmani.html': ['Kahraman ekipmanı', 'Kahraman', 'hesap', 'XP, öz taşı, sandık'],
  'hizlandirma.html': ['Hızlandırma', 'Diğer', 'hesap', 'Toplam süre ve eksik'],
  'asker-dizilisi.html': ['Yürüyüş oranı', 'Etkinlik', 'hesap', 'Yürüyüş başına asker'],
  'malzeme-cevirici.html': ['Malzeme çevirici', 'Şef', 'hesap', 'Ekipman ve tılsım malzemesi'],
  'vip.html': ['VIP seviyesi', 'Diğer', 'hesap', 'Gereken puan'],
  'hayat-agaci.html': ['Şafak Adası', 'Şehir ve asker', 'hesap', 'Öz ve süre'],
  'toplama-suresi.html': ['Toplama süresi', 'Şehir ve asker', 'hesap', 'Kaç saat sürer'],
  'kaynak-paketi.html': ['Kaynak paketleri', 'Diğer', 'hesap', 'Toplam kaynak'],
  'paket-karsilastirma.html': ['Paket karşılaştırma', 'Diğer', 'hesap', 'Hangi paket kârlı'],
  'bolge-planlayici.html': ['Bölge planlayıcı', 'Etkinlik', 'hesap', 'Bayrakları haritaya diz'],
  'hazir-mesajlar.html': ['Hazır mesajlar', 'Diğer', 'hesap', 'Özet, görev, ilan'],
  'sef-ekipmani.html': ['Şef ekipmanı', 'Şef', 'kalkan', 'Malzeme, güç ve puan hesabı'],
  'sef-tilsimi.html': ['Şef tılsımı', 'Şef', 'tas', '18 tılsım için malzeme hesabı'],
  'asker.html': ['Asker eğitimi', 'Şehir ve asker', 'asker', 'Kaynak, süre ve yükseltme'],
  'binalar.html': ['Bina yükseltme', 'Şehir ve asker', 'bina', 'Seviye aralığı için maliyet'],
  'etkinlik-puanı.html': ['Etkinlik puanı', 'Etkinlik', 'kupa', 'SvS, KOI ve diğerleri'],
  'kahramanlar.html': ['Kahramanlar', 'Kahraman', 'kisi', 'Yetenek, karşılaştırma, yıldız hesabı']};
const RESIM = 'https://cdn.jsdelivr.net/gh/chiefpansancolt/whiteout-survival-data@7358aa30ab22aa389da0821150a3a1c944567870/images/';
const KART_RESMI = {'sans-carki.html': 'events/lucky-wheel.png', 'mia-kureleri.html': 'events/mia-fortune.png', 'ayaz-servet.html': 'events/frosty-fortune-skin-event.png', 'sekilli-yazi.html': 'events/hall-of-heroes.png', 'arastirma.html': 'buildings/ResearchCenter.png', 'evcil-hayvan.html': 'pets/CaveLion/CaveLion.png', 'uzman.html': 'experts/Romulus/Romulus.png', 'kahraman-ekipmani.html': 'items/essence-stones.png', 'hizlandirma.html': 'items/speedups/speedup-general-1h.png', 'asker-dizilisi.html': 'troops/lancer/lancer-t10.png', 'malzeme-cevirici.html': 'items/design-plans.png', 'vip.html': 'items/gems.png', 'hayat-agaci.html': 'events/vision-of-dawn.png', 'toplama-suresi.html': 'items/meat.png', 'kaynak-paketi.html': 'items/wood.png', 'paket-karsilastirma.html': 'events/shining-city-pack.png', 'bolge-planlayici.html': 'alliance-tech/alliance-building-durability-i.png', 'hazir-mesajlar.html': 'events/trusted-chief.png', 'ayi-avi.html': 'events/bear-hunt.png', 'svs-planlayici.html': 'events/svs-state-of-power.png', 'ralli-zamani.html': 'events/hero-rally.png', 'sifahane.html': 'buildings/Infirmary.png', 'transfer.html': 'events/state-transfer-event.png',
  'sef-ekipmani.html': 'chief-gear/Coat-Legendary.png', 'sef-tilsimi.html': 'chief-charm/Infantry-12.png', 'asker.html': 'troops/infantry/infantry-t10.png',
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
  const c = hafiza.al('araclar5'), g = ayar.github || {};
  if (c && Date.now() - c.z < 6e5) liste = c.liste;
  else if (g.kullanici && g.depo) try {
    const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(g.kullanici)}/${encodeURIComponent(g.depo)}/contents`);
    if (!r.ok) throw Error(r.status);
    liste = (await r.json()).map(f => f.name).filter(n => n.endsWith('.html') && !['index.html', '404.html', 'yonetim.html', 'operasyon.html', 'ornek-hesaplayici.html'].includes(n) && !n.includes('('));
    hafiza.yaz('araclar5', {z: Date.now(), liste});
  } catch { liste = c?.liste || liste; }
  aracListe = liste;
  const gizli = (ayar.duzen?.menuGizli || []).includes('araclar');
  const karo = () => { const d = el('div', null, 'arac-izgara karolar'); d.append(...aracKartlari().flatMap(k => [...k.querySelectorAll('a.arac')])); return d; };
  $('#araclar div').replaceChildren(karo());
  const karolar = karo();
  $('#anaAraclar').replaceChildren(...(gizli ? [] : [baslik(t('hesaplar'), '#araclar'), karolar])); window.canliAraclar?.();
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
  dilYaz();
}
function dilYaz() {
  document.documentElement.lang = dil; document.documentElement.classList.remove('dilbekle');
  document.documentElement.dir = ['ar','fa','he','ur'].includes(dil) ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(e => { const y = t(e.dataset.i18n); if (e.textContent !== y) e.textContent = y; });
}
/* Kırık görsel yerine logo */
addEventListener('error', e => {
  const i = e.target;
  if (i.tagName === 'IMG' && !i.dataset.yedek && !i.onerror) { i.dataset.yedek = 1; i.src = yol('gorseller/logo.svg'); }
}, true);

/* İttifak ailesi: bütün ittifakların armaları yan yana; dokununca o ittifaka geçilir. Yönetim'den eklenen ittifak kendiliğinden gelir. */
const AILE_RENK = [['#ffb04d', '#e8590c'], ['#6cc6ff', '#1f63d6'], ['#d9a3ff', '#7a35d8'], ['#7be8a8', '#0f8a58'], ['#ff9a9a', '#c9213b'], ['#ffe27a', '#b97f08'], ['#7ff0ea', '#0c8791'], ['#ffb3dd', '#c0398a']];
function aileCiz(liste) {
  for (const k of document.querySelectorAll('#aile,#aileUst')) {
    const s = el('div', null, 'armalar');
    s.append(...liste.map((x, n) => { const b = el('button', null, 'arma'), i = el('span', x.etiket); b.type = 'button'; b.dataset.itt = x.id; b.title = x.isim || x.etiket; b.style.setProperty('--a1', AILE_RENK[n % 8][0]); b.style.setProperty('--a2', AILE_RENK[n % 8][1]); b.style.setProperty('--s', n);
      b.append(i); b.onclick = e => { e.stopPropagation(); const q = $('#ittifak'); if (q.value !== x.id) { q.value = x.id; q.dispatchEvent(new Event('change', {bubbles: true})); } }; return b; }));
    const y = el('small', 'Tek eyalet, tek aile'); y.translate = true; k.replaceChildren(s, y);
  }
}
const aileSec = () => document.querySelectorAll('.arma').forEach(b => { const v = b.dataset.itt === ittifak; b.classList.toggle('secili', v); b.setAttribute('aria-pressed', v); });
let tumIttifaklar = [];
const evSahibi = x => /^\[?ASH\]?$/i.test(x.etiket?.trim());   // sitenin sahibi ittifak listede hep önce gelir
/* Son açılıştaki bilgiler hemen gösterilir, yenisi gelince değişir: açılışta boş sayfa görünmez */
const secenek = (s, l) => $(s).replaceChildren(...l.map(([a, b]) => new Option(a, b)));
function onCiz() {
  const h = hafiza.al('on'); if (!h?.liste?.length || Date.now() - h.z > 14 * 864e5) return;
  try {
    ayar = h.ayar || {}; sozluk = h.sozluk || {}; dil = h.dil; ittifak = h.itt; dilYaz(); secenek('#ittifak', h.liste.map(i => [i.etiket, i.id])); $('#ittifak').value = ittifak; aileCiz(h.liste); aileSec(); if (ayar.ad) $('#ad').textContent = ayar.ad;
    const e = h.etk.map(ileriTarih).filter(gecerli).sort((a, b) => new Date(a.utc) - new Date(b.utc)); sonTakvim = e; sonKodlar = h.kod.filter(gecerli); gorunum(); anaSayfa(e, sonKodlar);
  } catch (x) { console.warn(x); }
}
async function basla() {
  onCiz();
  const listeIste = oku('veri/ittifaklar.json');
  ayar = await oku('veri/ayarlar.json') || {};
  if (ayar.duzen?.tuval?.menu && String(ayar.duzen.tuval.zaman) < '2026-12-29T10:30') delete ayar.duzen.tuval.menu;   // eski düzenleyicinin menü kaydı: Operasyon odası düğmesini saklıyordu, 'Yeni düğme' bırakmıştı
  const liste = ((await listeIste)?.ittifaklar || [{id:'TUR', etiket:'TUR'}])
    .sort((a, b) => evSahibi(b) - evSahibi(a));   // yeni gelen önce ASH'ı görür
  const diller = [{kod:'tr', ad:'Türkçe'}, {kod:'en', ad:'English'}];  // yeni dil buraya
  secenek('#dil', diller.map(d => [d.ad, d.kod]));
  secenek('#ittifak', liste.map(i => [i.etiket, i.id])); aileCiz(liste); tumIttifaklar = liste;
  const tarayici = 'tr';   // herkes Türkçe açar; tarayıcı kendi diline çevirir
  let ilk = hafiza.al('dil', tarayici);
  if (!diller.some(d => d.kod === ilk)) ilk = diller.some(d => d.kod === 'en') ? 'en' : 'tr';
  ittifak = hafiza.al('ittifak', liste[0].id);
  ziyaretSay(ittifak);
  if (!liste.some(i => i.id === ittifak)) ittifak = liste[0].id;
  $('#dil').value = ilk; $('#ittifak').value = ittifak;
  await dilAyarla(ilk);
  if (ayar.ad) $('#ad').textContent = ayar.ad;
  if (ayar.logo?.startsWith(SB + '/storage/')) {
    const img = el('img'); img.alt = ''; img.src = ayar.logo; img.style.cssText = 'width:44px;height:44px';
    $('header').prepend(img);
  }
  menuDuzeni(); gorunum(); altMenu(); karsilama();
  if (ayar.state) $('#state').textContent = 'State ' + ayar.state;
  if (ayar.discord?.startsWith('https://')) { $('#discord').href = ayar.discord; $('#discord').hidden = false; }
  if (ayar.duyuru?.aktif) { $('#duyuru').textContent = ayar.duyuru.metin; $('#duyuru').hidden = false; }
  $('#menuBtn').onclick = () => $('#menu').classList.toggle('acik');
  $('#menu').onclick = () => $('#menu').classList.remove('acik');
  const degisti = async () => { await ciz(); document.querySelectorAll('iframe').forEach(gonder); };
  $('#dil').onchange = async e => { await dilAyarla(e.target.value); degisti(); const b = $('#anaAraclar>h2'); if (b) b.replaceWith(baslik(t('hesaplar'), '#araclar')); };
  $('#ittifak').onchange = e => { ittifak = e.target.value; hafiza.yaz('ittifak', ittifak); planSecili = ''; planLejyon = 0; $('#anaPlan').hidden = true; degisti(); };
  addEventListener('saatsecimi', degisti);
  await ciz(); setInterval(say, 1000); await araclar();
  await ozelSayfalar(); if (location.hash.startsWith('#s-')) sayfaGoster();
}
/* Üstteki arama: sayfalar, hesaplayıcılar ve etkinlikler */
function aramaKur() {
  const kutu = $('#araKutu'), sonuc = $('#araSonuc');
  if (!kutu) return;
  const kucuk = m => m.toLocaleLowerCase('tr');
  const hepsi = () => [
    ...[...document.querySelectorAll('#menu > a[href^="#"]')].filter(a => !a.hidden).map(a => [a.querySelector('span').textContent, 'Sayfa', a.getAttribute('href')]),
    ...aracListe.map(ad => [aracBilgi(ad)[0], 'Hesaplayıcı', '#h/' + encodeURIComponent(ad.slice(0, -5))]),
    ...KATALOG.filter(x => x[0] !== 'Kale ve Sığınak Savaşı').map(x => [x[0], 'Etkinlik', '#etkinlik', x[0]]),
    ...RESIMLER.kahramanlar.map(x => [x, 'Kahraman', '#h/kahramanlar', '', x])];
  // başlıkta yoksa rehberlerin içinde de arar
  const icinde = q => q.length < 3 ? [] : [...document.querySelectorAll('.byazisayfa')].filter(x => kucuk(x.textContent).includes(q)).map(x => [x.querySelector('h2').textContent.trim(), 'Rehber', '#' + x.id]);
  const git = ([ad, , adres, etkinlik, kahraman]) => {
    if (kahraman) try { sessionStorage.setItem('kahramanAra', kahraman); } catch {}
    sonuc.hidden = true; kutu.value = ''; kutu.blur(); location.hash = adres;
    if (etkinlik) setTimeout(() => {
      const d = [...document.querySelectorAll('#katalog details')].find(x => x.querySelector('b').textContent === etkinlik);
      if (d) { $('#katalog .sec button').click(); d.open = true; d.scrollIntoView({block: 'center'}); }
    }, 50);
  };
  let bulunan = [];
  kutu.oninput = () => {
    const q = kucuk(kutu.value.trim());
    const l = q ? [...hepsi().filter(x => kucuk(x[0]).includes(q)), ...icinde(q)] : []; bulunan = l.filter((x, i) => l.findIndex(y => y[2] === x[2] && y[0] === x[0]) === i).slice(0, 9);
    sonuc.hidden = !q;
    sonuc.replaceChildren(...(bulunan.length ? bulunan.map(x => { const b = el('button'), r = RESIMLER.yap(x[0], 'araresim'); if (r) b.append(r); b.append(x[0], el('small', x[1])); b.onclick = () => git(x); return b; }) : [el('p', 'Sonuç yok')]));
  };
  kutu.onkeydown = e => { if (e.key === 'Enter' && bulunan[0]) git(bulunan[0]); if (e.key === 'Escape') { sonuc.hidden = true; } };
  addEventListener('click', e => { if (!e.target.closest('.ara')) sonuc.hidden = true; });
}
if ($('#ana')) { addEventListener('hashchange', sayfaGoster); sayfaGoster(); aramaKur(); }
if ($('#menu')) basla();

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
      pencere.onclose = () => location.reload();   // yeni ittifak, renk, sayfa: hepsi yeniden okunur
      pencere.append(kapat, f); document.body.append(pencere);
    }
    pencere.showModal();
  });
}

/* Ana ekrana ekleme (PWA) ve çevrimdışı destek */
document.head.append(Object.assign(document.createElement('link'), {rel: 'manifest', href: yol('manifest.json')}));
document.head.append(Object.assign(document.createElement('link'), {rel: 'apple-touch-icon', href: yol('icon.png')}));
if ('serviceWorker' in navigator) navigator.serviceWorker.register(yol('sw.js')).catch(console.warn);
