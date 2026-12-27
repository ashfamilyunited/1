/* Operasyon odası ekleri: otomatik yedek, geri yükleme, kural taslağı, bakanlık sırası, Ayı Avı hasar kaydı */
(() => {
const e = (t, m, s) => { const x = document.createElement(t); if (m != null) x.textContent = m; if (s) x.className = s; return x; };
const dg = (m, f, s) => { const b = e('button', m, s); b.type = 'button'; b.onclick = f; return b; };
const adres = id => `/rest/v1/operasyon?select=icerik&ittifak=eq.${encodeURIComponent(itt)}&id=eq.${id}`;
async function al(yol) { const r = await rest(yol); if (r.status === 401) { oturumBitti(); throw Error('Oturum süresi doldu.'); } if (!r.ok) throw Error('Okunamadı (' + r.status + ').'); return (await r.json())[0]?.icerik ?? null; }
async function koy(tablo, id, icerik, sahip = itt) { const r = await rest(`/rest/v1/${tablo}?on_conflict=ittifak,id`, {method: 'POST', headers: {Prefer: 'resolution=merge-duplicates'}, body: JSON.stringify({ittifak: sahip, id, icerik})}); if (!r.ok) throw Error('Kaydedilemedi (' + r.status + ').'); }
/* ---------- her gün ilk girişte otomatik yedek; son 7 gün saklanır ---------- */
window.gunlukYedek = async () => {
  const bugun = new Date().toISOString().slice(0, 10), k = 'op_yedek_' + itt, sahip = itt;
  try { if (localStorage.getItem(k) === bugun) return; } catch {}
  if (!oyuncular.length) return;
  const icerik = kopya({tarih: bugun, oyuncular, planlar}), id = 'yedek-' + new Date().getUTCDay();
  try { const v = await al(adres(id)); if (v?.tarih !== bugun) await koy('operasyon', id, icerik, sahip); localStorage.setItem(k, bugun); } catch (h) { console.warn(h); }
};
const yedekKart = e('div', null, 'kart'); yedekKart.append(e('h3', 'Otomatik yedekler'), e('p', 'Her gün ilk girişte oyuncular ve planlar saklanır. Son 7 günden birine dönebilirsin.', 'ipucu')); const yl = e('div'); yedekKart.append(yl); $('kuralBolum').append(yedekKart);
async function yedekler() {
  const sahip = itt; yl.replaceChildren(e('p', 'Yükleniyor...'));
  try {
    const r = await rest(`/rest/v1/operasyon?select=id,icerik&ittifak=eq.${encodeURIComponent(sahip)}&id=like.yedek-*`); if (!r.ok) throw Error('Yedekler okunamadı.');
    const l = (await r.json()).map(x => x.icerik).filter(x => x?.tarih).sort((a, b) => b.tarih.localeCompare(a.tarih)); if (sahip !== itt) return;
    yl.replaceChildren(...(l.length ? l.map(y => { const d = e('div', null, 'yedeksatir'); d.append(e('b', y.tarih), e('span', `${y.oyuncular.length} kayıtlı oyuncu`), dg('Geri yükle', () => geri(y), 'ikinci')); return d; }) : [e('p', 'Henüz yedek yok. İlk yedek yarınki girişten önce hazır olur.', 'ipucu')]));
  } catch (h) { yl.replaceChildren(e('p', h.message)); }
}
async function geri(y) {
  if (!confirm(`${y.tarih} yedeğine dönülsün mü? Şimdiki oyuncu listesi ve planlar değişir.`)) return;
  try { await koy('operasyon', 'yedek-once', kopya({tarih: 'Geri yüklemeden önce', oyuncular, planlar})); } catch (h) { return mesaj(h.message); }
  oyuncular = kopya(y.oyuncular); const eski = Object.keys(planlar); planlar = kopya(y.planlar);
  degisti('oyuncular'); for (const id of new Set([...eski, ...Object.keys(planlar)])) if (planlar[id]) degisti('plan-' + id);
  for (const k of bekleyen.keys()) tabanlar.delete(k); await zorla(); mesaj('✓ Geri yüklendi. Sitedeki planı değiştirmek için yeniden Yayınla.'); yedekler();
}
async function zorla() { for (const [k, x] of [...bekleyen]) if (x.itt === itt) { const ic = x.id === 'oyuncular' ? {liste: oyuncular} : planlar[x.id.slice(5)]; await koy('operasyon', x.id, ic); tabanlar.set(k, kopya(ic)); bekleyen.delete(k); } $('kayitDurum').textContent = '✓ Kaydedildi'; }
/* ---------- kural taslağı ---------- */
const TASLAK = ['Ayı Avı, Dökümhane ve Kanyon saatlerini siteden takip et.', 'Etkinliğe gelemeyeceksen sitedeki planda "Gelemiyorum" de.', 'Planda verilen görev yerine git; yer değiştireceksen önce R4’e sor.', 'Her gün ittifak yardımı yap ve bağış ver.', 'İttifak arkadaşına ve dost ittifaklara saldırma.', 'SvS günü oyunda olmayacaksan kalkan aç.', 'Uzun süre giremeyeceksen R4’e haber ver.', 'Sohbette saygılı ol.'];
$('kuralKaydet').before(dg('Örnek taslak ekle', () => { const k = $('kuralMetin'); if (k.value.trim() && !confirm('Taslak, yazdıklarının altına eklensin mi?')) return; k.value = [k.value.trim(), ...TASLAK].filter(Boolean).join('\n'); mesaj('Taslak eklendi. Düzenleyip Kaydet deyince yayınlanır.'); }, 'ikinci'));
/* ---------- bakanlık sırası ---------- */
const GOREV = [['yardimci', 'Başkan Yardımcısı'], ['egitim', 'Eğitim Bakanı'], ['saglik', 'Sağlık Bakanı'], ['strateji', 'Strateji Bakanı'], ['savunma', 'Savunma Bakanı'], ['icisleri', 'İçişleri Bakanı']];
const bk = e('details', null, 'kart'), bi = e('div'); bk.append(e('summary', '🏛 SvS bakanlık sırası'), bi); $('takip').before(bk);
let bv = null, bt = null, bsahip = '';
async function bakanlikAc() {
  bsahip = itt; bi.replaceChildren(e('p', 'Yükleniyor...'));
  try { const v = await al(`/rest/v1/yayinlar?select=icerik&ittifak=eq.${encodeURIComponent(itt)}&id=eq.bakanlik`); if (bsahip !== itt) return; bv = v || {sira: {}, dilim: 30}; bv.sira ||= {}; bt = kopya(bv); } catch (h) { return bi.replaceChildren(e('p', h.message)); }
  const gun = e('input'), gorev = e('select'), dilim = e('select'), izgara = e('div', null, 'bakanizgara'), ust = e('div', null, 'bakanust');
  gun.type = 'date'; gun.value = Object.keys(bv.sira).map(k => k.split('|')[0]).filter(g => g >= new Date().toISOString().slice(0, 10)).sort()[0] || new Date().toISOString().slice(0, 10);
  gorev.append(...GOREV.map(([v, m]) => new Option(m, v))); dilim.append(new Option('30 dakika', 30), new Option('60 dakika', 60)); dilim.value = bv.dilim || 30;
  for (const [ad, x] of [['Gün (UTC)', gun], ['Görev', gorev], ['Bir kişi ne kadar kalır?', dilim]]) { const l = e('label', ad, 'alan'); l.append(x); ust.append(l); x.onchange = ciz; }
  const dl = document.getElementById('oyuncuAdlari') || document.body.appendChild(Object.assign(e('datalist'), {id: 'oyuncuAdlari'})); dl.replaceChildren(...oyuncular.map(o => new Option(o.ad)));
  function ciz() {
    bv.dilim = +dilim.value; izgara.replaceChildren();
    for (let d = 0; d < 1440; d += bv.dilim) { const s = `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`, k = `${gun.value}|${s}|${gorev.value}`, l = e('label'), i = e('input'); i.maxLength = 30; i.setAttribute('list', 'oyuncuAdlari'); i.value = bv.sira[k] || ''; i.setAttribute('aria-label', s); i.oninput = () => { if (i.value.trim()) bv.sira[k] = i.value.trim(); else delete bv.sira[k]; }; l.append(e('b', s), i); izgara.append(l); }
  }
  ciz(); const alt = e('div', null, 'dugmeler');
  alt.append(dg('Kaydet ve yayınla', async () => { try { const s = await al(`/rest/v1/yayinlar?select=icerik&ittifak=eq.${encodeURIComponent(bsahip)}&id=eq.bakanlik`), sinir = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10); if (s) bv = birlestir(bt, bv, s); bv.sira = Object.fromEntries(Object.entries(bv.sira).filter(([k]) => k >= sinir)); await koy('yayinlar', 'bakanlik', bv, bsahip); bt = kopya(bv); ciz(); gunlukEkle(`${bsahip}: bakanlık sırası yayınlandı`); mesaj('✓ Yayınlandı. Üyeler "Başkan ve bakanlar" sayfasında görür.'); } catch (h) { mesaj(h.message); } }, 'ana'),
    dg('Oyuna at: listeyi kopyala', async () => { const l = Object.entries(bv.sira).filter(([k]) => k.startsWith(gun.value) && k.endsWith('|' + gorev.value)).sort().map(([k, ad]) => `${k.split('|')[1]} ${ad}`); try { await navigator.clipboard.writeText(`${gorev.selectedOptions[0].text} ${gun.value} (UTC)\n${l.join('\n')}`); mesaj('✓ Kopyalandı'); } catch { mesaj('Kopyalanamadı.'); } }, 'ikinci'));
  bi.replaceChildren(e('p', 'Adları yaz. Boş bıraktığın saat listede görünmez.', 'ipucu'), ust, izgara, alt);
}
bk.ontoggle = () => { if (bk.open) bakanlikAc(); };
/* ---------- Ayı Avı hasar kaydı ---------- */
const ak = e('details', null, 'kart'), ai = e('div'); ak.append(e('summary', '🐻 Ayı Avı hasar kaydı'), ai); $('takip').before(ak);
const oku = m => { const t = m.match(/^\s*(?:\d+[.)]\s*)?(.*?)[\s:\-–]+([\d.,]+\s*[KMB]?)\s*$/i); return t && t[1].trim() && gucSayisi(t[2].replace(/\s/g, '')) > 0 ? {ad: t[1].trim(), hasar: gucSayisi(t[2].replace(/\s/g, ''))} : null; };
const kisa = n => n >= 1e9 ? (n / 1e9).toFixed(2) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : String(n);
function grafik(l) {
  const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), W = 600, H = 160, en = Math.max(...l.map(x => x.t)), x = i => l.length < 2 ? W / 2 : 14 + i * (W - 28) / (l.length - 1), y = v => H - 24 - (v / en) * (H - 54);
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'Toplam hasarın değişimi'); s.classList.add('ayigrafik');
  const ek = (t, o, m) => { const q = document.createElementNS(N, t); for (const k in o) q.setAttribute(k, o[k]); if (m) q.textContent = m; s.append(q); };
  ek('line', {x1: 0, x2: W, y1: H - 24, y2: H - 24, class: 'eksen'}); ek('polyline', {points: l.map((v, i) => `${x(i)},${y(v.t)}`).join(' '), class: 'cizgi'});
  l.forEach((v, i) => { ek('circle', {cx: x(i), cy: y(v.t), r: 4}); if (l.length < 9 || i === 0 || i === l.length - 1) { const uc = i === 0 ? 'start' : i === l.length - 1 ? 'end' : 'middle'; ek('text', {x: x(i), y: y(v.t) - 10, 'text-anchor': uc, class: 'deger'}, kisa(v.t)); ek('text', {x: x(i), y: H - 6, 'text-anchor': uc}, v.tarih.slice(5)); } }); return s;
}
async function ayiAc() {
  const sahip = itt; let v; ai.replaceChildren(e('p', 'Yükleniyor...')); try { v = await al(adres('ayikayit')) || {kayitlar: []}; } catch (h) { return ai.replaceChildren(e('p', h.message)); } if (sahip !== itt) return;
  const l = [...v.kayitlar].sort((a, b) => (a.tarih + a.tuzak).localeCompare(b.tarih + b.tuzak)), tarih = e('input'), tuzak = e('select'), ta = e('textarea'); tarih.type = 'date'; tarih.value = new Date().toISOString().slice(0, 10); tuzak.append(new Option('1. Tuzak', 1), new Option('2. Tuzak', 2)); ta.placeholder = 'Her satıra bir oyuncu ve hasarı: Ahmet 245M'; ta.rows = 6;
  const ust = e('div', null, 'bakanust'); for (const [ad, x] of [['Gün (UTC)', tarih], ['Tuzak', tuzak], ['Hasar listesi', ta]]) { const k = e('label', ad, 'alan'); k.append(x); ust.append(k); }
  const yaz = async liste => { const s = await al(adres('ayikayit')); await koy('operasyon', 'ayikayit', {kayitlar: liste(s?.kayitlar || []).sort((a, b) => a.id.localeCompare(b.id)).slice(-90)}, sahip); ayiAc(); };
  const kaydet = dg('Kaydet', async () => { const o = ta.value.split('\n').map(oku).filter(Boolean); if (!o.length || !tarih.value) return mesaj('Her satıra ad ve hasar yaz, mesela Ahmet 245M.'); const k = {id: `${tarih.value}-${tuzak.value}`, tarih: tarih.value, tuzak: +tuzak.value, oyuncular: o}; if (l.some(x => x.id === k.id) && !confirm('Bu av zaten kayıtlı. Yenisi yerine geçsin mi?')) return; try { await yaz(e_ => [...e_.filter(x => x.id !== k.id), k]); mesaj(`✓ ${o.length} oyuncu kaydedildi.`); } catch (h) { mesaj(h.message); } }, 'ana');
  const p = [ust, kaydet]; const top = k => k.oyuncular.reduce((a, b) => a + b.hasar, 0);
  if (l.length) {
    p.push(e('h4', 'Toplam hasar'), grafik(l.slice(-20).map(k => ({tarih: k.tarih, t: top(k)}))));
    const m = new Map(); for (const k of l) for (const o of k.oyuncular) { const a = adOzu(o.ad), x = m.get(a) || {ad: o.ad, h: []}; x.h.push(o.hasar); m.set(a, x); }
    const t = e('table', null, 'ayitablo'), b = e('tr'); b.append(...['Oyuncu', 'Son hasar', 'Değişim', 'Av'].map(x => e('th', x))); t.append(b);
    for (const x of [...m.values()].sort((a, b) => b.h.at(-1) - a.h.at(-1))) { const r = e('tr'), a = e('td', x.ad), f = x.h.length > 1 ? x.h.at(-1) - x.h.at(-2) : 0; a.translate = false; r.append(a, e('td', kisa(x.h.at(-1))), e('td', x.h.length > 1 ? (f >= 0 ? '▲ ' : '▼ ') + kisa(Math.abs(f)) : '—', f > 0 ? 'arti' : f < 0 ? 'eksi' : ''), e('td', x.h.length)); t.append(r); }
    p.push(t, e('h4', 'Kayıtlar'), ...[...l].reverse().slice(0, 10).map(k => { const d = e('div', null, 'yedeksatir'); d.append(e('b', k.tarih), e('span', `${k.tuzak}. Tuzak`), e('span', kisa(top(k))), dg('Sil', async () => { if (!confirm(`${k.tarih} silinsin mi?`)) return; try { await yaz(s => s.filter(x => x.id !== k.id)); } catch (h) { mesaj(h.message); } }, 'ikinci')); return d; }));
  }
  ai.replaceChildren(...p);
}
ak.ontoggle = () => { if (ak.open) ayiAc(); };
document.querySelector('#bolumler [data-b=kural]').addEventListener('click', () => setTimeout(yedekler, 0));
$('itt').addEventListener('change', () => { bk.open = ak.open = false; });
})();
