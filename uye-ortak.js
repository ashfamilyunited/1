/* Üyelik ve "Eyaletimize katıl" için sitenin ve operasyon odasının birlikte kullandığı parçalar.
   Sözler burada durur. {ad} oyuncu, {itt} ittifak, {n} sayı, {etk} etkinlik adıdır. */
(() => {
const SOZ = {
r5: `İyi bir lider yolu gösterir, sen yolu açıyorsun.
Bu ittifak sana güveniyor, boşuna değil.
Fırın senin sayende hep sıcak.
Liderlik bağırmak değil, herkesi aynı yöne baktırmak. Sen bunu yapıyorsun.
Tacın ağır, omuzların güçlü.
Kararların ittifakın pusulası.
Sakinliğin en zor günde bile işe yarıyor.
Herkesin adını bilen lider, savaşı baştan kazanır.
Kar ne kadar yağarsa yağsın, bu ittifak seni takip eder.
Bir ittifakı kurmak kolay, bir arada tutmak ustalık ister. O usta sensin.
Güçlü ordu çoktur, güvenilir lider azdır.
Sen buradayken kimse yalnız savaşmıyor.
{itt} bugün ayaktaysa bunda senin büyük payın var.
Lider önde yürür ama arkadakini de unutmaz. Tam seni anlatıyor.
Adaletin, bu ittifakın en sağlam duvarı.
En iyi strateji, insanların sana güvenmesi.
Kaptan köprüde, gemi rotasında.
Senin bir sözün, yüz kişinin moralini değiştirir.
Zor kararları alan sensin, bunun kıymetini bilenler var.
Bir lider en çok, kimse bakmazken yaptıklarıyla büyür.
Buzun ortasında ateş yakmak kolay değil. Sen her gün yakıyorsun.
İttifakın gücü sayılarda, ruhu sende.
Taht değil emek lider yapar. Sende ikisi de var.
Bugün de herkesin aklında tek soru var: Lider ne diyor?
İyi ki dümende sen varsın.
Fırtına çıkınca gözler seni arıyor, çünkü yolu biliyorsun.
Kazandığında "biz" diyen lider, gerçek liderdir.
Senin sabrın, ittifakın gizli silahı.
Herkes savaşır, sen savaşmaya değer bir yer kurdun.
Kale taşla, ittifak güvenle ayakta durur. Güveni sen kurdun.
Bir ittifakın havası liderinden belli olur. Burada hava güzel.
Bugün de yüz kişilik bir ailenin başındasın.
Komuta sende, gönüller de sende.
Büyük zaferler, küçük ayrıntıları gören liderle gelir.
Dinlemeyi bilen lider, her savaşa bir adım önde başlar.
Sen planı kurdun mu, gerisi sadece zaman meselesi.
Kar erir, emek kalır.
Lider olmak bir rütbe, sevilen lider olmak bir başarı.
Bu ittifakın hikâyesinde en çok senin imzan var.
Sen yorulunca da hatırla: Kurduğun ekip arkanda.`,
r4: `Sen planlıyorsun, ittifak kazanıyor.
Kimse görmese de emeğin burada yazıyor.
Güçlü ittifakın arkasında yorulmayan R4'ler vardır.
{itt} ittifakının görünmeyen kahramanlarından birisin.
Listeyi yapan, saati hatırlatan, herkesi toplayan sensin. Eline sağlık!
Sen varsan düzen var.
İttifakın motoru burada, yani sende.
Bir R4 daha girdi, ortalık aydınlandı.
Zafer sahada kazanılır ama burada hazırlanır.
Senin on dakikan, yüz kişinin savaşını kolaylaştırıyor.
İyi ki varsın, bu işler kendi kendine olmuyor.
Plan kâğıtta güzel, senin elinde gerçek.
Takım arkadaşların bugün de sana güveniyor.
Rozetin küçük, yaptığın iş büyük.
Bu odanın ışığı sen gelince yanıyor.
Bir ittifakın kalitesi R4'lerinden belli olur. Bizim kalite ortada!
Sabırla yapılan iş, en sağlam iştir. Seninki gibi.
Herkes savaş saatini bilir, çünkü birisi yazmıştır. O birisi sensin.
Sen düzeni kur, zafer yolunu bulur.
Ekip çalışması denince akla sen geliyorsun.
Kahramanların hepsi savaş alanında değil, bazısı liste hazırlıyor.
Bugün de ittifakın bir adım önde, çünkü sen buradasın.
Emek verenin adı unutulmaz.
Lider yön verir, sen o yönü yola çevirirsin.
Küçük dokunuşların büyük fark yaratıyor.
Senin titizliğin sayesinde kimse açıkta kalmıyor.
Bir teşekkür az kalır ama yine de: Teşekkürler {ad}!
Savaş alanında herkes güçlü, seninle bir de düzenli.
Zor işi kolay gösteriyorsun, asıl ustalık bu.
İttifakın bel kemiği hoş geldi!
Güven kolay kazanılmaz, sen kazandın.
Senin gibi bir R4, on ralliye bedel.
Bugün de ortalığı toparlayacak kişi geldi.
Kaos vardı, sen geldin, plan oldu.
Yorulsan da belli etmiyorsun, biz fark ediyoruz.
Bir ittifak bunu hak eder: işini seven bir R4.
Senin planladığın gün, sürprizsiz geçer.
Yardım istemeden yardıma koşanlardansın.
Buz gibi havada sıcak bir ekip kurdunuz, payın büyük.
Kalkanı tutan da sensin, yolu gösteren de.
Her zaferin arkasında "ben hallederim" diyen biri vardır.
Sessiz çalışan, sonucu konuşturan R4 geldi.
Doğru kişi, doğru yerde. Hoş geldin!
Ateşi canlı tutanlardan birisin.
Saatler, listeler, binalar... Hepsi senin elinde yerini buluyor.
Bu ittifak sana çok şey borçlu.
Sen bir planla gelirsin, yüz kişi bir hedefle gider.
Detayları kaçırmıyorsun, bu yüzden güvendeyiz.
İyi bir R4 soruna değil çözüme bakar. Tanıdık geldi mi?
Bugün de fark yaratacaksın, her zamanki gibi.
Gönüllü yapılan işin tadı başka. Senin emeğin de öyle.
Yanında olduğun ittifak şanslı.
Senin enerjin ekibe bulaşıyor, böyle devam!
Görev çok, sen daha çoksun.
Taşın altına elini koyanlardansın, saygılar!`,
bos: `Bugün her şey yolunda. Çayını al, keyfine bak!
Bekleyen iş yok. Demek ki işini iyi yapmışsın.
Fırın yanıyor, ittifak huzurlu. Bugün dinlenmek senin de hakkın.
Bugün ayılar bile izinli!
Yapılacaklar listesi tertemiz. Bu manzaranın tadını çıkar.
İş yok, stres yok, keyif çok.
Bugün tek görevin: gülümsemek.
Masa boş, vicdan rahat.
Her şey hazır, sen de hazırsın. Şimdi biraz mola.
Kar sessizce yağıyor, her şey yerli yerinde.
Bugün kahraman pelerinini askıya asabilirsin.
Liste bitti, sıra kahvede.
Ortalık sakin. Bu sakinliği sen kurdun.
Hiç iş kalmamış. Kontrol ettik, gerçekten kalmamış!
Bugün nöbet sende değil, battaniyede.
Boş liste, dolu takdir.
Dinlenmek de stratejinin parçası.
Penguenler bile bugün acele etmiyor.
Bugünün planı: plan yok. Afiyet olsun!
Askerler dinleniyor, sen de dinlen.
Her şey o kadar yolunda ki bize laf kalmadı.
İşler bitmiş, güneş kar üstünde parlıyor.
Bugün sadece uğramış olman bile güzel.
Sıfır bekleyen iş! Bunu çerçeveletmek lazım.
Komutan, cephe sakin. Rahat ol.
Bugün ekip sana değil, sen kendine bak.
İş bitirenin çayı demli olur.
Dağlar yerinde, fırın yerinde, işler tamam.
Boş gün değil bu, hak edilmiş gün.
Sessizlik bazen en güzel rapordur: Sorun yok.
Bugün buradaki tek acil durum, çayın soğuması.
Her şey tıkır tıkır. Ellerine sağlık.
Rapor: iş yok, moral yüksek.
Şu an yapabileceğin en iyi şey, arkana yaslanmak.
Kutup ayısı uyuyor, sen de biraz keyif yap.
Bugün kendine bir ödül ver, hak ettin.
Beklenen tek şey, senin iyi olman.
İttifak emin ellerde, o eller biraz dinlensin.
Kartopu savaşı dışında bekleyen savaş yok!
Listede kimse yok, kalbimizde yerin var.
Bugün uğradın, ortam ısındı.
Hava soğuk, işler tamam, keyifler yerinde.
Böyle günler, iyi çalışılmış günlerin hediyesi.
Fırtına yok, telaş yok. Sen varsın, yeter.
İşler o kadar düzgün ki kendini övebilirsin, biz de katılırız.`,
bekleyen: `{n} yeni üye seni bekliyor, iki dakikada halledersin.
Kapıda {n} kişi var, içeri alacak kişi sensin.
{n} yeni isim gelmiş. Aile büyüyor!
{n} oyuncu onayını bekliyor. Bir dokunuş yeter.
Güzel haber: {n} kişi aramıza katılmak istiyor.
Bugün {n} kişinin yüzünü güldürebilirsin, bir onay yeter.
{n} yeni üye kapıda. Hoş geldin demek sana yakışır.
Ufak bir iş var: {n} onay. Sonrası keyif.
Sıcak bir karşılama bekleyen {n} kişi var.
{n} isim listede yerini bekliyor.
Dışarısı soğuk, {n} kişi içeri girmek istiyor.
Ekip güçleniyor! {n} yeni isme bakar mısın?
{n} onay kaldı, sen varken çocuk oyuncağı.
Yeni kan geldi: {n} oyuncu sıranı bekliyor.
Fırının başında {n} kişilik yer aç.
{n} kişi "beni de alın" diyor.
Bir göz atarsan {n} kişi mutlu olacak.
{n} katılım isteği var. Acele yok, çayını bitir.`,
bitti: `Hepsi tamam, eline sağlık!
Bekleyen kalmadı. Süper hızlısın!
İşte bu! Liste tertemiz.
Tık tık, bitti. Usta işi.
Yeni arkadaşlar içeride, sen de rahatsın.
Bir iş daha senin sayende tamam.
Sıfır bekleyen! Alkışlar sana.
Göz açıp kapayana kadar hallettin.
Kapıda kimse kalmadı, içerisi sıcacık.
Tertemiz iş. Şimdi mola zamanı.
Aile biraz daha büyüdü, teşekkürler!
Görev tamamlandı, komutan!
Bunu da bitirdin. Kim tutar seni?
Liste boş, gönüller dolu.
Hızın ralliye yakışır!`,
ozledik: `Seni özledik! Kaldığın yerden devam edelim.
Uzun zaman oldu, iyi ki geldin!
Yokluğun belli oluyordu. Tekrar hoş geldin!
Geri döndün ya, keyfimiz yerine geldi.
Fırını senin için sıcak tuttuk.
Yerin hep hazırdı. Hoş geldin!
Ekip tamamlandı, sen de geldin!
Molan iyi geçmiştir umarız. Seni görmek güzel.
Kar bile seni sordu. Neredeydin?
Dönüşün güzel oldu, yavaş yavaş başlarız.`,
hafta: `Bu hafta {n} yeni üyeyi aramıza kattın, teşekkürler!
Son yedi günde {n} kişiye kapıyı sen açtın.
{n} yeni üye, bir haftada, senin sayende.
Bu haftanın karnesi: {n} onay ve bol takdir.
{n} kişi bu hafta ilk senden "hoş geldin" aldı.
Bir haftada {n} yeni isim. İttifak büyüyor, sen büyütüyorsun.
Bu hafta {n} onay verdin, eline sağlık!
Haftanın çalışkanı belli: {n} yeni üye onayladın.
{n} yeni arkadaş bu hafta senin dokunuşunla içeride.
Sayı konuşuyor: Bu hafta {n} üye, hepsi senin emeğin.`,
etkinlik: `Sıradaki: {etk}. Seninle hazırız!
{etk} yaklaşıyor. Heyecan başlasın!
{etk} kapıda, ekip sende.
Bir gün içinde {etk} var. Güzel bir gün olacak.
{etk} için geri sayım başladı. Keyifli olsun!
{etk} yakında. Sen buradaysan içimiz rahat.
Takvimde {etk} var, moraller yüksek!
{etk} geliyor. Çayını iç, sonra bir göz atarsın.
{etk} öncesi son hazırlıklar. Bu işi biliyorsun.
Herkes {etk} saatini bekliyor. Bol şans şimdiden!
{etk} günü yaklaşıyor, bu ekip hazır doğmuş.
{etk} var, ekip var, sen varsın. Tamamız!`,
g0: `Pazar keyfi: Hem dinlen hem ittifakına uğra. Ne güzel!
Pazar günü bile buradasın. Gerçek sevgi bu.
Pazar sessizliği, sıcak fırın ve sen.
Bugün pazar. Aceleye gerek yok.`,
g1: `Pazartesi sendromu buraya giremez, kapıda sen varsın.
Yeni hafta, yeni zaferler. İyi başlangıçlar!
Haftaya seninle başlamak güzel.
Pazartesiyi bile güzelleştirenlerdensin.`,
g2: `Salı günü sakin güç günü. Tam senlik.
Haftanın ikinci günü, ilk günkü enerjin.
Salı sallanır derler, bizim ittifak sallanmaz.
Bugün salı, ritim tuttu.`,
g3: `Haftanın ortası, moralin zirvesi.
Çarşamba: yolun yarısı tamam, gerisi yokuş aşağı.
Hafta ortasında bir selam: İyi gidiyorsun!
Çarşambayı da güzel geçirelim.`,
g4: `Perşembe geldi, hafta sonu göründü.
Bugün perşembe. Az kaldı, güzel gidiyoruz!
Perşembenin gelişi senden belli.
Hafta bitiyor, enerjin bitmiyor.`,
g5: `Cuma geldi, yüzler güldü.
Haftayı güzel kapatıyoruz, emeğine sağlık.
Cuma enerjisi buraya kadar geldi.
Hafta sonuna bir adım kaldı, keyfini çıkar.`,
g6: `Cumartesi! Savaş da güzel, sohbet de.
Hafta sonu geldi, ekip burada. Daha ne olsun?
Bugün cumartesi: keyif de serbest, kartopu da.
Cumartesi günü uğraman ayrı güzel.`};
const EN = {
r5: `A good leader shows the way. You open it.
This alliance trusts you, and for good reason.
The furnace stays warm because of you.
Your calm helps on the hardest days.
Building an alliance is easy. Holding it together takes skill, and you have it.
Strong armies are many. Trusted leaders are few.
When a storm comes, everyone looks to you.
Your fairness is our strongest wall.
Snow melts, effort stays.
So glad you are at the helm.`,
r4: `You plan, the alliance wins.
Even when no one sees it, your work counts.
Behind every strong alliance are R4s like you.
Victory is won on the field, but it is prepared here.
Ten minutes of your time makes it easier for a hundred players.
You bring order to chaos.
Your badge is small, your work is big.
Your care keeps everyone in place.
One thank you is not enough, but thank you, {ad}!
The alliance is lucky to have you.
The right person in the right place. Welcome!
You keep the fire burning.`,
bos: `All is well today. Grab a tea and enjoy!
Nothing is waiting. You did your job well.
Even the bears are off today!
Your list is clean. Enjoy the view.
Your only task today: smile.
Resting is part of the strategy.
Even the penguins are not in a hurry.
Report: no work, high spirits.
Zero tasks waiting! This deserves a frame.
The front is quiet, commander. Relax.
Snow is falling and everything is in place.
Treat yourself today, you earned it.`,
bekleyen: `Waiting for you: {n}. It takes two minutes.
At the door: {n}. You hold the key.
Good news! Requests to join: {n}.
It is cold outside. Waiting to come in: {n}.
The team is growing! New names to check: {n}.
Approvals left: {n}. Then you can relax.`,
bitti: `All done, great work!
No one left waiting. You are fast!
That is it! The list is clean.
Mission complete, commander!
The family just got bigger. Thank you!`,
ozledik: `We missed you! Let's pick up where we left off.
It has been a while. So glad you are back!
We kept the furnace warm for you.
The team is complete again!`,
hafta: `You welcomed {n} new members this week. Thank you!
{n} approvals in seven days, all thanks to you.
The alliance is growing: {n} new members this week through you.`,
etkinlik: `Next up: {etk}. With you, we are ready!
{etk} is coming. Let the excitement begin!
{etk} is close, and so is the team.
The countdown to {etk} has started. Have fun!`};
const satirlar = m => (m || '').split('\n').map(x => x.trim()).filter(Boolean);
const iz = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const al = (k, v) => { try { return JSON.parse(localStorage.getItem('portal_' + k)) ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem('portal_' + k, JSON.stringify(v)); } catch {} };
/* Bir söz, o gruptaki bütün sözler bitmeden ikinci kez gelmez. Bitince de son görülen hemen dönmez. */
function sec(grup, bilgi = {}, ozel = {}, ing = false) {
  const gizli = new Set(ozel.gizli || []), hazir = satirlar((ing ? EN : SOZ)[grup]).filter(x => !gizli.has(iz(x)));
  const hepsi = [...hazir, ...(ozel[grup] || [])].filter(x => [...x.matchAll(/\{(\w+)\}/g)].every(m => bilgi[m[1]] != null && bilgi[m[1]] !== ''));
  if (!hepsi.length) return '';
  const k = 'soz_' + grup, gorulen = al(k, []); let kalan = hepsi.filter(x => !gorulen.includes(iz(x)));
  let yeni = gorulen; if (!kalan.length) { const son = gorulen.at(-1); kalan = hepsi.filter(x => iz(x) !== son); if (!kalan.length) kalan = hepsi; yeni = []; }
  const s = kalan[Math.floor(Math.random() * kalan.length)]; yaz(k, [...yeni, iz(s)].slice(-400));
  return s.replace(/\{(\w+)\}/g, (_, x) => bilgi[x]);
}
const e = (t, m, s) => { const x = document.createElement(t); if (m != null) x.textContent = m; if (s) x.className = s; return x; };
const ham = x => { x.translate = false; return x; };
const ozu = s => String(s || '').replace(/\s/g, '').replace(/[İIı]/g, 'i').toLowerCase();
/* ---------- Eyaletimize katıl: genel bölümün hazır hâli ---------- */
const KATIL = {acik: true, tanitim: 'Birlikte büyüyen, birbirine yardım eden bir eyalet arıyorsan doğru yerdesin. İttifaklarımıza göz at, sana uygun olana yaz.',
  neden: ['Etkinlik saatleri ve görevler bu sitede herkese açık', 'İttifaklar tesisleri ve etkinlikleri birlikte planlıyor', 'Yeni gelenlere rehberler ve hesaplayıcılar hazır', 'Sorunu olan oyuncu yalnız kalmıyor'],
  sart: ['Aktif ol, gelemeyeceksen önceden haber ver', 'Eyalet ve ittifak kurallarına uy', 'Sohbette saygılı ol'],
  adim: ['Oyunda Eyalet Transferi etkinliğini aç, eyaletimizin senin transfer grubunda olup olmadığına bak.', 'Aşağıdan bir ittifak seç ve karttaki kişiye oyundan yaz. Yer ayrılmadan taşınma.', 'Transfer biletini hazırla. Bilet paketlerden veya ittifak dükkânından gelir, gereken sayıyı oyun gösterir.', 'Gücünün eyaletin güç sınırına uyduğunu kontrol et. Sınırı aşıyorsan özel davet gerekebilir, önce bize yaz.', 'Fazla kaynağını harca. Koruma sınırını aşan kaynak taşınırken kaybolur.', 'Davet günlerinde davetini kabul et ya da serbest geçiş günlerinde kendin geç. Sonra ittifakına katıl.']};
const katilDoldur = v => { const y = {...KATIL, ...(v || {})}; for (const k of ['neden', 'sart', 'adim']) if (!Array.isArray(y[k])) y[k] = KATIL[k]; return y; };
const resimMi = u => typeof u === 'string' && (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u) || /^https:\/\//.test(u));
const kacGunde = t => { t = +t; return !(t > 0) ? '' : t === 1 ? 'Her gün' : t === 7 ? 'Her hafta' : t === 14 ? '2 haftada bir' : t === 28 ? '4 haftada bir' : t + ' günde bir'; };
const gunOnce = z => { const g = Math.floor((Date.now() - new Date(z)) / 864e5); return !z || !Number.isFinite(g) ? '' : g <= 0 ? 'Son güncelleme: bugün' : `Son güncelleme: ${g} gün önce`; };
const doluMu = k => !!k && (k.tanitim || k.guc || k.ocak || k.kime || k.not || k.gorsel || k.yer || k.etkinlik?.length);
/* takvim: o ittifakın etkinlik listesi; saat değişince kart da değişir */
function kart(etiket, k, takvim = [], ek = {}) {
  const a = e('article', null, 'kart ikart' + (k.alim === false ? ' doluK' : '')), u = e('div', null, 'ikust');
  if (resimMi(k.gorsel)) { const i = e('img', null, 'ikresim'); i.src = k.gorsel; i.alt = ''; i.loading = 'lazy'; i.onerror = () => i.remove(); a.append(i); }
  u.append(ham(e('b', etiket.slice(0, 6), 'ikrozet')), e('span', k.alim === false ? 'Şu an doluyuz' : k.yer > 0 ? `Üye alıyoruz · ${k.yer} yer` : 'Üye alıyoruz', 'ikdurum')); a.append(u);
  if (k.tanitim) a.append(e('p', k.tanitim, 'iktanitim'));
  const d = e('dl'); for (const [ad, v] of [['En az güç', k.guc], ['En az ocak', k.ocak], ['Dil', k.dil], ['Aktif saatler', k.saatler]]) if (v) { const s = e('div'); s.append(e('dt', ad), e('dd', v)); d.append(s); } if (d.childElementCount) a.append(d);
  const l = (k.etkinlik || []).map(x => { const t = takvim.find(y => y.ad === x.ad), li = e('li'); li.append(e('b', x.ad)); const s = [t && kacGunde(t.tekrar), x.saat && t?.utc && (window.SAAT ? SAAT.metin(t.utc) : new Date(t.utc).toISOString().slice(11, 16) + ' UTC')].filter(Boolean).join(', '); if (s) li.append(e('span', s)); return li; });
  if (l.length || k.not) { a.append(e('h4', 'Etkinliklerimiz')); if (l.length) { const ul = e('ul', null, 'iketk'); ul.append(...l); a.append(ul); } if (k.not) a.append(e('p', k.not, 'iknot')); }
  if (k.kime) { const p = e('p', null, 'ikkime'); p.append(e('span', 'Oyunda yaz:'), ' ', ham(e('b', k.kime))); a.append(p); }
  if (ek.alt) a.append(ek.alt);
  const z = gunOnce(k.z); if (z) a.append(e('small', z, 'ikz')); return a;
}
window.UYE = {SOZ, satirlar, iz, sec, al, yaz, ozu, KATIL, katilDoldur, kart, doluMu, resimMi, RUTBE: ['R5', 'R4', 'R3', 'R2', 'R1'], rutbe: r => /^R[1-5]$/.test(r) ? r : 'R1', SIMGE: {R5: '👑', R4: '⭐', R3: '🛡️', R2: '⚔️', R1: '❄️'}};
})();
