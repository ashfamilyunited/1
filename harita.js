/* Etkinlik haritaları, bina bilgileri ve ortak çizim. Konumlar şemadır, oyundaki haritayla birebir değildir.
   x,y: haritadaki yer (%). kota: otomatik dağıtımda o binaya gidecek kişi. Sıra, öncelik sırasıdır. */
const B = (id, ad, x, y, kota, bilgi, puan, tur) => ({id, ad, x, y, kota, bilgi: bilgi || '', puan: puan || '', tur: tur || ''});
/* Takım kutusu: oyuncu adını bulur, altındaki üç aşamalık görevi okur */
const T = (id, ad, x, ...gorev) => ({id, ad, x, y: 55, kota: 10, bilgi: gorev.map((g, i) => `${i + 1}. aşama: ${g}.`).join(' '), puan: '', tur: id === 'orta' ? 'merkez' : 'puan', gorev});
const OLAYLAR = {
  dokumhane: {resim: 'foundry-battle', ad: 'Dökümhane', yedek: 10, lejyon: 2,
    ozet: ['İki ittifak 60 dakika savaşır. Her lejyonda 30 savaşçı ve 10 yedek olur.',
      'Binayı ilk alan tek seferlik puan kazanır, elde tuttukça her dakika puan gelir.',
      '15. dakikada Dökümhane, Mühimmat Deposu ve Paralı Asker Kampı açılır.',
      '30. dakikadan sonra haritada rastgele silah atölyeleri çıkar, ek puan verir.'],
    bolgeler: [
      B('dok', 'İmparatorluk Dökümhanesi', 50, 50, 6, 'En çok puanı verir. 15. dakikada açılır.', 'İlk alma 9.000, dakikada 1.800', 'merkez'),
      B('pro1', 'Prototip Alanı (sol)', 23, 34, 4, 'Dökümhanenin yanındaki yüksek puanlı bina.', 'İlk alma 6.000, dakikada 1.200', 'puan'),
      B('pro2', 'Prototip Alanı (sağ)', 77, 66, 4, 'Dökümhanenin yanındaki yüksek puanlı bina.', 'İlk alma 6.000, dakikada 1.200', 'puan'),
      B('on1', 'Onarım 1', 16, 14, 3, 'Onarım Tesisi. Baştan açık, düzenli puan getirir.', 'İlk alma 3.000, dakikada 600', 'puan'),
      B('on2', 'Onarım 2', 84, 14, 3, 'Onarım Tesisi. Baştan açık, düzenli puan getirir.', 'İlk alma 3.000, dakikada 600', 'puan'),
      B('on3', 'Onarım 3', 16, 86, 3, 'Onarım Tesisi. Baştan açık, düzenli puan getirir.', 'İlk alma 3.000, dakikada 600', 'puan'),
      B('on4', 'Onarım 4', 84, 86, 3, 'Onarım Tesisi. Baştan açık, düzenli puan getirir.', 'İlk alma 3.000, dakikada 600', 'puan'),
      B('kazan', 'Kazan Dairesi', 50, 17, 1, 'Elinizdeyken bina alma süresi 2 dakika yerine 1 dakika olur.', 'İlk alma 1.200, dakikada 240', 'bonus'),
      B('akt', 'Aktarma İstasyonu', 50, 83, 1, 'Işınlanma bekleme süresi yarıya iner.', 'İlk alma 1.200, dakikada 240', 'bonus'),
      B('muh', 'Mühimmat Deposu', 16, 63, 1, 'Askerleriniz %15 fazla hasar verir, %15 az hasar alır. 15. dakikada açılır.', 'İlk alma 1.200, dakikada 240', 'bonus'),
      B('pari', 'Paralı Asker Kampı', 84, 37, 1, 'Paralı askerler düşman binalarına saldırıp savunmasını düşürür. 15. dakikada açılır.', 'İlk alma 1.200, dakikada 240', 'bonus')]},
  kanyon: {resim: 'canyon-clash', ad: 'Kanyon Çatışması', yedek: 10, lejyon: 2, takimli: true,
    ozet: ['Üç ittifak 60 dakika savaşır, en çok puanı toplayan kazanır.',
      '1. aşama (17 dk): geçişleri ve yakın binaları alın.',
      '2. aşama (20 dk): Hisarlar açılır.',
      '3. aşama (20 dk): ortadaki Donmuş Kale açılır.',
      'Takım görevleri forum ve rehberlerdeki yaygın yönteme göre hazırlanmıştır; değiştirebilirsiniz.'],
    bolgeler: [
      T('sol', 'SOL TAKIM', 18, 'Soldaki 2 havaalanını al ve tut', 'Sol yoldan düşman hisarına baskı yap', 'Geçitleri tut, düşmanın kaleye yardımını kes'),
      T('orta', 'ORTA TAKIM', 50, 'Ortadaki 2 havaalanını ve harabeleri al', 'Kendi hisarımızı al ve koru', 'Donmuş Kale’ye saldır'),
      T('sag', 'SAĞ TAKIM', 82, 'Sağdaki 2 havaalanını al ve tut', 'Sağ yoldan düşman hisarına baskı yap', 'Geçitleri tut, düşmanın kaleye yardımını kes')]},
  gunes: {resim: 'sunfire-castle', ad: 'Güneş Kalesi', yedek: 0, lejyon: 1, ozet: ['Eyaletin kalesi için savaş. Kale ve dört taret için görev dağılımı.'], bolgeler: [
    B('kale', 'Güneş Kalesi', 50, 50, 20, 'Kaleyi tutan ittifak eyaleti yönetir.', '', 'merkez'), B('t1', 'Taret 1', 50, 15, 5, 'Taretler kaledekilere hasar verir.'), B('t2', 'Taret 2', 84, 50, 5, 'Taretler kaledekilere hasar verir.'), B('t3', 'Taret 3', 50, 85, 5, 'Taretler kaledekilere hasar verir.'), B('t4', 'Taret 4', 16, 50, 5, 'Taretler kaledekilere hasar verir.')]},
  svs: {resim: 'svs-state-of-power', ad: 'SvS Kale Savaşı', yedek: 0, lejyon: 1, ozet: ['Güneş Kalesi ve dört taret için görev dağılımı.'], bolgeler: [
    B('kale', 'Güneş Kalesi', 50, 50, 20, '', '', 'merkez'), B('t1', 'Taret 1', 50, 15, 5), B('t2', 'Taret 2', 84, 50, 5), B('t3', 'Taret 3', 50, 85, 5), B('t4', 'Taret 4', 16, 50, 5)]},
  ayi: {resim: 'bear-hunt', ad: 'Ayı Avı', yedek: 0, lejyon: 1, ozet: ['Her ralli için bir lider ve katılacaklar belirlenir.'], bolgeler: [
    ...[1, 2, 3, 4, 5, 6].map(n => B('r' + n, 'Ralli ' + n, [18, 50, 82][(n - 1) % 3], n > 3 ? 70 : 30, 10, 'Lider ralli açar, gruptakiler katılır.', '', n === 1 ? 'merkez' : 'puan'))]},
  joe: {resim: 'crazy-joe', ad: 'Çılgın Joe', yedek: 0, lejyon: 1, ozet: ['Kimin kime takviye göndereceğini gruplara ayırın.'], bolgeler: [
    B('a', 'Grup A', 25, 28, 17), B('b', 'Grup B', 75, 28, 17), B('c', 'Grup C', 50, 74, 17)]},
  sampiyona: {resim: 'alliance-championship', ad: 'İttifak Şampiyonası', yedek: 0, lejyon: 1, ozet: ['Üç koridora oyuncu dağıtın.'], bolgeler: [
    B('sol', 'Sol koridor', 18, 50, 10), B('orta', 'Orta koridor', 50, 50, 10, '', '', 'merkez'), B('sag', 'Sağ koridor', 82, 50, 10)]}
};
/* Her etkinliğin iki ayrı saati vardır. Ayı avında bunlar iki tuzaktır ve aynı oyuncu ikisine de katılabilir */
const TEKLI = id => id !== 'dokumhane' && id !== 'kanyon';   // tek saatle de yayınlanabilenler
for (const o of Object.values(OLAYLAR)) o.lejyon = 2;
const DILIM = id => id === 'ayi' ? 'Tuzak' : 'Lejyon';
const yeni = (t, m, s) => { const e = document.createElement(t); if (m != null) e.textContent = m; if (s) e.className = s; return e; };
/* Güç yazısını sayıya çevirir: "245.120.000", "98,5M" */
function gucSayisi(m) {
  const s = String(m || '').trim().toUpperCase(), c = {K: 1e3, M: 1e6, B: 1e9}[s.slice(-1)];
  return c ? (parseFloat(s.replace(',', '.')) * c || 0) : (+s.replace(/\D/g, '') || 0);
}
/* Haritayı çizer. adlar(bolgeId) o binadaki oyuncu adlarını verir; tikla verilirse binalar düğme olur. */
function haritaCiz(kutu, bolgeler, adlar, arka, tikla) {
  kutu.className = 'savas' + (arka ? ' resimli' : '');
  kutu.style.backgroundImage = arka && /^data:image\//.test(arka) ? `url("${arka}")` : '';
  const takimli = bolgeler.some(b => b.gorev);
  if (takimli) kutu.classList.add('takimli');
  kutu.replaceChildren(...bolgeler.map(b => {
    const l = adlar(b.id), d = yeni(tikla ? 'button' : 'div', null, 'bolge ' + b.tur);
    if (tikla) { d.type = 'button'; d.onclick = () => tikla(b); }
    d.dataset.id = b.id; d.style.left = b.x + '%'; d.style.top = b.y + '%'; d.title = [b.ad, ...l].join('\n');
    if (takimli) {   // takım görünümü: bütün isimler ve görevler yazılır
      d.append(yeni('b', b.ad));
      (b.gorev || []).forEach((g, i) => d.append(yeni('i', `${i + 1}. aşama: ${g}`)));
      const s = yeni('span', l.join(', ') || '—'); s.translate = false; d.append(s);
    } else {
      const s = yeni('span', l.length ? l.slice(0, 3).join(', ') + (l.length > 3 ? ' +' + (l.length - 3) : '') : '—'); s.translate = false; d.append(yeni('b', b.ad), s);
    }
    return d;
  }));
  if (takimli) kutu.prepend(yeni('p', '❄ Takımını bul, aşamalara göre görevini yap', 'kaleSeridi'));
}
/* Binaların ne işe yaradığını anlatan liste */
function binaRehberi(olay) {
  const d = yeni('div', null, 'rehberliste'), u = yeni('ul');
  u.append(...olay.ozet.map(m => yeni('li', m))); d.append(u);
  const gorulen = new Set();
  for (const b of olay.bolgeler) {
    if (!b.bilgi) continue;
    const ad = b.ad.replace(/ (\(sol\)|\(sağ\)|\d)$/, '');
    if (gorulen.has(ad)) continue; gorulen.add(ad);
    const k = yeni('div', null, 'bina ' + b.tur); k.append(yeni('b', ad), yeni('span', b.bilgi), yeni('small', b.puan)); d.append(k);
  }
  return d;
}

/* Hazır etkinlik listesi: [ad, tür, ne zaman, süre, kaç günde bir (0: sabit değil)] */
const KATALOG = [
  ['Ayı Avı', 'İttifak', 'R4/R5 başlatır, yaklaşık 2 günde bir', '30 dakika', 2],
  ['Dökümhane Savaşı', 'İttifak', '2 haftada bir', '60 dakika', 14],
  ['Kanyon Çatışması', 'İttifak', '4 haftada bir; savaş cumartesi', '60 dakika', 28],
  ['Güneş Kalesi Savaşı', 'İttifak', '2 haftada bir', '5 saat', 14],
  ['SvS Eyalet Gücü', 'İttifak', '4 haftada bir; hazırlık pazartesi başlar', '5 gün hazırlık, sonra savaş', 28],
  ['Çılgın Joe', 'İttifak', 'SvS, Buz Alanı Kralı veya Şefler Salonu haftasında salı ve perşembe', '40 dakika', 0],
  ['İttifak Şampiyonası', 'İttifak', 'Her hafta, pazartesi başlar', '7 gün', 7],
  ['İttifak Seferberliği', 'İttifak', 'Ayda 1-2 kez, pazartesi başlar', '6 gün', 0],
  ['İttifak Kapışması', 'İttifak', '4 haftada bir, SvS haftasından sonra', '6 gün', 28],
  ['Buz Alanı Kralı', 'Kişisel', 'Ayda bir, pazartesi başlar', '7 gün', 0],
  ['Şefler Salonu', 'Kişisel', '2 haftada bir', '6-7 gün', 14],
  ['Silah Arkadaşları', 'Kişisel', 'Ayda bir, cuma başlar', '2 gün', 0],
  ['Kahramanlar Salonu', 'Kişisel', '2 haftada bir, pazardan salıya', '3 gün', 14],
  ['Şans Çarkı', 'Kişisel', '2 haftada bir, salıdan perşembeye', '3 gün', 14],
  ['Subay Projesi', 'Kişisel', '2 haftada bir', '2 gün', 14],
  ['Yakındaki Canavarlar', 'Kişisel', '2 haftada bir', '2 gün', 14],
  ['Balık Turnuvası', 'Kişisel', 'Ayda bir', '3 gün', 0],
  ['Kale ve Sığınak Savaşı', 'İttifak', 'Her hafta cuma', '2 saat', 7],
  ['Buz Ateşi Madeni', 'Kişisel', 'Etkinlik açıkken günde 7 seans', '30 dakika', 0],
  ['Tundra Silah Ligi', 'İttifak', 'Sezon açılınca oyun duyurur', '18 gün', 0],
  ['Tundra Ticaret Yolu', 'Kişisel', '4 haftada bir', '6 gün', 28],
  ['Paralı Asker İtibarı', 'İttifak', '4 haftada bir', '3 gün', 28],
  ['Buz Ejderi Zorbası', 'İttifak', 'Oyun duyurur', '6 saat savaş', 0],
  ['Eyalet Transferi', 'Kişisel', 'Çoğunlukla 4-6 haftada bir', '7 gün', 0]];

/* Etkinlik kartlarının içi: [resim, ne yapılır, ipucu] */
const KATALOG_BILGI = {
  'Ayı Avı': ['bear-hunt', 'İttifakça kurulan tuzağa gelen ayıya toplu saldırılır. Verdiğin hasar arttıkça ödül artar.', 'Ralli penceresini açık tut, hızlı katıl.'],
  'Dökümhane Savaşı': ['foundry-battle', 'Savaş alanındaki binaları ele geçirip puan toplanır.', 'Saldırı altındaki arkadaşlarına takviye gönder.'],
  'Kanyon Çatışması': ['canyon-clash', 'Üç ittifak karşılaşır; binaları tutup en çok puanı toplayan kazanır.', 'Yakıtını takip et, yoldaşlarını kontrol ederek ilerle.'],
  'Güneş Kalesi Savaşı': ['sunfire-castle', 'Eyaletin kalesi için ittifaklar savaşır.', 'Taretlerin hasarına karşı yeterli piyade bulundur.'],
  'SvS Eyalet Gücü': ['svs-state-of-power', 'Eyaletler eşleşir; hazırlık günlerinden sonra eyaletler arası savaş yapılır.', 'Portal açıldığında oyunda değilsen kalkan kullan.'],
  'Çılgın Joe': ['crazy-joe', '20 dalga saldırı gelir. Birbirinize takviye göndererek puan kazanırsınız; kalkan işe yaramaz.', 'Askerlerini çevrimiçi ittifak üyelerine gönder; önce piyade.'],
  'İttifak Şampiyonası': ['alliance-championship', 'Altı ittifak beş tur boyunca karşılaşır.', 'Kayıt olmadan önce güçlendirmelerini aç.'],
  'İttifak Seferberliği': ['alliance-mobilization', 'Görevler yapıp puan toplarsın; puanlar ittifak sıralamasına eklenir.', 'Puan veren görevleri boş bırakma.'],
  'İttifak Kapışması': ['alliance-showdown', 'Benzer güçte bir ittifaka karşı altı gün süren görev yarışı.', 'Kaynak ve hızlandırmaları görev günlerine sakla.'],
  'Buz Alanı Kralı': ['king-of-icefield', 'Eyaletler yarışır; günlük görevlerle madalya toplanır.', 'Her günün puan listesi farklıdır, o güne uygun harca.'],
  'Şefler Salonu': ['hall-of-chief', 'Eyaletindeki şeflerle günlük puan yarışı.', 'Kaynaklarını etkinliğe kadar biriktir.'],
  'Silah Arkadaşları': ['brothers-in-arms', 'Puan yalnızca asker öldürmek veya kaybetmekten gelir; çok tehlikeli bir etkinliktir.', 'Katılmayacaksan toplamaya çıkma, kalkan aç.'],
  'Kahramanlar Salonu': ['hall-of-heroes', 'Cesaret nişanlarıyla kahraman parçası alınan mağaza etkinliği.', 'Harcamadan önce kahramana kaç parça gerektiğine bak.'],
  'Şans Çarkı': ['lucky-wheel', 'Çark çevirip güncel nesil kahraman parçası kazanılır.', 'Belli çevirme sayılarında ek parça verilir.'],
  'Subay Projesi': ['officer-project', 'Asker veya kahraman faaliyetleriyle puan toplanan sıralama etkinliği.', 'Hedef puanlara ulaşınca ödülleri al.'],
  'Yakındaki Canavarlar': ['defeat-nearby-beasts', 'Haritada canavar veya Kutup Dehşeti avlayarak puan kazanılır.', 'Avlarken Gina kahramanını kullan, dayanıklılık azalır.'],
  'Balık Turnuvası': ['fishing-tournament', 'Mevsim sularında balık, dalgıç ve sandık avlanır.', 'Önce misina ve oltayı yükselt.'],
  'Kale ve Sığınak Savaşı': ['sunfire-castle', 'İttifaklar eyaletteki 16 bina için savaşır. 30 dakika kesintisiz tutan alır.', 'Başvuruyu R4/R5 yapar; saati kaçırma.'],
  'Buz Ateşi Madeni': ['frostfire-mine', 'Maden damarlarını tutup cevher toplarsın, askerlerin ölmez.', 'Seanslar 02, 05, 11, 14, 16, 18 ve 21 UTC.'],
  'Tundra Silah Ligi': ['tundra-arms-league', 'Dökümhanenin turnuva hâlidir; lejyonlar eleme usulü savaşır.', 'Savaş saatinde kayıtlı olduğun ittifakta ol.'],
  'Tundra Ticaret Yolu': ['tundra-trade-route', 'Kamyon gönderir, rakip kamyonlara baskın yaparsın.', 'Her gün 4 kamyon gönder ve 4 baskın yap.'],
  'Paralı Asker İtibarı': ['mercenary-prestige', 'Paralı askerlere karşı kişisel ve ittifak görevleri.', 'Yenemediğin düşman için ralli aç ya da yardım iste.'],
  'Buz Ejderi Zorbası': ['frostdragon-tyrant', 'Eyaletler başkenti tutmak için 6 saat savaşır.', 'Yalnızca ralli kaptanının tutma süresi sayılır.'],
  'Eyalet Transferi': ['state-transfer-event', 'Başka bir eyalete geçebildiğin dönem.', 'Şartlara ve bilet sayına önceden bak.']};

/* ---------- ortak: birleştirme, tekrar, oturum ---------- */
/* Anahtar sırasına bakmadan aynı mı? (veritabanı sırayı değiştirebilir) */
function ayniMi(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const k = Object.keys(a).filter(x => a[x] !== undefined), m = Object.keys(b).filter(x => b[x] !== undefined);
  return k.length === m.length && k.every(x => ayniMi(a[x], b[x]));
}
/* İki kişi aynı kaydı değiştirdiyse ikisini de korur. taban: açtığımdaki hâl, benim: bendeki, onlar: sunucudaki.
   Aynı alanı ikimiz de değiştirdiysek son kaydeden geçerlidir. */
function birlestir(taban, benim, onlar) {
  if (ayniMi(benim, onlar) || ayniMi(taban, onlar)) return benim;
  if (ayniMi(taban, benim)) return onlar;
  const nesne = x => x && typeof x === 'object' && !Array.isArray(x);
  if (Array.isArray(benim) && Array.isArray(onlar)) {
    const t = Array.isArray(taban) ? taban : [], hepsi = [...t, ...benim, ...onlar];
    if (hepsi.every(x => typeof x === 'string')) return [...benim.filter(x => onlar.includes(x) || !t.includes(x)), ...onlar.filter(x => !benim.includes(x) && !t.includes(x))];
    const kim = x => nesne(x) ? x.id ?? x.kod ?? x.ad : undefined, tekil = l => l.every(x => kim(x) != null) && new Set(l.map(kim)).size === l.length;
    if (![t, benim, onlar].every(tekil)) return benim;
    const T = new Map(t.map(x => [kim(x), x])), O = new Map(onlar.map(x => [kim(x), x])), B = new Map(benim.map(x => [kim(x), x])), son = [];
    for (const x of benim) { const k = kim(x); if (O.has(k)) son.push(birlestir(T.get(k), x, O.get(k))); else if (!T.has(k) || !ayniMi(T.get(k), x)) son.push(x); }
    for (const x of onlar) { const k = kim(x); if (!B.has(k) && (!T.has(k) || !ayniMi(T.get(k), x))) son.push(x); }
    return son;
  }
  if (nesne(benim) && nesne(onlar)) {
    const t = nesne(taban) ? taban : {}, son = {};
    for (const k of new Set([...Object.keys(benim), ...Object.keys(onlar)])) {
      if (k in benim && k in onlar) son[k] = birlestir(t[k], benim[k], onlar[k]);
      else if (k in benim) { if (!(k in t) || !ayniMi(t[k], benim[k])) son[k] = benim[k]; }
      else if (!(k in t) || !ayniMi(t[k], onlar[k])) son[k] = onlar[k];
    }
    return son;
  }
  return benim;
}
/* Tekrar eden etkinliğin geçmiş saatini sıradakine taşır; başladıktan sonra 2 saat yerinde kalır */
function siradakiTekrar(z, gun, pay = 72e5) {
  const t = +new Date(z), ara = +gun * 864e5, simdi = Date.now() - pay;
  return !t || !(ara > 0) || t >= simdi ? z : new Date(t + Math.ceil((simdi - t) / ara) * ara).toISOString();
}
/* Oturum bir saatte düşmesin: süresi dolunca sessizce yenilenir. Yönetim ve operasyon odası aynı oturumu kullanır. */
const OTURUM = {
  al() { try { return JSON.parse(sessionStorage.getItem('portal_op')); } catch { return null; } },
  yaz(o) { try { sessionStorage.setItem('portal_op', JSON.stringify(o)); } catch {} },
  sil() { try { sessionStorage.removeItem('portal_op'); } catch {} },
  async yenile(o, sb, anahtar) {
    const k = this.al();
    if (k?.token && k.token !== o.token && k.rol === o.rol && k.ittifak === o.ittifak) { o.token = k.token; o.yenile = k.yenile; return true; }   // öteki pencere yenilemiş
    if (!o.yenile) return false;
    return this.is ||= fetch(sb + '/auth/v1/token?grant_type=refresh_token', {method: 'POST', headers: {apikey: anahtar, 'Content-Type': 'application/json'}, body: JSON.stringify({refresh_token: o.yenile})})
      .then(async r => { if (!r.ok) return false; const v = await r.json(); if (!v.access_token) return false; o.token = v.access_token; o.yenile = v.refresh_token; this.yaz(o); return true; })
      .catch(() => false).finally(() => { this.is = null; });
  }
};
