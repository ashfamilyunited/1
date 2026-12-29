/* Tüm site UTC (oyun saati) ile çalışır: okunan, yazılan ve gösterilen her saat UTC'dir.
   Bu dosya her sayfada ilk sırada yüklenmelidir. */
(() => {
  const D = Date, P = D.prototype, asilFark = P.getTimezoneOffset;
  window.GERCEK_FARK = z => -asilFark.call(new D(z));   // cihazın UTC'den farkı, dakika
  for (const a of ['Hours', 'Minutes', 'Seconds', 'Milliseconds', 'Date', 'Month', 'FullYear']) { P['get' + a] = P['getUTC' + a]; P['set' + a] = P['setUTC' + a]; }
  P.getDay = P.getUTCDay; P.getTimezoneOffset = () => 0;
  P.toDateString = function () { return isNaN(this) ? 'Invalid Date' : this.toISOString().slice(0, 10); };
  const saatli = o => !o || o.hour || o.minute || o.timeStyle || !['weekday', 'era', 'year', 'month', 'day', 'dateStyle'].some(k => o[k]);
  for (const ad of ['toLocaleString', 'toLocaleDateString', 'toLocaleTimeString']) {
    const eski = P[ad];
    P[ad] = function (dil, o) {
      const s = eski.call(this, dil, {...o, timeZone: 'UTC', ...(ad !== 'toLocaleDateString' && saatli(o) && {hourCycle: 'h23'})});
      return !isNaN(this) && ad !== 'toLocaleDateString' && saatli(o) ? s + ' UTC' : s;
    };
  }
  // Saat dilimi yazmayan tarih ("2026-12-31T21:00") UTC sayılır
  const duzelt = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d[T ]\d\d:\d\d(:\d\d(\.\d+)?)?$/.test(s) ? s.replace(' ', 'T') + 'Z' : s;
  const parse = D.parse; D.parse = s => parse(duzelt(s));
  window.Date = new Proxy(D, {construct: (h, a, yeni) => Reflect.construct(h, a.length > 1 ? [D.UTC(...a)] : a.map(duzelt), yeni)});
  Intl.DateTimeFormat = new Proxy(Intl.DateTimeFormat, {
    construct: (h, [dil, o], yeni) => Reflect.construct(h, [dil, {timeZone: 'UTC', ...o}], yeni),
    apply: (h, _, [dil, o]) => new h(dil, {timeZone: 'UTC', ...o})
  });
})();
