/* Numeri, date e plurali scritti come nell'app, nelle 5 lingue. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const T = node ? require('./texts.js') : TEXTS;
  const E = node ? require('./engine.js') : root.Engine;

  const num = (n, l) => String(n).replace(/\B(?=(\d{3})+$)/g, T[l].sep);
  function fmtDate(t, l, long) {
    const p = E.parts(t), m = T[l][long ? 'long' : 'short'][p.m - 1];
    if (l === 'en') return `${m} ${p.d}, ${p.y}`;
    if (l === 'de') return `${p.d}. ${m} ${p.y}`;
    if (l === 'es' && long) return `${p.d} de ${m} de ${p.y}`;
    return `${p.d} ${m} ${p.y}`;
  }
  // Testo semplice, oppure con plurale quando si passa un numero.
  function tr(l, key, arg) {
    const v = T[l][key];
    if (typeof v === 'string') {
      return v.replace(/\{(\w+)\}/g, (_, k) => (arg && arg[k] !== undefined ? arg[k] : ''));
    }
    return (v[arg] ?? v.other).replace('{count}', num(arg, l));
  }
  const api = { num, fmtDate, tr };
  if (node) module.exports = api;
  else root.Format = api;
})(typeof window === 'undefined' ? globalThis : window);
