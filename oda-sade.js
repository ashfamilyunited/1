/* Operasyon odası: sade görünüm. İçeriğe ve kayıtlara dokunmaz, yalnız yerleştirir. */
(() => {
const $$ = s => document.querySelector(s), e = (t, m, s) => { const x = document.createElement(t); if (m) x.textContent = m; if (s) x.className = s; return x; };
if (self !== top) document.body.classList.add('gomulu');
const katla = (baslik, ...l) => { const d = e('details', null, 'kart sadeek'); d.append(e('summary', baslik), ...l); return d; };
/* Kurallar sayfası: yedekler tek katlanır kutuda */
const k = $$('#kuralBolum'); k.append(katla('Yedek kayıtlar', ...[...k.children].slice(1)));
/* Etkinlikler sayfası: seyrek kullanılanlar kendi başlığının altında */
const g = $$('#etkKartlar'); g.after(e('h3', 'Kayıtlar ve takip', 'baslikk'));
/* Etkinlik ekranı: sıra numaraları, bina seçimi ve yardımcı katlanır */
const kd = $$('#kadroBaslik'), ilk = kd.closest('.kart'), z = $$('#zamanKart'), bs = $$('#binaSec'); ilk.classList.add('ilkadim');
[kd, $$('#secBaslik'), z.querySelector('h3')].forEach((h, i) => { const n = e('span', i + 1 + '', 'adim'); n.translate = false; h.before(n); });
const bk = e('details', null, 'sadeek'); bs.before(bk); bk.append(e('summary', 'Bina aç ya da kapat'), bs);
const y = [...document.querySelectorAll('#etkinlik .yan>.kart')].find(x => x.querySelector('h3')?.textContent.includes('Yardımcı'));
if (y) { const d = katla('🤖 Yardımcı', ...[...y.children].slice(1)); y.remove(); $$('#etkinlik .yan').append(d); }
})();
