/* Yönetim: etkinlik saatinden önce Telegram grubuna haber. Kod sunucuda saklanır, buraya geri gelmez. */
(() => {
const kok = document.getElementById('bildirimKutu'), bekle = ms => new Promise(t => setTimeout(t, ms));
let itt_ = '', d = null, olaylar = [], gruplar = null, not = '';
async function cagir(ad, v) {
  const r = await rest('/rest/v1/rpc/' + ad, {method: 'POST', body: JSON.stringify(v)});
  if (r.status === 401) { oturumBitti(); throw Error('Süre doldu, tekrar giriş yapın.'); }
  const t = await r.text(), j = t ? JSON.parse(t) : null;
  if (r.status === 404) { const h = Error('Kurulum yapılmadı'); h.yok = true; throw h; }
  if (!r.ok) throw Error(j?.message || 'İşlem yapılamadı (' + r.status + ')');
  return j;
}
const dg = (m, f, c) => { const b = yap('button', m, c); b.type = 'button'; b.onclick = async () => { b.disabled = true; try { await f(); } catch (h) { mesaj(h.message, true); } finally { b.disabled = false; } }; return b; };
const kart = (ad, b, ...l) => { const k = yap('div', null, 'kart'); k.dataset.p = ad; if (b) k.append(yap('h3', b)); k.append(...l.filter(Boolean)); return k; };
const satir = (...l) => { const s = yap('div', null, 'alt'); s.append(...l); return s; };
const tik = (ad, v, f) => { const l = yap('label', null, 'onay'), i = yap('input'); i.type = 'checkbox'; i.checked = v; i.onchange = () => f(i.checked); l.append(i, yap('span', ad)); return l; };
async function yukle() {
  const bu = itt_; kok.replaceChildren(yap('p', 'Yükleniyor...'));
  try {
    const [y, r] = await Promise.all([cagir('bildirim_oku', {p_itt: bu}), rest(`/rest/v1/veriler?select=icerik&dosya=eq.etkinlikler&ittifak=eq.${encodeURIComponent(bu)}`)]);
    if (bu !== itt_) return; d = y; olaylar = [...new Set(((await r.json())[0]?.icerik?.etkinlikler || []).map(x => x.ad).filter(Boolean))]; gruplar = null; not = ''; kirli = false; ciz_();
  } catch (h) { if (bu !== itt_) return; kok.replaceChildren(secim(), h.yok ? kurulum() : yap('p', h.message)); }
}
function kurulum(yeni) {   // veritabanı adımı bir kez yapılır
  let yazi = ''; const getir = async () => { const r = await fetch('kurulum-bildirim.txt?v=' + Date.now()); if (!r.ok) throw Error('Yazı okunamadı, tekrar dene.'); return r.text(); }; getir().then(t => yazi = t, () => {});
  const a = yap('a', 'Supabase’i aç', 'dugme'); a.href = 'https://supabase.com/dashboard/project/kublpqfyydhamuxlcwop/sql/new'; a.target = '_blank'; a.rel = 'noopener'; a.style.cssText = 'display:flex;align-items:center;justify-content:center;min-height:46px;border:1px solid var(--cizgi);border-radius:10px;color:var(--yazi);font-weight:600;text-decoration:none;margin-bottom:12px';
  const k = dg('Kurulum yazısını kopyala', async () => {
    if (!yazi) yazi = await getir(); let oldu = false;
    try { await navigator.clipboard.writeText(yazi); oldu = true; } catch { const x = yap('textarea'); x.value = yazi; x.readOnly = true; document.body.append(x); x.select(); oldu = document.execCommand('copy'); x.remove(); }
    mesaj(oldu ? '✓ Kopyalandı. Şimdi Supabase’i aç.' : 'Kopyalanamadı. Sayfayı yenileyip tekrar dene.', true);
  }, 'ana'); k.style.cssText = 'width:100%;margin-bottom:12px';
  const t = dg('Yaptım, kontrol et', yukle); t.style.width = '100%';
  return kart('kurulum', yeni ? 'Küçük bir güncelleme gerekiyor (bir kez)' : 'Önce kurulum gerekiyor (bir kez)', yeni && yap('p', 'Bot artık etkinliğin mesajını (kahramanlar, oranlar) ve kadrosunu da gruba yazabiliyor. Bunun için aynı kurulumu bir kez daha çalıştır. Kayıtlı ayarların silinmez, bu arada eski hatırlatmalar çalışmaya devam eder.'), yap('p', '1. Kurulum yazısını kopyala.'), k, yap('p', '2. Supabase’i aç, büyük boş kutuya yapıştır ve sağ alttaki yeşil Run düğmesine bas. Uyarı çıkarsa “Run this query” de.'), a, yap('p', '3. Altta “Bildirim kurulumu tamam” yazınca buraya dön.'), t);
}
let ittL = [];
function secim() { const l = yap('label', 'İttifak'), s = yap('select'); s.append(...ittL.map(x => new Option(x.etiket || x.id, x.id))); s.value = itt_; s.onchange = () => { itt_ = s.value; kirli = false; yukle(); }; l.append(s); return l; }
async function grupBul() {
  not = 'Grup aranıyor...'; ciz_(); const n = await cagir('bildirim_grup_ara', {p_itt: itt_});
  for (let i = 0; i < 15; i++) {
    await bekle(1200); const s = await cagir('bildirim_grup_sonuc', {p_istek: n}); if (s.durum === 'bekle') continue;
    if (s.durum === 'hata') { not = s.kod === 401 || s.kod === 404 ? 'Kod geçersiz. BotFather’daki en yeni kodu kopyalayıp tekrar gir.' : 'Telegram hatası: ' + s.hata; gruplar = null; return ciz_(); }
    gruplar = s.gruplar; not = gruplar.length ? '' : 'Grup bulunamadı. Gruba /start@ ve botunun adını yaz (örnek: /start@Ash3104_event_bot), sonra Grubu bul’a bas.';
    if (gruplar.length === 1 && gruplar[0].bagli === null) return grupSec(gruplar[0]); return ciz_();
  }
  not = 'Telegram cevap vermedi. Biraz sonra tekrar dene.'; ciz_();
}
async function grupSec(g) { d = await cagir('bildirim_kaydet', {p_itt: itt_, p_v: {sohbet: g.id, grup: g.ad}}); gruplar = null; not = ''; kirli = false; ciz_(); mesaj('✓ Grup bağlandı: ' + g.ad); }
const BOT = 'Ash3104_event_bot', etiketi = id => ittL.find(x => x.id === id)?.etiket || id;
function botEkle() { const a = yap('a', 'Botu gruba ekle'); a.href = `https://t.me/${BOT}?startgroup=true`; a.target = '_blank'; a.rel = 'noopener'; a.style.cssText = 'display:flex;align-items:center;justify-content:center;min-height:46px;border:1px solid var(--cizgi);border-radius:10px;color:var(--yazi);font-weight:600;text-decoration:none;margin-bottom:10px'; return a; }
/* Bütün ittifakların durumu tek bakışta */
const ozet = kart('ozet', 'Hangi ittifak?');
async function ozetCiz() {
  const l = await Promise.all(ittL.map(x => (x.id === itt_ && d ? Promise.resolve(d) : cagir('bildirim_oku', {p_itt: x.id})).catch(() => null)));
  ozet.replaceChildren(yap('h3', 'Hangi ittifak?'), ...ittL.map((x, i) => { const y = l[i], b = dg(`${y?.acik && y.grup ? '🟢' : y?.grup ? '🟡' : '⚪'} ${x.etiket || x.id} · ${y?.acik && y.grup ? 'açık' : y?.grup ? 'hazır, kapalı' : 'grup bağlı değil'}`, async () => { if (kirli && !confirm('Kaydetmeden geçilsin mi?')) return; itt_ = x.id; kirli = false; await yukle(); }); b.style.cssText = 'width:100%;margin-bottom:6px;text-align:start' + (x.id === itt_ ? ';border-color:var(--ates)' : ''); return b; }));
}
function kodKart(ilk) {
  const l = yap('label', 'BotFather’ın verdiği kod'), i = yap('input'); i.type = 'password'; i.autocomplete = 'off'; i.spellcheck = false; i.placeholder = 'Buraya yapıştır'; l.append(i);
  const b = dg('Kaydet ve grubu bul', async () => { const m = i.value.match(/\d{5,}:[A-Za-z0-9_-]{30,}/); if (!m) return mesaj('Kod eksik görünüyor. BotFather’daki kodun tamamını kopyala.', true); d = await cagir('bildirim_kaydet', {p_itt: itt_, p_v: {anahtar: m[0]}}); kirli = false; mesaj('✓ Kod kaydedildi.'); await grupBul(); }, 'ana'); b.style.width = '100%';
  if (ilk) return kart('kod', '1. Botun kodu', yap('p', 'Kod gizli saklanır. Kaydettikten sonra sen dahil kimse bu sayfada göremez.', 'ipucu'), l, b);
  const x = yap('details', null, 'satir'); x.append(yap('summary', 'Botun kodunu değiştir'), l, b); return x;
}
function ciz_() {
  const p = [ozet];
  if (!d.anahtarVar && d.ortakVar) { const b = dg('Aynı botu kullan', async () => { d = await cagir('bildirim_ortak', {p_itt: itt_}); not = ''; gruplar = null; ciz_(); mesaj('✓ Bot hazır. Şimdi grubu bağla.'); }, 'ana'); b.style.width = '100%'; p.push(kart('ortak', '1. Bot', yap('p', 'Kayıtlı botun burada da kullanılır. Kodu yeniden girmezsin, zaman ve dil ayarları da aynen gelir.'), b)); }
  else if (!d.anahtarVar) p.push('ortakVar' in d ? kodKart(true) : kurulum(true));
  if (d.anahtarVar && !('notlu' in d)) p.push(kurulum(true));
  if (d.anahtarVar && (!d.grup || gruplar || not)) p.push(kart('grup', d.grup ? 'Grup' : '2. Grup', !d.grup && !gruplar && yap('p', `Botu ${etiketi(itt_)} grubuna ekle: aşağıdaki düğmeye dokun, grubu seç, Ekle de. Sonra Grubu bul’a bas.`), !d.grup && botEkle(), not && yap('p', not), ...(gruplar || []).map(g => { const e = g.bagli && g.bagli !== itt_ ? etiketi(g.bagli) : '', b = dg((g.ad || g.id) + (e ? ` (şu an ${e} grubu)` : ''), () => { if (!e || confirm(`Bu grup ${e} için kullanılıyor. ${etiketi(itt_)} mesajları da aynı gruba gitsin mi?`)) return grupSec(g); }); b.style.cssText = 'width:100%;margin-bottom:8px'; return b; }), not !== 'Grup aranıyor...' && dg('Grubu bul', grupBul, 'ana')));
  if (d.anahtarVar && d.grup) {
    const aciklama = yap('p', (d.acik ? '🟢 Açık. ' : '⚪ Kapalı. ') + 'Grup: ' + d.grup); aciklama.id = 'bildirimDurum';
    p.push(kart('durum', 'Durum', aciklama, satir(dg(d.acik ? 'Bildirimleri kapat' : 'Bildirimleri aç', async () => { d = {...d, ...await cagir('bildirim_kaydet', {p_itt: itt_, p_v: {acik: !d.acik}})}; ciz_(); mesaj(d.acik ? '✓ Bildirimler açıldı.' : '✓ Bildirimler kapandı.'); }, d.acik ? '' : 'ana'), dg('Deneme mesajı gönder', dene))));
    const DK = [[0, 'Başladığında'], [5, '5 dakika önce'], [10, '10 dakika önce'], [15, '15 dakika önce'], [30, '30 dakika önce'], [60, '1 saat önce'], [120, '2 saat önce'], [1440, '1 gün önce']], dk = new Set(d.dakika);
    p.push(kart('zaman', 'Ne zaman haber versin?', ...DK.map(([n, a]) => tik(a, dk.has(n), v => { v ? dk.add(n) : dk.delete(n); d.dakika = [...dk]; }))));
    const hepsi = !d.secili, liste = [...new Set([...olaylar, ...(d.secili || [])])];
    p.push(kart('olay', 'Hangi etkinlikler?', tik('Hepsi (sonradan eklenenler de)', hepsi, v => { d.secili = v ? null : [...olaylar]; ciz_(); }), ...(hepsi ? [] : liste.map(a => tik(a, d.secili.includes(a), v => d.secili = v ? [...d.secili, a] : d.secili.filter(x => x !== a)))), !olaylar.length && yap('p', 'Takvimde etkinlik yok. Operasyon odasında plan yayınlanınca burada görünür.', 'ipucu')));
    if ('notlu' in d) {
      const on = yap('pre'); on.hidden = true; on.translate = false; on.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;margin:10px 0 0;padding:12px;border:1px solid var(--cizgi);border-radius:10px;background:var(--zemin)';
      p.push(kart('icerik', 'Mesajda ne olsun?', tik('Etkinliğin mesajı (kahramanlar, oranlar, notlar)', d.notlu, v => d.notlu = v), tik('Kadro: kim hangi binada', d.kadrolu, v => d.kadrolu = v), yap('p', 'Mesaj, Operasyon odası > etkinlik > “Herkese görünecek mesaj” kutusundan gelir; yazıp Yayınla’ya basman yeter. Gizli not gönderilmez. Kadro yalnız ilk hatırlatmada yazılır.', 'ipucu'),
        dg('Sıradaki mesajı göster', async () => { const m = await cagir('bildirim_ornek', {p_itt: itt_}); on.hidden = false; on.textContent = m ? new DOMParser().parseFromString(m.replace(/\n/g, '&#10;'), 'text/html').body.textContent : 'Takvimde yaklaşan etkinlik yok.'; }), on));
    }
    const dl = yap('label', 'Dil'), ds = yap('select'); ds.append(new Option('Türkçe', 'tr'), new Option('İngilizce', 'en'), new Option('İkisi birden', 'iki')); ds.value = d.dil; ds.onchange = () => d.dil = ds.value; dl.append(ds);
    const el = yap('label', 'Mesajın sonuna eklenecek not (istersen)'), et = yap('textarea'); et.maxLength = 300; et.value = d.ek; et.oninput = () => d.ek = et.value; el.append(et);
    const kay = dg('Ayarları kaydet', async () => { if (!d.dakika.length) return mesaj('En az bir zaman işaretle.', true); d = await cagir('bildirim_kaydet', {p_itt: itt_, p_v: {dakika: d.dakika, secili: d.secili, dil: d.dil, ek: d.ek, ...('notlu' in d && {notlu: d.notlu, kadrolu: d.kadrolu})}}); kirli = false; ciz_(); mesaj('✓ Kaydedildi.'); }, 'ana'); kay.style.width = '100%';
    p.push(kart('mesaj', 'Mesaj', dl, el), kay);
    p.push(kart('son', 'Son gönderilenler', ...(d.son.length ? d.son.map(x => yap('p', `${{gitti: '✅', hata: '⚠️'}[x.durum] || '⏳'} ${x.ad} · ${new Date(x.gonderim).toLocaleString('tr-TR', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})}${x.hata ? ' · ' + x.hata : ''}`)) : [yap('p', 'Henüz mesaj gitmedi.', 'ipucu')])));
  }
  if (d.anahtarVar) { const x = kodKart(false); if (d.grup) x.append(dg('Başka grup seç', grupBul)); x.append(dg('Bağlantıyı tamamen kaldır', async () => { if (!confirm(etiketi(itt_) + ' için bot ve grup bağlantısı silinsin mi? Bu ittifakın bildirimleri durur.')) return; await cagir('bildirim_sil', {p_itt: itt_}); await yukle(); mesaj('✓ Kaldırıldı.'); }, 'tehlike')); p.push(x); }
  kok.replaceChildren(...p); ozetCiz();
}
async function dene() {
  const n = await cagir('bildirim_dene', {p_itt: itt_}); mesaj('Gönderiliyor...', true);
  for (let i = 0; i < 12; i++) { await bekle(1200); const y = await cagir('bildirim_oku', {p_itt: itt_}), x = y.son.find(s => s.id === n); if (!x || x.durum === 'gitti' || x.durum === 'hata') { d.son = y.son; ciz_(); return mesaj(!x ? 'Grubun numarası değişmiş, yenisi alındı. Tekrar dene.' : x.durum === 'gitti' ? '✓ Gitti. Telegram grubuna bak.' : 'Gitmedi: ' + x.hata, !x || x.durum !== 'gitti'); } }
  mesaj('Cevap gecikti. Telegram grubuna bak.', true);
}
window.bildirimAc = async () => { ittL = await ittifakListesi(); if (!ittL.some(x => x.id === itt_)) itt_ = ittL[0]?.id || 'TUR'; await yukle(); };
})();
