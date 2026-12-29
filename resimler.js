/* Oyun resimleri: ad -> resim. Resimler sürümü sabit bir dağıtım ağından gelir; ulaşılamazsa GitHub'daki aslı denenir.
   Resimlerin hakları Century Games'e aittir. Yeni resim eklemek için aşağıya "Ad|yol" satırı ekleyin. */
const OYUN_RESIM = 'https://cdn.jsdelivr.net/gh/chiefpansancolt/whiteout-survival-data@7358aa30ab22aa389da0821150a3a1c944567870/images/';
(() => {
const ASIL = 'https://raw.githubusercontent.com/chiefpansancolt/whiteout-survival-data/main/images/';
const LISTE = `
Ayı Avı|events/bear-hunt
Çılgın Joe|events/crazy-joe
Dökümhane|events/foundry-battle
Dökümhane Savaşı|events/foundry-battle
Kanyon Çatışması|events/canyon-clash
SvS|events/svs-state-of-power
SvS (Eyalet Savaşı)|events/svs-state-of-power
Güneş Kalesi|events/sunfire-castle
Kale ve Sığınak Savaşı|skins/stromhold-fortress
İttifak Şampiyonası|events/alliance-championship
İttifak etkinlikleri|events/alliance-showdown
Eyalet etkinlikleri|events/state-merger
Kişisel etkinlikler|events/hall-of-chief
Mini oyunlar ve mağazalar|events/fishing-tournament
İttifak Seferberliği|events/alliance-mobilization
İttifak Kapışması|events/alliance-showdown
Tundra Silah Ligi|events/tundra-arms-league
Tundra Ticaret Yolu|events/tundra-trade-route
Buz Ateşi Madeni|events/frostfire-mine
Paralı Asker İtibarı|events/mercenary-prestige
Buz Alanı Kralı|events/king-of-icefield
Buz Ejderi Zorbası|events/frostdragon-tyrant
Eyalet birleşmesi|events/state-merger
Eyalet transferi|events/state-transfer-event
Silah Arkadaşları|events/brothers-in-arms
Şefler Salonu|events/hall-of-chief
Subay Projesi|events/officer-project
Silahlanma Yarışı|events/armament-competition
Güç Gösterisi|events/stand-of-arms
Fazla Mesai|events/working-overtime-2
Yakındaki Canavarlar|events/defeat-nearby-beasts
Gina’nın İntikamı|events/ginas-revenge
Kahraman Görevi|events/heros-mission
Tundra Yıldızı|events/tundra-star
Şafak Vizyonu|events/vision-of-dawn
Canavar Fısıldayıcı|events/beast-whisperer
Tundra’ya Dönüş|events/return-to-tundra
Labirent|events/the-labyrinth
Balık turnuvası|events/fishing-tournament
Kar temizliği|events/snowbusters
Tundra Macerası|events/tundra-adventure
Şans Çarkı|events/lucky-wheel
Kahramanlar Salonu|events/hall-of-heroes
Işık Yolculuğu|events/journey-of-light
Takas İstasyonu|events/tundra-trading-station-guide
Gümüş Kabuk etkinlikleri|events/silver-shell-events
Tesisler|skins/stromhold-fortress
Yeni başlayanlar|buildings/Furnace
Askerler|troops/infantry/infantry-t10
Binalar ne işe yarar|buildings/CommandCenter
Araştırma ne kazandırır|buildings/ResearchCenter
Evcil hayvan yetenekleri|pets/CaveLion/CaveLion
Uzmanlar kimdir|experts/Romulus/Romulus
Sefer dizilişleri|heroes/Jeronimo/Jeronimo
Ralli ipuçları|events/hero-rally
İttifak Bölgesi|alliance-tech/alliance-building-durability-i
İttifak Teknolojisi|alliance-tech/rally-expansion-i
Başkan ve bakanlar|president-skills/mobilize
Neyi önce yükseltmeli|chief-gear/Coat-Legendary
Son güncelleme|events/crystal-reactivation-2
Ocak|buildings/Furnace
Elçilik|buildings/Embassy
Araştırma merkezi|buildings/ResearchCenter
Komuta merkezi|buildings/CommandCenter
Kışlalar|buildings/InfantryCamp
Savaş Akademisi|buildings/WarAcademy
Şifahane|buildings/Infirmary
Depo|buildings/Storehouse
Barikat|buildings/Barricade
Avcı kulübesi|buildings/HuntersHut
Hızarhane|buildings/Sawmill
Kömür madeni|buildings/CoalMine
Demir madeni|buildings/IronMine
Klinik|buildings/Clinic
Aşevi|buildings/Cookhouse
Barınak|buildings/Shelter
Et|items/meat
Odun|items/wood
Kömür|items/coal
Demir|items/iron
Çelik|items/steel
Piyade|troops/infantry/infantry-t10
Mızraklı|troops/lancer/lancer-t10
Nişancı|troops/marksman/marksman-t10
Başkan Yardımcısı|president-skills/research-advancement
Savunma Bakanı|president-skills/ceasefire
Strateji Bakanı|president-skills/mobilize
Sağlık Bakanı|president-skills/medical-advancement
Eğitim Bakanı|president-skills/mobilize
İçişleri Bakanı|president-skills/mercantilism
Tasarım planı|items/design-plans
Parlatma solüsyonu|items/polishing-solution
Sertleştirilmiş alaşım|items/hardened-alloy
Ay kehribarı|items/lunar-amber
Şef ekipmanı|chief-gear/Coat-Legendary
Şef tılsımı|chief-charm/Infantry-12
Ateş kristali|items/fire-crystal
Rafine ateş kristali|items/refined-fire-crystal
Ateş kristali parçası|items/fire-crystal-shard
Mithril|items/mithril
Öz taşı|items/essence-stones
Bilgi kitabı|items/book-of-knowledge
Gelişmiş vahşi işaret|items/advanced-wild-mark
Sıradan vahşi işaret|items/common-wild-mark
Efsanevi kahraman parçası|items/mythic-general-hero-shard
Destansı kahraman parçası|items/epic-general-hero-shard
Nadir kahraman parçası|items/rare-general-hero-shard
İnşaat hızlandırması|items/speedups/speedup-construction-1h
Araştırma hızlandırması|items/speedups/speedup-research-1h
Eğitim hızlandırması|items/speedups/speedup-troop-1h
Uzman hızlandırması|items/speedups/speedup-learning-1h
Hediye|items/gems
Kurallar|items/book-of-knowledge
Profilim|events/hall-of-chief
Bugün ne yapmalıyım|events/vision-of-dawn
Genel hızlandırma|items/speedups/speedup-general-1h
`;
const HARITA = new Map(LISTE.trim().split('\n').map(x => x.split('|')));
for (const a of ['Cave Hyena', 'Arctic Wolf', 'Musk Ox', 'Giant Tapir', 'Titan Roc', 'Giant Elk', 'Snow Leopard', 'Cave Lion', 'Snow Ape', 'Iron Rhino', 'Mammoth', 'Frost Gorilla', 'Frostscale Chameleon']) { const k = a.replace(/ /g, ''); HARITA.set(a, `pets/${k}/${k}`); }
HARITA.set('Saber-tooth Tiger', 'pets/SaberToothTiger/SaberToothTiger');
for (const a of ['Cyrille', 'Agnes', 'Holger', 'Romulus', 'Baldur', 'Fabian', 'Valeria', 'Ronne', 'Kathy', 'Gareth', 'Justus']) HARITA.set(a, `experts/${a}/${a}`);
const KAHRAMAN_ADI = 'Smith,Eugene,Charlie,Cloris,Sergey,Jessie,Patrick,Gina,Bahiti,Jasser,Jeronimo,Natalia,Molly,Zinman,Flint,Philly,Alonso,Logan,Mia,Greg,Ahmose,Reina,Lynn,Hector,Norah,Gwen,Renee,Wayne,Edith,Gordon,Bradley,Gatot,Sonya,Hendrik,Magnus,Fred,Xura,Gregory,Freya,Blanchette,Eleonora,Lloyd,Rufus,Hervor,Karol,Ligeia,Gisela,Flora,Vulcanus,Elif,Dominic,Cara,Hank,Estrella,Viveca,Seigel,Ursar,Aisling,Aiden,Bertha,Eleanor,Jordan,Nikola,Aisha'.split(',');
const PNG = new Set('Smith,Eugene,Charlie,Cloris,Sergey,Jessie,Patrick,Gina,Bahiti,Jeronimo,Natalia,Molly,Zinman,Flint,Philly,Alonso,Logan,Mia,Greg,Ahmose,Elif,Dominic,Cara,Hank,Estrella,Viveca,Seigel,Ursar,Aisling,Aiden,Bertha,Eleanor,Jordan,Nikola,Aisha'.split(','));
for (const a of KAHRAMAN_ADI) HARITA.set(a, `heroes/${a}/${a}${PNG.has(a) ? '' : '.jpg'}`);
HARITA.set('Lumak Bokan', 'heroes/LumakBokan/LumakBokan'); HARITA.set('Ling Xue', 'heroes/LingXue/LingXue.jpg'); HARITA.set('Seo-yoon', 'heroes/SeoYoon/SeoYoon.jpg'); HARITA.set('Wu Ming', 'heroes/WuMing/WuMing.jpg');
KAHRAMAN_ADI.push('Lumak Bokan', 'Ling Xue', 'Seo-yoon', 'Wu Ming');
for (let n = 1; n <= 12; n++) HARITA.set('T' + n, `troops/infantry/infantry-t${n}`);
const yolu = ad => HARITA.get(String(ad).trim());
function yap(ad, sinif = 'oyunresim') {
  const y = yolu(ad); if (!y) return null;
  const i = document.createElement('img'); i.className = sinif; i.src = OYUN_RESIM + (/\.\w+$/.test(y) ? y : y + '.png'); i.alt = ''; i.loading = 'lazy'; i.onerror = () => i.remove(); return i;
}
/* Bir sayfadaki başlık, tablo ve liste adlarının yanına resmini koyar */
function susle(kok) {
  for (const e of kok.querySelectorAll('h2,h3,h4,b,td:first-child')) {
    if (e.querySelector('img') || e.dataset.tesis || e.closest('[data-susleme],button,summary')) continue;
    const ad = (e.dataset.ad || e.textContent).trim(), i = yap(ad); if (i) { e.prepend(i); e.classList.add('resimli-ad'); }
  }
}
/* Metindeki "A + B + C" kahraman dizilişini resimli kutulara çevirir */
function kadro(adlar) {
  const k = document.createElement('span'); k.className = 'kadroresim';
  for (const a of adlar) { const s = document.createElement('span'), i = yap(a, 'kahresim'), b = document.createElement('small'); b.textContent = a; b.translate = false; if (i) s.append(i); s.append(b); k.append(s); }
  return k;
}
window.RESIMLER = {yolu, yap, susle, kadro, kahramanlar: KAHRAMAN_ADI};
// dağıtım ağı cevap vermezse bir kez aslını dene
addEventListener('error', e => {
  const i = e.target;
  if (i?.tagName !== 'IMG' || !i.src.startsWith(OYUN_RESIM) || i.dataset.asil) return;
  e.stopImmediatePropagation(); i.dataset.asil = 1; i.src = i.src.replace(OYUN_RESIM, ASIL);
}, true);
})();
