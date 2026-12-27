/* Eyalet tesisleri: hazır liste, koruma sayacı, güce göre dağıtım ve sırayla değişim.
   Kayıt: eyalet-nap içindeki "tesis2" alanı. Üye sayfası ve operasyon odası aynı dosyayı kullanır. */
const TESIS = (() => {
  // kimlik, ad, seviye, ne verir, yüzde, eyaletteki sayı
  const TUR = [
    ['silah4', 'Silah', 4, 'Saldırı', 8, 3], ['savunma4', 'Savunma', 4, 'Savunma', 8, 3],
    ['insaat3', 'İnşaat', 3, 'İnşaat hızı', 8, 4], ['arastirma3', 'Araştırma', 3, 'Araştırma hızı', 8, 4], ['sefer3', 'Sefer', 3, 'Yürüyüş hızı', 15, 4],
    ['silah2', 'Silah', 2, 'Saldırı', 5, 8], ['savunma2', 'Savunma', 2, 'Savunma', 5, 8], ['egitim2', 'Eğitim', 2, 'Asker eğitim hızı', 5, 8],
    ['insaat1', 'İnşaat', 1, 'İnşaat hızı', 5, 8], ['arastirma1', 'Araştırma', 1, 'Araştırma hızı', 5, 8], ['toplama1', 'Toplama', 1, 'Toplama hızı', 5, 8], ['uretim1', 'Üretim', 1, 'Kaynak üretimi', 5, 8]];
  /* Oyundaki yerler (X, Y). Sıra, tesis numarasıdır. kale: 4 Hisar (Stronghold), hisar: 12 Kale (Fortress) */
  const YER = {"insaat1":[[1068,138],[537,138],[138,138],[138,666],[138,1038],[666,1068],[1068,567],[1068,1068]],"insaat3":[[486,327],[768,867],[867,567],[327,666]],"savunma2":[[666,138],[438,267],[138,537],[237,768],[537,1038],[738,957],[1068,666],[957,438]],"savunma4":[[816,717],[387,717],[588,327]],"sefer3":[[768,327],[327,567],[486,867],[867,666]],"toplama1":[[957,138],[537,87],[138,237],[87,666],[267,1068],[636,1137],[1137,567],[1068,936]],"uretim1":[[1068,237],[768,138],[237,138],[138,327],[138,957],[327,1038],[1068,747],[957,1068]],"arastirma1":[[957,237],[666,267],[237,237],[267,537],[237,957],[537,936],[936,537],[957,957]],"arastirma3":[[867,327],[327,327],[327,867],[867,867]],"egitim2":[[237,486],[138,747],[486,957],[768,1038],[957,747],[1068,486],[486,138],[768,237]],"silah2":[[867,138],[366,138],[138,438],[138,867],[438,1068],[1068,327],[1068,867],[867,1068]],"silah4":[[816,486],[387,486],[588,867]],"kale":[[597,800],[400,597],[597,400],[800,597]],"hisar":[[237,828],[237,606],[237,348],[366,237],[588,237],[846,237],[957,348],[957,606],[957,828],[846,957],[606,957],[366,957]]};
  /* Haftalık savaşların 8 haftalık ödül sırası; harflerin karşılığı ODUL'da */
  const ODUL_SIRA = {"kale": ["phepphep", "kphkkphk", "ekphekkh", "hekphepp"], "hisar": ["psztvszx", "tpsxxvsz", "ztpszxvs", "sztmtzxv", "pdzmvdzx", "tpdzxvdz", "ztptzxvd", "dztxtzxv", "pyzdvyzx", "tpymxvyz", "ztpmzxvy", "yztztzxv"]};
  const ODUL = {p: ['Kahraman parçası', 'items/mythic-general-hero-shard'], h: ['Evcil hayvan sandığı', 'items/pet-food'], e: ['Kahraman ekipmanı', 'items/lucky-hero-gear-chest'], k: ['Ateş kristali', 'items/fire-crystal'], s: ['Sağlık bonusu', ''], z: ['Hızlandırma', 'items/speedups/speedup-general-1h'], t: ['Gelişmiş ışınlanma', 'items/advanced-teleporter'], v: ['Evcil hayvan taşı', 'items/advanced-wild-mark'], x: ['Kahraman ekipmanı XP', 'items/enhancement-xp-component'], m: ['Sefer kitabı', 'items/mythic-expedition-skill-manual'], d: ['Hasar bonusu', ''], y: ['Yürüyüş kapasitesi', '']};
  const TUTMA = {1: 15, 2: 20, 3: 25, 4: 30};   // almak için kesintisiz tutulacak dakika (oyunun yardım sayfası)
  const yeri = (id, i) => YER[id]?.[i] ? `X:${YER[id][i][0]} Y:${YER[id][i][1]}` : '';
  /* Sezonun kaçıncı haftası (1-8). sezon: 1. haftanın pazartesi günü */
  const hafta = z => { const g = Math.floor((Date.now() - new Date(z)) / 6048e5); return z && g >= 0 ? g % 8 + 1 : 0; };
  const SAAT = 36e5, KORUMA = 72 * SAAT, ACIK = 24 * SAAT;
  const h = (t, m, s) => { const e = document.createElement(t); if (m != null) e.textContent = m; if (s) e.className = s; return e; };
  const cev = m => { try { if (m === ' gün ') return document.documentElement.lang === 'en' ? 'd ' : m; return window.CEVIRI?.en && document.documentElement.lang === 'en' ? CEVIRI.en(m) : m; } catch { return m; } };
  const TRESIM = {silah: 'chief-gear/Weapon-Legendary', savunma: 'items/24h-shield', insaat: 'items/speedups/speedup-construction-1h', arastirma: 'items/speedups/speedup-research-1h', sefer: 'items/march-accelerator-ii', egitim: 'items/speedups/speedup-troop-1h', toplama: 'items/meat', uretim: 'buildings/Sawmill', kale: 'skins/stromhold-fortress', hisar: 'skins/treasure-stronghold'};
  const tbas = (id, ad) => { const b = h('b'), y = TRESIM[id.replace(/\d/, '')]; if (y) { const i = h('img', null, 'oyunresim'); i.alt = ''; i.loading = 'lazy'; i.src = OYUN_RESIM + y + '.png'; i.onerror = () => i.remove(); b.append(i); } b.append(ad); return b; };
  const bosMu = s => !s || s === '-';
  /* Eksik alanları tamamlar; kayıtlı olanı bozmaz */
  function hazirla(nap) {
    const t = nap.tesis2 && typeof nap.tesis2 === 'object' ? nap.tesis2 : {};
    const kutu = {};
    for (const [id, , , , , n] of TUR) {
      const adet = Math.min(30, Math.max(0, Number.isInteger(t.adet?.[id]) ? t.adet[id] : n)), eski = Array.isArray(t.kutu?.[id]) ? t.kutu[id] : [];
      kutu[id] = Array.from({length: adet}, (_, i) => ({sahip: bosMu(eski[i]?.sahip) ? '' : String(eski[i].sahip), z: eski[i]?.z || '', kilit: !!eski[i]?.kilit}));
    }
    const savas = (ad, n) => Array.from({length: n}, (_, i) => { const e = t[ad]?.[i] || {}; return {sahip: bosMu(e.sahip) ? '' : String(e.sahip), z: e.z || ''}; });
    return nap.tesis2 = {adet: {...t.adet}, kutu, guc: {...t.guc}, tur: +t.tur || 0, sezon: t.sezon || '', hisar: savas('hisar', 12), kale: savas('kale', 4)};
  }
  /* Alındıktan sonra 3 gün korunur, 1 gün açık kalır; kimse almazsa yeniden korunur */
  function durum(z, simdi = Date.now()) {
    const a = +new Date(z); if (!z || !a || a > simdi) return null;
    const gecen = (simdi - a) % (KORUMA + ACIK), korunur = gecen < KORUMA;
    return {korunur, biter: simdi + (korunur ? KORUMA : KORUMA + ACIK) - gecen};
  }
  const gucSirasi = guc => Object.entries(guc).filter(([ad]) => ad).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(x => x[0]);
  /* Aynı tür ve seviyeden ikincisi işe yaramadığı için her ittifak bir türden en çok bir tane alır.
     Az bulunanlarda en az alan ittifak önce gelir; eşitlikte güç sırası. Her turda sıra bir kayar. */
  function dagit(t) {
    const guclu = gucSirasi(t.guc), n = guclu.length; if (!n) return false;
    const sira = guclu.map((_, i) => guclu[(i + t.tur) % n]), aldi = Object.fromEntries(sira.map(a => [a, 0]));
    const toplam = Object.fromEntries(sira.map(a => [a, Object.values(t.kutu).flat().filter(k => k.kilit && k.sahip === a).length]));
    for (const [id] of TUR) {
      const kutular = t.kutu[id], var_ = new Set(kutular.filter(k => k.kilit && k.sahip).map(k => k.sahip)), bos = kutular.filter(k => !k.kilit), aday = sira.filter(a => !var_.has(a) && toplam[a] < 12), az = bos.length < aday.length;
      const secilen = az ? [...aday].sort((a, b) => aldi[a] - aldi[b] || sira.indexOf(a) - sira.indexOf(b)).slice(0, bos.length) : aday;
      if (az) secilen.forEach(a => aldi[a]++);
      secilen.forEach(a => toplam[a]++);
      const kalan = [...secilen];   // zaten elinde olan yerinde kalır, boşuna el değiştirmez
      const yeni = bos.map(k => { const i = kalan.indexOf(k.sahip); return i < 0 ? null : kalan.splice(i, 1)[0]; });
      bos.forEach((k, i) => { const s = yeni[i] ?? kalan.shift() ?? ''; if (s !== k.sahip) { k.sahip = s; k.z = ''; } });
    }
    return true;
  }
  /* Eşit dağıtım: sıradaki yer en az tesisi olana gider. koru=true ise bugünkü sahipler yerinde kalır, yalnız boşlar dolar. */
  function esit(t, koru) {
    const guclu = gucSirasi(t.guc), n = guclu.length; if (!n) return false;
    const sira = guclu.map((_, i) => guclu[(i + t.tur) % n]), toplam = Object.fromEntries(sira.map(a => [a, 0])), elde = {};
    const ver = (id, a) => { elde[id].add(a); if (a in toplam) toplam[a]++; };
    for (const [id] of TUR) { elde[id] = new Set(); t.kutu[id].forEach(k => { if (k.kilit && k.sahip) ver(id, k.sahip); }); }
    for (const [id] of TUR) for (const k of t.kutu[id]) {
      if (k.kilit) continue;
      if (koru && k.sahip && !elde[id].has(k.sahip) && (toplam[k.sahip] ?? 0) < 12) { ver(id, k.sahip); k.tut = true; }
    }
    for (const [id] of TUR) for (const k of t.kutu[id]) {
      if (k.kilit) continue;
      if (k.tut) { delete k.tut; continue; }
      const a = sira.filter(x => !elde[id].has(x) && toplam[x] < 12).sort((x, y) => toplam[x] - toplam[y] || sira.indexOf(x) - sira.indexOf(y))[0] || '';
      if (a !== k.sahip) { k.sahip = a; k.z = ''; }
      if (a) ver(id, a);
    }
    return true;
  }
  const kalan = ms => { const s = Math.max(0, Math.floor(ms / 1000)), g = Math.floor(s / 86400), i = n => String(n).padStart(2, '0'); return (g ? g + cev(' gün ') : '') + `${i(Math.floor(s % 86400 / 3600))}:${i(Math.floor(s % 3600 / 60))}:${i(s % 60)}`; };
  function sayacYaz() {
    document.querySelectorAll('[data-tesis-z]').forEach(e => { const d = durum(e.dataset.tesisZ); e.textContent = d ? cev(d.korunur ? 'Koruma bitiyor:' : 'Saldırıya açık, kapanır:') + ' ' + kalan(d.biter - Date.now()) : ''; e.classList.toggle('acikT', !!d && !d.korunur); });
    document.querySelectorAll('[data-savas-z]').forEach(e => { const a = +new Date(e.dataset.savasZ); e.textContent = a > Date.now() ? kalan(a - Date.now()) : a && Date.now() - a < 2 * SAAT ? cev('Savaş sürüyor') : ''; });
  }
  setInterval(sayacYaz, 1000);
  const sayac = z => { const s = h('span', '', 'tsayac'); if (z) s.dataset.tesisZ = z; return s; };
  /* Bir ittifakın topladığı bonuslar */
  function bonuslar(t, ad, simdi) {   // simdi=true: korumasız kalan tesis o 24 saat bonus vermez
    const b = new Map();
    for (const [id, , , ne, yuzde] of TUR) if (t.kutu[id].some(k => k.sahip === ad && !(simdi && durum(k.z)?.korunur === false))) b.set(ne, (b.get(ne) || 0) + yuzde);
    return [...b];
  }
  /* Eyalet haritası: seviyeye göre süzülür, dokununca ayrıntı açılır */
  let hSec = '4';
  function harita(t, bizim) {
    const k = h('article', null, 'kart tharita'), dg = h('div', null, 'tsekme2'), bilgi = h('div', null, 'thbilgi'), N = 'http://www.w3.org/2000/svg', svg = document.createElementNS(N, 'svg');
    bilgi.setAttribute('role', 'status'); svg.setAttribute('viewBox', '0 0 1224 1224'); svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Tesis haritası');
    const ek = (ad, o, ust = svg) => { const e = document.createElementNS(N, ad); for (const a in o) e.setAttribute(a, o[a]); ust.append(e); return e; };
    const haftaS = h('select'); haftaS.append(...Array.from({length: 8}, (_, i) => new Option(`${i + 1}. hafta`, i + 1))); haftaS.value = hafta(t.sezon) || 1;
    const hl = h('label', 'Sezonun kaçıncı haftası?', 'thafta'); hl.append(haftaS);
    const goster_ = (id, i) => {
      const x = TUR.find(a => a[0] === id), y = (x ? t.kutu[id] : t[id])[i], ad = x ? `${x[1]} ${x[2]}. seviye` : id === 'kale' ? `Hisar ${i + 1}` : `Kale ${i + 1}`;
      const b = h('b', y.sahip || 'Boş'); if (y.sahip) b.translate = false; const s = h('p'); s.append(h('span', 'Sahibi: '), b);
      const p = [tbas(id, ad), s, h('p', yeri(id, i))];
      if (x) p.push(h('p', `${x[3]} +%${x[4]}`), h('p', `Almak için ${TUTMA[x[2]]} dakika kesintisiz tut.`), sayac(y.z));
      else { const o = ODUL[ODUL_SIRA[id][i][haftaS.value - 1]], r = h('p'); r.append(h('span', 'Bu haftanın ödülü: ')); if (o[1]) { const im = h('img', null, 'oyunresim'); im.alt = ''; im.src = OYUN_RESIM + o[1] + '.png'; im.onerror = () => im.remove(); r.append(im); } r.append(h('b', o[0])); p.push(r, h('p', id === 'kale' ? 'Sezonda 2 puan' : 'Sezonda 1 puan')); }
      bilgi.replaceChildren(...p); sayacYaz();
    };
    let son = null;
    const ciz = () => {
      svg.replaceChildren(); son = null; hl.hidden = hSec !== 's';
      for (const v of [300, 600, 900]) { ek('path', {d: `M${v} 0V1224M0 ${1224 - v}H1224`, class: 'thcizgi'}); ek('text', {x: v + 6, y: 1216, class: 'thsayi'}).textContent = v; ek('text', {x: 6, y: 1224 - v - 6, class: 'thsayi'}).textContent = v; }
      const kl = ek('image', {href: OYUN_RESIM + 'events/sunfire-castle.png', x: 540, y: 1224 - 597 - 60, width: 120, height: 120}); kl.setAttribute('aria-hidden', 'true');
      const l = hSec === 's' ? ['kale', 'hisar'] : TUR.filter(x => String(x[2]) === hSec).map(x => x[0]);
      for (const id of l) (t.kutu[id] || t[id]).forEach((y, i) => {
        const p = YER[id]?.[i]; if (!p) return; const g = ek('g', {class: 'thnok' + (y.sahip ? y.sahip === bizim ? ' bizde' : ' dolu' : ''), tabindex: 0, role: 'button', 'aria-label': `${TUR.find(a => a[0] === id)?.[1] || (id === 'kale' ? 'Hisar' : 'Kale')} ${i + 1}, ${yeri(id, i)}`});
        ek('circle', {cx: p[0], cy: 1224 - p[1], r: 40}, g); ek('image', {href: OYUN_RESIM + TRESIM[id.replace(/\d/, '')] + '.png', x: p[0] - 28, y: 1224 - p[1] - 28, width: 56, height: 56}, g);
        const ac = () => { son?.[0].classList.remove('secili'); son = [g, id, i]; g.classList.add('secili'); goster_(id, i); };
        g.addEventListener('click', ac); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ac(); } });
      });
      bilgi.replaceChildren(h('p', 'Haritadaki bir resme dokun.', 'soluk'));
      dg.replaceChildren(...[['4', 'Sv 4'], ['3', 'Sv 3'], ['2', 'Sv 2'], ['1', 'Sv 1'], ['s', 'Savaş']].map(([v, m]) => { const b = h('button', m, v === hSec ? 'secili' : ''); b.type = 'button'; b.setAttribute('aria-pressed', v === hSec); b.onclick = () => { hSec = v; ciz(); }; return b; }));
    };
    haftaS.onchange = () => son && goster_(son[1], son[2]);
    ciz(); const a = h('a', 'Tesis kuralları ve bonuslar →'); a.href = '#b-tesisler';
    k.append(h('h3', 'Tesis haritası'), dg, svg, h('p', 'Harita şemadır, yönü oyundakinden farklı görünebilir. Koordinatlar oyundakiyle aynıdır.', 'soluk'), hl, bilgi, a); return k;
  }
  /* Üyelerin gördüğü bölüm */
  function goster(nap, bizim) {
    const t = hazirla(nap), kok = h('div', null, 'tesis2'), hepsi = TUR.flatMap(x => t.kutu[x[0]].map(k => [x, k]));
    const bz = hepsi.filter(([, k]) => k.sahip && k.sahip === bizim), bon = bonuslar(t, bizim, true);
    const u = h('article', null, 'kart tbizim'); const bas = h('h3', bizim); bas.translate = false; u.append(bas, h('p', bz.length ? 'Bizdeki tesisler' : 'Bu ittifakta kayıtlı tesis yok.'));
    if (bz.length) {
      const bl = h('div', null, 'tbonus'); bl.append(...bon.map(([ne, y]) => { const e = h('div'); e.append(h('b', '+%' + y), h('span', ne)); return e; }));
      const l = h('ul', null, 'tliste'); l.append(...bz.map(([x, k]) => { const li = h('li'), ad = h('b', `${x[1]} ${x[2]}. seviye`); li.append(ad, sayac(k.z)); return li; })); u.append(bl, l);
    }
    if (bz.some(([, k]) => durum(k.z)?.korunur === false)) u.append(h('p', 'Saldırıya açık tesis 24 saat bonus vermez.', 'soluk'));
    kok.append(u, harita(t, bizim));
    for (const sv of [4, 3, 2, 1]) {
      const s = h('section', null, 'tsev'); s.append(h('h3', `${sv}. seviye tesisler`), h('p', `Almak için ${TUTMA[sv]} dakika kesintisiz tut.`, 'soluk')); const iz = h('div', null, 'tizgara');
      for (const x of TUR.filter(x => x[2] === sv)) {
        const k = h('article', null, 'kart ttur'), ust = h('div', null, 'tust'); ust.append(tbas(x[0], x[1]), h('span', `${x[3]} +%${x[4]}`)); const l = h('ul', null, 'tliste');
        l.append(...t.kutu[x[0]].map((y, i) => { const li = h('li', null, y.sahip ? (y.sahip === bizim ? 'bizde' : '') : 'bosT'), b = h('b', y.sahip || 'Boş'); if (y.sahip) b.translate = false; li.append(h('i', String(i + 1)), b, y.kilit ? h('em', '🔒') : '', h('small', yeri(x[0], i), 'tyerk'), sayac(y.z)); return li; }));
        k.append(ust, l); iz.append(k);
      }
      s.append(iz); kok.append(s);
    }
    const savas = h('section', null, 'tsev'); savas.append(h('h3', 'Hisar ve kale savaşları'), h('p', 'Her cuma. Haritada binaya dokununca o haftanın ödülü görünür.', 'soluk')); const iz = h('div', null, 'tizgara iki');
    for (const [id, ad] of [['kale', 'Kale'], ['hisar', 'Hisar']]) {
      const k = h('article', null, 'kart ttur'), ust = h('div', null, 'tust'); ust.append(tbas(id, id === 'kale' ? '4 hisar' : '12 kale'), h('span', id === 'kale' ? 'Sezonda 2 puan' : 'Sezonda 1 puan')); const l = h('ul', null, 'tliste');
      l.append(...t[id].map((y, i) => { const li = h('li', null, y.sahip ? (y.sahip === bizim ? 'bizde' : '') : 'bosT'), b = h('b', y.sahip || 'Boş'), z = h('span', '', 'tsayac'); if (y.sahip) b.translate = false; if (y.z) z.dataset.savasZ = y.z; li.append(h('i', String(i + 1)), b, h('small', yeri(id, i), 'tyerk')); if (+new Date(y.z) > Date.now()) li.append(h('small', new Date(y.z).toLocaleString(document.documentElement.lang || 'tr', {weekday: 'short', hour: '2-digit', minute: '2-digit'}))); li.append(z); return li; }));
      k.append(ust, l); iz.append(k);
    }
    savas.append(iz); kok.append(savas); setTimeout(sayacYaz); return kok;
  }
  const say = m => { const s = String(m).trim().toUpperCase().replace(/\s/g, ''), c = {K: 1e3, M: 1e6, B: 1e9}[s.slice(-1)]; return c ? Math.round((parseFloat(s.replace(',', '.')) || 0) * c) : +s.replace(/\D/g, '') || 0; };
  const kisa = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + 'B' : n >= 1e6 ? (n / 1e6).toFixed(0) + 'M' : n ? String(n) : '';
  const yerel = z => { const d = new Date(z); return z && +d ? new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16) : ''; };
  /* R4/R5 düzenleme ekranı */
  function duzenle(kok, nap, ittifaklar, haber = () => {}) {
    const t = hazirla(nap), acik = new Set(), adlar = () => [...new Set([...Object.keys(t.guc), ...ittifaklar, ...TUR.flatMap(x => t.kutu[x[0]].map(k => k.sahip)), ...t.hisar.map(x => x.sahip), ...t.kale.map(x => x.sahip)])].filter(Boolean);
    const sec = (v, f) => { const s = h('select'); s.append(new Option('Boş', ''), ...adlar().map(a => new Option(a, a))); s.value = v; s.setAttribute('aria-label', 'Sahibi'); s.translate = false; s.onchange = () => f(s.value); return s; };
    const dugme = (m, f, s) => { const b = h('button', m, s); b.type = 'button'; b.onclick = f; return b; };
    const sade = m => String(m).toLocaleLowerCase('tr').replace(/[çğıöşü]/g, c => ({'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u'})[c]).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const bizim = () => { try { return document.querySelector(`#girisItt option[value="${itt}"]`)?.textContent.trim() || (itt === 'TUR' ? 'ASH' : itt); } catch { return ''; } };
    function yanit(metin) {
      const q = sade(metin), var_ = (...l) => l.some(x => q.includes(x)), yapamam = ['Bunu yapamıyorum. Tesisin kimde olduğunu, ne işe yaradığını, koruma süresini ve dağıtım sırasını sorabilirsin.'];
      if (!q) return yapamam;
      const sahipler = x => t.kutu[x[0]].map(k => k.sahip).filter(Boolean).join(', ') || 'kimsede değil';
      const tur = TUR.filter(x => q.includes(sade(x[1])) || (x[1] === 'Araştırma' && var_('teknoloji')));
      const sv = q.match(/([1-4]) ?(seviye|sv|lv)/)?.[1];
      if (tur.length) return tur.filter(x => !sv || x[2] === +sv).map(x => `${x[1]} ${x[2]}. seviye: ${x[3]} +%${x[4]}. Eyalette ${t.kutu[x[0]].length} tane. Almak için ${TUTMA[x[2]]} dakika tut. Yerleri: ${t.kutu[x[0]].map((_, i) => yeri(x[0], i)).filter(Boolean).join(', ')}. Sahipleri: ${sahipler(x)}.`).concat(sv && !tur.some(x => x[2] === +sv) ? ['Bu seviyede öyle bir tesis yok.'] : []);
      if (var_('koruma', 'biten', 'bitiyor', 'bitecek', 'saldiri')) {
        const l = TUR.flatMap(x => t.kutu[x[0]].map(k => [x, k, durum(k.z)])).filter(a => a[2]).sort((a, b) => a[2].biter - b[2].biter).slice(0, 5);
        return l.length ? l.map(([x, k, d]) => `${x[1]} ${x[2]}. seviye (${k.sahip || 'boş'}): ${d.korunur ? 'koruma bitiyor' : 'saldırıya açık, kapanıyor'}, ${kalan(d.biter - Date.now())}`) : ['Alınma saati girilmiş tesis yok.'];
      }
      if (var_('sira')) { const g = gucSirasi(t.guc); return g.length ? [`Şu anki turda ilk sıra: ${g[t.tur % g.length]}.`, `Sıra kaydırılınca: ${g[(t.tur + 1) % g.length]}.`] : ['Önce ittifakların gücünü yaz.']; }
      const adi = adlar().find(a => (' ' + q + ' ').includes(' ' + sade(a) + ' ')) || (var_('biz') ? bizim() : '');
      if (adi) { const l = TUR.filter(x => t.kutu[x[0]].some(k => k.sahip === adi)); return l.length ? [`${adi}: ${l.length} tesis.`, ...l.map(x => `${x[1]} ${x[2]}. seviye (${x[3]} +%${x[4]})`)] : [`${adi} ittifakında kayıtlı tesis yok.`]; }
      if (var_('bos', 'kac')) { const h_ = TUR.flatMap(x => t.kutu[x[0]]); return [`Toplam ${h_.length} tesis, ${h_.filter(k => k.sahip).length} dolu, ${h_.filter(k => !k.sahip).length} boş.`]; }
      return yapamam;
    }
    const botK = h('form', null, 'tsoru'), soru = h('input'), cevap = h('div', null, 'tcevap');
    soru.placeholder = '🤖 Sor: silah tesisi kimde?'; soru.setAttribute('aria-label', 'Tesisler hakkında soru'); cevap.setAttribute('role', 'status');
    botK.append(soru, h('button', 'Sor', 'ana'), cevap);
    botK.onsubmit = e => { e.preventDefault(); const x = dugme('✕', () => cevap.replaceChildren(), 'ikinci tkapat'); x.setAttribute('aria-label', 'Cevabı kapat'); cevap.replaceChildren(x, ...yanit(soru.value).map(m => h('p', m))); };
    let seviye = 4;
    const renk = a => ['#ff9130', '#4fa8ff', '#4cc38a', '#c58bff', '#ff6b81', '#e6c34a', '#3fd0d4', '#a3b1c2'][Math.max(0, adlar().indexOf(a)) % 8];
    const rozet = a => { const r = h('b', a || 'Boş', 'trozet'); r.translate = false; if (a) r.style.setProperty('--r', renk(a)); return r; };
    const katla = (id, baslik, sinif) => { const k = h('details', null, sinif); k.open = acik.has(id); k.ontoggle = () => k.open ? acik.add(id) : acik.delete(id); const s = h('summary'); s.append(...[].concat(baslik)); k.append(s); return k; };
    const parca = (p, ...c) => { const e = h('div', null, 'tparca'); e.dataset.p = p; e.append(...c); return e; };
    function ciz() {
      /* 1. Dağıt */
      const g = h('div', null, 'kart'), gl = h('div', null, 'tguc'), sirali = [...gucSirasi(t.guc), ...adlar().filter(a => !(a in t.guc))];
      gl.append(...sirali.map(a => { const l = h('label'), i = h('input'), adet = TUR.filter(x => t.kutu[x[0]].some(k => k.sahip === a)).length;
        i.value = t.guc[a] ? kisa(t.guc[a]) : ''; i.placeholder = 'güç, örn 1,2B'; i.setAttribute('aria-label', a + ' gücü');
        i.onchange = () => { const n = say(i.value); if (n) t.guc[a] = n; else delete t.guc[a]; ciz(); };
        l.append(rozet(a), i, h('span', `${adet} tesis`)); return l; }));
      const dg = (f, m) => () => { if (f()) { haber(m); ciz(); } else haber('Önce en az bir ittifakın gücünü yaz.'); };
      const d = h('div', null, 'tyontem'); d.append(
        dugme('Güce göre dağıt', dg(() => { t.tur = 0; return dagit(t); }, 'Dağıtıldı. Kontrol edip onayla.'), 'ikinci'),
        dugme('Sırayı bir kaydır', dg(() => { t.tur++; const ok = dagit(t); if (!ok) t.tur--; return ok; }, 'Sıra kaydı. Kontrol edip onayla.'), 'ikinci'),
        dugme('Eşit dağıt', dg(() => esit(t, false), 'Eşit dağıtıldı. Kontrol edip onayla.'), 'ikinci'),
        dugme('Öneri: boşları doldur', dg(() => esit(t, true), 'Öneri hazır. Kontrol edip onayla.'), 'ikinci'));
      const ozet = katla('ozet', 'Kim hangi bonusu alıyor?', 'tkatla'); ozet.append(...gucSirasi(t.guc).map(a => { const e = h('p'); e.append(rozet(a), h('span', ' ' + (bonuslar(t, a).map(([ne, y]) => `${ne} +%${y}`).join(', ') || 'yok'))); return e; }));
      const ek = h('form', null, 'tekle'), ei = h('input'); ei.placeholder = 'örnek ABC'; ei.maxLength = 8; ei.setAttribute('aria-label', 'Yeni ittifak'); ek.append(ei, h('button', 'Ekle', 'ikinci'));
      ek.onsubmit = e => { e.preventDefault(); const a = ei.value.trim().toUpperCase(); if (a && !adlar().includes(a)) { ittifaklar.push(a); ciz(); } };
      const yeniI = katla('yeni', '+ Başka ittifak ekle', 'tkatla'); yeniI.append(ek);
      g.append(h('h3', 'Güçleri yaz, yöntemi seç'), gl, d, ozet, yeniI);
      /* 2. Tesisler: her seferde tek seviye */
      const svS = h('div', null, 'tseviye'); svS.append(...[4, 3, 2, 1].map(n => { const k = TUR.filter(x => x[2] === n).flatMap(x => t.kutu[x[0]]); const b = dugme(`Sv ${n}`, () => { seviye = n; ciz(); }, n === seviye ? 'secili' : ''); b.append(h('small', `${k.filter(y => y.sahip).length}/${k.length}`)); b.setAttribute('aria-pressed', n === seviye); return b; }));
      const liste = TUR.filter(x => x[2] === seviye).map(x => {
        const ad = h('span', null, 'tad'); ad.append(tbas(x[0], x[1]), h('small', `${x[3]} +%${x[4]}`));
        const cips = h('span', null, 'tcips'); cips.append(...t.kutu[x[0]].map(y => rozet(y.sahip)));
        const k = katla(x[0], [ad, cips], 'kart ttur');
        const iz = h('div', null, 'tduzen'); iz.append(...t.kutu[x[0]].map((y, i) => {
          const r = h('div', null, 'tyer'), z = h('input'); z.type = 'datetime-local'; z.value = yerel(y.z); z.setAttribute('aria-label', 'Ne zaman alındı'); z.onchange = () => { y.z = z.value ? new Date(z.value).toISOString() : ''; ciz(); };
          const kl = h('label', null, 'kilit'), kc = h('input'); kc.type = 'checkbox'; kc.checked = y.kilit; kc.onchange = () => y.kilit = kc.checked; kl.append(kc, '🔒 Sabit');
          const saat = katla(x[0] + i, [h('small', yeri(x[0], i)), ' ⏱ ', sayac(y.z)], 'tsaat'); saat.append(z, dugme('Şimdi alındı', () => { y.z = new Date().toISOString(); ciz(); }, 'ikinci'));
          r.append(h('i', String(i + 1)), sec(y.sahip, v => { y.sahip = v; ciz(); }), kl, saat); return r;
        }));
        const n = h('label', 'Eyaletinde kaç tane var?', 'tadet'), ni = h('input'); ni.type = 'number'; ni.min = 0; ni.max = 30; ni.value = t.kutu[x[0]].length; ni.onchange = () => { t.adet[x[0]] = Math.min(30, Math.max(0, Math.round(+ni.value) || 0)); hazirlaYerinde(); ciz(); }; n.append(ni);
        k.append(iz, n); return k;
      });
      /* 3. Haftalık savaşlar */
      const sv = [['hisar', 'Kale savaşları (12)'], ['kale', 'Hisar savaşları (4)']].map(([id, ad]) => { const k = katla(id, ad, 'kart tkatla'); const iz = h('div', null, 'tduzen'); iz.append(...t[id].map((y, i) => { const r = h('div', null, 'tsavas'), z = h('input'); z.type = 'datetime-local'; z.value = yerel(y.z); z.setAttribute('aria-label', 'Savaş saati'); z.onchange = () => y.z = z.value ? new Date(z.value).toISOString() : ''; const o = hafta(t.sezon) ? ' · ' + ODUL[ODUL_SIRA[id][i][hafta(t.sezon) - 1]][0] : ''; r.append(h('i', String(i + 1)), sec(y.sahip, v => y.sahip = v), z, h('small', yeri(id, i) + o, 'tsyer')); return r; })); k.append(iz); return k; });
      const sz = h('label', 'Bu hafta sezonun kaçıncı haftası?', 'tadet'), ss = h('select'); ss.append(new Option('Seç', 0), ...Array.from({length: 8}, (_, i) => new Option(`${i + 1}. hafta`, i + 1))); ss.value = hafta(t.sezon); sz.append(ss);
      ss.onchange = () => { const n = +ss.value, d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7 - (n - 1) * 7); t.sezon = n ? d.toISOString() : ''; ciz(); }; sv.unshift(sz);
      kok.replaceChildren(botK, parca('dagit', g), parca('tesis', svS, ...liste), parca('kale', ...sv)); sayacYaz(); sekmeGoster();
    }
    const hazirlaYerinde = () => { const y = hazirla(nap); Object.assign(t, y); nap.tesis2 = t; };
    ciz();
  }
  return {resim: id => tbas(id, '').querySelector('img'), TUR, hazirla, durum, dagit, goster, duzenle, bonuslar, dolu: nap => !!nap?.tesis2 && (Object.values(nap.tesis2.kutu || {}).flat().some(k => k.sahip) || [...(nap.tesis2.hisar || []), ...(nap.tesis2.kale || [])].some(k => k.sahip))};
})();
