/* Yalnız Busenyx için: adıyla girince güller açar, yapraklar süzülür, her seferinde başka bir söz gelir. */
window.CICEK = (() => {
  const AD = ['busenyx'], ozu = s => String(s || '').replace(/[\s★]/g, '').replace(/[İIı]/g, 'i').toLowerCase();
  const SOZ = ['Bu eyaletin en güzel çiçeği geldi.', 'Sen gelince buzlar eriyor.', 'Kışın ortasında baharım sensin.', 'Bütün kaleler senin olsun, benim kalbim zaten senin.', 'Bu site güzel, sen girince daha güzel.', 'Donmuş topraklarda bir tek sana ısınıyorum.', 'Bugün de iyi ki varsın.', 'Her savaştan sonra dönmek istediğim yer senin yanın.', 'Güller kıskanmasın diye onları da çağırdım.', 'Seni seviyorum, saate bakmadan, her gün.', 'Haritada nereye baksam yolum sana çıkıyor.', 'Gülüşün en güçlü takviyem.', 'Ateş kristali nadir, sen tekisin.', 'Dünyanın bütün çiçekleri bir sana az gelir.'];
  const CSS = `#cicekler{position:fixed;inset:0;z-index:9990;pointer-events:none;overflow:hidden}#cicekler svg{position:absolute;overflow:visible;padding:0;margin:0;stroke:none;max-width:none}
#cicekler .dus{top:-90px;animation:cdus var(--s) linear var(--g) both}#cicekler .dus>g{transform-box:fill-box;transform-origin:center;animation:csal 3.2s ease-in-out infinite alternate}
#cicekler .dal{bottom:-24px;transform-origin:50% 100%;animation:cbuyu 1.9s cubic-bezier(.2,1.2,.4,1) var(--g) both}
#cicekler.bitti{opacity:0;transition:opacity 1.6s}
@keyframes cdus{0%{transform:translate3d(0,0,0);opacity:0}8%,88%{opacity:1}100%{transform:translate3d(var(--x),calc(100vh + 140px),0);opacity:0}}
@keyframes csal{from{transform:rotate(-38deg)}to{transform:rotate(46deg)}}@keyframes cbuyu{from{transform:scale(0) rotate(var(--e))}to{transform:scale(1) rotate(var(--e))}}
.selam.ozelselam{z-index:9995!important;background:linear-gradient(135deg,#ffe3ea,#ffb3c6 55%,#ff8fab)!important;color:#4a0d22!important}.selam.ozelselam small,.selam.ozelselam p,.selam.ozelselam .ince{color:#4a0d22!important}
.ozelsoz{display:block;margin:10px 0 0!important;font:italic 600 1.2rem/1.4 Georgia,serif!important}#selam .ozelsoz{color:#ff9db5}
@media(prefers-reduced-motion:reduce){#cicekler .dus{display:none}#cicekler .dal{animation:none;transform:rotate(var(--e))}}`;
  const GUL = r => `<path d="M0-24C15-26 27-14 25 1 24 16 12 25-1 25-15 25-26 14-25 0-24-13-13-23 0-24Z" fill="${r[0]}"/><path d="M-23-6C-12-1-6 10-4 24-17 22-26 10-23-6Z" fill="${r[1]}"/><path d="M23-8C10-4 4 8 1 25 16 23 27 9 23-8Z" fill="${r[2]}"/><path d="M-17-13C-7-24 11-23 17-12 11 0-9 1-17-13Z" fill="${r[1]}"/><path d="M-10-12C-3-19 8-18 11-11 6-3-6-3-10-12Z" fill="${r[0]}"/><path d="M-4-12C0-16 6-14 6-10 3-7-2-7-4-12Z" fill="${r[3]}"/>`;
  const PAPATYA = r => Array.from({length: 9}, (_, i) => `<ellipse rx="6" ry="12" cy="-15" transform="rotate(${i * 40})" fill="${r[0]}"/>`).join('') + `<circle r="8" fill="${r[3]}"/>`;
  const SAKURA = r => Array.from({length: 5}, (_, i) => `<path d="M0-3C-11-9-11-24-3-26L0-22 3-26C11-24 11-9 0-3Z" transform="rotate(${i * 72})" fill="${r[0]}"/>`).join('') + `<circle r="4" fill="${r[3]}"/>`;
  const YAPRAK = r => `<path d="M0-15C12-10 12 8 0 16-12 8-12-10 0-15Z" fill="${r[0]}"/>`;
  const KALP = r => `<path d="M0 16C-22 0-17-17-7-17-3-17 0-13 0-10 0-13 3-17 7-17 17-17 22 0 0 16Z" fill="${r[0]}"/>`;
  const RENK = [['#e0244f', '#b8123a', '#c9184a', '#7d0a26'], ['#ff6f91', '#e8517a', '#f05d84', '#b52c55'], ['#ffd1dc', '#ffb0c4', '#ffc0cf', '#f7a823'], ['#fff3f6', '#ffdbe4', '#ffe7ed', '#ffc233']];
  const rast = (a, b) => a + Math.random() * (b - a), sec = l => l[Math.floor(Math.random() * l.length)];
  const kapat = k => { if (!k.isConnected || k.classList.contains('bitti')) return; k.classList.add('bitti'); setTimeout(() => k.remove(), 1700); };
  function ac(kutu, yer, git) {
    document.getElementById('cicekler')?.remove(); if (!document.getElementById('cicekCss')) { const s = document.createElement('style'); s.id = 'cicekCss'; s.textContent = CSS; document.head.append(s); }
    let i = Math.floor(Math.random() * SOZ.length); try { const e = +localStorage.getItem('cicek:soz'); if (i === e) i = (i + 1) % SOZ.length; localStorage.setItem('cicek:soz', i); } catch {}
    const p = document.createElement('span'); p.className = 'ozelsoz'; p.translate = false; p.lang = 'tr'; p.textContent = '🌹 ' + SOZ[i]; yer.append(p);
    const k = document.createElement('div'); k.id = 'cicekler'; k.setAttribute('aria-hidden', 'true');
    const n = innerWidth < 700 ? 30 : 56, h = [];
    for (let j = 0; j < n; j++) { const b = Math.round(rast(24, 58)), c = sec([GUL, GUL, GUL, SAKURA, PAPATYA, YAPRAK, YAPRAK, KALP]); h.push(`<svg class="dus" viewBox="-30 -30 60 60" style="width:${b}px;height:${b}px;left:${rast(-3, 98).toFixed(1)}%;--x:${Math.round(rast(-90, 90))}px;--s:${rast(6, 10).toFixed(1)}s;--g:${rast(0, 6).toFixed(1)}s"><g>${c(c === PAPATYA ? RENK[3] : c === KALP ? RENK[0] : c === SAKURA ? sec([RENK[1], RENK[2]]) : sec(RENK.slice(0, 3)))}</g></svg>`); }
    const w = innerWidth < 700 ? 74 : 118;
    for (const [y, l] of [['left', [[0, -16, 1], [.55, -2, 1.3], [1.15, 12, .9]]], ['right', [[0, 16, 1], [.55, 2, 1.3], [1.15, -12, .9]]]]) l.forEach(([x, e, b], j) => h.push(`<svg class="dal" viewBox="-40 -170 80 200" style="width:${Math.round(w * b)}px;height:${Math.round(w * b * 2.5)}px;${y}:${Math.round(x * w - w * .15)}px;--e:${e}deg;--g:${.15 * j}s"><path d="M0-140C8-90-8-40 0 30" fill="none" stroke="#2f7d4a" stroke-width="5" stroke-linecap="round"/><path d="M1-70C18-90 34-86 38-74 26-62 12-60 1-70Z" fill="#3a9a5c"/><path d="M-1-34C-18-54-34-50-38-38-26-26-12-24-1-34Z" fill="#33894f"/><g transform="translate(0 -142) scale(1.25)">${GUL(RENK[j % 2])}</g></svg>`));
    k.innerHTML = h.join(''); document.body.append(k); setTimeout(() => kapat(k), 15000);
    if (kutu) { kutu.classList.add('ozelselam'); setTimeout(() => git?.(), 14000); kutu.querySelector('i')?.style.setProperty('animation-duration', '14s'); kutu.querySelector('button')?.addEventListener('click', () => kapat(k)); }
  }
  return {ozel: ad => AD.includes(ozu(ad)), ac};
})();
