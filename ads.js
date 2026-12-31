/* Pubblicità (Google AdSense): SPENTA.
 *
 * Finché "enabled" è false il sito non mostra spazi, non contatta Google e non
 * carica alcuno script pubblicitario. Per accenderla vedi README.md, punto 3:
 * servono l'approvazione di AdSense, il messaggio per il consenso già
 * pubblicato e l'informativa privacy aggiornata.
 *
 * Come nell'app, niente pubblicità prima del primo risultato: gli spazi sono
 * nell'elenco delle date (home) e nel dettaglio (detail). */
(function () {
  'use strict';
  const ADS = {
    enabled: false,
    client: '',                      // codice editore dato da AdSense
    slots: { home: '', detail: '' }, // numero dei due spazi dato da AdSense
  };
  const active = ADS.enabled && !!ADS.client;
  // Solo in prova sul PC: ?spazi=1 disegna i riquadri vuoti al loro posto.
  const preview = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) &&
    new URLSearchParams(location.search).has('spazi');
  let loaded = false;

  function load() {
    if (loaded) return;
    loaded = true;
    const s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' +
      encodeURIComponent(ADS.client);
    document.head.append(s);
  }

  window.Ads = {
    active,
    /* Lo spazio da inserire nella pagina, oppure null se è spento. */
    slot(name, label) {
      if (!preview && !(active && ADS.slots[name])) return null;
      const box = document.createElement('aside');
      box.className = 'ad' + (active ? '' : ' ad-preview');
      const small = document.createElement('small');
      small.textContent = label;
      box.append(small);
      if (active) {
        const ins = document.createElement('ins');
        ins.className = 'adsbygoogle';
        ins.style.display = 'block';
        ins.dataset.adClient = ADS.client;
        ins.dataset.adSlot = ADS.slots[name];
        ins.dataset.adFormat = 'horizontal';
        ins.dataset.fullWidthResponsive = 'false';
        box.append(ins);
      }
      return box;
    },
    /* Da chiamare quando lo spazio è già nella pagina. */
    fill(box) {
      if (!active || !box || !box.isConnected) return;
      load();
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* bloccata */ }
    },
    /* Riapre la finestra di Google per cambiare la scelta sul consenso. */
    reopenConsent() {
      load();
      window.googlefc = window.googlefc || {};
      window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
      window.googlefc.callbackQueue.push({
        CONSENT_API_READY: () => window.googlefc.showRevocationMessage(),
      });
    },
  };
})();
