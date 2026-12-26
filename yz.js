/* Yapay zeka bağlantısı. Sayfalar yalnız yzSor / yzJson kullanır; anahtar Supabase'de gizli durur, burada yoktur. */
(() => {
const YZ_URL = 'https://kublpqfyydhamuxlcwop.supabase.co/functions/v1/yapayzeka';
const hata = (m, kod) => Object.assign(Error(m), {kod});
/* resmi küçültür: hem hızlı gider hem sınırı aşmaz */
async function kucult(f, en = 1600) {
  const bm = await createImageBitmap(f).catch(() => { throw hata('Bu dosya resim olarak açılamadı.', 'resim'); });
  const o = Math.min(1, en / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bm.width * o)); c.height = Math.max(1, Math.round(bm.height * o)); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
  return new Promise((t, r) => c.toBlob(b => b ? t(b) : r(hata('Resim hazırlanamadı.', 'resim')), 'image/jpeg', .88));
}
const base64 = b => new Promise((t, r) => { const o = new FileReader(); o.onload = () => t(o.result.split(',')[1]); o.onerror = () => r(hata('Resim okunamadı.', 'resim')); o.readAsDataURL(b); });
window.yzSor = async ({sistem = '', metin, resimler = [], token, apikey}) => {
  const kucuk = await Promise.all(resimler.map(f => kucult(f)));
  let dis; try { dis = window.yzDis || parent.yzDis; } catch (e) { /* başka site */ }   // örnek sitede başka bağlantı kullanılır
  if (dis) return dis({sistem, metin, resimler: kucuk});
  const govde = JSON.stringify({sistem, metin, resimler: await Promise.all(kucuk.map(async b => ({tur: b.type, veri: await base64(b)})))});
  let r; try { r = await fetch(YZ_URL, {method: 'POST', headers: {'Content-Type': 'application/json', apikey, Authorization: 'Bearer ' + token}, body: govde}); }
  catch (e) { throw hata('Yapay zekaya ulaşılamadı. Henüz kurulmamış ya da internet yok.', 'yok'); }
  const v = await r.json().catch(() => ({}));
  if (r.status === 404) throw hata('Yapay zeka henüz kurulmamış.', 'yok');
  if (r.status === 401) throw hata('Süre doldu. Çıkıp tekrar girin.', 'giris');
  if (!r.ok) throw hata(v.hata || `Yapay zeka cevap vermedi (${r.status}).`, r.status === 503 ? 'yok' : 'hata');
  return v.metin || '';
};
/* Cevabın içindeki JSON'u alır; etrafında yazı ya da ``` olsa da çalışır */
window.yzJson = async o => {
  const m = await window.yzSor(o), a = m.search(/[{[]/), z = Math.max(m.lastIndexOf('}'), m.lastIndexOf(']'));
  try { return JSON.parse(m.slice(a, z + 1)); } catch (e) { throw hata('Yapay zekanın cevabı anlaşılamadı. Tekrar deneyin.', 'hata'); }
};
/* Sesle yazma: destek yoksa null döner, düğme hiç görünmez */
window.yzSes = (yazildi, durum) => {
  const S = window.SpeechRecognition || window.webkitSpeechRecognition; if (!S) return null;
  let s = null;
  return () => {
    if (s) return s.stop();
    s = new S(); s.lang = document.documentElement.lang || 'tr-TR'; if (s.lang === 'tr') s.lang = 'tr-TR'; s.interimResults = true;
    s.onresult = e => yazildi([...e.results].map(r => r[0].transcript).join(' '));
    s.onerror = e => durum(false, e.error === 'not-allowed' ? 'Mikrofon izni yok. Yazarak devam edebilirsin.' : e.error === 'no-speech' ? 'Ses duyulmadı.' : e.error === 'aborted' ? '' : 'Ses alınamadı. Yazarak devam edebilirsin.');
    s.onend = () => { s = null; durum(false); }; 
    try { s.start(); durum(true); } catch (e) { s = null; durum(false, 'Ses alınamadı.'); }
  };
};
})();
