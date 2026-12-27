/* Hesaplayıcı sayıları: Canlı düzenlemede değiştirilen değerler burada uygulanır. Asıl değerler dosyada kalır. */
window.CANLI_HAM = {}; window.CANLI_VERI = {};
window.CV = (ad, V) => {
  CANLI_HAM[ad] = JSON.parse(JSON.stringify(V)); CANLI_VERI[ad] = V;
  try {
    const t = sessionStorage.getItem('canli_acik') === '1' && localStorage.getItem('portal_canli_taslak') || localStorage.getItem('portal_canli'), l = JSON.parse(t)?.sayi?.[ad] || {};
    for (const [yol, kayit] of Object.entries(l)) {
      if (!Array.isArray(kayit)) continue; const [deger, ilk] = kayit;
      const p = yol.split('/'), son = p.pop(); let k = V;
      for (const x of p) { if (!k || typeof k !== 'object' || !Object.hasOwn(k, x)) { k = null; break; } k = k[x]; }
      if (k && Object.hasOwn(k, son) && k[son] === ilk && typeof ilk === typeof deger) k[son] = deger;   // oyun verisi değiştiyse eski düzeltme zararsızca atlanır
    }
  } catch {}
  return V;
};
