/* Motore di calcolo: copia fedele di lib/light/light_engine.dart dell'app.
 *
 * Tutte le date sono "a orologio di parete": millisecondi UTC che portano
 * dentro l'ora letta sull'orologio dell'utente. Così il cambio dell'ora non
 * sposta mai una festa di un giorno.
 * Se cambia il motore dell'app va cambiato anche questo: poi si lancia
 * _strumenti/confronta.mjs, che confronta i risultati. */
(function (root) {
  'use strict';
  const SEC = 1000, MIN = 60 * SEC, HOUR = 60 * MIN, DAY = 24 * HOUR;
  const LUNAR_SECONDS = 29.530589 * 24 * 3600;
  const UNITS = ['years', 'months', 'weeks', 'days', 'hours', 'minutes', 'seconds'];

  // Date.UTC trasforma gli anni 0-99 in 1900-1999: setUTCFullYear no.
  function make(y, m, d, hh = 0, mm = 0, ss = 0) {
    const t = new Date(0);
    t.setUTCFullYear(y, m - 1, d);
    t.setUTCHours(hh, mm, ss, 0);
    return t.getTime();
  }
  const wallNow = (n = new Date()) => make(n.getFullYear(), n.getMonth() + 1,
    n.getDate(), n.getHours(), n.getMinutes(), n.getSeconds());
  const dayOf = (t) => Math.floor(t / DAY) * DAY;
  function parts(t) {
    const d = new Date(t);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
  }
  const daysBetween = (from, to) => (dayOf(to) - dayOf(from)) / DAY;

  // Se il giorno non esiste (31 aprile, 29 febbraio) vale l'ultimo del mese.
  function addMonths(t, n) {
    const p = parts(t);
    const total = p.y * 12 + (p.m - 1) + n;
    const y = Math.floor(total / 12), m = total % 12 + 1;
    const last = parts(make(y, m + 1, 0)).d;
    return make(y, m, Math.min(p.d, last));
  }

  function nextValue(u, v) {
    const step = (s) => (Math.floor(v / s) + 1) * s;
    const fromList = (list, s) => {
      for (const x of list) if (x > v) return x;
      return step(s);
    };
    switch (u) {
      case 'years': return v + 1;
      case 'months': return fromList([6, 50, 100], 100);
      case 'weeks':
        if (v < 50) return fromList([10, 25, 50], 50);
        if (v < 500) return step(50);
        return v < 1000 ? step(100) : step(500);
      case 'days':
        if (v < 1000) return step(100);
        return v < 5000 ? step(500) : step(1000);
      case 'hours': return fromList([1000, 5000, 10000, 25000, 50000], 50000);
      case 'minutes': return fromList([100000, 500000, 1000000], 1000000);
      default: return fromList([1000000, 10000000, 50000000, 100000000], 100000000);
    }
  }

  function dateOf(start, u, v) {
    switch (u) {
      case 'years': return addMonths(start, v * 12);
      case 'months': return addMonths(start, v);
      case 'weeks': return start + v * 7 * DAY;
      case 'days': return start + v * DAY;
      case 'hours': return dayOf(start + v * HOUR);
      case 'minutes': return dayOf(start + v * MIN);
      default: return dayOf(start + v * SEC);
    }
  }

  /* Le prossime feste, una per unità, dalla più vicina. */
  function upcoming(date, now) {
    const start = dayOf(date);
    const out = UNITS.map((unit) => {
      let value = nextValue(unit, 0), day = dateOf(start, unit, value);
      while (daysBetween(now, day) < 0) {
        value = nextValue(unit, value);
        day = dateOf(start, unit, value);
      }
      return { unit, value, day };
    });
    return out.sort((a, b) =>
      a.day - b.day || UNITS.indexOf(a.unit) - UNITS.indexOf(b.unit));
  }

  /* Avanzamento 0..1 dall'ultima festa passata alla prossima. */
  function progressToNext(date, now, next) {
    const start = dayOf(date);
    let previous = start;
    for (const u of UNITS) {
      let v = nextValue(u, 0), d = dateOf(start, u, v);
      while (daysBetween(now, d) < 0) {
        if (d > previous) previous = d;
        v = nextValue(u, v);
        d = dateOf(start, u, v);
      }
    }
    const total = daysBetween(previous, next.day);
    if (total <= 0) return 1;
    return Math.min(1, Math.max(0, daysBetween(previous, now) / total));
  }

  function elapsed(date, now) {
    const start = dayOf(date), diff = now - start;
    const days = daysBetween(start, now), a = parts(start), b = parts(now);
    let months = (b.y - a.y) * 12 + b.m - a.m;
    if (addMonths(start, months) > now) months--;
    return {
      days, weeks: Math.trunc(days / 7), months,
      moons: Math.floor(diff / SEC / LUNAR_SECONDS),
      hours: Math.trunc(diff / HOUR), minutes: Math.trunc(diff / MIN),
      seconds: Math.trunc(diff / SEC),
    };
  }

  /* "GG/MM/AAAA" -> data, oppure null se incompleta, inesistente o futura. */
  function parseMasked(s, now) {
    const p = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(s);
    return p ? valid(+p[3], +p[2], +p[1], now) : null;
  }
  function valid(y, m, d, now) {
    if (y < 1 || m < 1 || m > 12 || d < 1 || d > 31) return null;
    const t = make(y, m, d), q = parts(t);
    return q.d !== d || q.m !== m || q.y !== y || t > now ? null : t;
  }
  function mask(text) {
    const n = text.replace(/[^0-9]/g, '').slice(0, 8);
    let out = '';
    for (let i = 0; i < n.length; i++) {
      out += n[i];
      if ((i === 1 || i === 3) && i !== n.length - 1) out += '/';
    }
    return out;
  }

  const api = { UNITS, make, wallNow, dayOf, parts, daysBetween, addMonths,
    upcoming, progressToNext, elapsed, parseMasked, valid, mask };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine = api;
})(typeof window === 'undefined' ? globalThis : window);
