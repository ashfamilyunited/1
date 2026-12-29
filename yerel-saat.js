/* Etkinlikler oyun saatiyle (UTC) girilir; oyuncu kendi saatini de görür.
   Seçim ("Benim saatim" / "UTC") yalnız o cihazda kalır. utc.js'den sonra yüklenir. */
window.SAAT = (() => {
  const DEPO = 'portal_saat', fark = z => { try { return window.GERCEK_FARK(+new Date(z)) || 0; } catch { return 0; } };   // dakika
  let mod = 'yerel'; try { if (localStorage.getItem(DEPO) === 'utc') mod = 'utc'; } catch {}
  const dilNe = () => document.documentElement.lang || 'tr';
  const yerel = z => new Date(+new Date(z) + fark(z) * 6e4);
  const yaz = (d, o) => d.toLocaleString(dilNe(), {...o, hour: '2-digit', minute: '2-digit'}).replace(/ UTC$/, '');
  const benim = z => mod === 'yerel' && !!fark(z), gun = d => d.toISOString().slice(0, 10);
  /* ana: seçilen saat, alt: öteki saat. Gün farklıysa altta gün de yazar. */
  function cift(z, o = {}) {
    const u = new Date(z), y = yerel(z), ayni = gun(u) === gun(y), k = ayni ? {} : {weekday: 'short'};
    if (isNaN(u)) return {ana: '', alt: ''};
    if (!fark(z)) return {ana: yaz(u, o) + ' UTC', alt: ''};
    return benim(z) ? {ana: yaz(y, o), alt: yaz(u, k) + ' UTC'} : {ana: yaz(u, o) + ' UTC', alt: 'Senin saatin: ' + yaz(y, k)};
  }
  const metin = (z, o, ara) => { const c = cift(z, o); return c.alt ? (ara ? c.ana + ara + c.alt : `${c.ana} (${c.alt})`) : c.ana; };
  /* e'nin içine iki saati yazar */
  function koy(e, z, o) {
    const c = cift(z, o); e.replaceChildren(c.ana);
    if (c.alt) { const s = document.createElement('small'); s.className = 'ikisaat'; s.textContent = c.alt; e.append(s); }
    return e;
  }
  const dugmeler = () => document.querySelectorAll('.saatsec');
  function dugmeCiz(k) {
    k.hidden = !fark(Date.now()) || k.dataset.bos === '1';
    if (!k.childElementCount) {
      k.setAttribute('role', 'group'); k.setAttribute('aria-label', 'Saatler nasıl görünsün?');
      k.append(...[['yerel', 'Benim saatim'], ['utc', 'UTC']].map(([m, ad]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.b = m; b.textContent = ad; b.onclick = () => sec(m); return b; }));
    }
    for (const b of k.children) { const s = String(b.dataset.b === mod); if (b.getAttribute('aria-pressed') !== s) b.setAttribute('aria-pressed', s); }
  }
  const ciz = () => dugmeler().forEach(dugmeCiz);
  function sec(m) { mod = m; try { localStorage.setItem(DEPO, m); } catch {} ciz(); dispatchEvent(new Event('saatsecimi')); }
  /* Yönetim ve operasyon odası: UTC girilen kutunun altında "senin saatinle" notu */
  function ipucu(i) {
    const s = document.createElement('small'); s.className = 'saatipucu'; let son;
    const yap = () => { if (i.value === son) return; son = i.value; const z = i.value && new Date(i.value + 'Z'); s.hidden = !z || isNaN(z) || !fark(z); if (!s.hidden) s.textContent = 'Senin saatinle: ' + yaz(yerel(z), {weekday: 'long', day: 'numeric', month: 'long'}); };
    yap(); i.addEventListener('input', yap); const t = setInterval(() => { if (son !== undefined && !i.isConnected && s.__var) return clearInterval(t); s.__var ||= i.isConnected; yap(); }, 1000); return s;
  }
  document.addEventListener('DOMContentLoaded', ciz);
  return {cift, metin, koy, kay: z => benim(z) ? yerel(z) : new Date(z), ciz, ipucu, get benim() { return benim(Date.now()); }};
})();
