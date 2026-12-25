/* Etkinlik haritaları, bina bilgileri ve ortak çizim. Konumlar şemadır, oyundaki haritayla birebir değildir.
   x,y: haritadaki yer (%). kota: otomatik dağıtımda o binaya gidecek kişi. Sıra, öncelik sırasıdır. */
const B = (id, ad, x, y, kota, bilgi, puan, tur) => ({id, ad, x, y, kota, bilgi: bilgi || '', puan: puan || '', tur: tur || ''});
const OLAYLAR = {
  dokumhane: {ad: 'Dökümhane', yedek: 10, lejyon: 2,
    ozet: ['İki ittifak 60 dakika savaşır. Her lejyonda 30 savaşçı ve 10 yedek olur.',
      'Binayı ilk alan tek seferlik puan kazanır, elde tuttukça her dakika puan gelir.',
      '15. dakikada Dökümhane, Mühimmat Deposu ve Paralı Asker Kampı açılır.',
      '30. dakikadan sonra haritada rastgele silah atölyeleri çıkar, ek puan verir.'],
    bolgeler: [
      B('dok', 'İmparatorluk Dökümhanesi', 50, 50, 6, 'En çok puanı verir. 15. dakikada açılır.', 'İlk alma 9.000, dakikada 1.800', 'merkez'),
      B('pro1', 'Prototip Alanı (sol)', 27, 41, 4, 'Dökümhanenin yanındaki yüksek puanlı bina.', 'İlk alma 6.000, dakikada 1.200', 'puan'),
      B('pro2', 'Prototip Alanı (sağ)', 73, 59, 4, 'Dökümhanenin yanındaki yüksek puanlı bina.', 'İlk alma 6.000, dakikada 1.200', 'puan'),
      B('on1', 'Onarım 1', 16, 14, 3, 'Onarım Tesisi. Baştan açık, düzenli puan getirir.', 'İlk alma 3.000, dakikada 600', 'puan'),
      B('on2', 'Onarım 2', 84, 14, 3, 'Onarım Tesisi. Baştan açık, düzenli puan getirir.', 'İlk alma 3.000, dakikada 600', 'puan'),
      B('on3', 'Onarım 3', 16, 86, 3, 'Onarım Tesisi. Baştan açık, düzenli puan getirir.', 'İlk alma 3.000, dakikada 600', 'puan'),
      B('on4', 'Onarım 4', 84, 86, 3, 'Onarım Tesisi. Baştan açık, düzenli puan getirir.', 'İlk alma 3.000, dakikada 600', 'puan'),
      B('kazan', 'Kazan Dairesi', 50, 17, 1, 'Elinizdeyken bina alma süresi 2 dakika yerine 1 dakika olur.', 'İlk alma 1.200, dakikada 240', 'bonus'),
      B('akt', 'Aktarma İstasyonu', 50, 83, 1, 'Işınlanma bekleme süresi yarıya iner.', 'İlk alma 1.200, dakikada 240', 'bonus'),
      B('muh', 'Mühimmat Deposu', 16, 63, 1, 'Askerleriniz %15 fazla hasar verir, %15 az hasar alır. 15. dakikada açılır.', 'İlk alma 1.200, dakikada 240', 'bonus'),
      B('pari', 'Paralı Asker Kampı', 84, 37, 1, 'Paralı askerler düşman binalarına saldırıp savunmasını düşürür. 15. dakikada açılır.', 'İlk alma 1.200, dakikada 240', 'bonus')]},
  kanyon: {ad: 'Kanyon Çatışması', yedek: 10, lejyon: 2,
    ozet: ['Üç ittifak 60 dakika savaşır, en çok puanı toplayan kazanır.',
      '1. aşama (17 dk): tarafsız binaları ve geçişleri alın.',
      '2. aşama (20 dk): Hisarlar açılır.',
      '3. aşama (20 dk): ortadaki Donmuş Kale açılır.',
      'Bu bilgiler için az kaynak var, oyundan kontrol edin.'],
    bolgeler: [
      B('kale', 'Donmuş Kale', 50, 20, 8, 'Son aşamada açılır. Maç sonunda tutana ek puan verir.', 'Dakikada 1.800, maç sonu +50.000', 'merkez'),
      B('hisar', 'Hisar', 50, 56, 6, '2. aşamada açılır. Komutanına en çok yakıtı veren yerlerden biri.', 'Dakikada 1.800', 'puan'),
      B('gec1', 'Havaalanı (sol)', 18, 34, 3, 'Bölgeler arası geçiş. Tutarsanız o yol düşmana kapanır.', 'Dakikada 60', 'bonus'),
      B('gec2', 'Havaalanı (sağ)', 82, 34, 3, 'Bölgeler arası geçiş. Tutarsanız o yol düşmana kapanır.', 'Dakikada 60', 'bonus'),
      B('harabe1', 'Harabe Kümesi', 20, 62, 4, 'Büyük binalar komutanına daha çok yakıt verir.', 'Dakikada 600', 'puan'),
      B('harabe2', 'Harabe', 80, 62, 3, 'Büyük binalar komutanına daha çok yakıt verir.', 'Dakikada 180', 'puan'),
      B('siper', 'Sığınak', 80, 84, 1, 'Küçük bina.', 'Dakikada 60', 'bonus'),
      B('us', 'Üssümüz', 50, 86, 2, 'Başlangıç noktası. Yenilen ekipler burada canlanır.', 'Dakikada 1.800', 'puan')]},
  svs: {ad: 'SvS Kale Savaşı', yedek: 0, lejyon: 1, ozet: ['Güneş Kalesi ve dört taret için görev dağılımı.'], bolgeler: [
    B('kale', 'Güneş Kalesi', 50, 50, 20, '', '', 'merkez'), B('t1', 'Taret 1', 50, 15, 5), B('t2', 'Taret 2', 84, 50, 5), B('t3', 'Taret 3', 50, 85, 5), B('t4', 'Taret 4', 16, 50, 5)]},
  ayi: {ad: 'Ayı Avı', yedek: 0, lejyon: 1, ozet: ['Ralli liderlerini ve katılacakları belirleyin.'], bolgeler: [
    B('l', 'Ralli liderleri', 50, 20, 6, '', '', 'merkez'), B('a', 'Ralli grubu A', 25, 65, 25), B('b', 'Ralli grubu B', 75, 65, 25)]},
  joe: {ad: 'Çılgın Joe', yedek: 0, lejyon: 1, ozet: ['Kimin kime takviye göndereceğini gruplara ayırın.'], bolgeler: [
    B('a', 'Grup A', 25, 28, 17), B('b', 'Grup B', 75, 28, 17), B('c', 'Grup C', 50, 74, 17)]},
  sampiyona: {ad: 'İttifak Şampiyonası', yedek: 0, lejyon: 1, ozet: ['Üç koridora oyuncu dağıtın.'], bolgeler: [
    B('sol', 'Sol koridor', 18, 50, 10), B('orta', 'Orta koridor', 50, 50, 10, '', '', 'merkez'), B('sag', 'Sağ koridor', 82, 50, 10)]}
};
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
  kutu.replaceChildren(...bolgeler.map(b => {
    const l = adlar(b.id), d = yeni(tikla ? 'button' : 'div', null, 'bolge ' + b.tur);
    if (tikla) { d.type = 'button'; d.onclick = () => tikla(b); }
    d.dataset.id = b.id; d.style.left = b.x + '%'; d.style.top = b.y + '%'; d.title = [b.ad, ...l].join('\n');
    d.append(yeni('b', b.ad), yeni('span', l.length ? l.slice(0, 3).join(', ') + (l.length > 3 ? ' +' + (l.length - 3) : '') : '—'));
    return d;
  }));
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
  ['Balık Turnuvası', 'Kişisel', 'Ayda bir', '3 gün', 0]];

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
  'Balık Turnuvası': ['fishing-tournament', 'Mevsim sularında balık, dalgıç ve sandık avlanır.', 'Önce misina ve oltayı yükselt.']};
