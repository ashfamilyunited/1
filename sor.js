/* 🤖 Sor: üyelerin soru kutusu. Yapay zeka kullanmaz; cevaplar sitedeki takvim, plan, kod, kural, NAP ve rehberlerden okunur.
   Ücretsizdir, soru sınırı yoktur, sorular hiçbir yere gönderilmez ve kaydedilmez. */
(() => {
if (!document.querySelector('main #ana')) return;
let yanitDili = '';   // yabancı dilde sorulduysa ve sayfa çevrilmiyorsa cevap İngilizce olur
const D = () => yanitDili || dil, L = (tr, en) => D() === 'tr' ? tr : en, c = s => D() === 'tr' ? s : window.CEVIRI?.en?.(s) || s;
const sayfaCevrildi = () => /translated-(ltr|rtl)/.test(document.documentElement.className) || !!document.querySelector('[_msttexthash],font[style*="vertical-align"]');
const duz = s => String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '').replace(/[’'`]/g, ' ').replace(/[^\p{L}\p{N}#]+/gu, ' ').trim();
const var_ = (s, ...k) => k.some(x => (' ' + s).includes(' ' + x));          // kelime başı eşleşmesi: "kod" -> "kodlar"
const tam = (s, ...k) => k.some(x => (' ' + s + ' ').includes(' ' + x + ' '));
/* etkinliklerin söylenişleri -> KATALOG adı ve (varsa) savaş planı */
const ETK = [
  ['Ayı Avı', 'ayi', ['ayi', 'bear', 'tuzak']], ['Dökümhane Savaşı', 'dokumhane', ['dokumhane', 'dokumane', 'foundry']], ['Kanyon Çatışması', 'kanyon', ['kanyon', 'canyon']],
  ['Güneş Kalesi Savaşı', 'gunes', ['gunes kale', 'gunes ates', 'sunfire']], ['SvS Eyalet Gücü', 'svs', ['svs', 'eyalet savas', 'eyalet guc', 'state of power', 'kvk']], ['Çılgın Joe', 'joe', ['joe', 'cilgin', 'crazy']],
  ['İttifak Şampiyonası', 'sampiyona', ['sampiyona', 'championship']], ['İttifak Seferberliği', '', ['seferberlik', 'seferberlig', 'mobilization']], ['İttifak Kapışması', '', ['kapisma', 'showdown']],
  ['Buz Alanı Kralı', '', ['buz alan', 'icefield', 'koi']], ['Şefler Salonu', '', ['sefler salon', 'hall of chief']], ['Silah Arkadaşları', '', ['silah arkadas', 'brothers']], ['Kahramanlar Salonu', '', ['kahramanlar salon', 'hall of hero']],
  ['Şans Çarkı', '', ['sans cark', 'cark', 'lucky wheel', 'wheel']], ['Subay Projesi', '', ['subay', 'officer']], ['Yakındaki Canavarlar', '', ['canavar', 'beast']], ['Balık Turnuvası', '', ['balik', 'fishing']]];
const HESAP = [['sef-ekipmani.html', ['sef ekipman', 'ekipman', 'gear']], ['sef-tilsimi.html', ['tilsim', 'charm']], ['asker.html', ['asker', 'troop', 'egitim']], ['binalar.html', ['bina yukselt', 'bina hesap', 'firin', 'furnace', 'building']], ['etkinlik-puanı.html', ['puan hesap', 'etkinlik puan', 'event point']], ['kahramanlar.html', ['kahraman', 'hero']]];

/* ---------- bilgiler: ilk soruda okunur, beş dakikada bir yenilenir ---------- */
let bilgi = null, bilgiAni = 0;
async function bilgiAl() {
  if (bilgi?.itt === ittifak && Date.now() - bilgiAni < 3e5) return bilgi;
  const yay = async q => { try { const r = await fetch(`${SB}/rest/v1/yayinlar?${q}`, {headers: {apikey: SB_KEY}, cache: 'no-store'}); return r.ok ? await r.json() : null; } catch { return null; } };
  const itt = ittifak, [e, k, n, r, y] = await Promise.all([oku(`veri/${itt}/etkinlikler.json`), oku('veri/kodlar.json'), oku('veri/eyalet-nap.json'), oku('veri/rehberler.json'), yay('select=ittifak,id,icerik')]);
  const b = {itt, takvim: (e?.etkinlikler || []).map(ileriTarih).filter(x => gecerli(x) && +new Date(x.utc) > Date.now() - 36e5).sort((a, b) => new Date(a.utc) - new Date(b.utc)), kodlar: (k?.kodlar || []).filter(gecerli), nap: n, rehber: r?.rehberler || [], cevrimdisi: !y,
    kurallar: (y || []).find(x => x.ittifak === itt && x.id === 'kurallar')?.icerik?.metin || '', planlar: (y || []).filter(x => OLAYLAR[x.icerik?.olay]).map(x => ({...x, icerik: planTasi({...x.icerik, itt: x.ittifak || itt}, itt)})).filter(x => planSonu(x.icerik) > Date.now() - 432e5).sort((a, b) => new Date(a.icerik.saat) - new Date(b.icerik.saat))};
  b.yazilar = siteYazilari(b, y || []); bilgi = b; bilgiAni = Date.now(); return b;
}
/* Sonradan eklenen her yazı da cevap olur: rehberler, kendi sayfalarınız ve Siteyi düzenle'den eklenen yazı kutuları */
function siteYazilari(b, yay) {
  const l = b.rehber.map(x => ({baslik: x.baslik, metin: x.metin, adres: '#rehber'}));
  for (const x of yay.find(x => x.ittifak === '_site' && x.id === 'sayfalar')?.icerik?.sayfalar || []) if (!x.gizli) l.push({baslik: x.baslik, metin: (x.kutular || []).filter(k => ['baslik', 'yazi'].includes(k.tur)).map(k => k.metin).join('\n'), adres: '#' + x.id});
  const t = ayar.duzen?.tuval, gizli = id => t.menu?.oge?.[id]?.g;
  if (t) for (const [id, s] of [['ana', t], ...Object.entries(t.sayfalar || {}).filter(([id]) => !gizli(id))]) for (const [k, v] of Object.entries(s.kutular || {})) if (['yazi', 'duyuru'].includes(v?.tur) && v.metin && !s.pc?.[k]?.g) l.push({baslik: v.ad || s.ad || '', metin: v.metin, adres: '#' + id, sayfa: s.ad || ''});
  return l.filter(x => x.metin?.trim()).map(x => ({...x, db: duz(x.baslik + ' ' + (x.sayfa || '')).split(' '), dm: duz(x.metin).split(' ')}));
}
const BOS_KELIME = new Set('ne nedir nasil neden kim kimin kac hangi nerede nereden var mi mu yok bir bu su o ve ile icin bana beni benim sen ben biz de da mi musun misin olur yapilir yapalim yapayim yaz yazar soyle anlat lutfen acaba hakkinda bilgi ver verir oku goster istiyorum lazim gerek the a an is are what how who where when which do does can you me my i to of for in on and tell about give please write show'.split(' '));
const kokle = w => w.length > 5 ? w.slice(0, Math.max(5, w.length - 3)) : w;   // "kalkanı", "kalkanlar" -> "kalkan"
const ayniKok = (a, b) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; const k = Math.min(a.length, b.length); return k < 5 ? n >= k && n > 2 : n >= Math.max(4, Math.ceil(k * .6)); };   // "taşınır" ile "taşıma" aynı kök
function yaziBul(s, b) {
  const q = [...new Set(s.split(' ').filter(w => w.length > 2 && !BOS_KELIME.has(w) && !/^(yap[ia]|zaman|olu[yr]|edi[yl]|kullanil)/.test(w)))]; if (!q.length) return null;
  const es = (l, w) => l.some(x => ayniKok(x, w)), puan = b.yazilar.map(x => { const t = q.filter(w => es(x.db, w)).length, m = q.filter(w => es(x.dm, w)).length; return {x, p: t * 3 + m, yeter: t / q.length >= .5 || (m >= 2 && m / q.length >= .6) || (q.length === 1 && m === 1 && q[0].length > 3)}; }).filter(k => k.yeter).sort((a, b) => b.p - a.p);
  return puan[0]?.x || null;
}
const yaziCevap = x => ({m: [...(x.baslik ? ['📖 ' + x.baslik] : []), x.metin.length > 900 ? x.metin.slice(0, 900) + '…' : x.metin], bag: [[L('Sayfayı aç', 'Open the page'), x.adres]]});
/* sonradan eklenen hesaplayıcı dosyaları da listeden tanınır */
const hesaplar = () => [...HESAP.map(([d, k]) => [d, k]), ...aracListe.filter(d => !HESAP.some(h => h[0] === d)).map(d => { const b = aracBilgi(d), k = duz(b[0] + ' ' + (b[3] || '')).split(' ').filter(w => w.length > 3 && !/^hesap|^icin|^gore/.test(w)); return [d, k.map(kokle)]; })].filter(([d]) => !aracListe.length || aracListe.includes(d));
const etiket = id => [...document.querySelector('#ittifak').options].find(o => o.value === id)?.text || id;
const zaman = z => CEVIRI.cevir(SAAT.metin(z, {weekday: 'long', day: 'numeric', month: 'long'}, ' / '));
function kalan(z) { let d = Math.round((new Date(z) - Date.now()) / 6e4); if (d <= 0) return L('şu an sürüyor', 'happening now'); const g = Math.floor(d / 1440), s = Math.floor(d % 1440 / 60), m = d % 60; return [g && L(`${g} gün`, `${g}d`), s && L(`${s} saat`, `${s}h`), !g && m && L(`${m} dakika`, `${m}m`)].filter(Boolean).join(' ') + L(' kaldı', ' left'); }

/* ---------- cevap: {m: [satırlar], bag: [[ad, adres]], kod: [], sec: [hazır sorular]} ---------- */
let bekleyen = '', yarisma = null;
const HAZIR_SORU = () => [L('Sıradaki etkinlik ne?', 'What is the next event?'), L('Benim görevim ne?', 'What is my task?'), L('Hediye kodu var mı?', 'Any gift codes?'), L('İttifak kuralları ne?', 'What are the rules?'), L('Yeni geldim, ne yapayım?', 'I am new, what should I do?'), L('Bilgi yarışması', 'Quiz')];
const etkBul = s => ETK.find(e => var_(s, ...e[2]));
function gorevBul(ad, b) {
  const q = duz(ad), l = [];
  if (q.length < 2) return null;
  for (const {ittifak: i, icerik: p} of b.planlar) p.lejyonlar.forEach((lj, n) => {
    const ekle = (o, yer, g) => { const t = duz(o.replace('★', '')); if (t === q || (q.length > 2 && t.startsWith(q))) l.push({tam: t === q, ad: o.replace('★', '').trim(), m: `: ${o.startsWith('★') ? L('RALLİ LİDERİ, ', 'RALLY LEADER, ') : ''}${c(yer)}`, itt: etiket(i), alt: ` · ${c(OLAYLAR[p.olay].ad)}${p.lejyonlar.length > 1 ? (p.olay === 'ayi' ? L(` · ${n + 1}. tuzak`, ` · Trap ${n + 1}`) : L(` · ${n + 1}. lejyon`, ` · Legion ${n + 1}`)) : ''} · ${zaman(lejZaman(p, n))}`, g}); };
    for (const x of p.bolgeler) (lj.binalar?.[x.id] || []).forEach(o => ekle(o, x.ad, x.gorev)); (lj.yedek || []).forEach(o => ekle(o, L('Yedek', 'Substitute')));
  });
  return l.some(x => x.tam) ? l.filter(x => x.tam) : l;
}
const gorevCevap = (l, ad) => l.length ? {m: l.slice(0, 6).flatMap(x => [['📍 ', {ad: x.ad}, x.m], [{ad: x.itt}, x.alt], ...(x.g || []).map((g, i) => L(`${i + 1}. aşama: `, `Stage ${i + 1}: `) + c(g))]), bag: [[L('Haritada gör', 'See on the map'), '#plan']]}
  : {m: [L(`“${ad}” adını yayındaki planlarda bulamadım. Oyundaki adını tam yazdığından emin ol. Yine yoksa R4'üne sor.`, `I could not find “${ad}” in the published plans. Check that you typed your exact in-game name, or ask your R4.`)]};
function soruSor() {
  const l = KATALOG.filter(x => KATALOG_BILGI[x[0]]), d = l[Math.floor(Math.random() * l.length)], s = [d, ...l.filter(x => x !== d).sort(() => Math.random() - .5).slice(0, 2)].sort(() => Math.random() - .5);
  const p = yarisma?.puan || [0, 0]; yarisma = {dogru: d[0], sec: s.map(x => x[0]), puan: p};
  return {m: [L('🎯 Bu hangi etkinlik?', '🎯 Which event is this?'), c(KATALOG_BILGI[d[0]][1])], sec: [...yarisma.sec.map(c), L('Bitir', 'Stop')]};
}
function yapamam() {
  return {yok: 1, m: [L('Bunu yapamıyorum, kusura bakma 🙂 Ben sadece sitedeki bilgileri söyleyebiliyorum: etkinlikler, görevler, kodlar, kurallar ve rehberler.', 'Sorry, I can’t do that 🙂 I can only tell you what is on this site: events, tasks, codes, rules and guides.'), L('Başka bir şey için R4’üne sorabilirsin. Bunlardan birini deneyebilirsin:', 'For anything else, ask your R4. You could try one of these:')], sec: HAZIR_SORU()};
}
async function cevapla(soru) {
  const s = duz(soru).replace(/\bnezaman/g, 'ne zaman').replace(/\b(kac)(ta|a)\b/g, 'kacta').replace(/ (var|yok|geliyor|basliyor|olacak)(mi|mu)\b/g, ' $1 $2').replace(/\bneyap/g, 'ne yap'); if (!s) return yapamam();
  if (yarisma) {
    if (tam(s, 'bitir', 'stop', 'dur', 'cik')) { const [d, n] = yarisma.puan; yarisma = null; return {m: [L(`Bitti! ${n} soruda ${d} doğru yaptın. ${d === n && n ? 'Harikasın! 🏆' : 'Eline sağlık! 👏'}`, `Done! ${d} correct out of ${n}. ${d === n && n ? 'Amazing! 🏆' : 'Well played! 👏'}`)], sec: HAZIR_SORU()}; }
    const v = yarisma.sec.find(x => duz(c(x)) === s || duz(x) === s);
    if (v) { const ok = v === yarisma.dogru, eski = yarisma.dogru; yarisma.puan = [yarisma.puan[0] + ok, yarisma.puan[1] + 1]; const y = soruSor(); y.m.unshift(ok ? L('✅ Doğru!', '✅ Correct!') : L(`❌ Doğrusu: ${eski}.`, `❌ It was: ${c(eski)}.`)); return y; }
    yarisma = null;
  }
  const b = await bilgiAl(), e = etkBul(s) || etkBul(ikiliDuzelt(duzelt(s, ETK_SOZ))), nasil = var_(s, 'nasil', 'taktik', 'strateji', 'onemli', 'tactic', 'ne yap', 'rehber', 'ipucu', 'anlat', 'nedir', 'bina', 'bonus', 'how', 'guide', 'tip', 'explain', 'what is', 'building'), neZaman = var_(s, 'ne zaman', 'saat', 'kacta', 'hangi gun', 'kac gun', 'ne kadar kaldi', 'when', 'time', 'what day');
  if (bekleyen === 'ad') { bekleyen = ''; const soruMu = e || s.split(' ').length > 3 || var_(s, 'kod', 'kural', 'etkinlik', 'gorev', 'code', 'rule', 'event', 'task'); if (!soruMu && !gorevBul(soru, b)?.length && !yakinAdlar(soru, b).length) { const k = await cevapla(soru); const k2 = k.yok ? await cevapla(duzelt(soru, BILINEN)) : k; if (!k2.yok) return k2; }
    if (!soruMu || gorevBul(soru, b)?.length) return gorevCevap(gorevBul(soru, b) || [], soru.trim()); }
  if (tam(s, 'yarisma', 'quiz', 'oyun oyna', 'eglence') || var_(s, 'bilgi yarisma')) { yarisma = null; return soruSor(); }
  if (var_(s, 'gorev', 'yerim', 'nereye git', 'neredeyim', 'nerdeyim', 'my task', 'my place', 'where do i', 'where am i', 'task')) {
    if (!b.planlar.length) return {m: [L('Şu an yayında bir etkinlik planı yok. R4 planı yayınlayınca görevini burada bulabilirsin.', 'There is no published event plan right now. Once an R4 publishes one, you can find your task here.')], bag: [[L('Etkinlik planı', 'Event plan'), '#plan']]};
    const adlar = b.planlar.flatMap(p => p.icerik.lejyonlar.flatMap(l => [...Object.values(l.binalar || {}).flat(), ...(l.yedek || [])])).map(o => o.replace('★', '').trim()), ad = adlar.filter(a => duz(a).length > 2 && tam(s, duz(a))).sort((a, b) => b.length - a.length)[0];
    if (ad) return gorevCevap(gorevBul(ad, b), ad);
    const kalan2 = s.split(' ').filter(w => !/^(benim|ben|ne|nedir|gorev|yerim|ner|task|my|what|is|where)/.test(w)).join(' '), ya = yakinAdlar(kalan2, b); if (ya.length) { bekleyen = 'ad'; return {m: [L('Bunlardan biri misin?', 'Are you one of these?')], sec: ya, isimler: 1}; }
    bekleyen = 'ad'; return {adSor: 1, m: [L('Oyundaki adını yazar mısın? Görevini hemen bulayım.', 'What is your in-game name? I will find your task.')]};
  }
  if (!e) {   // takvime elle yazılmış, hazır listede olmayan etkinlik
    const x = b.takvim.find(x => { const k = duz(x.ad).split(' ').filter(w => w.length > 2); return !etkBul(duz(x.ad)) && k.length && s.split(' ').filter(w => w.length > 4 || !BOS_KELIME.has(w)).some(q => q.length > 3 && !/^(etkinlik|savas|ittifak|zaman|saat|gunu)/.test(q) && k.some(w => w.length > 3 && ayniKok(w, q))); });
    if (x) return {m: [`📅 ${x.ad}`, `${zaman(x.utc)} (${kalan(x.utc)})`, (SAAT.benim ? L('Önce senin saatin, sonra oyun saati (UTC).', 'Your time first, then game time (UTC).') : L('UTC, oyun saatidir.', 'UTC is the game time.')), ...(x.aciklama ? [x.aciklama] : [])], bag: [[L('Takvim', 'Calendar'), '#etkinlik']]};
  }
  if (e && !(nasil && !neZaman)) {
    const l = b.takvim.filter(x => etkBul(duz(x.ad)) === e), kat = KATALOG.find(x => x[0] === e[0]);
    if (l.length) return {m: [`📅 ${c(l[0].ad)}`, `${zaman(l[0].utc)} (${kalan(l[0].utc)})`, ...(l[0].aciklama ? [l[0].aciklama] : []), ...l.slice(1, 4).flatMap(x => [`📅 ${c(x.ad)}`, `${zaman(x.utc)} (${kalan(x.utc)})`]), (SAAT.benim ? L('Önce senin saatin, sonra oyun saati (UTC).', 'Your time first, then game time (UTC).') : L('UTC, oyun saatidir.', 'UTC is the game time.'))], bag: [[L('Takvim', 'Calendar'), '#etkinlik']], sec: [L(`${e[0]} nasıl yapılır?`, `How does ${c(e[0])} work?`)]};
    return {m: [L(`${e[0]} için takvime henüz tarih girilmemiş.`, `No date has been entered yet for ${c(e[0])}.`), ...(kat ? [L('Genelde: ', 'Usually: ') + c(kat[2]) + L('. Süresi: ', '. Duration: ') + c(kat[3])] : []), L('Kesin saati R4’üne sorabilirsin.', 'Ask your R4 for the exact time.')], sec: [L(`${e[0]} nasıl yapılır?`, `How does ${c(e[0])} work?`)]};
  }
  if (e) {
    const [, ne, ip] = KATALOG_BILGI[e[0]] || [], o = OLAYLAR[e[1]];
    return {m: [`📖 ${c(e[0])}`, ...(ne ? [c(ne)] : []), ...(o?.ozet || []).map(x => '• ' + c(x)), ...(ip ? [L('İpucu: ', 'Tip: ') + c(ip)] : [])], bag: [[o ? L('Binalar ve bonuslar', 'Buildings and bonuses') : L('Bütün etkinlikler', 'All events'), o ? '#rehber' : '#etkinlik']], sec: [L(`${e[0]} ne zaman?`, `When is ${c(e[0])}?`)]};
  }
  if (var_(s, 'kod', 'hediye', 'code', 'gift')) return b.kodlar.length ? {m: [L(`🎁 ${b.kodlar.length} geçerli kod var:`, `🎁 ${b.kodlar.length} active codes:`)], kod: b.kodlar.slice(0, 12).map(x => x.kod), bag: [[L('Kodu kullan', 'Redeem'), 'https://wos-giftcode.centurygame.com/']]} : {m: [L('Sitede şu an geçerli kod yok. Yeni kod çıkınca buraya eklenir.', 'There are no active codes on the site right now. New ones will be added here.')], bag: [[L('Hediye kodları', 'Gift codes'), '#kod']]};
  if (var_(s, 'yeni geldim', 'yeniyim', 'yeni uye', 'yeni katil', 'yeni oyuncu', 'nereden basla', 'nerden basla', 'i am new', 'im new', 'i m new', 'new member', 'new here', 'start')) return {m: [L('Aramıza hoş geldin! 👋 Şunlarla başla:', 'Welcome! 👋 Start with these:'), L('1. İttifak kurallarını oku.', '1. Read the alliance rules.'), L('2. Takvime bak, etkinlik saatlerini not al.', '2. Check the calendar and note the event times.'), L('3. Hediye kodlarını oyunda kullan.', '3. Redeem the gift codes in the game.'), L('4. Savaş planı yayınlanınca adını yazıp görevini bul.', '4. When a battle plan is published, type your name to find your task.'), L('Takıldığın yerde R4’üne sorabilirsin.', 'If you get stuck, ask your R4.')], bag: [[L('Kurallar', 'Rules'), '#kurallar'], [L('Takvim', 'Calendar'), '#etkinlik'], [L('Kodlar', 'Codes'), '#kod']]};
  if (var_(s, 'nap', 'kale', 'taret', 'tesis', 'castle', 'turret', 'facilit')) {
    const n = b.nap, dolu = l => (l || []).filter(x => x.sahip && x.sahip !== '-').map(x => [`${c(x.ad)}: `, {ad: x.sahip}]), t2 = n && TESIS.dolu(n) ? TESIS.hazirla(structuredClone(n)) : null, biz = etiket(ittifak), bon = t2 ? TESIS.bonuslar(t2, biz) : [], l = n ? [...dolu(n.kale), ...(t2 ? [] : dolu(n.tesisler))] : [];
    if (t2 && var_(s, 'tesis', 'facilit')) {
      const bz = TESIS.TUR.flatMap(x => t2.kutu[x[0]].filter(k => k.sahip === biz).map(k => { const d = TESIS.durum(k.z); return `🏭 ${c(`${x[1]} ${x[2]}. seviye`)}` + (d ? ` (${d.korunur ? L('koruma bitiyor: ', 'protection ends: ') : L('saldırıya açık, kapanır: ', 'open to attack until: ')}${zaman(d.biter)})` : ''); }));
      return {m: bz.length ? [L(`${biz} ittifakındaki tesisler:`, `Facilities held by ${biz}:`), ...bz, L('Toplam bonus: ', 'Total bonus: ') + bon.map(([a, y]) => `${c(a)} +%${y}`).join(', ')] : [L('İttifakında kayıtlı tesis yok.', 'Your alliance has no recorded facility.')], bag: [[L('Bütün tesisler', 'All facilities'), '#nap']]};
    }
    return {m: [...(l.length ? ['🛡 ' + L('Şu anki sahipler:', 'Current owners:'), ...l] : [L('Kale ve tesis sahipleri henüz yazılmamış.', 'Castle and facility owners have not been entered yet.')]), ...(n?.kurallar?.length ? [L('Eyalet kuralları:', 'State rules:'), ...n.kurallar.map((x, i) => `${i + 1}. ${x}`)] : [])], bag: [[L('Tesisler ve kale', 'State NAP'), '#nap']]};
  }
  if (var_(s, 'kural', 'yasak', 'ceza', 'rule')) { const l = b.kurallar.split('\n').map(x => x.trim()).filter(Boolean); return l.length ? {m: [`📜 ${etiket(ittifak)} ${L('kuralları:', 'rules:')}`, ...l.slice(0, 15).map((x, i) => `${i + 1}. ${x}`)], bag: [[L('Bütün kurallar', 'All rules'), '#kurallar']]} : {m: [L('Bu ittifak için kural henüz yazılmamış. R4’üne sorabilirsin.', 'No rules have been written for this alliance yet. You can ask your R4.')]}; }
  if (var_(s, 'sunucu saat', 'oyun saat', 'utc', 'server time', 'game time') || (tam(s, 'saat', 'time') && tam(s, 'simdi', 'su', 'now', 'kac', 'what') && !var_(s, 'etkinlik', 'event'))) return {m: [L('🕐 Oyun saati (UTC): ', '🕐 Game time (UTC): ') + new Date().toISOString().slice(11, 16)]};
  const reh = b.yazilar.find(x => duz(x.baslik).length > 3 && (var_(s, duz(x.baslik)) || (s.length > 3 && duz(x.baslik) === s)));   // başlığı aynen sorulduysa
  if (reh) return yaziCevap(reh);
  const HL = hesaplar(), hb = q => HL.find(x => x[1].length && var_(q, ...x[1])), hesapMi = var_(s, 'hesap', 'calcul', 'maliyet', 'kac malzeme', 'ne kadar lazim', 'cost', 'yukselt', 'upgrade'), h = hb(s) || (hesapMi && hb(duzelt(s, HL.flatMap(x => x[1]).flatMap(x => x.split(' ')).filter(x => x.length > 4))));
  if (h || hesapMi) { const l = h ? [h] : HL; return {m: [h ? L('Bunun için bir hesaplayıcımız var. Seviyeni seç, gerekenleri göstersin:', 'We have a calculator for that. Pick your level and it shows what you need:') : L('Sitedeki hesaplayıcılar:', 'Calculators on this site:')], bag: l.map(x => [c(aracBilgi(x[0])[0]), '#h/' + encodeURIComponent(x[0].slice(0, -5))])}; }
  if (var_(s, 'etkinlik', 'siradaki', 'takvim', 'bugun', 'yarin', 'bu hafta', 'program', 'event', 'next', 'calendar', 'today', 'tomorrow', 'this week', 'schedule')) {
    const gs = duzelt(s, ['bugun', 'yarin', 'tomorrow', 'today']), gun = z => SAAT.kay(z).toDateString(), g = var_(gs, 'bugun', 'today') ? 0 : var_(gs, 'yarin', 'tomorrow') ? 1 : null, l = g == null ? b.takvim.slice(0, 5) : b.takvim.filter(x => gun(x.utc) === gun(Date.now() + g * 864e5));
    if (l.length) return {m: ['📅 ' + (g === 0 ? L('Bugün:', 'Today:') : g === 1 ? L('Yarın:', 'Tomorrow:') : L('Sıradaki etkinlikler:', 'Coming up:')), ...l.flatMap(x => [`${c(x.ad)}: ${zaman(x.utc)} (${kalan(x.utc)})`]), (SAAT.benim ? L('Önce senin saatin, sonra oyun saati (UTC).', 'Your time first, then game time (UTC).') : L('UTC, oyun saatidir.', 'UTC is the game time.'))], bag: [[L('Takvim', 'Calendar'), '#etkinlik']]};
    return {m: [b.takvim.length ? L('O gün için kayıtlı etkinlik yok.', 'Nothing is scheduled for that day.') : L('Takvime henüz tarih girilmemiş. R4’üne sorabilirsin.', 'No dates have been entered yet. You can ask your R4.')], bag: [[L('Takvim', 'Calendar'), '#etkinlik']]};
  }
  if (var_(s, 'discord')) return ayar.discord?.startsWith('https://') ? {m: [L('Discord bağlantımız:', 'Our Discord:')], bag: [['Discord', ayar.discord]]} : {m: [L('Sitede Discord bağlantısı yok. R4’üne sorabilirsin.', 'There is no Discord link on the site. You can ask your R4.')]};
  if (var_(s, 'r4', 'r5', 'giris', 'sifre', 'operasyon', 'login', 'password')) return {m: [L('Operasyon odası ve yönetim yalnız R4/R5 içindir. Şifreyi ittifakının R5’i verir.', 'The war room and admin pages are for R4/R5 only. Your alliance’s R5 has the password.')], bag: [[L('Operasyon odası', 'War room'), '#oda']]};
  if (var_(s, 'tesekkur', 'sagol', 'sag ol', 'eyvallah', 'thank')) return {m: [L('Rica ederim, iyi oyunlar! ❄️', 'You’re welcome, have fun! ❄️')]};
  if (tam(s, 'selam', 'merhaba', 'slm', 'sa', 'hello', 'hi', 'hey') || var_(s, 'gunaydin', 'iyi aksam', 'nasilsin', 'naber', 'nbr', 'kimsin', 'who are you', 'yardim', 'yardm', 'help')) return {selam: 1, m: [L('Selam! 👋 Ben sitenin yardımcısıyım. Etkinlik saatlerini, görevini, kodları ve kuralları söyleyebilirim.', 'Hi! 👋 I’m the site helper. I can tell you event times, your task, gift codes and rules.')], sec: HAZIR_SORU()};
  const ks = s.replace(/ (nerde|nerede|ne yapacak|where)\b.*$/, ''), l = ks.split(' ').length <= 3 ? gorevBul(ks, b) : null; if (l?.length) return gorevCevap(l, soru);   // yalnız adını yazdıysa
  const yz = yaziBul(s, b); if (yz) return yaziCevap(yz);
  return yapamam();
}

/* ---------- yabancı diller: soru, bilinen Türkçe soruya çevrilir ---------- */
const BITISIK = /[\u0e00-\u0e7f\u1100-\u11ff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;   // sözcükleri boşlukla ayırmayan yazılar
const SOZLUKLER = (window.SOR_DIL || '').split('\n').filter(x => x.includes('|')).map(x => { const [k, l] = x.split('|'); return [k, [...new Set(l.split(','))].filter(Boolean).map(w => ({t: w[0] === '~', w: duz(w), b: BITISIK.test(w.normalize('NFC'))})).filter(o => o.w.length > 1 || o.b)]; });
const OLAY_SAYISI = 6;   // ilk altı satır etkinlik adları
function yabanci(m, hatali) {
  const s = duz(m), t = s.split(' '); if (!s) return '';
  const var2 = ({t: tamMi, w, b}) => {
    if (b) return s.includes(w); if ((' ' + s + ' ').includes(' ' + w + (tamMi ? ' ' : ''))) return true;
    if (/\p{Script=Arabic}/u.test(w) && t.some(x => x.replace(/^(و?ال|ب|ل|و)/, '') === w.replace(/^ال/, ''))) return true;
    if (!hatali || w.length < 5) return false; const n = w.split(' ').length;
    for (let i = 0; i + n <= t.length; i++) { const p = t.slice(i, i + n).join(' '); if (p.length > 3 && uzaklik(tamMi ? p : p.slice(0, Math.max(w.length, Math.min(p.length, w.length + 1))), w) <= (w.length > 8 ? 2 : 1)) return true; } return false;
  };
  const l = SOZLUKLER.map(([k, w], i) => { const h = hatali; if (i < OLAY_SAYISI) hatali = true; const v = w.some(var2); hatali = h; return v ? k : ''; }).map((k, i) => k && {k, i}).filter(Boolean); if (!l.length) return '';
  const olay = l.find(x => x.i < OLAY_SAYISI), et = l.map(x => x.k), var3 = k => et.includes(k);
  if (olay) return olay.k + (var3('nasil yapilir') && !var3('ne zaman') ? ' nasil yapilir' : ' ne zaman');
  for (const k of ['kod var mi', 'oyun saati kac', 'gorevim', 'yeni geldim', 'kural', 'kale kimde', 'hesapla', 'bilgi yarisma', 'bugun etkinlik', 'yarin etkinlik', 'siradaki etkinlik']) if (var3(k)) return k === 'kural' && var3('kale kimde') ? 'nap' : k;
  return var3('ne zaman') ? 'siradaki etkinlik' : var3('tesekkur') ? 'tesekkur' : var3('selam') ? 'selam' : '';
}
const ingilizceMi = m => tam(duz(m), 'what', 'when', 'where', 'how', 'is', 'are', 'the', 'my', 'any', 'give', 'show', 'write', 'who', 'can', 'please', 'hello', 'thanks');
const cevirisiz = m => dil === 'tr' && !sayfaCevrildi();
const turkceMi = m => /[ğışİ]/.test(m) || var_(duz(m), 'nasil', 'kac', 'zaman', 'gorev', 'nedir', 'bana', 'benim', 'etkinlik', 'takvim', 'hediye', 'kural', 'varmi', 'yarin', 'bugun') || var_(duz(m), 'ayi', 'dokumhane', 'kanyon', 'gunes', 'cilgin', 'sampiyona', 'seferber', 'kapisma', 'buz alan', 'sefler', 'silah', 'kahraman', 'cark', 'subay', 'canavar', 'balik', 'kurallar', 'rehber', 'yarisma', 'selam', 'tesekkur') || tam(duz(m), 'var', 'mi', 'mu', 'ne', 'bir', 'icin', 've', 'abi', 'kim', 'kimde', 'bu', 'yok', 'nerde', 'nerede', 'hangi');

/* ---------- harf hatası ve karışık yazı ---------- */
const ETK_SOZ = ETK.flatMap(e => e[2]).filter(x => x.length > 4 && !x.includes(' '));
const BILINEN = [...ETK.flatMap(e => e[2]), ...HESAP.flatMap(h => h[1]), 'gorev', 'gorevim', 'etkinlik', 'takvim', 'siradaki', 'bugun', 'yarin', 'hafta', 'zaman', 'kacta', 'hediye', 'kodlar', 'kural', 'kurallar', 'yasak', 'taret', 'tesis', 'kalesi', 'rehber', 'nasil', 'yapilir', 'hesapla', 'maliyet', 'yukselt', 'discord', 'yarisma', 'merhaba', 'selam', 'tesekkur', 'yeni uye', 'yeniyim', 'operasyon', 'sifre', 'event', 'events', 'calendar', 'code', 'codes', 'gift', 'rules', 'task', 'when', 'next', 'today', 'tomorrow', 'castle', 'guide', 'hello', 'thanks'].flatMap(x => x.split(' ')).filter((x, i, l) => x.length > 3 && l.indexOf(x) === i);
function uzaklik(a, b) {   // kaç harf yanlış: eksik, fazla, değişmiş ya da yer değiştirmiş
  const d = Array.from({length: a.length + 1}, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
function duzelt(m, sozler) {
  return duz(m).split(' ').map(w => {
    if (w.length < 4 || sozler.some(v => w.startsWith(v) || v === w)) return w; let en = null, eu = 9;
    for (const v of sozler) { const izin = v.length >= 8 ? 3 : v.length >= 6 ? 2 : 1; for (const k of new Set([w, w.slice(0, v.length), w.slice(0, v.length + 1), w.slice(0, v.length - 1)])) { if (v.length < 6 && (k !== w || w[0] !== v[0])) continue; const u = uzaklik(k, v) + (w[0] === v[0] ? 0 : .5) + (k === w ? 0 : .1); if (u <= (k === w ? izin : Math.max(1, izin - 1) + .1) && u < eu) { eu = u; en = v; } } }
    return en || w;
  }).join(' ');
}
const IKILI = [...ETK.flatMap(e => e[2]), ...HESAP.flatMap(h => h[1]), 'ayi avi', 'yeni geldim', 'sefler salonu', 'silah arkadaslari'].filter(x => x.includes(' ') && x.length > 6);
function ikiliDuzelt(m) { const t = m.split(' '); for (const v of IKILI) { const n = v.split(' ').length; for (let i = 0; i + n <= t.length; i++) { const p = t.slice(i, i + n).join(' '); if (p !== v && p[0] === v[0] && uzaklik(p.slice(0, v.length + 1), v) <= (v.length > 8 ? 2 : 1)) return [...t.slice(0, i), v, ...t.slice(i + n)].join(' '); } } return m; }
const yakinAdlar = (m, b) => { const q = duz(m); return q.length < 3 ? [] : [...new Set(b.planlar.flatMap(p => p.icerik.lejyonlar.flatMap(l => [...Object.values(l.binalar || {}).flat(), ...(l.yedek || [])])).map(o => o.replace('★', '').trim()))].map(a => [a, uzaklik(duz(a), q)]).filter(([a, u]) => u > 0 && u <= (duz(a).length > 6 ? 2 : 1)).sort((a, b) => a[1] - b[1]).slice(0, 3).map(x => x[0]); };
async function yanitla(soru) {
  yanitDili = ''; const bBek = bekleyen;
  if (yarisma && yarisma.sec.some(x => duz(c(x)) === duz(soru) || duz(x) === duz(soru))) return cevapla(soru);
  if (!turkceMi(soru) || dil !== 'tr') {
    const y = turkceMi(soru) ? '' : yabanci(soru);
    if (y && !(bBek === 'ad' && gorevBul(soru, await bilgiAl())?.length)) { if (cevirisiz()) yanitDili = 'en'; yarisma = null; bekleyen = ''; return cevapla(y); }
  }
  if (cevirisiz() && !turkceMi(soru) && ingilizceMi(soru)) yanitDili = 'en';
  const k = await turkceYanit(soru);
  if (k.yok && !turkceMi(soru)) { const y = yabanci(soru, true); if (dil === 'tr' && !sayfaCevrildi() && /[^\x00-\x7fçğıöşüÇĞİÖŞÜ’‘“”…]/.test(soru)) yanitDili = 'en'; if (y) { if (cevirisiz()) yanitDili = 'en'; return cevapla(y); } return yanitDili ? yapamam() : k; }
  return k;
}
async function turkceYanit(soru) {
  if (yarisma) return cevapla(soru);
  const adBekliyor = bekleyen === 'ad'; let c1 = await cevapla(soru); const b = await bilgiAl();
  if (adBekliyor && !c1.bag) { const y = yakinAdlar(soru, b); if (y.length) { bekleyen = 'ad'; return {m: [L('Bu adı tam bulamadım. Bunlardan biri misin?', 'I could not find that exact name. Are you one of these?')], sec: y, isimler: 1}; } }
  /* "kod varmı bide ayı kaçta" gibi iki soru bir arada yazıldıysa ikisi de cevaplanır */
  const parca = soru.split(/[?!.\n,;]+|\s(?:bi\s?de|bir\s?de|birde|ayrıca|and also|also)\s/i).map(x => x.trim()).filter(x => duz(x).length > 2);
  if (parca.length > 1 && !adBekliyor) {
    const eskiBek = bekleyen, l = c1.yok ? [] : [c1]; for (const x of parca.slice(0, 4)) { bekleyen = ''; const k = await temkinli(x, b); if (!k.yok && !k.selam && !l.some(y => JSON.stringify(y.m[0]) === JSON.stringify(k.m[0]))) l.push(k); }
    const dolu = l.filter(k => !k.adSor), sorulu = l.some(k => k.adSor); bekleyen = sorulu && !dolu.some(k => k.m[0][0] === '📍 ') ? 'ad' : '';
    const son = bekleyen ? [...dolu, l.find(k => k.adSor)] : dolu; if (son.length > 1) return son.slice(0, 3).reduce((a, k) => ({m: [...a.m, ...(a.m.length ? [''] : []), ...k.m], bag: [...a.bag, ...(k.bag || [])].filter((x, i, l) => l.findIndex(y => y[1] === x[1]) === i), kod: k.kod || a.kod}), {m: [], bag: []});
    if (son.length === 1) return son[0]; bekleyen = eskiBek;
  }
  return c1.yok ? temkinli(soru, b, c1) : c1;
}
/* önce yazıldığı gibi dener, anlamazsa harf hatalarını düzeltip bir daha bakar */
async function temkinli(soru, b, ilk) {
  const k = ilk || await cevapla(soru); if (!k.yok) return k;
  const d = duzelt(ikiliDuzelt(duz(soru)), [...BILINEN, ...b.yazilar.flatMap(x => x.db), ...b.takvim.flatMap(x => duz(x.ad).split(' '))].filter(x => x.length > 3)); if (d === duz(soru)) return k;
  const k2 = await cevapla(d); return k2.yok ? k : k2;
}

/* ---------- ekran ---------- */
const css = el('style'); css.textContent = `
#sorAc{position:fixed;z-index:6;right:18px;bottom:18px;min-height:50px;padding:0 18px;border:0;border-radius:25px;background:var(--ates);color:#1d0f02;font:700 1.02rem Barlow,system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px #000a}
#sor{position:fixed;z-index:7;right:18px;bottom:18px;width:min(390px,calc(100vw - 24px));height:min(600px,calc(100dvh - 90px));display:flex;flex-direction:column;background:var(--kart);border:1px solid var(--cizgi);border-radius:16px;box-shadow:0 12px 40px #000c;overflow:hidden}
#sor .sbas{display:flex;align-items:center;gap:8px;padding:8px 8px 8px 16px;border-bottom:1px solid var(--cizgi)}#sor .sbas b{flex:1;font:700 1.2rem var(--baslik)}#sor .sbas button{min-width:44px;min-height:44px;padding:0;background:none;border:0;color:var(--yazi);font-size:1.1rem}
#sorListe{flex:1;overflow:auto;overscroll-behavior:contain;padding:14px;display:flex;flex-direction:column;gap:10px}
#sorListe .ben,#sorListe .site{max-width:88%;padding:10px 13px;border-radius:14px;overflow-wrap:anywhere;line-height:1.45}#sorListe .ben{align-self:flex-end;background:#33445e;color:#fff}#sorListe .site{align-self:flex-start;background:var(--zemin)}
#sorListe .site p{margin:0 0 5px;white-space:pre-line}#sorListe .site p:last-child{margin:0}#sorListe hr{border:0;border-top:1px solid var(--cizgi);margin:10px 0}#sorListe .bag{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#sorListe .bag a,#sorListe .bag button,#sorListe .sec2 button{min-height:40px;display:inline-flex;align-items:center;padding:0 13px;border-radius:20px;border:1px solid var(--cizgi);background:var(--kart);color:var(--acik);font:600 .92rem Barlow,system-ui,sans-serif;text-decoration:none;cursor:pointer}
#sorListe .sec2{display:flex;flex-wrap:wrap;gap:6px}#sorListe .bag button{color:var(--yazi);font-family:ui-monospace,monospace}#sor form{display:flex;gap:8px;padding:10px;border-top:1px solid var(--cizgi)}#sor form input{flex:1;min-width:0;min-height:46px;padding:0 14px;border:1px solid var(--cizgi);border-radius:10px;background:var(--zemin);color:var(--yazi);font:500 1rem Barlow,system-ui,sans-serif}#sor form input::placeholder{color:var(--soluk)}#sor form button{min-width:76px;min-height:46px;background:var(--ates);border-color:var(--ates);color:#1d0f02;font-weight:700}
.duzenliyor #sorAc,.duzenliyor #sor,.odada #sorAc,.odada #sor{display:none}footer{padding-bottom:84px}
@media(max-width:899px){#sorAc{width:50px;padding:0;font-size:1.4rem;transition:transform .25s}#sorAc b{display:none}#sorAc.kay{transform:translateX(74px)}#sorAc{right:12px;bottom:calc(76px + env(safe-area-inset-bottom))}#sor{right:12px;bottom:calc(72px + env(safe-area-inset-bottom));height:min(560px,calc(100dvh - 150px))}}`;
document.head.append(css);
const ac = el('button', '🤖 Sor'); ac.id = 'sorAc'; ac.type = 'button'; ac.setAttribute('aria-expanded', 'false');
let sonY = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - sonY) < 12) return; ac.classList.toggle('kay', y > sonY && y > 80); sonY = y; }, {passive: true});   // telefonda aşağı inerken kenara çekilir, yukarı çıkınca gelir
const p = el('section'), bas = el('div', null, 'sbas'), bAd = el('b'), kapat = el('button', '✕'), liste = el('div'), f = el('form'), g = el('input'), y = el('button'); p.id = 'sor'; p.hidden = true; liste.id = 'sorListe'; liste.setAttribute('role', 'log'); liste.setAttribute('aria-live', 'polite');
kapat.type = 'button'; g.maxLength = 200; g.autocomplete = 'off'; g.enterKeyHint = 'send'; kapat.translate = false; bas.append(bAd, kapat); f.append(g, y); p.append(bas, liste, f); document.body.append(ac, p);
const yazilar = () => { ac.replaceChildren(el('span', '🤖'), el('b', L(' Sor', ' Ask'))); ac.setAttribute('aria-label', L('Sor', 'Ask')); bAd.textContent = L('🤖 Site yardımcısı', '🤖 Site helper'); y.textContent = L('Sor', 'Ask'); g.placeholder = L('Sorunu yaz', 'Type your question'); g.setAttribute('aria-label', g.placeholder); kapat.setAttribute('aria-label', L('Kapat', 'Close')); p.setAttribute('aria-label', bAd.textContent); };
function goster(k) {
  liste.querySelectorAll('.sec2').forEach(e => e.remove()); const d = el('div', null, 'site'); d.append(...k.m.map(m => { if (!m) return el('hr'); if (typeof m === 'string') return el('p', m); const e = el('p'); e.append(...m.map(x => { if (typeof x === 'string') return x; const b2 = el('span', x.ad); b2.translate = false; b2.className = 'notranslate'; return b2; })); return e; }));
  if (k.kod) { const b = el('div', null, 'bag'); b.append(...k.kod.map(x => { const t2 = el('button', x); t2.type = 'button'; t2.translate = false; t2.className = 'notranslate'; t2.title = L('Kopyala', 'Copy'); t2.onclick = async () => { try { await navigator.clipboard.writeText(x); t2.textContent = '✓ ' + L('Kopyalandı', 'Copied'); setTimeout(() => t2.textContent = x, 1800); } catch {} }; return t2; })); d.append(b); }
  if (k.bag) { const b = el('div', null, 'bag'); b.append(...k.bag.map(([ad, u]) => { const a = el('a', ad); a.href = u; if (u[0] !== '#') { a.target = '_blank'; a.rel = 'noopener'; } else a.onclick = () => { if (innerWidth < 900) kapa(); }; return a; })); d.append(b); }
  liste.append(d); if (k.sec) { const b = el('div', null, 'sec2'); b.append(...k.sec.map(x => { const t2 = el('button', x); t2.type = 'button'; if (k.isimler) { t2.translate = false; t2.className = 'notranslate'; } t2.onclick = () => sor(x); return t2; })); liste.append(b); }
  while (liste.childElementCount > 80) liste.firstChild.remove(); d.scrollIntoView({block: k.sec || k.m.length > 6 ? 'start' : 'nearest'});
}
let mesgul = false;
async function sor(m) {
  m = m.trim(); if (!m || mesgul) return; mesgul = true; g.value = ''; const ben = el('div', m, 'ben'); ben.translate = false; ben.dir = 'auto'; liste.append(ben); liste.scrollTop = liste.scrollHeight;
  try { goster(await yanitla(m)); } catch (h) { console.warn(h); goster({m: [L('Bilgileri şu an okuyamadım. Biraz sonra tekrar dener misin?', 'I could not read the data right now. Please try again shortly.')]}); }
  mesgul = false;
}
function kapa() { p.hidden = true; ac.hidden = false; ac.setAttribute('aria-expanded', 'false'); ac.focus({preventScroll: true}); }
ac.onclick = () => { yazilar(); p.hidden = false; ac.hidden = true; if (!liste.childElementCount) goster({m: [L('Selam! 👋 Sitedeki bilgileri bana sorabilirsin.', 'Hi! 👋 Ask me about anything on this site.')], sec: HAZIR_SORU()}); if (innerWidth >= 900) g.focus(); };
kapat.onclick = kapa; f.onsubmit = e => { e.preventDefault(); sor(g.value); }; p.addEventListener('keydown', e => { if (e.key === 'Escape') kapa(); });
document.querySelector('#dil')?.addEventListener('change', () => setTimeout(() => { yazilar(); liste.replaceChildren(); yarisma = null; bekleyen = ''; if (!p.hidden) ac.onclick(); }, 600));
document.querySelector('#ittifak')?.addEventListener('change', () => { bilgi = null; });
const bekle = setInterval(() => { if (dil) { clearInterval(bekle); yazilar(); } }, 200);
})();
