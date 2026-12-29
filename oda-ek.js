/* Operasyon odası: R4/R5 karşılaması, üyeler ve rütbeler, "Eyalete katıl" kartları */
(() => {
const U = UYE, $$ = id => document.getElementById(id), kurucuMu = () => oturum?.rol === 'kurucu', etiketi = id => ittListe.find(x => x.id === id)?.etiket || id, ham = x => { x.translate = false; return x; };
const dg = (m, f, s = 'ikinci') => { const b = yeni('button', m, s); b.type = 'button'; b.onclick = f; return b; };
const kutu = (s, ...l) => { const d = yeni('div', null, s); d.append(...l.filter(Boolean)); return d; };
const sorgu = async (y, o) => { const r = await rest('/rest/v1/' + y, o); if (r.status === 401) { oturumBitti(); throw Error('Oturum süresi doldu.'); } if (!r.ok) { const h = Error(r.status === 404 ? 'Üye listesi kurulumu henüz yapılmadı.' : 'İşlem yapılamadı (' + r.status + ').'); h.kod = r.status; throw h; } return r.status === 204 ? null : r.text().then(t => t ? JSON.parse(t) : null); };
const kayit = async (tablo, sahip, id) => (await sorgu(`${tablo}?select=icerik&ittifak=eq.${encodeURIComponent(sahip)}&id=eq.${id}`))[0]?.icerik ?? null;
const koy = (tablo, sahip, id, icerik) => sorgu(`${tablo}?on_conflict=ittifak,id`, {method: 'POST', headers: {Prefer: 'resolution=merge-duplicates'}, body: JSON.stringify({ittifak: sahip, id, icerik})});
const dene = f => async (...a) => { try { return await f(...a); } catch (h) { mesaj(h.message); } };
const kim = () => oturum.ad || (kurucuMu() ? 'Kurucu' : 'R4');

/* ================= üyeler ================= */
let uyeler = [], uyeSahip = '', kurulu = true, sonSilinen = null;
const bekler = () => uyeler.filter(x => x.durum === 'bekliyor'), onayli = () => uyeler.filter(x => x.durum === 'onayli');
async function uyeOku(sahip = itt) {
  try { const l = await sorgu(`uyeler?select=*&ittifak=eq.${encodeURIComponent(sahip)}&order=id.asc&limit=1000`); if (sahip !== itt) return false; uyeler = l.map(x => ({...x, rutbe: U.rutbe(x.rutbe)})); uyeSahip = sahip; kurulu = true; }
  catch (h) { if (h.kod !== 404) throw h; kurulu = false; uyeler = []; uyeSahip = sahip; }
  rozet(); return true;
}
function rozet() { const b = document.querySelector('[data-b=uye]'), n = bekler().length; $$('uyeRozet').textContent = n || ''; b.classList.toggle('yeni', n > 0); }
/* Onaylanan isim etkinliklerdeki "Tüm oyuncular" listesine de girer */
function listeyeAl(l) {
  for (const {ad, eski} of l) {
    const o = eski && oyuncular.find(x => adOzu(x.ad) === adOzu(eski)); if (o && !oyuncular.some(x => x !== o && adOzu(x.ad) === adOzu(ad))) { const e = o.ad; o.ad = ad; takmaEkle(o, e); continue; }
    const x = {ad, guc: ''}, s = eslestir([x])[0]; if (s.o && karari(x, s) === 'ayni') takmaEkle(s.o, ad); else oyuncular.push(yeniOyuncu(ad, ''));
  }
  oyuncuDegisti();
}
/* Onaylarken rütbe seçilir: hazır gelen R1, isim değiştirende eski rütbesi */
const secimler = new Map(), secimi = x => secimler.get(x.id) || uyeler.find(y => y.durum === 'onayli' && x.eski_ad && y.ad === x.eski_ad)?.rutbe || 'R1';
async function onayla(l) {
  if (l.some(x => secimi(x) === 'R5') && !confirm(`${l.filter(x => secimi(x) === 'R5').map(x => x.ad).join(', ')} R5 olarak eklensin mi? Emin misin?`)) return uyeCiz();
  const sahip = itt, tamam = []; let hata;
  for (const x of l) try { tamam.push(await sorgu('rpc/uye_onayla', {method: 'POST', body: JSON.stringify({p_id: x.id, p_kim: kim(), p_rutbe: secimi(x)})})); } catch (h) { hata = h; break; }
  if (sahip !== itt) return;
  if (tamam.length) { tamam.forEach(x => acikR.add(x.rutbe)); listeyeAl(tamam.map(x => ({ad: x.ad, eski: x.eski_ad}))); gunlukEkle(`${etiketi(sahip)}: ${tamam.map(x => x.eski_ad ? `${x.eski_ad} → ${x.ad}` : `${x.ad} (${x.rutbe})`).slice(0, 8).join(', ')}${tamam.length > 8 ? ` ve ${tamam.length - 8} kişi` : ''} üye listesine alındı`); }
  await uyeOku(); uyeCiz(); selam(bekler().length ? 'yenile' : 'bitti'); mesaj(hata ? hata.message : `✓ ${tamam.length} üye onaylandı.`);
}
const degistir = (x, v) => sorgu(`uyeler?id=eq.${x.id}`, {method: 'PATCH', headers: {Prefer: 'return=minimal'}, body: JSON.stringify(v)});
let geriAlinan = null;
async function rutbeVer(x, r) {
  const eski = x.rutbe; if (r === eski) return;
  if ((eski === 'R5' || r === 'R5') && !confirm(eski === 'R5' ? `${x.ad} şu an R5. Rütbesi ${r} olsun mu? Emin misin?` : `${x.ad} R5 olsun mu? Emin misin?`)) return uyeCiz();
  await degistir(x, {rutbe: r}); acikR.add(r); gunlukEkle(`${etiketi(itt)}: ${x.ad} ${eski} → ${r}`);
  geriAlinan = {yazi: `${x.ad}: ${eski} → ${r}`, sahip: itt, f: async () => { await degistir(x, {rutbe: eski}); gunlukEkle(`${etiketi(itt)}: ${x.ad} yeniden ${eski}`); }}; await uyeOku(); uyeCiz();
}
async function sil(x) {
  if (!confirm(`${x.ad} üye listesinden çıkarılsın mı?`)) return;
  await sorgu(`uyeler?id=eq.${x.id}`, {method: 'DELETE'}); gunlukEkle(`${etiketi(itt)}: ${x.ad} üye listesinden çıkarıldı`);
  geriAlinan = {yazi: `${x.ad} çıkarıldı`, sahip: itt, f: () => ekleSunucu([{ad: x.ad, rutbe: x.rutbe}])}; await uyeOku(); uyeCiz();
}
const ekleSunucu = l => sorgu('uyeler', {method: 'POST', headers: {Prefer: 'return=minimal'}, body: JSON.stringify(l.map(x => ({ittifak: itt, ad: x.ad, rutbe: x.rutbe, durum: 'onayli', onaylayan: null, onay_zamani: new Date().toISOString()})))});
async function elleEkle(ad, rutbe) {
  ad = ad.trim().replace(/\s+/g, ' '); if (ad.length < 2) return mesaj('Oyuncunun adını yaz.');
  const v = uyeler.find(x => U.ozu(x.ad) === U.ozu(ad));
  if (v?.durum === 'onayli') return v.rutbe === rutbe ? mesaj('Bu isim zaten listede.') : rutbeVer(v, rutbe);
  if (v) { await sorgu('rpc/uye_onayla', {method: 'POST', body: JSON.stringify({p_id: v.id, p_kim: kim()})}); if (v.rutbe !== rutbe) await degistir(v, {rutbe}); }
  else await ekleSunucu([{ad, rutbe}]);
  acikR.add(rutbe); listeyeAl([{ad}]); gunlukEkle(`${etiketi(itt)}: ${ad} (${rutbe}) üye listesine eklendi`); await uyeOku(); uyeCiz(); mesaj('✓ Eklendi.'); return true;
}
async function kayitlilardan() {
  const var_ = new Set(uyeler.map(x => U.ozu(x.ad))), l = []; for (const o of oyuncular) { const a = o.ad.trim().slice(0, 30); if (a.length > 1 && !var_.has(U.ozu(a))) { var_.add(U.ozu(a)); l.push({ad: a, rutbe: 'R1'}); } }
  if (!l.length) return mesaj('Kayıtlı oyuncuların hepsi zaten üye listesinde.');
  if (!confirm(`${l.length} kayıtlı oyuncu üye listesine eklensin mi? İsimleri sitede herkes görür.`)) return;
  await ekleSunucu(l); gunlukEkle(`${etiketi(itt)}: ${l.length} kayıtlı oyuncu üye listesine eklendi`); await uyeOku(); uyeCiz(); mesaj(`✓ ${l.length} üye eklendi.`);
}
/* Birkaç kişiye birden rütbe */
const isaretli = new Set(), acikR = new Set(['R5', 'R4']); let toplu = false, suzgec = '';
async function topluVer(r) {
  const l = onayli().filter(x => isaretli.has(x.id) && x.rutbe !== r); if (!isaretli.size) return mesaj('Önce en az bir kişi işaretle.'); if (!l.length) return mesaj('Seçilenler zaten ' + r + '.');
  if ((r === 'R5' || l.some(x => x.rutbe === 'R5')) && !confirm(`${l.length} kişinin rütbesi ${r} olsun mu? İçinde R5 var, emin misin?`)) return;
  const eski = l.map(x => [x, x.rutbe]), sahip = itt; await sorgu(`uyeler?id=in.(${l.map(x => x.id).join(',')})`, {method: 'PATCH', headers: {Prefer: 'return=minimal'}, body: JSON.stringify({rutbe: r})});
  gunlukEkle(`${etiketi(sahip)}: ${l.slice(0, 8).map(x => x.ad).join(', ')}${l.length > 8 ? ` ve ${l.length - 8} kişi` : ''} → ${r}`);
  geriAlinan = {yazi: `${l.length} kişi → ${r}`, sahip, f: async () => { for (const e of new Set(eski.map(x => x[1]))) await sorgu(`uyeler?id=in.(${eski.filter(x => x[1] === e).map(x => x[0].id).join(',')})`, {method: 'PATCH', headers: {Prefer: 'return=minimal'}, body: JSON.stringify({rutbe: e})}); gunlukEkle(`${etiketi(sahip)}: toplu rütbe geri alındı`); }};
  isaretli.clear(); await uyeOku(); uyeCiz(); mesaj(`✓ ${l.length} kişi ${r} oldu.`);
}
let uyeAra = '';
function uyeCiz() {
  const k = $$('uyeBolum'); if (uyeSahip !== itt) return;
  if (!kurulu) return k.replaceChildren(kutu('kart', yeni('h3', 'Üyeler'), yeni('p', 'Üye listesi kurulumu henüz yapılmadı. Kurucu, Supabase adımını bir kez tamamlayınca burası açılır.')));
  const b = bekler(), o = onayli(), red = uyeler.filter(x => x.durum === 'red'), par = [];
  if (geriAlinan?.sahip === itt) { const g = geriAlinan; par.push(kutu('uyegeri', ham(yeni('b', g.yazi)), dg('Geri al', dene(async () => { geriAlinan = null; await g.f(); await uyeOku(); uyeCiz(); mesaj('✓ Geri alındı.'); })))); }
  const bas = kutu('kbas', yeni('h3', 'Yeni katılanlar'), b.length > 1 && dg(`Hepsini onayla (${b.length})`, dene(async e => { e.target.disabled = true; await onayla(b); }), 'ana'));
  par.push(kutu('kart', bas, ...(b.length ? b.map(x => { const y = yeni('span', null, 'uad'); y.append(ham(yeni('b', x.ad)), yeni('small', x.eski_ad ? 'İsim değişikliği, eski adı:' : gecen(x.zaman))); if (x.eski_ad) y.append(ham(yeni('small', x.eski_ad))); const sec = rutbeSec(secimi(x)); sec.setAttribute('aria-label', x.ad + ' rütbesi'); sec.onchange = () => secimler.set(x.id, sec.value); return kutu('uyesatir yeniuye', y, sec, dg('Onayla', dene(async e => { e.target.disabled = true; await onayla([x]); }), 'ana'), dg('Reddet', dene(async () => { await degistir(x, {durum: 'red'}); await uyeOku(); uyeCiz(); selam('yenile'); }), 'tehlike')); }) : [yeni('p', 'Onay bekleyen yok.', 'ipucu')])));
  const f = yeni('form', null, 'uyeekle'), ad = yeni('input'), r = rutbeSec('R4'); ad.maxLength = 30; ad.placeholder = 'Oyuncunun adı'; ad.setAttribute('aria-label', 'Oyuncunun adı'); f.append(ad, r, yeni('button', 'Ekle', 'ana')); f.onsubmit = dene(async e => { e.preventDefault(); if (await elleEkle(ad.value, r.value)) { const y = $$('uyeBolum').querySelector('.uyeekle input'); y?.focus(); } });
  const ara = yeni('input'), liste = yeni('div'); ara.type = 'search'; ara.placeholder = 'Üye ara'; ara.setAttribute('aria-label', 'Üye ara'); ara.value = uyeAra; ara.className = 'uyeara'; ara.hidden = o.length < 9;
  const suz = kutu('uyesuz', ...['', ...U.RUTBE].map(r => { const b = dg(r || 'Hepsi', () => { suzgec = r; uyeCiz(); }, (suzgec === r ? 'secili ' : '') + r.toLowerCase()); b.setAttribute('aria-pressed', suzgec === r); b.append(ham(yeni('em', r ? o.filter(x => x.rutbe === r).length : o.length))); return b; }));
  const ts = rutbeSec('R3'), ty = yeni('b'), tyaz = () => ty.textContent = isaretli.size + ' kişi seçili', tk = toplu && kutu('uyetoplu', ty, ts, dg('Rütbeyi ver', dene(() => topluVer(ts.value)), 'ana'), dg('Görünenleri seç', () => { liste.querySelectorAll('input[type=checkbox]').forEach(c => isaretli.add(+c.dataset.id)); ciz(); tyaz(); })); tyaz();
  const ciz = () => liste.replaceChildren(...U.RUTBE.filter(rt => !suzgec || suzgec === rt).flatMap(rt => { const l = o.filter(x => x.rutbe === rt && U.ozu(x.ad).includes(U.ozu(uyeAra))).sort((x, y) => x.ad.localeCompare(y.ad, 'tr')); if (!l.length && !suzgec && (rt < 'R4' || uyeAra)) return []; const h = yeni('summary'); h.append(yeni('span', U.SIMGE[rt] + ' '), yeni('span', rt), ham(yeni('em', l.length))); const kat = yeni('details', null, 'uyekat ' + rt.toLowerCase()), ic = yeni('div'); kat.open = !!uyeAra || !!suzgec || toplu || acikR.has(rt); h.onclick = () => kat.open ? acikR.delete(rt) : acikR.add(rt); kat.append(h, ic); ic.append(...(l.length ? l.map(x => { const s = rutbeSec(x.rutbe); s.setAttribute('aria-label', x.ad + ' rütbesi'); s.onchange = dene(() => rutbeVer(x, s.value)); const c = dg('✕', dene(() => sil(x)), 'tehlike'); c.setAttribute('aria-label', x.ad + ' çıkar'); let t = null; if (toplu) { t = yeni('input'); t.type = 'checkbox'; t.dataset.id = x.id; t.checked = isaretli.has(x.id); t.setAttribute('aria-label', x.ad + ' seç'); t.onchange = () => { t.checked ? isaretli.add(x.id) : isaretli.delete(x.id); tyaz(); }; } return kutu('uyesatir', t, ham(yeni('b', x.ad, 'uad')), s, c); }) : [yeni('p', uyeAra ? 'Bu isimde üye yok.' : rt === 'R5' ? 'R5 henüz yazılmadı.' : rt === 'R4' ? 'R4 henüz yazılmadı.' : 'Bu rütbede üye yok.', 'ipucu')])); return [kat]; })); ara.oninput = () => { uyeAra = ara.value; ciz(); }; ciz();
  par.push(kutu('kart', yeni('h3', 'Kadromuz'), yeni('p', 'Adın yanındaki listeden rütbe ver. Sitede hemen görünür.', 'ipucu'), f, suz, ara, tk, liste, kutu('dugmeler', o.length > 0 && dg(toplu ? '✓ Seçimi bitir' : 'Birkaç kişiye birden rütbe ver', () => { toplu = !toplu; isaretli.clear(); uyeCiz(); }), oyuncular.length > 0 && dg('Kayıtlı oyunculardan al', dene(kayitlilardan)))));
  if (red.length) { const d = yeni('details', null, 'kart'); d.append(yeni('summary', `Reddedilenler (${red.length})`), ...red.map(x => kutu('uyesatir', ham(yeni('b', x.ad, 'uad')), dg('Yeniden beklet', dene(async () => { await degistir(x, {durum: 'bekliyor'}); await uyeOku(); uyeCiz(); }))))); par.push(d); }
  if (kurucuMu()) par.push(sozKarti()); for (const e of par) e.dataset.ek ||= e.matches('.uyegeri') ? 'geri' : {'Yeni katılanlar': 'yeni', Kadromuz: 'kadro', 'Karşılama sözleri': 'sozler'}[e.querySelector('h3,summary').textContent] || 'red'; k.replaceChildren(...par);
}
const rutbeSec = v => { const s = yeni('select'); s.append(...U.RUTBE.map(r => new Option(CEVIRI.cevir(r), r))); s.value = v; s.setAttribute('aria-label', 'Rütbe'); return s; };
const gecen = z => { const s = Math.floor((Date.now() - new Date(z)) / 36e5); return s < 1 ? 'Az önce' : s < 24 ? `${s} saat önce` : `${Math.floor(s / 24)} gün önce`; };

/* ================= karşılama ================= */
let ozel = {}, durum = null;
const enSik = {r5: 'R5 için', r4: 'R4 için', bos: 'İş olmayan günler için'};
function rutbem() { const x = uyeler.find(y => y.durum === 'onayli' && U.ozu(y.ad) === U.ozu(oturum.ad)); return kurucuMu() ? 'R5' : x?.rutbe === 'R5' ? 'R5' : 'R4'; }
async function selamVeri(ilk) {
  const sahip = itt, y = {ilk};
  const [, tak, kart_, oz, gir] = await Promise.all([uyeOku().catch(() => {}), veriOku(sahip, 'etkinlikler').catch(() => null), kayit('yayinlar', sahip, 'katil').catch(() => undefined), kayit('yayinlar', '_site', 'sozler').catch(() => null), ilk ? girisOku().catch(() => ({})) : {}]);
  if (sahip !== itt || !oturum) return null; if (oz) ozel = oz;
  y.etk = (tak?.etkinlikler || []).map(x => ({ad: x.ad, z: +new Date(siradakiTekrar(x.utc, x.tekrar, 0))})).filter(x => x.z > Date.now()).sort((a, b) => a.z - b.z)[0];
  y.tak = takvimAl(tak); y.takZ = Date.now();
  y.hafta = uyeler.filter(x => x.onaylayan && U.ozu(x.onaylayan) === U.ozu(kim()) && Date.now() - new Date(x.onay_zamani) < 7 * 864e5).length;
  y.kartYok = kart_ === null; y.kartEski = !!kart_?.z && Date.now() - new Date(kart_.z) > 21 * 864e5;
  const onceki = gir?.[oturum.ad || 'İsimsiz']; y.uzak = !!onceki && Date.now() - new Date(onceki) > 4 * 864e5; return y;
}
function sozler(tur) {
  const ing = CEVIRI.dil === 'en', n = bekler().length, b = {ad: oturum.ad || (kurucuMu() ? 'Kurucu' : 'R4'), itt: etiketi(itt), n, etk: durum?.etk && CEVIRI.cevir(durum.etk.ad)}, s = (g, x) => U.sec(g, {...b, ...x}, ozel, ing);
  const ana = s(rutbem() === 'R5' ? 'r5' : 'r4'); let alt = '';
  if (tur === 'bitti') alt = s('bitti'); else if (n) alt = s('bekleyen');
  else if (tur === 'giris' && durum?.uzak) alt = s('ozledik');
  else { const a = []; if (durum?.hafta > 2) a.push(() => s('hafta', {n: durum.hafta})); if (durum?.etk && durum.etk.z - Date.now() < 864e5) a.push(() => s('etkinlik')); if (!ing) a.push(() => s('g' + new Date().getUTCDay())); a.push(() => s('bos'), () => s('bos'), () => s('bos')); alt = a[Math.floor(Math.random() * a.length)]() || s('bos'); }
  return [ana, alt];
}
let sonSoz = ['', ''];
function selam(tur) {
  const k = $$('selam'); if (!oturum || !durum) return; if (tur !== 'yenile' || !sonSoz[0] || bekler().length === 0) sonSoz = sozler(tur);
  else sonSoz = [sonSoz[0], sozler('')[1]];
  const r = rutbem(), h = yeni('h2'); h.append(yeni('span', U.SIMGE[r] + ' '), yeni('span', 'Hoş geldin'), oturum.ad ? ' ' : '', ham(yeni('span', oturum.ad || '')));
  const x = dg('Küçült', () => k.classList.toggle('kucuk'), 'selamx'); x.setAttribute('aria-label', 'Karşılamayı küçült ya da aç');
  const d = kutu('selamust', h, dg('Başka bir söz', () => { sonSoz = sozler(''); ps[0].textContent = sonSoz[0]; ps[1].textContent = sonSoz[1]; dur(); }, 'selambaska'), x), ps = sonSoz.map((s, i) => ham(yeni('p', s, i ? 'selamalt' : 'selamsoz')));
  k.replaceChildren(d, ...ps); isCiz(); if (tur !== 'yenile') k.classList.remove('kucuk'); if (tur !== 'yenile' && window.CICEK?.ozel(oturum.ad)) CICEK.ac(null, k); goster_(); dur();
}
const dur = () => {};
/* Bugün yapılacaklar: eksikleri site kendisi bulur, dokununca doğru yer açılır */
const takvimAl = tak => (tak?.etkinlikler || []).map(x => ({ad: String(x.ad), z: +new Date(siradakiTekrar(x.utc, x.tekrar, 0))})).filter(x => x.z > Date.now()).sort((a, b) => a.z - b.z);
const gecilen = () => { let g; try { g = JSON.parse(localStorage.getItem('oda_gec')); } catch {} return g?.gun === new Date().toDateString() ? g : {gun: new Date().toDateString(), l: []}; };
function isler() {
  const l = [], n = bekler().length, o = onayli(), ekle = (id, sim, ad, alt, f) => l.push({id: itt + id, sim, ad, alt, f}), git = b => () => bolumAc(b);
  if (n) ekle('onay' + n, '👥', `${n} üye onay bekliyor`, ['Adlarına bak, onayla.'], git('uye'));
  const ev = Object.entries(OLAYLAR).map(([id, v]) => ({id, v, p: planlar[id], z: durum.tak.find(x => x.ad.startsWith(v.ad))?.z})).sort((a, b) => (a.z || 9e15) - (b.z || 9e15)), saat = 36e5;
  for (const {id, v, p, z} of ev) if (z && z - Date.now() < 72 * saat && !SADE_OLAY.includes(id) && !p?.yayinda) ekle('kadro' + id, '⚔️', v.ad, ['Kadro yayınlanmadı', ' · ', kalan(z)], () => etkinlikAc(id));
  for (const {id, v, p, z} of ev) if (z && z - Date.now() < 48 * saat) { const m = p ? (p.lejyonlar?.length > 1 ? p.lejyonlar.map(x => x.talimat ?? p.talimat) : [p.talimat]) : ['']; if (m.every(x => !x?.trim() || x.trim() === HAZIR_MESAJ[id])) ekle('mesaj' + id, '✏️', v.ad, ['Üyelere mesaj yazılmadı', ' · ', kalan(z)], () => etkinlikAc(id)); }
  for (const {id, v, z} of ev) if (!z && ['ayi', 'joe', 'dokumhane'].includes(id)) ekle('saat' + id, '🕐', v.ad, ['Takvimde saati yok'], () => etkinlikAc(id));
  if (kurulu && o.length < 10) ekle('az', '📋', 'Üye listesi eksik', ['Listedeki kişi sayısı', ': ' + o.length], git('uye'));
  else if (kurulu && !o.some(x => x.rutbe === 'R5')) ekle('r5', '👑', 'R5 listede yok', ['Üyeler sayfasından rütbesini ver.'], git('uye'));
  if (durum.kartYok) ekle('kart', '❄️', 'Katılım kartını doldur', ['Eyalete gelmek isteyenler bunu görür.'], git('katil')); else if (durum.kartEski) ekle('karteski', '❄️', 'Katılım kartını güncelle', ['Üç haftadır değişmedi.'], git('katil'));
  const g = gecilen().l; return l.filter(x => !g.includes(x.id));
}
let isHepsi = false;
function isCiz() {
  const k = $$('bugunIs'); if (!k || !oturum || !durum || uyeSahip !== itt) return; const l = isler(), b = yeni('h3'); b.append(yeni('span', 'Bugün yapılacaklar'), ham(yeni('em', l.length || '✓')));
  const s = l.slice(0, isHepsi ? 99 : 4).map(x => { const d = dg('', dene(x.f), 'isac'), y = yeni('span'), a = yeni('small'); a.append(...x.alt.map(m => yeni('span', m))); y.append(yeni('b', x.ad), a); d.append(ham(yeni('i', x.sim)), y, ham(yeni('i', '›')));
    const c = dg('✕', () => { const g = gecilen(); g.l.push(x.id); try { localStorage.setItem('oda_gec', JSON.stringify(g)); } catch {} isCiz(); }, 'isgec'); c.title = 'Bugün gösterme'; c.setAttribute('aria-label', 'Bugün gösterme'); return kutu('issatir', d, c); });
  k.hidden = false; k.replaceChildren(b, ...(s.length ? s : [yeni('p', 'Her şey tamam, bugün yapılacak iş yok. 🎉', 'ipucu')]), ...(l.length > 4 ? [dg(isHepsi ? 'Daha az göster' : `${l.length - 4} iş daha`, () => { isHepsi = !isHepsi; isCiz(); }, 'ikinci isdaha')] : []));
}
/* Etkinlik listesine dönünce yeniden bakılır */
window.isYenile = async () => { if (!durum) return; isCiz(); if (Date.now() - (durum.takZ || 0) < 8e3) return; const sahip = itt; durum.takZ = Date.now(); try { const t = takvimAl(await veriOku(sahip, 'etkinlikler')); if (sahip === itt && durum) { durum.tak = t; isCiz(); } } catch {} };
const kalan = z => { const d = Math.max(1, Math.round((z - Date.now()) / 6e4)), g = Math.floor(d / 1440), s = Math.floor(d % 1440 / 60), en = CEVIRI.dil === 'en'; return g ? `${g} ${en ? 'd' : 'gün'} ${s} ${en ? 'h' : 'saat'}` : s ? `${s} ${en ? 'h' : 'saat'} ${d % 60} ${en ? 'min' : 'dk'}` : `${d} ${en ? 'min' : 'dk'}`; };
let odaB = ''; const goster_ = () => $$('selam').hidden = !!odaB || !oturum || !durum || !$('giris').hidden || !$('etkinlik').hidden;
/* Kurucu: kendi sözlerini ekler, beğenmediği hazır sözü gizler */
function sozKarti() {
  const d = yeni('details', null, 'kart'), y = kopya({r5: [], r4: [], bos: [], gizli: [], ...ozel}), al = Object.keys(enSik).map(g => { const l = yeni('label', enSik[g], 'alan'), t = yeni('textarea'); t.rows = 3; t.value = (y[g] || []).join('\n'); t.placeholder = 'Her satıra bir söz'; t.oninput = () => y[g] = U.satirlar(t.value).map(s => s.slice(0, 160)); l.append(t); return l; });
  const h = yeni('details'), adlar = {r5: 'R5', r4: 'R4', bos: 'İş yokken', bekleyen: 'Onay beklerken', bitti: 'İş bitince', ozledik: 'Uzun aradan sonra', hafta: 'Haftalık teşekkür', etkinlik: 'Etkinlik yaklaşınca'};
  h.append(yeni('summary', 'Hazır sözler')); h.ontoggle = () => { if (!h.open || h.childElementCount > 1) return; for (const [g, a] of Object.entries(adlar)) h.append(yeni('h4', a), ...U.satirlar(U.SOZ[g]).map(s => { const l = yeni('label', null, 'sozsatir'), c = yeni('input'); c.type = 'checkbox'; c.checked = !y.gizli.includes(U.iz(s)); c.onchange = () => { y.gizli = y.gizli.filter(x => x !== U.iz(s)); if (!c.checked) y.gizli.push(U.iz(s)); }; l.append(c, yeni('span', s)); return l; })); };
  d.append(yeni('summary', 'Karşılama sözleri'), yeni('p', 'R4 ve R5’ler odaya girince bu sözlerden biri çıkar. Hepsi bitmeden aynısı tekrar gelmez. {ad} yazdığın yere oyuncunun adı gelir.', 'ipucu'), ...al, h, kutu('dugmeler', dg('Sözleri kaydet', dene(async () => { await koy('yayinlar', '_site', 'sozler', y); ozel = kopya(y); mesaj('✓ Sözler kaydedildi.'); }), 'ana'))); return d;
}

/* ================= eyalete katıl ================= */
let kSahip = '', takvimler = [];
const alan = (ad, d, n, ip, cok) => { const l = yeni('label', ad, 'alan'), i = yeni(cok ? 'textarea' : 'input'); if (cok) i.rows = cok; i.maxLength = n; i.placeholder = ip || ''; i.value = d.o[d.k] ?? ''; i.oninput = () => { d.o[d.k] = d.sayi ? Math.max(0, Math.floor(+i.value || 0)) : i.value; d.f?.(); }; if (d.sayi) { i.type = 'number'; i.min = 0; i.max = 100; } l.append(i); return l; };
const tik = (ad, v, f) => { const l = yeni('label', null, 'ktik'), c = yeni('input'); c.type = 'checkbox'; c.checked = v; c.onchange = () => f(c.checked); l.append(c, yeni('span', ad)); return l; };
const resimAl = f => new Promise((t, h) => { const i = yeni('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async () => { const d = i.files[0]; if (!d) return; try { const b = await createImageBitmap(d), o = Math.min(1, 720 / b.width, 480 / b.height), c = yeni('canvas'); c.width = Math.round(b.width * o); c.height = Math.round(b.height * o); const g = c.getContext('2d'); g.fillStyle = '#17263f'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height); let q = .8, u = c.toDataURL('image/jpeg', q); while (u.length > 12e4 && q > .35) u = c.toDataURL('image/jpeg', q -= .1); f(u); t(); } catch { mesaj('Bu resim açılamadı.'); } }; i.click(); });
async function yayinla(sahip, v) {   // eskisi saklanır: son 5 hâline dönülebilir
  const eski = await kayit('yayinlar', sahip, 'katil'), gid = `gecmis-${sahip}-katil`;
  if (eski) { const g = await kayit('operasyon', sahip, gid); await koy('operasyon', sahip, gid, {liste: [...(g?.liste || []), eski].slice(-5)}); }
  await koy('yayinlar', sahip, 'katil', v); gunlukEkle(sahip === '_site' ? '"Eyaletimize katıl" sayfasının genel bölümü değişti' : `${etiketi(sahip)}: katılım kartı değişti`); mesaj('✓ Yayınlandı. Sitede görünüyor.');
}
async function geriDon(sahip) {
  const gid = `gecmis-${sahip}-katil`, g = await kayit('operasyon', sahip, gid); if (!g?.liste?.length) return mesaj('Geri alınacak kayıt yok.');
  if (!confirm('Bir önceki hâline dönülsün mü?')) return; const v = g.liste.pop(); await koy('yayinlar', sahip, 'katil', v); await koy('operasyon', sahip, gid, g); gunlukEkle(`${sahip === '_site' ? 'Katıl sayfası' : etiketi(sahip) + ' katılım kartı'} önceki hâline döndü`); mesaj('✓ Önceki hâline döndü.'); katilAc();
}
async function katilAc() {
  const k = $$('katilBolum'), sahip = itt; kSahip = sahip; k.replaceChildren(yeni('p', 'Yükleniyor...'));
  const [l, tak] = await Promise.all([sorgu('yayinlar?select=ittifak,icerik&id=eq.katil'), sorgu('veriler?select=ittifak,icerik&dosya=eq.etkinlikler')]); if (sahip !== itt) return;
  takvimler = tak; const genel = U.katilDoldur(l.find(x => x.ittifak === '_site')?.icerik), par = [];
  par.push(kartDuzen(sahip, kopya(l.find(x => x.ittifak === sahip)?.icerik || {alim: true, etkinlik: []})));
  par[0].dataset.ek = 'kartim'; if (kurucuMu()) { par.push(genelDuzen(genel)); par[1].dataset.ek = 'genel'; }
  const diger = yeni('div', null, 'ikartlar'); diger.append(...ittListe.filter(x => x.id !== sahip).map(x => {
    const v = l.find(y => y.ittifak === x.id)?.icerik; let alt;
    if (kurucuMu()) { const g = (genel.gizli || []).includes(x.id); alt = kutu('dugmeler', dg('Düzenle', dene(async () => { await gonder(); await yukle(x.id); $('itt').value = itt; await bolumAc('katil'); })), dg(g ? 'Sitede göster' : 'Siteden gizle', dene(async () => { const y = {...genel, gizli: g ? genel.gizli.filter(i => i !== x.id) : [...(genel.gizli || []), x.id]}; await yayinla('_site', y); katilAc(); }))); }
    else alt = yeni('p', '🔒 Sadece görüntüleme', 'ikkilit');
    if (!U.doluMu(v)) { const b = yeni('article', null, 'kart ikart'); b.append(kutu('ikust', ham(yeni('b', x.etiket.slice(0, 6), 'ikrozet'))), yeni('p', 'Bu ittifak kartını henüz doldurmadı.', 'ipucu'), alt); return b; }
    return U.kart(x.etiket, v, takvimler.find(t => t.ittifak === x.id)?.icerik?.etkinlikler, {alt});
  }));
  if (diger.childElementCount) { const h = yeni('h3', 'Diğer ittifaklar', 'baslikk'); h.dataset.ek = 'digerbaslik'; diger.dataset.ek = 'diger'; if (kurucuMu()) par.push(h, diger); else { const x = yeni('details', null, 'kart sadeek'); x.dataset.ek = 'diger'; x.append(yeni('summary', 'Diğer ittifakların kartları'), diger); par.push(x); } } k.replaceChildren(...par);
}
function kartDuzen(sahip, v) {
  const d = yeni('div', null, 'kart'), on = yeni('div', null, 'konizle'), tak = takvimler.find(t => t.ittifak === sahip)?.icerik?.etkinlikler || [], etiket = etiketi(sahip); v.etkinlik ||= [];
  const ciz = () => on.replaceChildren(yeni('small', 'Sitede böyle görünür'), U.kart(etiket, v, tak)), o = (k, x) => ({o: v, k, f: ciz, ...x});
  const etk = yeni('div', null, 'ketk'), adlar = [...new Set([...tak.map(x => x.ad), ...v.etkinlik.map(x => x.ad)])];
  const etkCiz = () => etk.replaceChildren(...(adlar.length ? adlar.map(ad => { const x = v.etkinlik.find(y => y.ad === ad), s = kutu('ketksatir', tik(ad, !!x, c => { v.etkinlik = c ? [...v.etkinlik, {ad, saat: false}] : v.etkinlik.filter(y => y.ad !== ad); etkCiz(); ciz(); })); if (x) s.append(tik('Saati göster', !!x.saat, c => { x.saat = c; ciz(); })); return s; }) : [yeni('p', 'Takvimde etkinlik yok. Etkinlik planı yayınlayınca burada görünür, istersen aşağıya elle yaz.', 'ipucu')])); etkCiz();
  const rs = yeni('div', null, 'dugmeler'), rCiz = () => rs.replaceChildren(dg(v.gorsel ? 'Resmi değiştir' : 'Resim ekle', () => resimAl(u => { v.gorsel = u; rCiz(); ciz(); })), ...(v.gorsel ? [dg('Resmi kaldır', () => { delete v.gorsel; rCiz(); ciz(); })] : [])); rCiz();
  const kay = dg('Yayınla', dene(async () => { kay.disabled = true; try { for (const k in v) if (typeof v[k] === 'string') v[k] = v[k].trim(); v.z = new Date().toISOString(); await yayinla(sahip, v); if (durum) { durum.kartYok = durum.kartEski = false; selam('yenile'); } ciz(); } finally { kay.disabled = false; } }), 'ana');
  const ek = (...l) => { const x = yeni('details', null, 'sadeek'); x.append(yeni('summary', 'Ek bilgiler (istersen)'), ...l); return x; };
  const form = kutu('kform', tik('Üye alıyoruz', v.alim !== false, c => { v.alim = c; ciz(); }), alan('Boş yer sayısı', o('yer', {sayi: 1}), 3), alan('Kısa tanıtım', o('tanitim'), 220, 'Kimsiniz, nasıl bir ittifaksınız?', 3), alan('Oyunda kime yazılsın?', o('kime'), 60, 'örn. panda'), rs, ek(kutu('ikiSutun', alan('En az güç', o('guc'), 20, 'örn. 150M'), alan('En az ocak', o('ocak'), 20, 'örn. 30 ya da FC3'), alan('Konuşulan dil', o('dil'), 40, 'örn. Türkçe, İngilizce'), alan('Aktif saatler (UTC)', o('saatler'), 40, 'örn. 16:00-21:00')), yeni('h4', 'Etkinliklerimiz'), yeni('p', 'Kartta görünecekleri işaretle. Saatler gizli gelir.', 'ipucu'), etk, alan('Etkinlik notu', o('not'), 200, 'örn. Yeni gelenlere etkinliklerde yardım ediyoruz', 2)));
  const h = kutu('kbas', yeni('h3', 'Katılım kartımız'), ham(yeni('span', etiket))); d.append(h, kutu('kduzen', form, on), kutu('dugmeler', kay, dg('Öncekine dön', dene(() => geriDon(sahip))))); ciz(); return d;
}
function genelDuzen(g) {
  const v = kopya(g), d = yeni('details', null, 'kart'), l = (ad, k) => { const t = {m: v[k].join('\n')}; return alan(ad, {o: t, k: 'm', f: () => v[k] = U.satirlar(t.m)}, 1500, 'Her satıra bir madde', 5); };
  const rs = yeni('div', null, 'dugmeler'), rCiz = () => rs.replaceChildren(dg(v.gorsel ? 'Resmi değiştir' : 'Resim ekle', () => resimAl(u => { v.gorsel = u; rCiz(); })), ...(v.gorsel ? [dg('Resmi kaldır', () => { delete v.gorsel; rCiz(); })] : [])); rCiz();
  const s = yeni('summary'); s.append(yeni('span', 'Sayfanın genel bölümü'), ' ', yeni('small', g.acik ? 'Transfer açık' : 'Transfer kapalı'));
  d.append(s, yeni('p', 'Bu bölümü yalnız sen görür ve değiştirirsin.', 'ipucu'), tik('Transfer açık, oyuncu alıyoruz', v.acik, c => v.acik = c), alan('Eyalet tanıtımı', {o: v, k: 'tanitim'}, 400, '', 3), l('Neden biz?', 'neden'), l('Beklentilerimiz', 'sart'), l('Nasıl gelinir?', 'adim'), rs, kutu('dugmeler', dg('Yayınla', dene(async () => { await yayinla('_site', v); katilAc(); }), 'ana'), dg('Öncekine dön', dene(() => geriDon('_site'))))); return d;
}

/* ================= bağlantılar ================= */
window.odaBolum = b => { odaB = b; $$('uyeBolum').hidden = b !== 'uye'; $$('katilBolum').hidden = b !== 'katil'; goster_(); };
window.odaBolumAc = async b => { if (b === 'uye') { await uyeOku(); uyeCiz(); } else await katilAc(); };
let sonItt = '', giris = '';
window.odaAcildi = async () => {   // girişte, oturum geri gelince ve ittifak değişince
  if (!oturum) return; const anahtar = oturum.rol + itt; if (sonItt === anahtar) return goster_(); sonItt = anahtar;
  const ilk = giris !== oturum.ad; giris = oturum.ad; geriAlinan = null; isaretli.clear(); secimler.clear(); $$('odaDuzenle').hidden = !kurucuMu(); const v = await selamVeri(ilk); if (!v) return; durum = v; selam('giris'); if (bolum === 'uye') uyeCiz();
};
window.odaCikti = () => { $$('odaDuzenle').hidden = true; sonItt = ''; durum = null; $$('selam').hidden = true; };
setInterval(async () => { if (!oturum || !durum || document.hidden || !$('giris').hidden || !kurulu) return; const n = bekler().length; try { if (!await uyeOku()) return; } catch { return; } if (bekler().length !== n) { selam('yenile'); if (bolum === 'uye' && !$$('uyeBolum').contains(document.activeElement)) uyeCiz(); } }, 90000);
if (oturum && itt) odaAcildi();
})();
